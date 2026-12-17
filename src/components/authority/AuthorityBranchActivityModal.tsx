import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { ActivityLogEntry, PollutionReport } from '../../services/types';
import { OriginModal, OriginPoint } from '../ui/OriginModal';
import { PhotoTile } from '../ui/PhotoTile';

interface AuthorityBranchActivityModalProps {
  open: boolean;
  origin: OriginPoint | null;
  reports: PollutionReport[];
  logs: ActivityLogEntry[];
  onClose: () => void;
}

export const AuthorityBranchActivityModal: React.FC<AuthorityBranchActivityModalProps> = ({
  open,
  origin,
  reports,
  logs,
  onClose,
}) => {
  const activeOrCompleted = reports.filter(
    (r) => r.status === 'assigned' || r.status === 'in_progress' || r.status === 'resolved'
  );

  return (
    <OriginModal
      open={open}
      origin={origin}
      title="Branch Activity"
      subtitle="Acknowledged dispatches and verified cleanups with photos"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="space-y-3">
          <h3 className="font-display font-bold text-sm text-[#457B9D] dark:text-[#84A98C]">
            Cleanup Operations ({activeOrCompleted.length})
          </h3>
          {activeOrCompleted.map((report) => (
            <div
              key={report.id}
              className="p-3.5 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm truncate">
                  {report.title}
                </span>
                <span
                  className={`text-xs font-semibold inline-flex items-center gap-1 shrink-0 ${
                    report.status === 'resolved'
                      ? 'text-[#2A9D8F] dark:text-[#84A98C]'
                      : 'text-[#006D77] dark:text-[#CAD2C5]'
                  }`}
                >
                  {report.status === 'resolved' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {report.status === 'resolved'
                      ? 'Completed'
                      : report.status === 'in_progress'
                        ? 'Work Started'
                        : 'Acknowledged'}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <PhotoTile
                    src={report.beforeImage}
                    alt={`Before cleanup: ${report.title}`}
                    area="Before"
                    fallbackColor={report.beforeFallbackColor}
                    className="w-full h-24 rounded-xl"
                  />
                  <span className="block text-[11px] text-[#457B9D] dark:text-[#84A98C]">
                    Reported · {report.dateLabel}
                  </span>
                </div>
                <div className="space-y-1">
                  {report.afterImage ? (
                    <PhotoTile
                      src={report.afterImage}
                      alt={`After cleanup: ${report.title}`}
                      area="Cleaned"
                      fallbackColor={report.afterFallbackColor ?? '#2A9D8F'}
                      className="w-full h-24 rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-24 rounded-xl border border-dashed border-[#A8DADC] dark:border-[#52796F] flex items-center justify-center text-[11px] text-[#457B9D] dark:text-[#84A98C] px-2 text-center">
                      Awaiting live clean photo
                    </div>
                  )}
                  <span className="block text-[11px] text-[#457B9D] dark:text-[#84A98C]">
                    {report.assignedTeamName ?? 'Chennai Squad'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Dispatch Feed */}
        {logs.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-display font-bold text-sm text-[#457B9D] dark:text-[#84A98C]">
              Recent Dispatch Log
            </h3>
            <div className="rounded-2xl border divide-y bg-[#F1FAEE] border-[#A8DADC] divide-[#A8DADC]/60 dark:bg-[#354F52] dark:border-[#52796F] dark:divide-[#52796F]/60">
              {logs.slice(0, 6).map((log) => (
                <div key={log.id} className="px-3.5 py-2.5 text-xs">
                  <p className="font-semibold">{log.action}</p>
                  <p className="text-[#457B9D] dark:text-[#84A98C] mt-0.5">
                    {log.reportTitle} · {log.area} · {log.dateLabel}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </OriginModal>
  );
};
