import { useState, useMemo } from 'react';
import {
  History as HistoryIcon,
  FileBarChart2,
  HardDriveDownload,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import {
  centralHistoryService,
  HistoryDashboard,
  HistoryFilters,
  HistoryTable,
  HistoryDetails,
  ReportsDashboard,
  DataBackupManager,
  StorageManagement,
  generateSingleRecordPDF,
  generateHistoryExcelWorkbook,
  type HistoryQueryFilter,
  type UnifiedHistoryRecord,
} from '../features/history';

type ActiveTab = 'history' | 'reports' | 'backup';

const DEFAULT_FILTER: HistoryQueryFilter = {
  search: '',
  category: 'all',
  fromDate: '',
  toDate: '',
  sortOrder: 'newest',
};

  export const History = () => {
    const [records, setRecords] = useState<UnifiedHistoryRecord[]>(() =>
      centralHistoryService.getAll()
    );
    const [activeTab, setActiveTab] = useState<ActiveTab>('history');
    const [filter, setFilter] = useState<HistoryQueryFilter>(DEFAULT_FILTER);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [detailRecordId, setDetailRecordId] = useState<string | null>(null);

    const filteredRecords = useMemo(
      () => centralHistoryService.query(records, filter),
      [filter, records]
    );

    const detailRecord = useMemo(
      () => records.find((r) => r.id === detailRecordId) ?? null,
      [detailRecordId, records]
    );

    const handleRefresh = () => {
      setRecords(centralHistoryService.getAll());
    };

    const handleToggleSelect = (id: string) => {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    };

      const handleToggleSelectAllVisible = (visibleIds: string[]) => {
        const visibleSet = new Set(visibleIds);
        const allSelected =
          visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

      if (allSelected) {
        setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
      } else {
        setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
      }
    };

    const handleDuplicate = (id: string) => {
      const updated = centralHistoryService.duplicate(id);
      setRecords(updated);
    };

    const handleDelete = (id: string) => {
      const updated = centralHistoryService.deleteRecord(id);
      setRecords(updated);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (detailRecordId === id) {
        setDetailRecordId(null);
      }
    };

    const handleClearSelected = () => {
      if (selectedIds.length === 0) return;
      const updated = centralHistoryService.deleteMany(selectedIds);
      setRecords(updated);
      setSelectedIds([]);
    };

    const handleClearAll = () => {
      const updated = centralHistoryService.clearAll();
      setRecords(updated);
      setSelectedIds([]);
      setDetailRecordId(null);
    };

    const handleUpdateNotes = (id: string, notes: string) => {
      const updated = centralHistoryService.updateMetadata(id, { notes });
      setRecords(updated);
    };

    const handleSingleExcel = async (record: UnifiedHistoryRecord) => {
      await generateHistoryExcelWorkbook({
        reportTitle: `${record.calculationType} — ${record.title}`,
        records: [record],
        fileName: `global-calc-${record.category}-${record.date}.xlsx`,
      });
    };

    const tabs: { id: ActiveTab; label: string; icon: typeof HistoryIcon }[] = [
      { id: 'history', label: 'History', icon: HistoryIcon },
      { id: 'reports', label: 'Export PDF / Excel', icon: FileBarChart2 },
      { id: 'backup', label: 'Backup & Restore', icon: HardDriveDownload },
    ];

          return (
          <div className="max-w-6xl mx-auto space-y-3">
            <HistoryDashboard records={records} />

          {/* Compact Sub-navigation & Refresh */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-1.5 rounded-2xl border border-[#E5E9F0]">
            <div className="flex flex-wrap gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${active
                        ? 'bg-[#101827] text-white shadow-xs'
                        : 'text-[#5A6A80] hover:bg-[#F5F7FA] hover:text-[#101827]'
                      }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${active ? 'text-[#D6B875]' : 'text-[#8392A7]'}`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

              <div className="flex items-center gap-2">
                {selectedIds.length > 0 && (
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#10B981]/10 text-[#10B981] text-xs font-bold">
                    <span>{selectedIds.length} selected</span>
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="underline hover:text-[#101827] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}

                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={handleRefresh}
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                  >
                    Refresh
                  </Button>
                </div>
              </div>

            {/* Active Tab Content */}
            {activeTab === 'history' && (
              <div className="space-y-4">
                <HistoryFilters
                  filter={filter}
                  onChange={setFilter}
                  onReset={() => setFilter(DEFAULT_FILTER)}
                />
                <HistoryTable
                  records={filteredRecords}
                  selectedIds={selectedIds}
                  onToggleSelect={handleToggleSelect}
                  onToggleSelectAllVisible={handleToggleSelectAllVisible}
                  onViewDetails={(rec) => setDetailRecordId(rec.id)}
                  onDuplicate={handleDuplicate}
                  onDownloadPDF={(rec) => generateSingleRecordPDF(rec)}
                  onDownloadExcel={(rec) => {
                    void handleSingleExcel(rec);
                  }}
                  onDelete={handleDelete}
                />
              </div>
            )}

            {activeTab === 'reports' && (
              <ReportsDashboard records={records} selectedIds={selectedIds} />
            )}

            {activeTab === 'backup' && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                <DataBackupManager
                  records={records}
                  onImportComplete={(updated) => {
                    setRecords(updated);
                    setSelectedIds([]);
                  }}
                />
                <StorageManagement
                  records={records}
                  selectedIds={selectedIds}
                  onClearSelected={handleClearSelected}
                  onClearAll={handleClearAll}
                />
              </div>
            )}

        {detailRecord && (
          <HistoryDetails
            key={detailRecord.id}
            record={detailRecord}
            onClose={() => setDetailRecordId(null)}
            onUpdateNotes={handleUpdateNotes}
            onDownloadPDF={(rec) => generateSingleRecordPDF(rec)}
            onDownloadExcel={(rec) => {
              void handleSingleExcel(rec);
            }}
          />
        )}
      </div>
    );
  };
