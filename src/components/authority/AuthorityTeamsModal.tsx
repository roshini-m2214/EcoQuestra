import React from 'react';
import { Bell, Bot, Send, Users } from 'lucide-react';
import { AuthorityTeam, PollutionReport } from '../../services/types';
import { OriginModal, OriginPoint } from '../ui/OriginModal';

interface AuthorityTeamsModalProps {
  open: boolean;
  origin: OriginPoint | null;
  teams: AuthorityTeam[];
  reports: PollutionReport[];
  onClose: () => void;
  onAssignTeam: (teamId: string, mode: 'manual' | 'ai_auto') => void;
}

export const AuthorityTeamsModal: React.FC<AuthorityTeamsModalProps> = ({
  open,
  origin,
  teams,
  reports,
  onClose,
  onAssignTeam,
}) => {
  return (
    <OriginModal
      open={open}
      origin={origin}
      title="Corporation Field Teams"
      subtitle="Assign area reports as in-app alerts · AI auto-triage & manual dispatch"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        {teams.map((team) => {
          const areaPendingCount = reports.filter(
            (r) => r.area === team.area && r.status !== 'resolved'
          ).length;

          return (
            <div
              key={team.id}
              className="p-4 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#006D77] dark:text-[#84A98C] shrink-0" />
                    <h3 className="font-display font-bold text-base truncate">
                      {team.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-1">
                    {team.area} · {team.zone} · Lead: {team.supervisor} ({team.membersCount} crew)
                  </p>
                  <p className="text-xs font-medium mt-1 text-[#1D3557] dark:text-[#CAD2C5]">
                    {areaPendingCount} active area report{areaPendingCount === 1 ? '' : 's'} ·{' '}
                    {team.dispatchedCount} total dispatches
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAssignTeam(team.id, 'ai_auto')}
                    title="Trigger mock AI automatic alert"
                    className="min-h-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5
                      border-[#A8DADC] bg-white text-[#1D3557] hover:bg-[#FFDDD2]/45
                      dark:border-[#52796F] dark:bg-[#2F3E46] dark:text-[#CAD2C5] cursor-pointer"
                  >
                    <Bot className="w-4 h-4 text-[#006D77] dark:text-[#84A98C]" />
                    <span>AI Alert</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAssignTeam(team.id, 'manual')}
                    className="min-h-[44px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5
                      bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE]
                      dark:bg-[#52796F] dark:hover:bg-[#659185] cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Assign</span>
                  </button>
                </div>
              </div>

              {/* Explicit AI automatic vs Manual alert label below */}
              <div className="pt-2.5 border-t border-[#A8DADC]/60 dark:border-[#52796F]/60 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#006D77] dark:text-[#84A98C]">
                  {team.lastAlertMode === 'ai_auto' ? (
                    <>
                      <Bot className="w-3.5 h-3.5" />
                      <span>AI automatic alert sent</span>
                    </>
                  ) : team.lastAlertMode === 'manual' ? (
                    <>
                      <Bell className="w-3.5 h-3.5" />
                      <span>Manual alert given</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-3.5 h-3.5 opacity-60" />
                      <span className="text-[#457B9D] dark:text-[#84A98C]">
                        Awaiting dispatch
                      </span>
                    </>
                  )}
                </span>
                {team.lastAlertAt && (
                  <span className="font-mono-tabular text-[11px] text-[#457B9D] dark:text-[#84A98C]">
                    {new Date(team.lastAlertAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </OriginModal>
  );
};
