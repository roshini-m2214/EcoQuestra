export type UserRole = 'citizen' | 'authority';

export type SeverityLevel = 'critical' | 'moderate' | 'low';

export type ReportCategory =
  | 'Plastic Waste'
  | 'Drainage Block'
  | 'Garbage Overflow'
  | 'Roadside Debris'
  | 'Water Pollution';

export type ReportStatus = 'reported' | 'assigned' | 'in_progress' | 'resolved';

export type AlertMode = 'ai_auto' | 'manual' | null;

export interface PollutionReport {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  severity: SeverityLevel;
  status: ReportStatus;
  area: string;
  address: string;
  lat: number;
  lng: number;
  beforeImage: string;
  beforeFallbackColor: string;
  afterImage?: string;
  afterFallbackColor?: string;
  citizenId: string;
  citizenName: string;
  reportedAt: string; // ISO
  dateLabel: string;  // e.g. "17 Dec 2026"
  timeLabel: string;  // e.g. "09:15 AM"
  dayLabel: string;   // e.g. "Thursday"
  assignedTeamId?: string;
  assignedTeamName?: string;
  alertMode?: AlertMode;
  startedAt?: string;
  resolvedAt?: string;
}

export interface AuthorityTeam {
  id: string;
  name: string;
  area: string;
  zone: string;
  supervisor: string;
  membersCount: number;
  lastAlertMode: AlertMode;
  lastAlertAt?: string;
  dispatchedCount: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  area: string;
  posts: number;
  resolved: number;
}

export interface ChennaiArea {
  name: string;
  zone: string;
  ward: string;
  lat: number;
  lng: number;
  landmarks: string[];
}

export interface UserSession {
  role: UserRole;
  id: string;
  name: string;
  area: string;
  branchName?: string;
  badgeId?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
  undoAction?: () => void;
  undoLabel?: string;
}

export interface ActivityLogEntry {
  id: string;
  reportId: string;
  reportTitle: string;
  area: string;
  actor: string;
  actorRole: UserRole | 'system';
  action: string;
  timestamp: string;
  dateLabel: string;
}
