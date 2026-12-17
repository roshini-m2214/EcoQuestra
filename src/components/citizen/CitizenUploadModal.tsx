import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Crosshair, Lock, MapPin } from 'lucide-react';
import {
  CHENNAI_AREAS,
  calculateDistanceMeters,
  findNearestChennaiArea,
  isWithinChennaiBounds,
} from '../../services/chennaiLocations';
import { formatReportTimestamp } from '../../services/mockData';
import {
  PollutionReport,
  ReportCategory,
  SeverityLevel,
  UserSession,
} from '../../services/types';
import { LiveCameraModal } from '../camera/LiveCameraModal';
import { OriginModal, OriginPoint } from '../ui/OriginModal';

interface CitizenUploadModalProps {
  open: boolean;
  origin: OriginPoint | null;
  session: UserSession;
  theme: 'light' | 'dark';
  onClose: () => void;
  onSubmitReport: (report: PollutionReport) => void;
}

const CATEGORIES: ReportCategory[] = [
  'Plastic Waste',
  'Drainage Block',
  'Garbage Overflow',
  'Roadside Debris',
  'Water Pollution',
];

const SEVERITIES: { value: SeverityLevel; label: string; color: string }[] = [
  { value: 'critical', label: 'Critical', color: '#E63946' },
  { value: 'moderate', label: 'Moderate', color: '#E29578' },
  { value: 'low', label: 'Low', color: '#2A9D8F' },
];

const pinIcon = L.divIcon({
  className: 'eq-photo-marker',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#006D77;border:3px solid #F1FAEE;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const gpsIcon = L.divIcon({
  className: 'eq-photo-marker',
  html: `<div style="width:16px;height:16px;border-radius:9999px;background:#1D3557;border:2.5px solid #83C5BE;"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function MiniMapEvents({
  onPick,
  center,
}: {
  onPick: (lat: number, lng: number) => void;
  center: [number, number];
}) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);

  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export const CitizenUploadModal: React.FC<CitizenUploadModalProps> = ({
  open,
  origin,
  session,
  theme,
  onClose,
  onSubmitReport,
}) => {
  const defaultArea = useMemo(
    () => CHENNAI_AREAS.find((a) => a.name === session.area) ?? CHENNAI_AREAS[2],
    [session.area]
  );

  const [step, setStep] = useState<'camera' | 'details' | 'success'>('camera');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [gpsCenter, setGpsCenter] = useState<[number, number]>([
    defaultArea.lat,
    defaultArea.lng,
  ]);
  const [pickedPos, setPickedPos] = useState<[number, number]>([
    defaultArea.lat + 0.0002,
    defaultArea.lng + 0.0002,
  ]);
  const [gpsNotice, setGpsNotice] = useState<string>(
    `GPS anchored in ${defaultArea.name} (Chennai). Tap within the 100 m circle.`
  );
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ReportCategory>('Plastic Waste');
  const [severity, setSeverity] = useState<SeverityLevel>('moderate');
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);

  const holdRafRef = useRef<number>(0);
  const holdStartRef = useRef<number>(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setStep('camera');
      setCapturedPhoto(null);
      setDescription('');
      setHoldProgress(0);
      setIsHolding(false);
      submittedRef.current = false;
      cancelAnimationFrame(holdRafRef.current);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          if (isWithinChennaiBounds(latitude, longitude)) {
            setGpsCenter([latitude, longitude]);
            setPickedPos([latitude, longitude]);
            const nearest = findNearestChennaiArea(latitude, longitude);
            setGpsNotice(`Live GPS locked near ${nearest.name}. Select within 100 m.`);
          } else {
            setGpsNotice(
              `Outside Chennai bounds — anchored to ${defaultArea.name} for Chennai reporting.`
            );
          }
        },
        () => {
          setGpsNotice(
            `GPS anchored to ${defaultArea.name}. Tap within the 100 m circle to adjust pin.`
          );
        },
        { timeout: 3500 }
      );
    }
  }, [open, defaultArea]);

  const handlePickLocation = (lat: number, lng: number) => {
    const dist = calculateDistanceMeters(gpsCenter[0], gpsCenter[1], lat, lng);
    if (dist <= 100) {
      setPickedPos([lat, lng]);
      setGpsNotice(`Exact pin placed ${Math.round(dist)} m from your GPS anchor.`);
    } else {
      // Clamp smoothly to 98m along the bearing vector
      const ratio = 98 / dist;
      const clampedLat = gpsCenter[0] + (lat - gpsCenter[0]) * ratio;
      const clampedLng = gpsCenter[1] + (lng - gpsCenter[1]) * ratio;
      setPickedPos([clampedLat, clampedLng]);
      setGpsNotice('Clamped to 100 m maximum radius from your live GPS location.');
    }
  };

  const finalizeSubmit = () => {
    if (submittedRef.current || !capturedPhoto) return;
    submittedRef.current = true;
    const now = new Date();
    const stamp = formatReportTimestamp(now);
    const nearest = findNearestChennaiArea(pickedPos[0], pickedPos[1]);
    const trimmedDesc =
      description.trim() || `${category} reported near ${nearest.name} roadside.`;

    const newReport: PollutionReport = {
      id: `EQ-2026-${Math.floor(200 + Math.random() * 799)}`,
      title: `${category} in ${nearest.name}`,
      description: trimmedDesc,
      category,
      severity,
      status: 'reported',
      area: nearest.name,
      address: `${nearest.landmarks[0]}, ${nearest.name}, Chennai`,
      lat: pickedPos[0],
      lng: pickedPos[1],
      beforeImage: capturedPhoto,
      beforeFallbackColor:
        severity === 'critical'
          ? '#E63946'
          : severity === 'moderate'
            ? '#E29578'
            : '#2A9D8F',
      citizenId: session.id,
      citizenName: session.name,
      ...stamp,
    };

    setStep('success');
    window.setTimeout(() => {
      onSubmitReport(newReport);
      onClose();
    }, 1150);
  };

  const startHold = () => {
    if (!capturedPhoto || submittedRef.current) return;
    setIsHolding(true);
    holdStartRef.current = performance.now();
    const duration = 1050;

    const tick = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        setIsHolding(false);
        finalizeSubmit();
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };

    holdRafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (submittedRef.current) return;
    setIsHolding(false);
    cancelAnimationFrame(holdRafRef.current);
    setHoldProgress(0);
  };

  const tileUrl =
    theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const distMeters = Math.round(
    calculateDistanceMeters(gpsCenter[0], gpsCenter[1], pickedPos[0], pickedPos[1])
  );

  return (
    <OriginModal
      open={open}
      origin={origin}
      title="Upload Pollution Report"
      subtitle="Live camera · 100 m GPS verification · Auto privacy blur"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      {step === 'camera' && (
        <LiveCameraModal
          mode="citizen_report"
          areaLabel={defaultArea.name}
          onCapture={(dataUrl) => {
            setCapturedPhoto(dataUrl);
            setStep('details');
          }}
        />
      )}

      {step === 'details' && capturedPhoto && (
        <div className="space-y-4">
          {/* Captured Photo Preview */}
          <div className="relative h-36 rounded-2xl overflow-hidden border border-[#A8DADC] dark:border-[#52796F]">
            <img
              src={capturedPhoto}
              alt="Captured pollution preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#1D3557]/85 text-[#F1FAEE] text-[11px] font-semibold inline-flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-[#83C5BE]" />
              <span>Faces & plates blurred</span>
            </div>
            <button
              type="button"
              onClick={() => setStep('camera')}
              className="absolute bottom-2.5 right-2.5 min-h-[36px] px-3 rounded-xl bg-[#F1FAEE]/95 text-[#1D3557] text-xs font-semibold shadow cursor-pointer"
            >
              Retake
            </button>
          </div>

          {/* 100m Interactive Mini Map */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1D3557] dark:text-[#CAD2C5] inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#006D77] dark:text-[#84A98C]" />
                Pin exact spot ({distMeters} m / 100 m max)
              </span>
              <button
                type="button"
                onClick={() => {
                  setPickedPos(gpsCenter);
                  setGpsNotice('Centered on GPS anchor (0 m).');
                }}
                className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1
                  bg-[#F1FAEE] border border-[#A8DADC] text-[#006D77]
                  dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#84A98C] cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Center</span>
              </button>
            </div>

            <div className="h-44 w-full rounded-2xl overflow-hidden border border-[#A8DADC] dark:border-[#52796F]">
              <MapContainer
                center={gpsCenter}
                zoom={17}
                scrollWheelZoom={false}
                className="w-full h-full"
              >
                <TileLayer url={tileUrl} />
                <MiniMapEvents center={gpsCenter} onPick={handlePickLocation} />
                <Circle
                  center={gpsCenter}
                  radius={100}
                  pathOptions={{
                    color: '#006D77',
                    fillColor: '#83C5BE',
                    fillOpacity: 0.2,
                    weight: 2,
                  }}
                />
                <Marker position={gpsCenter} icon={gpsIcon} />
                <Marker position={pickedPos} icon={pinIcon} />
              </MapContainer>
            </div>
            <p className="text-[11px] text-[#457B9D] dark:text-[#84A98C]">{gpsNotice}</p>
          </div>

          {/* Category & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#457B9D] dark:text-[#84A98C]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border text-sm
                  bg-white border-[#A8DADC] text-[#1D3557]
                  dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#457B9D] dark:text-[#84A98C]">
                Severity
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {SEVERITIES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSeverity(s.value)}
                    className={`min-h-[44px] px-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      severity === s.value
                        ? 'bg-[#1D3557] text-white border-[#1D3557] dark:bg-[#52796F] dark:border-[#84A98C]'
                        : 'bg-white text-[#1D3557] border-[#A8DADC] dark:bg-[#354F52] dark:text-[#CAD2C5] dark:border-[#52796F]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#457B9D] dark:text-[#84A98C]">
              Short Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the pollution (e.g., clogged drain near bus bay)..."
              className="w-full p-3 rounded-xl border text-sm resize-none
                bg-white border-[#A8DADC] text-[#1D3557] focus:outline-none focus:ring-2 focus:ring-[#006D77]
                dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]"
            />
          </div>

          {/* HOLD TO UPLOAD Interactive Button */}
          <div className="pt-1">
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  startHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  cancelHold();
                }
              }}
              className="relative w-full min-h-[52px] rounded-2xl overflow-hidden font-display font-bold text-base select-none cursor-pointer
                bg-[#006D77] text-[#F1FAEE] dark:bg-[#52796F] shadow-md"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-[#2A9D8F] dark:bg-[#84A98C]/70 transition-none"
                style={{ width: `${holdProgress}%` }}
              />
              <span className="relative z-10 flex items-center justify-center gap-2">
                {isHolding
                  ? `Uploading... ${Math.round(holdProgress)}%`
                  : 'Hold to Upload Report'}
              </span>
            </button>
            <p className="text-[11px] text-center text-[#457B9D] dark:text-[#84A98C] mt-1.5">
              Press and hold for 1 second to save date, time, day & Chennai GPS pin
            </p>
          </div>
        </div>
      )}

      {/* CHECKMARK DRAW Success State */}
      {step === 'success' && (
        <div className="py-10 flex flex-col items-center justify-center text-center space-y-4">
          <svg viewBox="0 0 64 64" className="w-20 h-20">
            <circle
              cx="32"
              cy="32"
              r="25"
              fill="none"
              stroke="#2A9D8F"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-circle-draw"
            />
            <path
              d="M20 33 L28 41 L45 24"
              fill="none"
              stroke="#006D77"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-checkmark-draw"
            />
          </svg>
          <div>
            <h3 className="font-display text-xl font-bold">Report Pinned on Chennai Map</h3>
            <p className="text-xs text-[#457B9D] dark:text-[#84A98C] mt-1">
              Date, time, and day saved with privacy blur applied.
            </p>
          </div>
        </div>
      )}
    </OriginModal>
  );
};
