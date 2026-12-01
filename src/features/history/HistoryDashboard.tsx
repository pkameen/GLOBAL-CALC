import { useMemo, useState } from 'react';
import type { UnifiedHistoryRecord } from './historyTypes';

interface HistoryDashboardProps {
  records: UnifiedHistoryRecord[];
}

export const HistoryDashboard = ({ records }: HistoryDashboardProps) => {
  const [todayPrefix] = useState(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return {
      todayStr: `${yyyy}-${mm}-${dd}`,
      monthPrefix: `${yyyy}-${mm}-`,
    };
  });

  const stats = useMemo(() => {
    const { todayStr, monthPrefix } = todayPrefix;
    let todayCount = 0;
    let monthCount = 0;
    let tradeCount = 0;
    let costingCount = 0;
    let financeCount = 0;

    for (const r of records) {
      if (r.date === todayStr) todayCount++;
      if (r.date.startsWith(monthPrefix)) monthCount++;
      if (r.category === 'trade') tradeCount++;
      if (r.category === 'costing') costingCount++;
      if (r.category === 'finance') financeCount++;
    }

    return {
      total: records.length,
      todayCount,
      monthCount,
      tradeCount,
      costingCount,
      financeCount,
    };
  }, [records, todayPrefix]);

  const items = [
    { label: 'Total', value: stats.total },
    { label: 'Today', value: stats.todayCount },
    { label: 'Month', value: stats.monthCount },
    { label: 'Trade', value: stats.tradeCount },
    { label: 'Costing', value: stats.costingCount },
    { label: 'Finance', value: stats.financeCount },
  ];

  return (
      <div className="grid grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-6 gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl px-3 py-2 border border-[#E5E9F0] flex items-center justify-between gap-2 tabular-nums"
          >
            <span className="text-[11px] font-semibold text-[#5A6A80] truncate">
              {item.label}
            </span>
            <span className="text-sm font-extrabold font-mono text-[#101827]">
              {item.value}
            </span>
          </div>
        ))}
      </div>
      );
};
