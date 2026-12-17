import React from 'react';
import { Building2, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { CHENNAI_AREAS } from '../../services/chennaiLocations';
import { AuthorityTeam, PollutionReport, UserSession } from '../../services/types';
import { NumberOdometer } from '../ui/NumberOdometer';
import { OriginModal, OriginPoint } from '../ui/OriginModal';

interface AuthorityBranchInfoModalProps {
  open: boolean;
  origin: OriginPoint | null;
  session: UserSession;
  reports: PollutionReport[];
  teams: AuthorityTeam[];
  onClose: () => void;
}

export const AuthorityBranchInfoModal: React.FC<AuthorityBranchInfoModalProps> = ({
  open,
  origin,
  session,
  reports,
  teams,
  onClose,
}) => {
  const resolved = reports.filter((r) => r.status === 'resolved').length;
  const active = reports.filter((r) => r.status !== 'resolved').length;

  return (
    <OriginModal
      open={open}
      origin={origin}
      title="Branch Info"
      subtitle="Greater Chennai Corporation Sanitation Operations"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <div className="p-4 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#006D77] dark:bg-[#52796F] text-white flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base">
                {session.branchName ?? 'Perambur Corporation Team'}
              </h3>
              <p className="text-xs text-[#457B9D] dark:text-[#84A98C]">
                Officer: {session.name} · Badge {session.badgeId ?? 'GCC-OPS-204'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#A8DADC]/60 dark:border-[#52796F]/60 text-center">
            <div>
              <div className="text-xl font-bold text-[#006D77] dark:text-[#84A98C]">
                <NumberOdometer value={teams.length} />
              </div>
              <span className="text-[11px] text-[#457B9D] dark:text-[#84A98C]">Squads</span>
            </div>
            <div>
              <div className="text-xl font-bold text-[#E29578]">
                <NumberOdometer value={active} />
              </div>
              <span className="text-[11px] text-[#457B9D] dark:text-[#84A98C]">Open</span>
            </div>
            <div>
              <div className="text-xl font-bold text-[#2A9D8F] dark:text-[#CAD2C5]">
                <NumberOdometer value={resolved} />
              </div>
              <span className="text-[11px] text-[#457B9D] dark:text-[#84A98C]">Cleared</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#006D77] dark:text-[#84A98C]" />
            <span>24h Map Auto-Archive Policy Active</span>
          </div>
          <p className="text-[#457B9D] dark:text-[#84A98C] leading-relaxed">
            Verified cleanups remain highlighted on the live Chennai map for 24 hours with a Before/After swipe comparison before moving exclusively to History archives.
          </p>
          <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-[#1D3557] dark:text-[#CAD2C5]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#006D77] dark:text-[#84A98C]" />
              Ripon Building HQ, Chennai 600003
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#006D77] dark:text-[#84A98C]" />
              Helpline 1913
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#457B9D] dark:text-[#84A98C] mb-2">
            Active Chennai Coverage ({CHENNAI_AREAS.length} Areas)
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {CHENNAI_AREAS.map((area) => (
              <div
                key={area.name}
                className="px-3 py-2 rounded-xl border border-[#A8DADC]/70 dark:border-[#52796F]/70 bg-[#F1FAEE]/70 dark:bg-[#354F52]/70"
              >
                <span className="font-semibold block truncate">{area.name}</span>
                <span className="text-[11px] text-[#457B9D] dark:text-[#84A98C]">
                  {area.ward}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </OriginModal>
  );
};
