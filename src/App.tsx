import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { HomeScreen } from './components/screens/HomeScreen';
import { IntroZoomScreen } from './components/screens/IntroZoomScreen';
import { LandingScreen } from './components/screens/LandingScreen';

const ChennaiMapWorkspace = lazy(() =>
  import('./components/map/ChennaiMapWorkspace').then((m) => ({
    default: m.ChennaiMapWorkspace,
  }))
);
import { ToastStack } from './components/ui/ToastStack';
import { CHENNAI_COLLAGE_PHOTOS, formatReportTimestamp } from './services/mockData';
import {
  loadActivityLogs,
  loadReports,
  loadSession,
  loadTeams,
  loadTheme,
  saveActivityLogs,
  saveReports,
  saveSession,
  saveTeams,
  saveTheme,
} from './services/storageService';
import {
  ActivityLogEntry,
  AuthorityTeam,
  PollutionReport,
  ReportCategory,
  SeverityLevel,
  ToastMessage,
  UserSession,
} from './services/types';

type AppView = 'landing' | 'intro' | 'home' | 'map';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [wipeOverlay, setWipeOverlay] = useState<{
    key: number;
    toTheme: 'light' | 'dark';
    x: number;
    y: number;
  } | null>(null);

  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [view, setView] = useState<AppView>(() => (loadSession() ? 'map' : 'landing'));

  const [reports, setReports] = useState<PollutionReport[]>(() => loadReports());
  const [teams, setTeams] = useState<AuthorityTeam[]>(() => loadTeams());
  const [logs, setLogs] = useState<ActivityLogEntry[]>(() => loadActivityLogs());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Preload optimized Chennai photos upfront so Intro zoom and Home collage never show blank frames
  useEffect(() => {
    CHENNAI_COLLAGE_PHOTOS.forEach((photo) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = photo.src;
    });
  }, []);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist domain records
  useEffect(() => saveReports(reports), [reports]);
  useEffect(() => saveTeams(teams), [teams]);
  useEffect(() => saveActivityLogs(logs), [logs]);
  useEffect(() => saveSession(session), [session]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (
      title: string,
      description?: string,
      tone: ToastMessage['tone'] = 'info',
      undoAction?: () => void,
      undoLabel?: string
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        { id, title, description, tone, undoAction, undoLabel },
        ...prev.slice(0, 3),
      ]);
      window.setTimeout(() => {
        dismissToast(id);
      }, undoAction ? 6500 : 4200);
    },
    [dismissToast]
  );

  const handleToggleTheme = useCallback(
    (origin: { x: number; y: number }) => {
      const nextTheme = theme === 'light' ? 'dark' : 'light';
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        setWipeOverlay({
          key: Date.now(),
          toTheme: nextTheme,
          x: origin.x,
          y: origin.y,
        });
        window.setTimeout(() => {
          setTheme(nextTheme);
        }, 180);
        window.setTimeout(() => {
          setWipeOverlay(null);
        }, 620);
      } else {
        setTheme(nextTheme);
      }
    },
    [theme]
  );

  const appendLog = useCallback(
    (
      report: PollutionReport,
      actor: string,
      actorRole: ActivityLogEntry['actorRole'],
      action: string
    ) => {
      const now = new Date();
      const stamp = formatReportTimestamp(now);
      setLogs((prev) => [
        {
          id: `log-${Date.now()}`,
          reportId: report.id,
          reportTitle: report.title,
          area: report.area,
          actor,
          actorRole,
          action,
          timestamp: stamp.reportedAt,
          dateLabel: stamp.dateLabel,
        },
        ...prev,
      ]);
    },
    []
  );

  const handleAddReport = (report: PollutionReport) => {
    setReports((prev) => [report, ...prev]);
    appendLog(report, report.citizenName, 'citizen', 'Reported pollution via live camera');
    pushToast(
      'Report added to Chennai Map',
      `${report.area} · ${report.dateLabel}, ${report.timeLabel}`,
      'success'
    );
  };

  const handleEditReport = (
    id: string,
    updates: { description: string; category: ReportCategory; severity: SeverityLevel }
  ) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
    pushToast('Report updated', 'Description and classification saved.', 'success');
  };

  const handleDeleteReport = (id: string) => {
    const target = reports.find((r) => r.id === id);
    if (!target) return;
    if (target.status === 'in_progress' || target.status === 'resolved') {
      pushToast('Delete locked', 'Cannot delete once authority cleanup has started.', 'warning');
      return;
    }

    setReports((prev) => prev.filter((r) => r.id !== id));
    pushToast(
      'Report deleted',
      `${target.title} removed from active list.`,
      'info',
      () => {
        setReports((prev) => [target, ...prev]);
        pushToast('Report restored', `${target.title} is back on the map.`, 'success');
      },
      'Undo'
    );
  };

  const handleStartWork = (reportId: string) => {
    const target = reports.find((r) => r.id === reportId);
    if (!target) return;
    const branch = session?.branchName ?? 'Chennai Corporation Squad';
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: 'in_progress',
              startedAt: new Date().toISOString(),
              assignedTeamName: r.assignedTeamName ?? branch,
            }
          : r
      )
    );
    appendLog(target, branch, 'authority', 'Started cleanup work on site');
    pushToast('Cleanup work started', `${target.area} · Citizen delete is now locked.`, 'info');
  };

  const handleCompleteClean = (reportId: string, cleanImageUrl: string) => {
    const target = reports.find((r) => r.id === reportId);
    if (!target) return;
    const branch = session?.branchName ?? 'Chennai Corporation Squad';
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: 'resolved',
              afterImage: cleanImageUrl,
              afterFallbackColor: '#2A9D8F',
              resolvedAt: new Date().toISOString(),
              assignedTeamName: r.assignedTeamName ?? branch,
            }
          : r
      )
    );
    appendLog(target, branch, 'authority', 'Uploaded live clean photo & resolved site');
    pushToast(
      'Site marked clean!',
      'Before/After swipe slider is live on the map for 24 hours.',
      'success'
    );
  };

  const handleAssignTeam = (teamId: string, mode: 'manual' | 'ai_auto') => {
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;

    const nowIso = new Date().toISOString();
    const areaPending = reports.filter(
      (r) => r.area === team.area && (r.status === 'reported' || r.status === 'assigned')
    );

    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              lastAlertMode: mode,
              lastAlertAt: nowIso,
              dispatchedCount: t.dispatchedCount + Math.max(1, areaPending.length),
            }
          : t
      )
    );

    setReports((prev) =>
      prev.map((r) =>
        r.area === team.area && r.status === 'reported'
          ? {
              ...r,
              status: 'assigned',
              assignedTeamId: team.id,
              assignedTeamName: team.name,
              alertMode: mode,
            }
          : r
      )
    );

    const modeLabel =
      mode === 'ai_auto' ? 'AI automatic alert sent' : 'Manual alert given';

    if (areaPending[0]) {
      appendLog(
        areaPending[0],
        mode === 'ai_auto' ? 'AI Triage Monitor' : session?.name ?? 'Authority Dispatch',
        mode === 'ai_auto' ? 'system' : 'authority',
        `${modeLabel} to ${team.name}`
      );
    }

    pushToast(
      `Dispatched ${team.name}`,
      `${areaPending.length || 1} ${team.area} report(s) sent · ${modeLabel}`,
      'success'
    );
  };

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    setView('map');
    pushToast(
      `Welcome, ${newSession.name}`,
      newSession.role === 'citizen'
        ? 'Citizen mode · Tap Menu to report or inspect Chennai.'
        : `Authority mode · ${newSession.branchName ?? 'Chennai Operations'}`,
      'info'
    );
  };

  // Logout returns directly to Home with NO intro replay
  const handleLogout = () => {
    setSession(null);
    setView('home');
    pushToast('Signed out', 'Returned to EcoQuestra Home.', 'info');
  };

  return (
    <>
      {view === 'landing' && (
        <LandingScreen
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onStartIntro={() => setView('intro')}
        />
      )}

      {view === 'intro' && (
        <IntroZoomScreen onComplete={() => setView('home')} />
      )}

      {view === 'home' && (
        <HomeScreen
          theme={theme}
          onToggleTheme={handleToggleTheme}
          reports={reports}
          onLogin={handleLogin}
          onBackToLanding={() => setView('landing')}
        />
      )}

      {view === 'map' && session && (
        <Suspense
          fallback={
            <div className="w-full h-[100dvh] flex items-center justify-center bg-[#EDF6F9] dark:bg-[#2F3E46] text-[#1D3557] dark:text-[#CAD2C5] font-display font-semibold">
              Loading Chennai map...
            </div>
          }
        >
          <ChennaiMapWorkspace
            session={session}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            reports={reports}
            teams={teams}
            logs={logs}
            onAddReport={handleAddReport}
            onEditReport={handleEditReport}
            onDeleteReport={handleDeleteReport}
            onStartWork={handleStartWork}
            onCompleteClean={handleCompleteClean}
            onAssignTeam={handleAssignTeam}
            onNotify={pushToast}
            onLogout={handleLogout}
          />
        </Suspense>
      )}

      {/* Dark Mode Radial Wipe Layer */}
      {wipeOverlay && (
        <div
          key={wipeOverlay.key}
          aria-hidden="true"
          style={
            {
              '--wipe-x': `${wipeOverlay.x}%`,
              '--wipe-y': `${wipeOverlay.y}%`,
              backgroundColor: wipeOverlay.toTheme === 'dark' ? '#2F3E46' : '#EDF6F9',
            } as React.CSSProperties
          }
          className="fixed inset-0 z-[1500] pointer-events-none animate-dark-wipe"
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
