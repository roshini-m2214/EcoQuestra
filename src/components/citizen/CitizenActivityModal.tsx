import React, { useState } from 'react';
import { Check, Lock, Pencil, Trash2, X } from 'lucide-react';
import { PollutionReport, ReportCategory, SeverityLevel, UserSession } from '../../services/types';
import { OriginModal, OriginPoint } from '../ui/OriginModal';
import { PhotoTile } from '../ui/PhotoTile';
import { SeverityLabel } from '../ui/SeverityLabel';

interface CitizenActivityModalProps {
  open: boolean;
  origin: OriginPoint | null;
  session: UserSession;
  reports: PollutionReport[];
  onClose: () => void;
  onEditReport: (
    id: string,
    updates: { description: string; category: ReportCategory; severity: SeverityLevel }
  ) => void;
  onDeleteReport: (id: string) => void;
}

type ActivityTab = 'all' | 'pending' | 'in_progress' | 'resolved';

const CATEGORIES: ReportCategory[] = [
  'Plastic Waste',
  'Drainage Block',
  'Garbage Overflow',
  'Roadside Debris',
  'Water Pollution',
];

export const CitizenActivityModal: React.FC<CitizenActivityModalProps> = ({
  open,
  origin,
  session,
  reports,
  onClose,
  onEditReport,
  onDeleteReport,
}) => {
  const [tab, setTab] = useState<ActivityTab>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editCat, setEditCat] = useState<ReportCategory>('Plastic Waste');
  const [editSev, setEditSev] = useState<SeverityLevel>('moderate');
  const [collapsingIds, setCollapsingIds] = useState<Record<string, boolean>>({});
  const [swipeOffsets, setSwipeOffsets] = useState<Record<string, number>>({});
  const [dragStartX, setDragStartX] = useState<Record<string, number>>({});

  const myReports = reports.filter((r) => r.citizenId === session.id);

  const filtered = myReports.filter((r) => {
    if (tab === 'pending') return r.status === 'reported' || r.status === 'assigned';
    if (tab === 'in_progress') return r.status === 'in_progress';
    if (tab === 'resolved') return r.status === 'resolved';
    return true;
  });

  const startEdit = (report: PollutionReport) => {
    setEditingId(report.id);
    setEditDesc(report.description);
    setEditCat(report.category);
    setEditSev(report.severity);
    setSwipeOffsets((prev) => ({ ...prev, [report.id]: 0 }));
  };

  const handleSaveEdit = (id: string) => {
    onEditReport(id, {
      description: editDesc.trim(),
      category: editCat,
      severity: editSev,
    });
    setEditingId(null);
  };

  const triggerDeleteCollapse = (report: PollutionReport) => {
    const workStarted = report.status === 'in_progress' || report.status === 'resolved';
    if (workStarted) return;

    setCollapsingIds((prev) => ({ ...prev, [report.id]: true }));
    window.setTimeout(() => {
      onDeleteReport(report.id);
      setCollapsingIds((prev) => {
        const next = { ...prev };
        delete next[report.id];
        return next;
      });
    }, 260);
  };

  const tabs: { key: ActivityTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
  ];

  return (
    <OriginModal
      open={open}
      origin={origin}
      title="My Activity"
      subtitle="Swipe left or use buttons to edit or delete · Photo is locked"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* TAP PILL Tabs */}
        <div
          role="tablist"
          aria-label="Filter my reports"
          className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#F1FAEE] dark:bg-[#354F52] border border-[#A8DADC] dark:border-[#52796F] overflow-x-auto"
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`min-h-[44px] flex-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                tab === t.key
                  ? 'bg-[#006D77] text-[#F1FAEE] dark:bg-[#52796F] shadow-sm'
                  : 'text-[#457B9D] hover:text-[#1D3557] dark:text-[#CAD2C5]/75 dark:hover:text-[#CAD2C5]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-dashed border-[#A8DADC] dark:border-[#52796F]">
            <p className="font-display font-semibold text-base">No reports in this tab</p>
            <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-1">
              Use Upload Image in the menu to pin a new Chennai report.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((report) => {
              const workStarted =
                report.status === 'in_progress' || report.status === 'resolved';
              const isCollapsing = Boolean(collapsingIds[report.id]);
              const offset = swipeOffsets[report.id] ?? 0;

              return (
                <div
                  key={report.id}
                  style={{
                    maxHeight: isCollapsing ? '0px' : '460px',
                    opacity: isCollapsing ? 0 : 1,
                    transform: isCollapsing ? 'scale(0.95)' : 'scale(1)',
                  }}
                  className="relative overflow-hidden rounded-2xl transition-all duration-250 ease-out"
                >
                  {/* Swipe Revealed Action Tray */}
                  <div className="absolute inset-y-0 right-0 flex items-center gap-1.5 pr-3 bg-[#FFDDD2] dark:bg-[#2F3E46]">
                    <button
                      type="button"
                      onClick={() => startEdit(report)}
                      className="min-w-[48px] min-h-[48px] px-3 rounded-xl bg-[#006D77] text-white text-xs font-semibold flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={workStarted}
                      onClick={() => triggerDeleteCollapse(report)}
                      className={`min-w-[48px] min-h-[48px] px-3 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-0.5 ${
                        workStarted
                          ? 'bg-slate-300 text-slate-500 cursor-not-allowed dark:bg-[#354F52] dark:text-[#84A98C]/50'
                          : 'bg-[#E63946] text-white cursor-pointer'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{workStarted ? 'Locked' : 'Delete'}</span>
                    </button>
                  </div>

                  {/* Foreground Draggable Report Card */}
                  <div
                    onPointerDown={(e) => {
                      if (editingId === report.id) return;
                      setDragStartX((prev) => ({ ...prev, [report.id]: e.clientX }));
                    }}
                    onPointerMove={(e) => {
                      if (editingId === report.id) return;
                      const startX = dragStartX[report.id];
                      if (startX === undefined || e.buttons !== 1) return;
                      const delta = e.clientX - startX;
                      if (delta < 0) {
                        setSwipeOffsets((prev) => ({
                          ...prev,
                          [report.id]: Math.max(-132, delta),
                        }));
                      } else if (delta > 12) {
                        setSwipeOffsets((prev) => ({ ...prev, [report.id]: 0 }));
                      }
                    }}
                    onPointerUp={() => {
                      setDragStartX((prev) => {
                        const next = { ...prev };
                        delete next[report.id];
                        return next;
                      });
                      setSwipeOffsets((prev) => ({
                        ...prev,
                        [report.id]: (prev[report.id] ?? 0) < -55 ? -128 : 0,
                      }));
                    }}
                    style={{
                      transform: `translate3d(${offset}px, 0, 0)`,
                    }}
                    className="relative z-10 p-3.5 sm:p-4 rounded-2xl border bg-[#F1FAEE] border-[#A8DADC] dark:bg-[#354F52] dark:border-[#52796F] transition-transform duration-200 touch-pan-y"
                  >
                    <div className="flex gap-3.5 items-start">
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0">
                        <PhotoTile
                          src={report.beforeImage}
                          alt={report.title}
                          area={report.area}
                          fallbackColor={report.beforeFallbackColor}
                          className="w-full h-full"
                        />
                        <span
                          title="Original photo cannot be replaced"
                          className="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-[#1D3557]/80 text-white flex items-center justify-center"
                        >
                          <Lock className="w-3 h-3" />
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display font-bold text-sm sm:text-base truncate">
                            {report.title}
                          </h3>
                          <SeverityLabel severity={report.severity} />
                        </div>

                        <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-0.5">
                          {report.area} · {report.dateLabel} · {report.timeLabel} ({report.dayLabel})
                        </p>

                        {editingId === report.id ? (
                          <div className="mt-3 space-y-2.5">
                            <p className="text-[11px] font-medium text-[#006D77] dark:text-[#84A98C] inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Original photo cannot be replaced
                            </p>
                            <textarea
                              rows={2}
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              className="w-full p-2.5 rounded-xl border text-xs bg-white border-[#A8DADC] text-[#1D3557] dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={editCat}
                                onChange={(e) => setEditCat(e.target.value as ReportCategory)}
                                className="min-h-[40px] px-2.5 rounded-xl border text-xs bg-white border-[#A8DADC] dark:bg-[#2F3E46] dark:border-[#52796F]"
                              >
                                {CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={editSev}
                                onChange={(e) => setEditSev(e.target.value as SeverityLevel)}
                                className="min-h-[40px] px-2.5 rounded-xl border text-xs bg-white border-[#A8DADC] dark:bg-[#2F3E46] dark:border-[#52796F]"
                              >
                                <option value="critical">Critical</option>
                                <option value="moderate">Moderate</option>
                                <option value="low">Low</option>
                              </select>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(report.id)}
                                className="min-h-[44px] px-4 rounded-xl bg-[#006D77] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Check className="w-4 h-4" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="min-h-[44px] px-4 rounded-xl border border-[#A8DADC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-xs sm:text-sm mt-1.5 line-clamp-2 text-[#1D3557]/90 dark:text-[#CAD2C5]/90">
                              {report.description}
                            </p>

                            {/* Explicit Accessible Action Buttons + Status */}
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#006D77] dark:text-[#84A98C]">
                                {report.status === 'reported'
                                  ? 'Status: Reported'
                                  : report.status === 'assigned'
                                    ? 'Status: Assigned'
                                    : report.status === 'in_progress'
                                      ? 'Work started — delete locked'
                                      : 'Resolved — delete locked'}
                              </span>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEdit(report)}
                                  className="min-h-[44px] px-3 rounded-xl border border-[#A8DADC] dark:border-[#52796F] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white dark:hover:bg-[#2F3E46] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={workStarted}
                                  onClick={() => triggerDeleteCollapse(report)}
                                  title={
                                    workStarted
                                      ? 'Cannot delete once work has started'
                                      : 'Delete report'
                                  }
                                  className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                                    workStarted
                                      ? 'border border-[#A8DADC]/50 text-[#457B9D]/50 cursor-not-allowed dark:border-[#52796F]/40'
                                      : 'bg-[#E63946]/10 text-[#E63946] hover:bg-[#E63946] hover:text-white cursor-pointer'
                                  }`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </OriginModal>
  );
};
