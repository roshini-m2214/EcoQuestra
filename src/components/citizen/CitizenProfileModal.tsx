import React, { useMemo } from 'react';
import { Award, MapPin, User } from 'lucide-react';
import { BASE_LEADERBOARD } from '../../services/mockData';
import { PollutionReport, UserSession } from '../../services/types';
import { NumberOdometer } from '../ui/NumberOdometer';
import { OriginModal, OriginPoint } from '../ui/OriginModal';

interface CitizenProfileModalProps {
  open: boolean;
  origin: OriginPoint | null;
  session: UserSession;
  reports: PollutionReport[];
  onClose: () => void;
}

export const CitizenProfileModal: React.FC<CitizenProfileModalProps> = ({
  open,
  origin,
  session,
  reports,
  onClose,
}) => {
  const { myPosts, myResolved, leaderboard } = useMemo(() => {
    const userReports = reports.filter((r) => r.citizenId === session.id);
    const baseUser = BASE_LEADERBOARD.find((b) => b.id === session.id);
    const extraPosts = Math.max(0, userReports.length - 3);
    const extraResolved = Math.max(
      0,
      userReports.filter((r) => r.status === 'resolved').length - 1
    );

    const list = BASE_LEADERBOARD.map((entry) =>
      entry.id === session.id
        ? {
            ...entry,
            name: session.name,
            area: session.area,
            posts: entry.posts + extraPosts,
            resolved: entry.resolved + extraResolved,
          }
        : entry
    );

    if (!baseUser) {
      list.push({
        id: session.id,
        name: session.name,
        area: session.area,
        posts: userReports.length,
        resolved: userReports.filter((r) => r.status === 'resolved').length,
      });
    }

    list.sort((a, b) => b.posts - a.posts);
    const me = list.find((l) => l.id === session.id);
    return {
      myPosts: me?.posts ?? userReports.length,
      myResolved: me?.resolved ?? 0,
      leaderboard: list,
    };
  }, [reports, session]);

  return (
    <OriginModal
      open={open}
      origin={origin}
      title="Citizen Profile & Leaderboard"
      subtitle="Chennai-wide rankings by verified pollution posts"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-6">
        {/* Personal Info Summary */}
        <div className="p-4 sm:p-5 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#006D77] dark:bg-[#52796F] text-white flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-bold truncate">{session.name}</h3>
              <p className="text-xs text-[#457B9D] dark:text-[#84A98C] inline-flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>{session.area}, Chennai</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-[#A8DADC]/70 dark:border-[#52796F]/70">
            <div>
              <p className="text-xs text-[#457B9D] dark:text-[#84A98C]">Total Posts</p>
              <div className="text-2xl font-bold text-[#006D77] dark:text-[#84A98C] mt-0.5">
                <NumberOdometer value={myPosts} />
              </div>
            </div>
            <div>
              <p className="text-xs text-[#457B9D] dark:text-[#84A98C]">Cleaned Spots</p>
              <div className="text-2xl font-bold text-[#2A9D8F] dark:text-[#CAD2C5] mt-0.5">
                <NumberOdometer value={myResolved} />
              </div>
            </div>
          </div>
        </div>

        {/* Chennai-wide Leaderboard */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-base inline-flex items-center gap-2">
              <Award className="w-4 h-4 text-[#E29578]" />
              <span>Chennai Leaderboard</span>
            </h4>
            <span className="text-xs text-[#457B9D] dark:text-[#84A98C]">
              Ranked by posts
            </span>
          </div>

          <div className="rounded-2xl border overflow-hidden bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] divide-y divide-[#A8DADC]/60 dark:divide-[#52796F]/60">
            {leaderboard.map((entry, idx) => {
              const isMe = entry.id === session.id;
              return (
                <div
                  key={entry.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 ${
                    isMe ? 'bg-[#FFDDD2]/55 dark:bg-[#52796F]/35' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-xl font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-[#E29578] text-[#1D3557]'
                          : 'bg-[#EDF6F9] text-[#1D3557] dark:bg-[#2F3E46] dark:text-[#CAD2C5]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {entry.name} {isMe ? '(You)' : ''}
                      </p>
                      <p className="text-xs text-[#457B9D] dark:text-[#84A98C] truncate">
                        {entry.area} · {entry.resolved} cleared
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-bold text-[#006D77] dark:text-[#84A98C]">
                      <NumberOdometer value={entry.posts} />
                    </div>
                    <span className="text-[11px] text-[#457B9D] dark:text-[#84A98C]">
                      posts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </OriginModal>
  );
};
