import axios from 'axios';
import type { CalculationRecord } from '../types';

const STORAGE_KEY = 'global_calc_history';
export const DEFAULT_RTDB_URL = 'https://global-calculator-default-rtdb.firebaseio.com';

function isCloudSyncEnabled(): boolean {
  return import.meta.env.VITE_ENABLE_CLOUD_SYNC === 'true';
}

function getDatabaseUrl(): string {
  const url = import.meta.env.VITE_FIREBASE_DATABASE_URL || DEFAULT_RTDB_URL;
  return url.replace(/\/+$/, ''); // Remove trailing slashes
}

/**
 * Service to manage calculation history with bi-directional sync to
 * Firebase Realtime Database (RTDB) and reliable LocalStorage fallback.
 */
export const historyService = {
  getDatabaseUrl(): string {
    return getDatabaseUrl();
  },

  /**
   * Synchronous getter from LocalStorage cache for immediate UI rendering
   */
  getHistory(): CalculationRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load history from localStorage', e);
      return [];
    }
  },

  /**
   * Adds a calculation record, saves locally, and syncs to Firebase Realtime Database
   */
  addRecord(record: Omit<CalculationRecord, 'id' | 'timestamp'>): CalculationRecord {
    const newRecord: CalculationRecord = {
      ...record,
      id: 'calc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: Date.now(),
    };

    // 1. Save to LocalStorage immediately
    try {
      const history = this.getHistory();
      const updated = [newRecord, ...history].slice(0, 100);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save calculation record to localStorage', e);
    }

    // 2. Sync to Firebase RTDB only when explicitly enabled via environment flag
    if (isCloudSyncEnabled()) {
      this.pushToFirebase(newRecord).catch((err) => {
        console.warn('Firebase RTDB sync warning:', err);
      });
    }

    return newRecord;
  },

  /**
   * Writes an individual record to Firebase RTDB at /history/{id}.json
   */
  async pushToFirebase(record: CalculationRecord): Promise<boolean> {
    const dbUrl = getDatabaseUrl();
    try {
      await axios.put(`${dbUrl}/history/${record.id}.json`, record, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      });
      return true;
    } catch (error) {
      console.warn('Could not sync record to Firebase RTDB:', error);
      return false;
    }
  },

  /**
   * Fetches latest history records from Firebase Realtime Database and updates local storage
   */
  async syncFromCloud(): Promise<{ success: boolean; records: CalculationRecord[]; message?: string }> {
    const dbUrl = getDatabaseUrl();
    try {
      const response = await axios.get(`${dbUrl}/history.json`, {
        timeout: 6000,
      });

      if (!response.data) {
        return { success: true, records: this.getHistory(), message: 'Cloud database is empty.' };
      }

      let remoteRecords: CalculationRecord[] = [];
      if (Array.isArray(response.data)) {
        remoteRecords = response.data.filter(Boolean);
      } else if (typeof response.data === 'object') {
        remoteRecords = Object.values(response.data);
      }

      // Sort descending by timestamp
      remoteRecords.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

      // Merge with local records (ensuring unique by id)
      const localRecords = this.getHistory();
      const recordMap = new Map<string, CalculationRecord>();

      // Load remote first, then local overlay
      remoteRecords.forEach((r) => r.id && recordMap.set(r.id, r));
      localRecords.forEach((r) => r.id && recordMap.set(r.id, r));

      const merged = Array.from(recordMap.values())
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 100);

      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return { success: true, records: merged, message: `Synced ${merged.length} records with Firebase RTDB.` };
    } catch (error: any) {
      console.warn('Firebase syncFromCloud error:', error);
      return {
        success: false,
        records: this.getHistory(),
        message: error?.message || 'Failed to sync with Firebase RTDB endpoint',
      };
    }
  },

  /**
   * Deletes a record from LocalStorage and Firebase RTDB
   */
  deleteRecord(id: string): void {
    // 1. Delete locally
    try {
      const history = this.getHistory();
      const updated = history.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to delete history record from localStorage', e);
    }

    // 2. Delete from Firebase RTDB only when cloud sync is explicitly enabled
    if (isCloudSyncEnabled()) {
      const dbUrl = getDatabaseUrl();
      axios.delete(`${dbUrl}/history/${id}.json`, { timeout: 5000 }).catch((e) => {
        console.warn('Could not delete record from Firebase RTDB:', e);
      });
    }
  },

  /**
   * Clears all history from LocalStorage and optionally Firebase RTDB
   */
  clearHistory(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear history from localStorage', e);
    }

    if (isCloudSyncEnabled()) {
      const dbUrl = getDatabaseUrl();
      axios.delete(`${dbUrl}/history.json`, { timeout: 5000 }).catch((e) => {
        console.warn('Could not clear history on Firebase RTDB:', e);
      });
    }
  },

  /**
   * Test connection to Firebase Realtime Database
   */
  async testConnection(): Promise<{ connected: boolean; statusText: string; url: string }> {
    const dbUrl = getDatabaseUrl();
    try {
      // Pinging the root or history node
      await axios.get(`${dbUrl}/history.json?shallow=true`, {
        timeout: 5000,
      });
      return { connected: true, statusText: 'Online (Connected)', url: dbUrl };
    } catch (e: any) {
      // If 401 or 403, database exists but rules require auth
      if (e?.response?.status === 401 || e?.response?.status === 403) {
        return {
          connected: true,
          statusText: 'Connected (Rules Restricted - Authentication required)',
          url: dbUrl,
        };
      }
      return {
        connected: false,
        statusText: `Unreachable (${e?.message || 'Network error'})`,
        url: dbUrl,
      };
    }
  },

  exportHistoryJSON(): string {
    const history = this.getHistory();
    return JSON.stringify(history, null, 2);
  },

  exportHistoryCSV(): string {
    const history = this.getHistory();
    if (history.length === 0) return '';

    const headers = ['ID', 'Type', 'Title', 'Input', 'Result', 'Date'];
    const rows = history.map((item) => [
      `"${item.id}"`,
      `"${item.type}"`,
      `"${item.title.replace(/"/g, '""')}"`,
      `"${item.input.replace(/"/g, '""')}"`,
      `"${item.result.replace(/"/g, '""')}"`,
      `"${new Date(item.timestamp).toISOString()}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  },
};
