import React, { useMemo, useState } from 'react';
import { Calendar, Download, FileSpreadsheet, FileText } from 'lucide-react';
import {
  exportReportsToExcel,
  exportReportsToPdf,
  exportReportsToWord,
  formatMonthLabel,
  getMonthKey,
} from '../../services/exportService';
import { PollutionReport } from '../../services/types';
import { OriginModal, OriginPoint } from '../ui/OriginModal';
import { PhotoTile } from '../ui/PhotoTile';
import { SeverityLabel } from '../ui/SeverityLabel';

interface HistoryModalProps {
  open: boolean;
  origin: OriginPoint | null;
  reports: PollutionReport[];
  onClose: () => void;
  onExportComplete?: (format: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  open,
  origin,
  reports,
  onClose,
  onExportComplete,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    reports.forEach((r) => keys.add(getMonthKey(r.reportedAt)));
    return ['all', ...Array.from(keys).sort((a, b) => b.localeCompare(a))];
  }, [reports]);

  const filtered = useMemo(() => {
    const list =
      selectedMonth === 'all'
        ? reports
        : reports.filter((r) => getMonthKey(r.reportedAt) === selectedMonth);
    return [...list].sort(
      (a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
    );
  }, [reports, selectedMonth]);

  const monthLabel = formatMonthLabel(selectedMonth);

  return (
    <OriginModal
      open={open}
      origin={origin}
      title="Chennai Civic History"
      subtitle="All uploads and cleanup actions · Resolved photos stay archived after 24h"
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Month Filter & Download Controls */}
        <div className="p-3.5 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#006D77] dark:text-[#84A98C] shrink-0" />
            <label htmlFor="history-month-select" className="text-xs font-semibold">
              Month:
            </label>
            <select
              id="history-month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border text-xs font-semibold
                bg-white border-[#A8DADC] text-[#1D3557]
                dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
            >
              {monthOptions.map((key) => (
                <option key={key} value={key}>
                  {formatMonthLabel(key)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={async () => {
                await exportReportsToExcel(filtered, monthLabel);
                onExportComplete?.('Excel (.xlsx)');
              }}
              className="min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50
                bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE]
                dark:bg-[#52796F] dark:hover:bg-[#659185] cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Excel</span>
            </button>

            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => {
                exportReportsToWord(filtered, monthLabel);
                onExportComplete?.('Word (.doc)');
              }}
              className="min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50
                border border-[#A8DADC] bg-white text-[#1D3557] hover:bg-[#FFDDD2]/40
                dark:border-[#52796F] dark:bg-[#2F3E46] dark:text-[#CAD2C5] cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Word</span>
            </button>

            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={async () => {
                await exportReportsToPdf(filtered, monthLabel);
                onExportComplete?.('PDF (.pdf)');
              }}
              className="min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50
                border border-[#A8DADC] bg-white text-[#1D3557] hover:bg-[#FFDDD2]/40
                dark:border-[#52796F] dark:bg-[#2F3E46] dark:text-[#CAD2C5] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>PDF</span>
            </button>
          </div>
        </div>

        {/* History Timeline List */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-[#A8DADC] dark:border-[#52796F]">
            <p className="font-display font-semibold text-sm">
              No records found for {monthLabel}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <div
                key={r.id}
                className="p-3.5 sm:p-4 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] flex flex-col sm:flex-row gap-3.5"
              >
                <div className="flex gap-2 shrink-0">
                  <PhotoTile
                    src={r.beforeImage}
                    alt={r.title}
                    area={r.area}
                    fallbackColor={r.beforeFallbackColor}
                    className="w-20 h-20 rounded-xl"
                  />
                  {r.afterImage && (
                    <PhotoTile
                      src={r.afterImage}
                      alt={`Cleaned ${r.title}`}
                      area="Cleaned"
                      fallbackColor={r.afterFallbackColor ?? '#2A9D8F'}
                      className="w-20 h-20 rounded-xl"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display font-bold text-sm sm:text-base truncate">
                      {r.title}
                    </h4>
                    <SeverityLabel severity={r.severity} />
                  </div>
                  <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-0.5">
                    {r.area} · {r.category} · {r.dateLabel}, {r.timeLabel} ({r.dayLabel})
                  </p>
                  <p className="text-xs mt-1.5 opacity-90">{r.description}</p>
                  <div className="mt-2 pt-2 border-t border-[#A8DADC]/50 dark:border-[#52796F]/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>
                      Citizen: <strong>{r.citizenName}</strong>
                    </span>
                    <span className="font-semibold text-[#006D77] dark:text-[#84A98C]">
                      {r.status === 'resolved'
                        ? `Resolved${r.assignedTeamName ? ` by ${r.assignedTeamName}` : ''}`
                        : r.status === 'in_progress'
                          ? `In Progress (${r.assignedTeamName ?? 'Team'})`
                          : r.status === 'assigned'
                            ? `Assigned (${r.assignedTeamName ?? 'Team'})`
                            : 'Pending Dispatch'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </OriginModal>
  );
};
