import React, { useState } from 'react';
import { Calendar, Camera, Clock, MapPin, Play } from 'lucide-react';
import { PollutionReport, UserRole } from '../../services/types';
import { LiveCameraModal } from '../camera/LiveCameraModal';
import { OriginModal, OriginPoint } from '../ui/OriginModal';
import { PhotoTile } from '../ui/PhotoTile';
import { SeverityLabel } from '../ui/SeverityLabel';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface ReportDetailModalProps {
  report: PollutionReport | null;
  origin: OriginPoint | null;
  role: UserRole;
  onClose: () => void;
  onStartWork: (reportId: string) => void;
  onCompleteWithCleanPhoto: (reportId: string, cleanImageUrl: string) => void;
}

export const ReportDetailModal: React.FC<ReportDetailModalProps> = ({
  report,
  origin,
  role,
  onClose,
  onStartWork,
  onCompleteWithCleanPhoto,
}) => {
  const [capturingClean, setCapturingClean] = useState(false);

  if (!report) return null;

  const isResolved = report.status === 'resolved' && Boolean(report.afterImage);

  return (
    <OriginModal
      open={Boolean(report)}
      origin={origin}
      title={report.title}
      subtitle={`${report.area} · ${report.category}`}
      onClose={() => {
        setCapturingClean(false);
        onClose();
      }}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {/* Status & Severity Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <SeverityLabel severity={report.severity} />
            <span aria-hidden="true" className="text-[#A8DADC] dark:text-[#52796F]">
              ·
            </span>
            <span className="font-semibold text-[#1D3557] dark:text-[#CAD2C5]">
              {report.status === 'reported'
                ? 'Reported'
                : report.status === 'assigned'
                  ? 'Assigned to Squad'
                  : report.status === 'in_progress'
                    ? 'Cleanup In Progress'
                    : 'Resolved'}
            </span>
          </div>
          <span className="font-mono-tabular text-[#457B9D] dark:text-[#84A98C]">
            {report.id}
          </span>
        </div>

        {/* Media View: Live Camera (Authority upload clean photo) OR Before/After Slider OR Report Photo */}
        {capturingClean ? (
          <LiveCameraModal
            mode="authority_clean"
            areaLabel={report.area}
            onCancel={() => setCapturingClean(false)}
            onCapture={(cleanUrl) => {
              setCapturingClean(false);
              onCompleteWithCleanPhoto(report.id, cleanUrl);
            }}
          />
        ) : isResolved ? (
          <BeforeAfterSlider
            beforeSrc={report.beforeImage}
            afterSrc={report.afterImage}
            beforeFallbackColor={report.beforeFallbackColor}
            afterFallbackColor={report.afterFallbackColor}
            area={report.area}
          />
        ) : (
          <PhotoTile
            src={report.beforeImage}
            alt={report.title}
            area={report.area}
            fallbackColor={report.beforeFallbackColor}
            className="w-full h-56 sm:h-64 rounded-2xl border border-[#A8DADC] dark:border-[#52796F]"
            showAreaCaption
          />
        )}

        {/* Description */}
        <p className="text-sm sm:text-base leading-relaxed text-[#1D3557] dark:text-[#CAD2C5]">
          {report.description}
        </p>

        {/* Location & Saved Timestamp Details */}
        <div className="p-3.5 rounded-2xl bg-[#F1FAEE] dark:bg-[#354F52] border border-[#A8DADC]/70 dark:border-[#52796F]/70 space-y-2 text-xs text-[#457B9D] dark:text-[#84A98C]">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#006D77] dark:text-[#84A98C] shrink-0 mt-0.5" />
            <span>{report.address}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {report.dateLabel} ({report.dayLabel})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {report.timeLabel}
            </span>
          </div>
          {report.assignedTeamName && (
            <div className="pt-1 border-t border-[#A8DADC]/50 dark:border-[#52796F]/50 font-medium text-[#1D3557] dark:text-[#CAD2C5]">
              Squad: {report.assignedTeamName}
              {report.alertMode === 'ai_auto'
                ? ' · AI automatic alert sent'
                : report.alertMode === 'manual'
                  ? ' · Manual alert given'
                  : ''}
            </div>
          )}
        </div>

        {/* Authority Action Flow: Start work -> Upload clean photo (live camera only) */}
        {role === 'authority' && !capturingClean && (
          <div className="pt-1">
            {(report.status === 'reported' || report.status === 'assigned') && (
              <button
                type="button"
                onClick={() => onStartWork(report.id)}
                className="w-full min-h-[48px] rounded-2xl font-display font-bold text-base inline-flex items-center justify-center gap-2
                  bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE]
                  dark:bg-[#52796F] dark:hover:bg-[#659185] transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start work</span>
              </button>
            )}

            {report.status === 'in_progress' && (
              <button
                type="button"
                onClick={() => setCapturingClean(true)}
                className="w-full min-h-[48px] rounded-2xl font-display font-bold text-base inline-flex items-center justify-center gap-2
                  bg-[#2A9D8F] hover:bg-[#238579] text-white
                  dark:bg-[#84A98C] dark:hover:bg-[#709678] dark:text-[#1D3557] transition-colors cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                <span>Upload clean photo</span>
              </button>
            )}
          </div>
        )}
      </div>
    </OriginModal>
  );
};
