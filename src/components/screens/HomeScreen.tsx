import React, { useState } from 'react';
import { Building2, CheckCircle2, LogIn, MapPin, Shield, User } from 'lucide-react';
import { CHENNAI_AREAS } from '../../services/chennaiLocations';
import { CHENNAI_COLLAGE_PHOTOS } from '../../services/mockData';
import { PollutionReport, UserRole, UserSession } from '../../services/types';
import { NumberOdometer } from '../ui/NumberOdometer';
import { OriginModal, OriginPoint } from '../ui/OriginModal';
import { PhotoTile } from '../ui/PhotoTile';
import { SquashThemeToggle } from '../ui/SquashThemeToggle';
import { useTilt3D } from '../ui/useTilt3D';

interface HomeScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: (origin: { x: number; y: number }) => void;
  reports: PollutionReport[];
  onLogin: (session: UserSession) => void;
  onBackToLanding: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  theme,
  onToggleTheme,
  reports,
  onLogin,
  onBackToLanding,
}) => {
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginOrigin, setLoginOrigin] = useState<OriginPoint | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [citizenName, setCitizenName] = useState('Kavya Subramanian');
  const [citizenArea, setCitizenArea] = useState('Mylapore');
  const [authorityBranch, setAuthorityBranch] = useState('Perambur Corporation Team');
  const cardTilt = useTilt3D(5);

  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;
  const activeCount = reports.filter((r) => r.status !== 'resolved').length;
  const wardsCount = CHENNAI_AREAS.length;

  const rowA = [...CHENNAI_COLLAGE_PHOTOS, ...CHENNAI_COLLAGE_PHOTOS];
  const rowB = [
    ...CHENNAI_COLLAGE_PHOTOS.slice(3),
    ...CHENNAI_COLLAGE_PHOTOS.slice(0, 3),
    ...CHENNAI_COLLAGE_PHOTOS.slice(3),
    ...CHENNAI_COLLAGE_PHOTOS.slice(0, 3),
  ];

  const handleOpenLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setLoginOrigin({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    setLoginOpen(true);
  };

  const handleConfirmLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'citizen') {
      onLogin({
        role: 'citizen',
        id: 'cit-kavya',
        name: citizenName.trim() || 'Kavya Subramanian',
        area: citizenArea,
      });
    } else {
      onLogin({
        role: 'authority',
        id: 'auth-gcc',
        name: 'R. Senthil Kumar',
        area: 'Greater Chennai',
        branchName: authorityBranch,
        badgeId: 'GCC-OPS-204',
      });
    }
    setLoginOpen(false);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#EDF6F9] text-[#1D3557] dark:bg-[#2F3E46] dark:text-[#CAD2C5] eq-smooth-scroll">
      {/* Top Half: "For a better tomorrow" Header over Continuous Diagonal Chennai Collage */}
      <section className="relative h-[46dvh] min-h-[310px] max-h-[460px] w-full overflow-hidden border-b border-[#A8DADC] dark:border-[#52796F]">
        {/* Diagonal Seamless Collage Canvas */}
        <div
          aria-hidden="true"
          style={{ contain: 'layout style paint' }}
          className="absolute -inset-x-24 -inset-y-12 -rotate-6 flex flex-col justify-center gap-4 opacity-90"
        >
          <div className="flex gap-4 w-max animate-marquee-left">
            {rowA.map((photo, idx) => (
              <PhotoTile
                key={`ra-${idx}`}
                src={photo.src}
                alt={photo.alt}
                area={photo.area}
                fallbackColor={photo.fallbackColor}
                accentColor={photo.accentColor}
                className="w-52 sm:w-64 h-32 sm:h-40 rounded-2xl shrink-0"
              />
            ))}
          </div>

          <div className="flex gap-4 w-max animate-marquee-right">
            {rowB.map((photo, idx) => (
              <PhotoTile
                key={`rb-${idx}`}
                src={photo.src}
                alt={photo.alt}
                area={photo.area}
                fallbackColor={photo.fallbackColor}
                accentColor={photo.accentColor}
                className="w-52 sm:w-64 h-32 sm:h-40 rounded-2xl shrink-0"
              />
            ))}
          </div>
        </div>

        {/* Measured Scrim for Guaranteed WCAG AA Contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1D3557]/80 via-[#1D3557]/60 to-[#1D3557]/85 dark:from-[#2F3E46]/85 dark:via-[#2F3E46]/65 dark:to-[#2F3E46]/90" />

        {/* Header Overlay Bar & Docked Title */}
        <div className="relative z-10 h-full max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToLanding}
              className="min-h-[44px] px-3 py-1.5 rounded-xl inline-flex items-center gap-2 text-[#F1FAEE] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-lg bg-[#006D77] dark:bg-[#52796F] flex items-center justify-center font-display font-bold text-sm">
                E
              </span>
              <span className="font-display font-bold text-lg tracking-tight">
                EcoQuestra
              </span>
            </button>

            <SquashThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>

          <div className="pb-4 sm:pb-6 text-center max-w-2xl mx-auto">
            <p className="text-xs sm:text-sm font-medium text-[#A8DADC] mb-1.5">
              Chennai Civic Cleanliness Platform
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#F1FAEE] tracking-tight text-balance">
              For a better tomorrow
            </h1>
          </div>

          <div className="h-2" />
        </div>
      </section>

      {/* Bottom Half: App Info, Number Odometers, Centred Login */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-7 sm:py-10 flex flex-col justify-between gap-6">
        <div
          ref={cardTilt.ref}
          onPointerMove={cardTilt.onPointerMove}
          onPointerLeave={cardTilt.onPointerLeave}
          className="rounded-3xl p-5 sm:p-8 border shadow-sm will-change-transform
            bg-[#F1FAEE] border-[#A8DADC]
            dark:bg-[#354F52] dark:border-[#52796F]"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug text-balance">
                Every report brings a cleaner Chennai neighbourhood.
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#457B9D] dark:text-[#CAD2C5]/85 leading-relaxed">
                Citizens capture street pollution on live camera within 100 m of GPS—with faces and number plates blurred automatically—while Greater Chennai authority squads dispatch teams and verify cleanups with before-and-after proof.
              </p>
            </div>

            <div className="md:col-span-5 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-[#EDF6F9] dark:bg-[#2F3E46] border border-[#A8DADC]/70 dark:border-[#52796F]/70">
                <div className="text-2xl sm:text-3xl font-bold text-[#006D77] dark:text-[#84A98C]">
                  <NumberOdometer value={resolvedCount} />
                </div>
                <p className="text-[11px] sm:text-xs text-[#457B9D] dark:text-[#CAD2C5]/80 mt-1">
                  Resolved
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#EDF6F9] dark:bg-[#2F3E46] border border-[#A8DADC]/70 dark:border-[#52796F]/70">
                <div className="text-2xl sm:text-3xl font-bold text-[#D96B43] dark:text-[#E29578]">
                  <NumberOdometer value={activeCount} />
                </div>
                <p className="text-[11px] sm:text-xs text-[#457B9D] dark:text-[#CAD2C5]/80 mt-1">
                  Active
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#EDF6F9] dark:bg-[#2F3E46] border border-[#A8DADC]/70 dark:border-[#52796F]/70">
                <div className="text-2xl sm:text-3xl font-bold text-[#1D3557] dark:text-[#CAD2C5]">
                  <NumberOdometer value={wardsCount} />
                </div>
                <p className="text-[11px] sm:text-xs text-[#457B9D] dark:text-[#CAD2C5]/80 mt-1">
                  Areas
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Centred Login Action */}
        <div className="flex flex-col items-center justify-center py-2">
          <button
            type="button"
            onClick={handleOpenLogin}
            className="min-w-[210px] min-h-[52px] px-8 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2.5
              font-display font-bold text-base sm:text-lg shadow-lg transition-transform active:scale-95 cursor-pointer
              bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE] shadow-[#006D77]/20
              dark:bg-[#52796F] dark:hover:bg-[#659185] dark:text-[#F1FAEE]"
          >
            <LogIn className="w-5 h-5" />
            <span>Login</span>
          </button>
          <p className="mt-2.5 text-xs text-[#457B9D] dark:text-[#84A98C]">
            Choose Citizen or Municipal Authority access
          </p>
        </div>
      </main>

      {/* Role Login Popup */}
      <OriginModal
        open={loginOpen}
        origin={loginOrigin}
        title="Sign in to EcoQuestra"
        subtitle="Chennai Live Pollution & Cleanup Map"
        onClose={() => setLoginOpen(false)}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleConfirmLogin} className="space-y-5">
          {/* Role Selector Cards */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedRole('citizen')}
              className={`min-h-[88px] p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedRole === 'citizen'
                  ? 'bg-[#006D77] text-[#F1FAEE] border-[#006D77] dark:bg-[#52796F] dark:border-[#84A98C] shadow-md'
                  : 'bg-[#F1FAEE] text-[#1D3557] border-[#A8DADC] hover:border-[#006D77] dark:bg-[#354F52] dark:text-[#CAD2C5] dark:border-[#52796F]'
              }`}
            >
              <div className="flex items-center justify-between">
                <User className="w-5 h-5" />
                {selectedRole === 'citizen' && <CheckCircle2 className="w-4 h-4" />}
              </div>
              <div className="mt-2">
                <div className="font-display font-bold text-base">Citizen</div>
                <div className="text-xs opacity-85">Report & track cleanups</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('authority')}
              className={`min-h-[88px] p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                selectedRole === 'authority'
                  ? 'bg-[#006D77] text-[#F1FAEE] border-[#006D77] dark:bg-[#52796F] dark:border-[#84A98C] shadow-md'
                  : 'bg-[#F1FAEE] text-[#1D3557] border-[#A8DADC] hover:border-[#006D77] dark:bg-[#354F52] dark:text-[#CAD2C5] dark:border-[#52796F]'
              }`}
            >
              <div className="flex items-center justify-between">
                <Shield className="w-5 h-5" />
                {selectedRole === 'authority' && <CheckCircle2 className="w-4 h-4" />}
              </div>
              <div className="mt-2">
                <div className="font-display font-bold text-base">Authority</div>
                <div className="text-xs opacity-85">Dispatch & verify cleanup</div>
              </div>
            </button>
          </div>

          {selectedRole === 'citizen' ? (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[#457B9D] dark:text-[#84A98C]">
                  Your Name
                </label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  required
                  placeholder="Enter your name"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm
                    bg-white border-[#A8DADC] text-[#1D3557] focus:outline-none focus:ring-2 focus:ring-[#006D77]
                    dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[#457B9D] dark:text-[#84A98C]">
                  Home Neighbourhood (Chennai)
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#006D77] dark:text-[#84A98C]" />
                  <select
                    value={citizenArea}
                    onChange={(e) => setCitizenArea(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm
                      bg-white border-[#A8DADC] text-[#1D3557] focus:outline-none focus:ring-2 focus:ring-[#006D77]
                      dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]"
                  >
                    {CHENNAI_AREAS.map((area) => (
                      <option key={area.name} value={area.name}>
                        {area.name} ({area.ward})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[#457B9D] dark:text-[#84A98C]">
                  Corporation Branch Unit
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#006D77] dark:text-[#84A98C]" />
                  <select
                    value={authorityBranch}
                    onChange={(e) => setAuthorityBranch(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border text-sm
                      bg-white border-[#A8DADC] text-[#1D3557] focus:outline-none focus:ring-2 focus:ring-[#006D77]
                      dark:bg-[#354F52] dark:border-[#52796F] dark:text-[#CAD2C5]"
                  >
                    <option value="Perambur Corporation Team">Perambur Corporation Team</option>
                    <option value="T. Nagar Civic Response">T. Nagar Civic Response</option>
                    <option value="Adyar Coastal Squad">Adyar Coastal Squad</option>
                    <option value="Mylapore Heritage Unit">Mylapore Heritage Unit</option>
                    <option value="Anna Nagar Rapid Clean">Anna Nagar Rapid Clean</option>
                  </select>
                </div>
              </div>
              <p className="text-xs text-[#457B9D] dark:text-[#84A98C]">
                Authority access opens the live Chennai map with squad assignment, AI alert telemetry, and live-camera cleanup verification.
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-2xl font-display font-bold text-base
              bg-[#006D77] hover:bg-[#005760] text-[#F1FAEE]
              dark:bg-[#52796F] dark:hover:bg-[#659185] transition-colors cursor-pointer"
          >
            Enter Chennai Map as {selectedRole === 'citizen' ? 'Citizen' : 'Authority'}
          </button>
        </form>
      </OriginModal>
    </div>
  );
};
