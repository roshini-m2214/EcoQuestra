import {
  ActivityLogEntry,
  AuthorityTeam,
  PollutionReport,
  UserSession,
} from './types';
import {
  createInitialActivityLogs,
  createInitialReports,
  INITIAL_AUTHORITY_TEAMS,
} from './mockData';

const STORAGE_KEYS = {
  REPORTS: 'ecoquestra_reports_v1',
  TEAMS: 'ecoquestra_teams_v1',
  LOGS: 'ecoquestra_logs_v1',
  SESSION: 'ecoquestra_session_v1',
  THEME: 'ecoquestra_theme_v1',
};

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export function isReportVisibleOnMap(report: PollutionReport, now = Date.now()): boolean {
  if (report.status !== 'resolved') return true;
  if (!report.resolvedAt) return true;
  const resolvedMs = new Date(report.resolvedAt).getTime();
  if (Number.isNaN(resolvedMs)) return true;
  return now - resolvedMs < TWENTY_FOUR_HOURS_MS;
}

export function loadReports(): PollutionReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REPORTS);
    if (!raw) {
      const seed = createInitialReports();
      saveReports(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialReports();
  } catch {
    return createInitialReports();
  }
}

export function saveReports(reports: PollutionReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
  } catch {
    // ignore storage quota errors on large camera data URLs gracefully
  }
}

export function loadTeams(): AuthorityTeam[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TEAMS);
    if (!raw) {
      saveTeams(INITIAL_AUTHORITY_TEAMS);
      return INITIAL_AUTHORITY_TEAMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_AUTHORITY_TEAMS;
  } catch {
    return INITIAL_AUTHORITY_TEAMS;
  }
}

export function saveTeams(teams: AuthorityTeam[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
  } catch {
    // ignore
  }
}

export function loadActivityLogs(): ActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) {
      const seed = createInitialActivityLogs();
      saveActivityLogs(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createInitialActivityLogs();
  } catch {
    return createInitialActivityLogs();
  }
}

export function saveActivityLogs(logs: ActivityLogEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  } catch {
    // ignore
  }
}

export function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    } else {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    }
  } catch {
    // ignore
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // ignore
  }
}
