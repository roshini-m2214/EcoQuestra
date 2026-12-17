import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Compass, MapPin } from 'lucide-react';
import {
  CHENNAI_AREAS,
  CHENNAI_SEARCH_PLACES,
  calculateDistanceMeters,
} from '../../services/chennaiLocations';
import { PollutionReport, ReportCategory } from '../../services/types';
import { OriginModal, OriginPoint } from '../ui/OriginModal';
import { PhotoTile } from '../ui/PhotoTile';
import { SeverityLabel } from '../ui/SeverityLabel';

interface AuthorityReportsModalProps {
  open: boolean;
  origin: OriginPoint | null;
  reports: PollutionReport[];
  onClose: () => void;
  onInspectReport: (report: PollutionReport, origin: OriginPoint) => void;
}

const CATEGORIES: ('All' | ReportCategory)[] = [
  'All',
  'Plastic Waste',
  'Drainage Block',
  'Garbage Overflow',
  'Roadside Debris',
  'Water Pollution',
];

export const AuthorityReportsModal: React.FC<AuthorityReportsModalProps> = ({
  open,
  origin,
  reports,
  onClose,
  onInspectReport,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ReportCategory>('All');
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('');
  const [nearbyPlaceLabel, setNearbyPlaceLabel] = useState('all');
  const [nearbyRadiusKm, setNearbyRadiusKm] = useState<number>(5);

  const nearbyPlace = useMemo(
    () => CHENNAI_SEARCH_PLACES.find((p) => p.label === nearbyPlaceLabel) ?? null,
    [nearbyPlaceLabel]
  );

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (selectedArea && r.area !== selectedArea) return false;
      if (dateFilter) {
        const reportDay = new Date(r.reportedAt).toISOString().slice(0, 10);
        if (reportDay !== dateFilter) return false;
      }
      if (nearbyPlace) {
        const distMeters = calculateDistanceMeters(
          nearbyPlace.lat,
          nearbyPlace.lng,
          r.lat,
          r.lng
        );
        if (distMeters > nearbyRadiusKm * 1000) return false;
      }
      return true;
    });
  }, [reports, selectedCategory, selectedArea, dateFilter, nearbyPlace, nearbyRadiusKm]);

  const areaCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const area of CHENNAI_AREAS) {
      map[area.name] = filteredReports.filter((r) => r.area === area.name).length;
    }
    return map;
  }, [filteredReports]);

  return (
    <OriginModal
      open={open}
      origin={origin}
      title={selectedArea ? `${selectedArea} Reports` : 'Chennai Area Reports'}
      subtitle={
        selectedArea
          ? 'Tap a report to open on map & dispatch'
          : 'Filter by category, date, or nearby Chennai landmarks'
      }
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Category TAP PILLS */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 ${
                selectedCategory === cat
                  ? 'bg-[#006D77] text-[#F1FAEE] dark:bg-[#52796F] shadow-sm'
                  : 'bg-[#F1FAEE] text-[#1D3557] border border-[#A8DADC] dark:bg-[#354F52] dark:text-[#CAD2C5] dark:border-[#52796F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Date & Nearby Places Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-[#F1FAEE] dark:bg-[#354F52] border border-[#A8DADC] dark:border-[#52796F]">
          <div>
            <label className="block text-[11px] font-semibold text-[#457B9D] dark:text-[#84A98C] mb-1">
              Filter by date
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#006D77] dark:text-[#84A98C]" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full min-h-[40px] pl-8 pr-2.5 rounded-xl border text-xs
                  bg-white border-[#A8DADC] text-[#1D3557]
                  dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#457B9D] dark:text-[#84A98C] mb-1">
              Nearby place
            </label>
            <div className="relative">
              <Compass className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#006D77] dark:text-[#84A98C]" />
              <select
                value={nearbyPlaceLabel}
                onChange={(e) => setNearbyPlaceLabel(e.target.value)}
                className="w-full min-h-[40px] pl-8 pr-2.5 rounded-xl border text-xs
                  bg-white border-[#A8DADC] text-[#1D3557]
                  dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
              >
                <option value="all">All Chennai places</option>
                {CHENNAI_SEARCH_PLACES.map((place) => (
                  <option key={place.label} value={place.label}>
                    Near {place.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#457B9D] dark:text-[#84A98C] mb-1">
              Search radius
            </label>
            <div className="flex items-center gap-1.5">
              <select
                value={nearbyRadiusKm}
                disabled={nearbyPlaceLabel === 'all'}
                onChange={(e) => setNearbyRadiusKm(Number(e.target.value))}
                className="flex-1 min-h-[40px] px-2.5 rounded-xl border text-xs disabled:opacity-50
                  bg-white border-[#A8DADC] text-[#1D3557]
                  dark:bg-[#2F3E46] dark:border-[#52796F] dark:text-[#CAD2C5]"
              >
                <option value={2}>Within 2 km</option>
                <option value={5}>Within 5 km</option>
                <option value={10}>Within 10 km</option>
              </select>
              {(dateFilter || nearbyPlaceLabel !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setDateFilter('');
                    setNearbyPlaceLabel('all');
                  }}
                  className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold bg-[#FFDDD2] text-[#1D3557] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Area Grid OR Area Reports List */}
        {!selectedArea ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CHENNAI_AREAS.map((area) => {
                const count = areaCounts[area.name] ?? 0;
                return (
                  <button
                    key={area.name}
                    type="button"
                    onClick={() => setSelectedArea(area.name)}
                    className="min-h-[76px] p-3.5 rounded-2xl border text-left transition-all cursor-pointer
                      bg-[#F1FAEE] border-[#A8DADC] hover:border-[#006D77]
                      dark:bg-[#354F52] dark:border-[#52796F] dark:hover:border-[#84A98C]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm truncate">
                        {area.name}
                      </span>
                      <span className="font-mono-tabular text-xs font-bold text-[#006D77] dark:text-[#84A98C]">
                        {count}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#457B9D] dark:text-[#84A98C] mt-1 truncate">
                      {area.ward}
                    </p>
                  </button>
                );
              })}
            </div>

            {filteredReports.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold text-[#457B9D] dark:text-[#84A98C] mb-2">
                  Matching reports ({filteredReports.length})
                </p>
                <div className="space-y-2">
                  {filteredReports.slice(0, 4).map((report) => (
                    <button
                      key={report.id}
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        onInspectReport(report, {
                          x: rect.left + rect.width / 2,
                          y: rect.top + rect.height / 2,
                        });
                      }}
                      className="w-full p-3 rounded-2xl border flex items-center gap-3 text-left transition-colors cursor-pointer
                        bg-[#F1FAEE] border-[#A8DADC] hover:bg-white
                        dark:bg-[#354F52] dark:border-[#52796F] dark:hover:bg-[#3B5659]"
                    >
                      <PhotoTile
                        src={report.beforeImage}
                        alt={report.title}
                        area={report.area}
                        fallbackColor={report.beforeFallbackColor}
                        className="w-16 h-16 rounded-xl shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display font-bold text-sm truncate">
                            {report.title}
                          </h4>
                          <SeverityLabel severity={report.severity} />
                        </div>
                        <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-0.5 truncate">
                          {report.area} · {report.dateLabel} · {report.timeLabel}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setSelectedArea(null)}
              className="min-h-[44px] px-3.5 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold cursor-pointer
                bg-[#F1FAEE] border-[#A8DADC] text-[#1D3557]
                dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Chennai Areas</span>
            </button>

            {filteredReports.length === 0 ? (
              <div className="py-10 text-center rounded-2xl border border-dashed border-[#A8DADC] dark:border-[#52796F]">
                <MapPin className="w-6 h-6 mx-auto text-[#457B9D] dark:text-[#84A98C] mb-2" />
                <p className="font-display font-semibold text-sm">
                  No reports found in {selectedArea} for these filters
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredReports.map((report) => (
                  <button
                    key={report.id}
                    type="button"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      onInspectReport(report, {
                        x: rect.left + rect.width / 2,
                        y: rect.top + rect.height / 2,
                      });
                    }}
                    className="w-full p-3.5 rounded-2xl border flex items-start gap-3.5 text-left transition-colors cursor-pointer
                      bg-[#F1FAEE] border-[#A8DADC] hover:bg-white
                      dark:bg-[#354F52] dark:border-[#52796F] dark:hover:bg-[#3B5659]"
                  >
                    <PhotoTile
                      src={report.beforeImage}
                      alt={report.title}
                      area={report.area}
                      fallbackColor={report.beforeFallbackColor}
                      className="w-20 h-20 rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display font-bold text-sm sm:text-base truncate">
                          {report.title}
                        </h4>
                        <SeverityLabel severity={report.severity} />
                      </div>
                      <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-0.5">
                        {report.dateLabel} · {report.timeLabel} · {report.dayLabel}
                      </p>
                      <p className="text-xs mt-1.5 line-clamp-2 opacity-90">
                        {report.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </OriginModal>
  );
};
