import React, { useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  Activity,
  Building2,
  Camera,
  ClipboardList,
  History,
  LogOut,
  Menu,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  CHENNAI_BOUNDS,
  CHENNAI_CENTER,
  CHENNAI_SEARCH_PLACES,
  SearchPlace,
} from '../../services/chennaiLocations';
import { isReportVisibleOnMap } from '../../services/storageService';
import {
  ActivityLogEntry,
  AuthorityTeam,
  PollutionReport,
  ReportCategory,
  SeverityLevel,
  UserSession,
} from '../../services/types';
import { AuthorityBranchActivityModal } from '../authority/AuthorityBranchActivityModal';
import { AuthorityBranchInfoModal } from '../authority/AuthorityBranchInfoModal';
import { AuthorityReportsModal } from '../authority/AuthorityReportsModal';
import { AuthorityTeamsModal } from '../authority/AuthorityTeamsModal';
import { CitizenActivityModal } from '../citizen/CitizenActivityModal';
import { CitizenChatbot } from '../citizen/CitizenChatbot';
import { CitizenProfileModal } from '../citizen/CitizenProfileModal';
import { CitizenUploadModal } from '../citizen/CitizenUploadModal';
import { HistoryModal } from '../shared/HistoryModal';
import { OriginPoint } from '../ui/OriginModal';
import { resolveChennaiAsset } from '../ui/PhotoTile';
import { SquashThemeToggle } from '../ui/SquashThemeToggle';
import { ReportDetailModal } from './ReportDetailModal';

interface ChennaiMapWorkspaceProps {
  session: UserSession;
  theme: 'light' | 'dark';
  onToggleTheme: (origin: { x: number; y: number }) => void;
  reports: PollutionReport[];
  teams: AuthorityTeam[];
  logs: ActivityLogEntry[];
  onAddReport: (report: PollutionReport) => void;
  onEditReport: (
    id: string,
    updates: { description: string; category: ReportCategory; severity: SeverityLevel }
  ) => void;
  onDeleteReport: (id: string) => void;
  onStartWork: (reportId: string) => void;
  onCompleteClean: (reportId: string, cleanImageUrl: string) => void;
  onAssignTeam: (teamId: string, mode: 'manual' | 'ai_auto') => void;
  onNotify: (title: string, description?: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
  onLogout: () => void;
}

type ActiveModalKey =
  | null
  | 'upload'
  | 'my_activity'
  | 'history'
  | 'profile'
  | 'auth_reports'
  | 'auth_teams'
  | 'auth_branch_activity'
  | 'auth_branch_info';

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function createPhotoMarkerIcon(report: PollutionReport): L.DivIcon {
  const ringColor =
    report.severity === 'critical'
      ? '#E63946'
      : report.severity === 'moderate'
        ? '#E29578'
        : '#2A9D8F';

  const sevLabel =
    report.severity === 'critical'
      ? 'Critical'
      : report.severity === 'moderate'
        ? 'Moderate'
        : 'Low';

  const resolvedBadge =
    report.status === 'resolved'
      ? `<span style="position:absolute;top:-5px;right:-5px;width:18px;height:18px;border-radius:9999px;background:#2A9D8F;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;">✓</span>`
      : '';

  const resolvedPhoto = resolveChennaiAsset(report.afterImage ?? report.beforeImage ?? '') ?? '';
  const imgSrc = escapeAttr(resolvedPhoto);
  const fallbackColor = escapeAttr(report.beforeFallbackColor || '#006D77');
  const safeArea = escapeAttr(report.area);

  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;transform:translate3d(0,0,0);">
      <div style="position:relative;width:46px;height:46px;border-radius:14px;padding:2.5px;background:${ringColor};box-shadow:0 6px 16px rgba(29,53,87,0.34);">
        <div style="width:100%;height:100%;border-radius:11px;overflow:hidden;background:${fallbackColor};display:flex;align-items:center;justify-content:center;color:#F1FAEE;font-size:10px;font-weight:700;">
          ${
            imgSrc
              ? `<img src="${imgSrc}" alt="${safeArea}" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none'" />`
              : `<span>${safeArea.slice(0, 3)}</span>`
          }
        </div>
        ${resolvedBadge}
      </div>
      <span style="margin-top:3px;padding:1px 6px;border-radius:6px;background:${ringColor};color:#FFFFFF;font-size:10px;font-weight:700;line-height:1.25;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.28);">
        ${sevLabel}
      </span>
    </div>
  `;

  return L.divIcon({
    className: 'eq-photo-marker',
    html,
    iconSize: [58, 66],
    iconAnchor: [29, 44],
  });
}

function MapFlyController({ target }: { target: { lat: number; lng: number; zoom: number; ts: number } | null }) {
  const map = useMap();
  const lastTsRef = useRef<number>(0);

  if (target && target.ts !== lastTsRef.current) {
    lastTsRef.current = target.ts;
    map.flyTo([target.lat, target.lng], target.zoom, { duration: 1.05 });
  }
  return null;
}

export const ChennaiMapWorkspace: React.FC<ChennaiMapWorkspaceProps> = ({
  session,
  theme,
  onToggleTheme,
  reports,
  teams,
  logs,
  onAddReport,
  onEditReport,
  onDeleteReport,
  onStartWork,
  onCompleteClean,
  onAssignTeam,
  onNotify,
  onLogout,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuOrigin, setMenuOrigin] = useState<OriginPoint>({ x: 32, y: 32 });
  const [activeModal, setActiveModal] = useState<ActiveModalKey>(null);
  const [modalOrigin, setModalOrigin] = useState<OriginPoint | null>(null);

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [reportOrigin, setReportOrigin] = useState<OriginPoint | null>(null);

  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
    zoom: number;
    ts: number;
  } | null>(null);

  const visibleMapReports = useMemo(
    () => reports.filter((r) => isReportVisibleOnMap(r)),
    [reports]
  );

  const markerIconsById = useMemo(() => {
    const map: Record<string, L.DivIcon> = {};
    for (const report of visibleMapReports) {
      map[report.id] = createPhotoMarkerIcon(report);
    }
    return map;
  }, [visibleMapReports]);

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? null,
    [reports, selectedReportId]
  );

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CHENNAI_SEARCH_PLACES.slice(0, 6);
    return CHENNAI_SEARCH_PLACES.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const flyToPlace = (place: SearchPlace) => {
    setFlyTarget({ lat: place.lat, lng: place.lng, zoom: 15, ts: Date.now() });
    setSearchQuery(place.label);
    setSearchExpanded(false);
    onNotify(`Focused on ${place.label}`, place.subtitle, 'info');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const match = CHENNAI_SEARCH_PLACES.find(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
    if (match) {
      flyToPlace(match);
    } else {
      onNotify(
        'Place not found in Chennai',
        'Try Marina Beach, T. Nagar, Adyar, Mylapore, Perambur, or Velachery.',
        'warning'
      );
    }
  };

  const openMenuModal = (key: ActiveModalKey, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setModalOrigin({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    setMenuOpen(false);
    setActiveModal(key);
  };

  const tileUrl =
    theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const tileAttribution =
    theme === 'dark'
      ? '&copy; OpenStreetMap &copy; CARTO'
      : '&copy; OpenStreetMap contributors';

  const citizenMenuItems: { key: ActiveModalKey; label: string; icon: React.ReactNode }[] = [
    { key: 'upload', label: 'Upload Image', icon: <Camera className="w-4 h-4" /> },
    { key: 'my_activity', label: 'My Activity', icon: <ClipboardList className="w-4 h-4" /> },
    { key: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
    { key: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ];

  const authorityMenuItems: { key: ActiveModalKey; label: string; icon: React.ReactNode }[] = [
    { key: 'auth_reports', label: 'Reports', icon: <ClipboardList className="w-4 h-4" /> },
    { key: 'auth_teams', label: 'Teams', icon: <Users className="w-4 h-4" /> },
    { key: 'auth_branch_activity', label: 'Branch Activity', icon: <Activity className="w-4 h-4" /> },
    { key: 'history', label: 'History', icon: <History className="w-4 h-4" /> },
    { key: 'auth_branch_info', label: 'Branch Info', icon: <Building2 className="w-4 h-4" /> },
  ];

  const menuItems = session.role === 'citizen' ? citizenMenuItems : authorityMenuItems;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#EDF6F9] dark:bg-[#2F3E46]">
      {/* Top Floating Controls: Menu (Left), Expanding Search (Center), Squash Toggle (Right) */}
      <div className="fixed top-3 inset-x-3 sm:inset-x-5 z-[900] flex items-start justify-between gap-2 pointer-events-none">
        {/* Top Left Origin-Aware Menu Button */}
        <div className="relative pointer-events-auto">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setMenuOrigin({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
              setMenuOpen((o) => !o);
            }}
            className="min-w-[44px] min-h-[44px] px-3.5 rounded-2xl shadow-lg border inline-flex items-center gap-2 font-display font-bold text-sm
              bg-[#F1FAEE]/95 hover:bg-white text-[#1D3557] border-[#A8DADC]
              dark:bg-[#354F52]/95 dark:hover:bg-[#3B5659] dark:text-[#CAD2C5] dark:border-[#52796F] cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 text-[#006D77] dark:text-[#84A98C]" />}
            <span className="hidden sm:inline">Menu</span>
          </button>

          {/* Origin-Aware Menu Dropdown */}
          {menuOpen && (
            <div
              style={{
                transformOrigin: `${menuOrigin.x > 0 ? 22 : 0}px 0px`,
              }}
              className="animate-origin-in mt-2 w-60 rounded-3xl border shadow-2xl overflow-hidden backdrop-blur-md
                bg-[#F1FAEE]/98 border-[#A8DADC] text-[#1D3557]
                dark:bg-[#2F3E46]/98 dark:border-[#52796F] dark:text-[#CAD2C5]"
            >
              <div className="px-4 py-3 border-b border-[#A8DADC]/70 dark:border-[#52796F]/70">
                <p className="font-display font-bold text-sm truncate">{session.name}</p>
                <p className="text-[11px] text-[#457B9D] dark:text-[#84A98C] truncate">
                  {session.role === 'citizen'
                    ? `Citizen · ${session.area}`
                    : `Authority · ${session.branchName ?? 'Chennai Corp'}`}
                </p>
              </div>

              <nav className="p-2 space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={(e) => openMenuModal(item.key, e)}
                    className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-semibold text-left transition-colors
                      hover:bg-[#006D77] hover:text-[#F1FAEE]
                      dark:hover:bg-[#52796F] dark:hover:text-[#F1FAEE] cursor-pointer"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}

                <div className="pt-1 mt-1 border-t border-[#A8DADC]/60 dark:border-[#52796F]/60">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-sm font-semibold text-left text-[#E63946] hover:bg-[#E63946]/10 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </nav>
            </div>
          )}
        </div>

        {/* Expanding Search for Chennai Places (Search on Enter) */}
        <div className="pointer-events-auto flex-1 max-w-md flex justify-center">
          {!searchExpanded ? (
            <button
              type="button"
              onClick={() => setSearchExpanded(true)}
              aria-label="Search Chennai places"
              className="min-h-[44px] px-4 rounded-2xl shadow-lg border inline-flex items-center gap-2 text-xs sm:text-sm font-medium
                bg-[#F1FAEE]/95 hover:bg-white text-[#1D3557] border-[#A8DADC]
                dark:bg-[#354F52]/95 dark:hover:bg-[#3B5659] dark:text-[#CAD2C5] dark:border-[#52796F] cursor-pointer transition-all"
            >
              <Search className="w-4 h-4 text-[#006D77] dark:text-[#84A98C]" />
              <span className="truncate max-w-[140px] sm:max-w-[220px]">
                {searchQuery || 'Locate Chennai place...'}
              </span>
            </button>
          ) : (
            <div className="w-full relative">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-1.5 p-1 rounded-2xl shadow-xl border
                  bg-[#F1FAEE]/98 border-[#006D77] backdrop-blur-md
                  dark:bg-[#2F3E46]/98 dark:border-[#84A98C]"
              >
                <Search className="w-4 h-4 ml-2.5 text-[#006D77] dark:text-[#84A98C] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type area & press Enter (e.g. Mylapore)"
                  className="flex-1 min-h-[38px] px-2 bg-transparent text-xs sm:text-sm focus:outline-none text-[#1D3557] dark:text-[#CAD2C5]"
                />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchExpanded(false)}
                  className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-[#457B9D] hover:bg-[#A8DADC]/30 dark:text-[#84A98C] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              {searchSuggestions.length > 0 && (
                <div className="mt-1.5 rounded-2xl border shadow-xl overflow-hidden bg-[#F1FAEE]/98 border-[#A8DADC] dark:bg-[#2F3E46]/98 dark:border-[#52796F]">
                  {searchSuggestions.map((place) => (
                    <button
                      key={place.label}
                      type="button"
                      onClick={() => flyToPlace(place)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-left flex items-center justify-between gap-2 text-xs hover:bg-[#EDF6F9] dark:hover:bg-[#354F52] border-b last:border-b-0 border-[#A8DADC]/50 dark:border-[#52796F]/50 cursor-pointer"
                    >
                      <span className="font-semibold truncate">{place.label}</span>
                      <span className="text-[11px] text-[#457B9D] dark:text-[#84A98C] truncate">
                        {place.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top Right Squash Theme Toggle */}
        <div className="pointer-events-auto">
          <SquashThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>

      {/* Live Chennai Leaflet Map (Never applies smooth-scroll wrapper) */}
      <MapContainer
        center={CHENNAI_CENTER}
        zoom={12}
        minZoom={11}
        maxZoom={18}
        maxBounds={CHENNAI_BOUNDS}
        maxBoundsViscosity={1.0}
        zoomControl={false}
        preferCanvas={true}
        className="w-full h-full z-10"
      >
        <TileLayer url={tileUrl} attribution={tileAttribution} keepBuffer={2} updateWhenIdle={false} />
        <MapFlyController target={flyTarget} />

        {visibleMapReports.map((report) => (
          <Marker
            key={report.id}
            position={[report.lat, report.lng]}
            icon={markerIconsById[report.id]}
            eventHandlers={{
              click: (e) => {
                const containerPt = e.originalEvent
                  ? {
                      x: e.originalEvent.clientX,
                      y: e.originalEvent.clientY,
                    }
                  : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
                setReportOrigin(containerPt);
                setSelectedReportId(report.id);
              },
            }}
          />
        ))}
      </MapContainer>

      {/* Bottom-left subtle Chennai active count bar (zero pulsing dots) */}
      <div className="fixed bottom-4 left-3 sm:left-5 z-[850] pointer-events-auto">
        <div className="px-3.5 py-2 rounded-2xl border shadow-md backdrop-blur-md text-xs font-medium
          bg-[#F1FAEE]/92 border-[#A8DADC] text-[#1D3557]
          dark:bg-[#354F52]/92 dark:border-[#52796F] dark:text-[#CAD2C5]">
          <span className="font-mono-tabular font-bold text-[#006D77] dark:text-[#84A98C]">
            {visibleMapReports.length}
          </span>{' '}
          active pins on Chennai map
        </div>
      </div>

      {/* Citizen-only Guide Chatbot bottom right (Authority has NO chatbot) */}
      {session.role === 'citizen' && <CitizenChatbot />}

      {/* Map Photo Detail Popup */}
      <ReportDetailModal
        report={selectedReport}
        origin={reportOrigin}
        role={session.role}
        onClose={() => setSelectedReportId(null)}
        onStartWork={onStartWork}
        onCompleteWithCleanPhoto={onCompleteClean}
      />

      {/* Citizen Origin-Aware Modals */}
      <CitizenUploadModal
        open={activeModal === 'upload'}
        origin={modalOrigin}
        session={session}
        theme={theme}
        onClose={() => setActiveModal(null)}
        onSubmitReport={onAddReport}
      />

      <CitizenActivityModal
        open={activeModal === 'my_activity'}
        origin={modalOrigin}
        session={session}
        reports={reports}
        onClose={() => setActiveModal(null)}
        onEditReport={onEditReport}
        onDeleteReport={onDeleteReport}
      />

      <CitizenProfileModal
        open={activeModal === 'profile'}
        origin={modalOrigin}
        session={session}
        reports={reports}
        onClose={() => setActiveModal(null)}
      />

      {/* Authority Origin-Aware Modals */}
      <AuthorityReportsModal
        open={activeModal === 'auth_reports'}
        origin={modalOrigin}
        reports={reports}
        onClose={() => setActiveModal(null)}
        onInspectReport={(report, pt) => {
          setActiveModal(null);
          setFlyTarget({ lat: report.lat, lng: report.lng, zoom: 15, ts: Date.now() });
          setReportOrigin(pt);
          setSelectedReportId(report.id);
        }}
      />

      <AuthorityTeamsModal
        open={activeModal === 'auth_teams'}
        origin={modalOrigin}
        teams={teams}
        reports={reports}
        onClose={() => setActiveModal(null)}
        onAssignTeam={onAssignTeam}
      />

      <AuthorityBranchActivityModal
        open={activeModal === 'auth_branch_activity'}
        origin={modalOrigin}
        reports={reports}
        logs={logs}
        onClose={() => setActiveModal(null)}
      />

      <AuthorityBranchInfoModal
        open={activeModal === 'auth_branch_info'}
        origin={modalOrigin}
        session={session}
        reports={reports}
        teams={teams}
        onClose={() => setActiveModal(null)}
      />

      {/* Shared History Modal (Month filter + Excel/Word/PDF export) */}
      <HistoryModal
        open={activeModal === 'history'}
        origin={modalOrigin}
        reports={reports}
        onClose={() => setActiveModal(null)}
        onExportComplete={(fmt) =>
          onNotify(`Downloaded ${fmt}`, 'Chennai history archive exported.', 'success')
        }
      />
    </div>
  );
};
