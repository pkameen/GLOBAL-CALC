import { useState, useEffect } from 'react';
import {
  Compass,
  Cloud,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Info,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { historyService } from '../../services/firebaseService';
import { APP_VERSION } from './settingsService';
import { SUPPORTED_LANGUAGES } from './i18n';
import { useSettings } from './SettingsContext';

export const AboutGlobalCalc = () => {
  const { settings, effectiveTheme, t } = useSettings();

  const [firebaseStatus, setFirebaseStatus] = useState<string>('Checking...');
  const [isFirebaseOnline, setIsFirebaseOnline] = useState<boolean | null>(null);
  const [isTestingFirebase, setIsTestingFirebase] = useState<boolean>(false);

  const databaseUrl = historyService.getDatabaseUrl();

  const checkFirebase = async () => {
    setIsTestingFirebase(true);
    try {
      const res = await historyService.testConnection();
      setIsFirebaseOnline(res.connected);
      setFirebaseStatus(res.statusText);
    } catch {
      setIsFirebaseOnline(false);
      setFirebaseStatus('Offline / Connection timeout');
    } finally {
      setIsTestingFirebase(false);
    }
  };

  useEffect(() => {
    let active = true;
    historyService
      .testConnection()
      .then((res) => {
        if (!active) return;
        setIsFirebaseOnline(res.connected);
        setFirebaseStatus(res.statusText);
      })
      .catch(() => {
        if (!active) return;
        setIsFirebaseOnline(false);
        setFirebaseStatus('Offline / Connection timeout');
      });
    return () => {
      active = false;
    };
  }, []);

  const currentLangLabel =
    SUPPORTED_LANGUAGES.find(
      (l) => l.code === settings.general.preferredLanguage
    )?.nativeName || 'English';

  return (
    <div className="space-y-6">
      <Card
        title={t('settings.about.title')}
        subtitle={t('settings.about.subtitle')}
        badge={<Info className="w-4 h-4 text-[#D6B875]" />}
      >
        <div className="space-y-5">
          {/* Brand Header */}
          <div className="p-5 rounded-2xl bg-[#101827] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#192536]">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#192536] border border-[#D6B875]/40 flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6 text-[#D6B875]" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-wider text-white uppercase">
                  GLOBAL CALC
                </h3>
                <p className="text-xs font-semibold text-[#D6B875]">
                  Calculate Beyond Borders.
                </p>
                <p className="text-xs text-[#CBD5E1] mt-2 leading-relaxed max-w-2xl">
                  A universal calculation platform designed for personal finance, international trade, business operations and everyday calculations.
                </p>
              </div>
            </div>
          </div>

          {/* Diagnostics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[11px] text-[#8392A7] block">
                Application Version
              </span>
              <strong className="font-mono text-[#101827] text-sm">
                v{APP_VERSION} (package.json)
              </strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[11px] text-[#8392A7] block">
                Technology Stack
              </span>
              <strong className="text-[#101827]">
                React 19 + Vite + TypeScript + Tailwind v4 + Decimal.js
              </strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[11px] text-[#8392A7] block">
                Current Theme
              </span>
              <strong className="text-[#101827] capitalize">
                {settings.appearance.theme} (Active: {effectiveTheme}) •{' '}
                {settings.appearance.accentColor}
              </strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[11px] text-[#8392A7] block">
                Current Language
              </span>
              <strong className="text-[#101827]">
                {currentLangLabel} ({settings.general.preferredLanguage.toUpperCase()})
              </strong>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] sm:col-span-2">
              <span className="text-[11px] text-[#8392A7] block">
                Data Storage Mode
              </span>
              <strong className="text-[#10B981]">
                Private Browser-Local Storage (Versioned Schema v{settings.schemaVersion}) + Optional Cloud Sync Endpoint
              </strong>
            </div>
          </div>
        </div>
      </Card>

      {/* Cloud Database Diagnostics (preserved from existing Settings) */}
      <Card
        title="Firebase Realtime Database"
        subtitle="Optional cloud synchronization diagnostics"
      >
        <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#101827]">
                  Firebase RTDB Status
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isFirebaseOnline
                      ? 'bg-emerald-50 text-[#10B981] border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {isFirebaseOnline ? (
                    <CheckCircle2 className="w-3 h-3 text-[#10B981]" />
                  ) : (
                    <AlertCircle className="w-3 h-3 text-amber-600" />
                  )}
                  <span>{firebaseStatus}</span>
                </span>
              </div>
              <a
                href={databaseUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[#10B981] hover:underline flex items-center gap-1 mt-0.5 truncate"
              >
                <span className="truncate">{databaseUrl}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={checkFirebase}
            isLoading={isTestingFirebase}
            icon={<RefreshCw className="w-3 h-3" />}
          >
            Test Connection
          </Button>
        </div>
      </Card>
    </div>
  );
};
