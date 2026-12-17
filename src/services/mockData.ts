import {
  ActivityLogEntry,
  AuthorityTeam,
  LeaderboardEntry,
  PollutionReport,
} from './types';

export interface CollagePhoto {
  id: string;
  src: string;
  alt: string;
  area: string;
  fallbackColor: string;
  accentColor: string;
}

export const CHENNAI_COLLAGE_PHOTOS: CollagePhoto[] = [
  {
    id: 'col-1',
    src: '/images/chennai/marina-coast.jpg',
    alt: 'Marina Beach golden morning coastline in Chennai',
    area: 'Marina Coast',
    fallbackColor: '#006D77',
    accentColor: '#FFDDD2',
  },
  {
    id: 'col-2',
    src: '/images/chennai/mylapore-tank.jpg',
    alt: 'Kapaleeshwarar temple tank in Mylapore Chennai',
    area: 'Mylapore',
    fallbackColor: '#457B9D',
    accentColor: '#F1FAEE',
  },
  {
    id: 'col-3',
    src: '/images/chennai/adyar-avenue.jpg',
    alt: 'Green tree-lined avenue in Adyar Chennai',
    area: 'Adyar',
    fallbackColor: '#52796F',
    accentColor: '#CAD2C5',
  },
  {
    id: 'col-4',
    src: '/images/chennai/cleaned-street.jpg',
    alt: 'Freshly cleaned Chennai street pavement',
    area: 'T. Nagar',
    fallbackColor: '#83C5BE',
    accentColor: '#1D3557',
  },
  {
    id: 'col-5',
    src: '/images/chennai/besant-coast.jpg',
    alt: 'Besant Nagar morning promenade',
    area: 'Besant Nagar',
    fallbackColor: '#E29578',
    accentColor: '#1D3557',
  },
  {
    id: 'col-6',
    src: '/images/chennai/plastic-drain.jpg',
    alt: 'Reported stormwater drain plastic accumulation in Chennai',
    area: 'Perambur',
    fallbackColor: '#E63946',
    accentColor: '#F1FAEE',
  },
  {
    id: 'col-7',
    src: '/images/chennai/anna-nagar-park.jpg',
    alt: 'Anna Nagar Tower Park avenue',
    area: 'Anna Nagar',
    fallbackColor: '#354F52',
    accentColor: '#84A98C',
  },
  {
    id: 'col-8',
    src: '/images/chennai/roadside-debris.jpg',
    alt: 'Overflowing municipal bin reported in Triplicane',
    area: 'Triplicane',
    fallbackColor: '#1D3557',
    accentColor: '#A8DADC',
  },
];

export function formatReportTimestamp(date: Date): {
  reportedAt: string;
  dateLabel: string;
  timeLabel: string;
  dayLabel: string;
} {
  const reportedAt = date.toISOString();
  const dateLabel = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeLabel = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const dayLabel = date.toLocaleDateString('en-IN', {
    weekday: 'long',
  });
  return { reportedAt, dateLabel, timeLabel, dayLabel };
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function fixedPastDate(iso: string): Date {
  return new Date(iso);
}

export function createInitialReports(): PollutionReport[] {
  const t2h = formatReportTimestamp(hoursAgo(2));
  const t4h = formatReportTimestamp(hoursAgo(4));
  const t6h = formatReportTimestamp(hoursAgo(6));
  const t9h = formatReportTimestamp(hoursAgo(9));
  const t14h = formatReportTimestamp(hoursAgo(14));
  const t18h = formatReportTimestamp(hoursAgo(18));
  const t36h = formatReportTimestamp(hoursAgo(36));
  const tNov1 = formatReportTimestamp(fixedPastDate('2026-11-18T08:40:00+05:30'));
  const tNov2 = formatReportTimestamp(fixedPastDate('2026-11-09T16:20:00+05:30'));
  const tOct1 = formatReportTimestamp(fixedPastDate('2026-10-22T10:15:00+05:30'));

  return [
    {
      id: 'EQ-2026-101',
      title: 'Clogged Storm Drain Near Pondy Bazaar',
      description:
        'Plastic bottles and food wrappers blocking the stormwater grate beside the main bus bay, causing stagnant runoff.',
      category: 'Drainage Block',
      severity: 'critical',
      status: 'reported',
      area: 'T. Nagar',
      address: 'Sir Thyagaraya Rd, Pondy Bazaar, T. Nagar, Chennai',
      lat: 13.0407,
      lng: 80.2368,
      beforeImage: '/images/chennai/plastic-drain.jpg',
      beforeFallbackColor: '#E63946',
      citizenId: 'cit-kavya',
      citizenName: 'Kavya Subramanian',
      ...t2h,
    },
    {
      id: 'EQ-2026-102',
      title: 'Overflowing Bin on Paper Mills Road',
      description:
        'Municipal compactor bin overflowing onto the pedestrian walkway with loose packaging cartons near the junction.',
      category: 'Garbage Overflow',
      severity: 'critical',
      status: 'assigned',
      area: 'Perambur',
      address: 'Paper Mills Rd, Sembium, Perambur, Chennai',
      lat: 13.1168,
      lng: 80.2342,
      beforeImage: '/images/chennai/roadside-debris.jpg',
      beforeFallbackColor: '#D96B43',
      citizenId: 'cit-arjun',
      citizenName: 'Arjun Venkat',
      assignedTeamId: 'team-perambur',
      assignedTeamName: 'Perambur Corporation Team',
      alertMode: 'ai_auto',
      ...t4h,
    },
    {
      id: 'EQ-2026-103',
      title: 'Plastic Litter Along Luz Corner Curb',
      description:
        'Single-use cups and polythene bags collected near the temple tank corner ahead of evening market hours.',
      category: 'Plastic Waste',
      severity: 'moderate',
      status: 'in_progress',
      area: 'Mylapore',
      address: 'North Mada St, Luz Corner, Mylapore, Chennai',
      lat: 13.0338,
      lng: 80.2689,
      beforeImage: '/images/chennai/plastic-drain.jpg',
      beforeFallbackColor: '#E29578',
      citizenId: 'cit-kavya',
      citizenName: 'Kavya Subramanian',
      assignedTeamId: 'team-mylapore',
      assignedTeamName: 'Mylapore Heritage Unit',
      alertMode: 'manual',
      startedAt: hoursAgo(1.2).toISOString(),
      ...t6h,
    },
    {
      id: 'EQ-2026-104',
      title: 'Roadside Debris Near Adyar Depot',
      description:
        'Cardboard crates and mixed dry waste left beside the bus stop shelter after late-night shop unloading.',
      category: 'Roadside Debris',
      severity: 'moderate',
      status: 'reported',
      area: 'Adyar',
      address: 'LB Road, Adyar Depot Junction, Chennai',
      lat: 13.0018,
      lng: 80.2572,
      beforeImage: '/images/chennai/roadside-debris.jpg',
      beforeFallbackColor: '#E29578',
      citizenId: 'cit-meera',
      citizenName: 'Meera Krishnan',
      ...t9h,
    },
    {
      id: 'EQ-2026-105',
      title: 'Beachfront Wrapper Drift at Marina Loop',
      description:
        'Windblown snack wrappers and bottle caps caught along the low seawall steps near Lighthouse.',
      category: 'Water Pollution',
      severity: 'low',
      status: 'resolved',
      area: 'Marina & Triplicane',
      address: 'Kamarajar Salai, Marina Lighthouse, Chennai',
      lat: 13.0401,
      lng: 80.2794,
      beforeImage: '/images/chennai/plastic-drain.jpg',
      beforeFallbackColor: '#006D77',
      afterImage: '/images/chennai/marina-coast.jpg',
      afterFallbackColor: '#83C5BE',
      citizenId: 'cit-karthik',
      citizenName: 'Karthik Raj',
      assignedTeamId: 'team-mylapore',
      assignedTeamName: 'Mylapore Heritage Unit',
      alertMode: 'ai_auto',
      startedAt: hoursAgo(12).toISOString(),
      resolvedAt: hoursAgo(10).toISOString(), // Within 24h -> visible on map!
      ...t14h,
    },
    {
      id: 'EQ-2026-106',
      title: 'Shanthi Colony Curbside Waste Cleared',
      description:
        'Scattered leaf litter and plastic sacks beside the storm culvert cleared and swept down to bare asphalt.',
      category: 'Garbage Overflow',
      severity: 'low',
      status: 'resolved',
      area: 'Anna Nagar',
      address: '4th Avenue, Shanthi Colony, Anna Nagar, Chennai',
      lat: 13.0842,
      lng: 80.2128,
      beforeImage: '/images/chennai/roadside-debris.jpg',
      beforeFallbackColor: '#52796F',
      afterImage: '/images/chennai/cleaned-street.jpg',
      afterFallbackColor: '#84A98C',
      citizenId: 'cit-kavya',
      citizenName: 'Kavya Subramanian',
      assignedTeamId: 'team-annanagar',
      assignedTeamName: 'Anna Nagar Rapid Clean',
      alertMode: 'manual',
      startedAt: hoursAgo(16).toISOString(),
      resolvedAt: hoursAgo(13).toISOString(), // Within 24h -> visible on map!
      ...t18h,
    },
    {
      id: 'EQ-2026-107',
      title: 'Velachery Lake Canal Edge Cleanup',
      description:
        'Mixed domestic plastics removed from the eastern feeder canal bank before high tide runoff.',
      category: 'Water Pollution',
      severity: 'critical',
      status: 'resolved',
      area: 'Velachery',
      address: 'Velachery Bypass Rd, Vijayanagar, Chennai',
      lat: 12.9815,
      lng: 80.2225,
      beforeImage: '/images/chennai/plastic-drain.jpg',
      beforeFallbackColor: '#457B9D',
      afterImage: '/images/chennai/adyar-avenue.jpg',
      afterFallbackColor: '#52796F',
      citizenId: 'cit-priya',
      citizenName: 'Priya Sundaram',
      assignedTeamId: 'team-velachery',
      assignedTeamName: 'Velachery Storm Drain Team',
      alertMode: 'ai_auto',
      startedAt: hoursAgo(40).toISOString(),
      resolvedAt: hoursAgo(36).toISOString(), // > 24h -> hidden from map, kept in History!
      ...t36h,
    },
    {
      id: 'EQ-2026-094',
      title: 'Besant Nagar 2nd Avenue Waste Clearout',
      description:
        'Cleared commercial carton piles and swept the pedestrian boulevard along 2nd Avenue.',
      category: 'Roadside Debris',
      severity: 'moderate',
      status: 'resolved',
      area: 'Besant Nagar',
      address: '2nd Avenue, Besant Nagar, Chennai',
      lat: 13.0008,
      lng: 80.2665,
      beforeImage: '/images/chennai/roadside-debris.jpg',
      beforeFallbackColor: '#E29578',
      afterImage: '/images/chennai/cleaned-street.jpg',
      afterFallbackColor: '#83C5BE',
      citizenId: 'cit-meera',
      citizenName: 'Meera Krishnan',
      assignedTeamId: 'team-adyar',
      assignedTeamName: 'Adyar Coastal Squad',
      alertMode: 'manual',
      startedAt: '2026-11-18T11:00:00+05:30',
      resolvedAt: '2026-11-18T14:30:00+05:30',
      ...tNov1,
    },
    {
      id: 'EQ-2026-089',
      title: 'Perambur Station North Drain Desilting',
      description:
        'Removed polythene blockage from northern railway underpass drain grates.',
      category: 'Drainage Block',
      severity: 'critical',
      status: 'resolved',
      area: 'Perambur',
      address: 'Station Road, Perambur, Chennai',
      lat: 13.1180,
      lng: 80.2330,
      beforeImage: '/images/chennai/plastic-drain.jpg',
      beforeFallbackColor: '#E63946',
      afterImage: '/images/chennai/cleaned-street.jpg',
      afterFallbackColor: '#52796F',
      citizenId: 'cit-arjun',
      citizenName: 'Arjun Venkat',
      assignedTeamId: 'team-perambur',
      assignedTeamName: 'Perambur Corporation Team',
      alertMode: 'ai_auto',
      startedAt: '2026-11-09T18:00:00+05:30',
      resolvedAt: '2026-11-10T09:15:00+05:30',
      ...tNov2,
    },
    {
      id: 'EQ-2026-072',
      title: 'Guindy Estate Culvert Clearing',
      description:
        'Industrial packaging debris cleared beside the Guindy arterial service road.',
      category: 'Roadside Debris',
      severity: 'moderate',
      status: 'resolved',
      area: 'Guindy',
      address: 'SIDCO Industrial Estate, Guindy, Chennai',
      lat: 13.0081,
      lng: 80.2145,
      beforeImage: '/images/chennai/roadside-debris.jpg',
      beforeFallbackColor: '#457B9D',
      afterImage: '/images/chennai/adyar-avenue.jpg',
      afterFallbackColor: '#84A98C',
      citizenId: 'cit-kavya',
      citizenName: 'Kavya Subramanian',
      assignedTeamId: 'team-adyar',
      assignedTeamName: 'Adyar Coastal Squad',
      alertMode: 'ai_auto',
      startedAt: '2026-10-22T13:00:00+05:30',
      resolvedAt: '2026-10-22T17:10:00+05:30',
      ...tOct1,
    },
  ];
}

export const INITIAL_AUTHORITY_TEAMS: AuthorityTeam[] = [
  {
    id: 'team-perambur',
    name: 'Perambur Corporation Team',
    area: 'Perambur',
    zone: 'Zone 6 - Thiru-Vi-Ka Nagar',
    supervisor: 'R. Senthil Kumar',
    membersCount: 14,
    lastAlertMode: 'ai_auto',
    lastAlertAt: hoursAgo(3.5).toISOString(),
    dispatchedCount: 19,
  },
  {
    id: 'team-tnagar',
    name: 'T. Nagar Civic Response',
    area: 'T. Nagar',
    zone: 'Zone 10 - Kodambakkam',
    supervisor: 'S. Deepika',
    membersCount: 16,
    lastAlertMode: null,
    dispatchedCount: 24,
  },
  {
    id: 'team-adyar',
    name: 'Adyar Coastal Squad',
    area: 'Adyar',
    zone: 'Zone 13 - Adyar',
    supervisor: 'M. Vignesh',
    membersCount: 12,
    lastAlertMode: 'manual',
    lastAlertAt: hoursAgo(8).toISOString(),
    dispatchedCount: 21,
  },
  {
    id: 'team-mylapore',
    name: 'Mylapore Heritage Unit',
    area: 'Mylapore',
    zone: 'Zone 9 - Teynampet',
    supervisor: 'K. Anitha',
    membersCount: 11,
    lastAlertMode: 'manual',
    lastAlertAt: hoursAgo(5).toISOString(),
    dispatchedCount: 17,
  },
  {
    id: 'team-annanagar',
    name: 'Anna Nagar Rapid Clean',
    area: 'Anna Nagar',
    zone: 'Zone 8 - Anna Nagar',
    supervisor: 'P. Balasubramanian',
    membersCount: 15,
    lastAlertMode: 'ai_auto',
    lastAlertAt: hoursAgo(15).toISOString(),
    dispatchedCount: 22,
  },
  {
    id: 'team-velachery',
    name: 'Velachery Storm Drain Team',
    area: 'Velachery',
    zone: 'Zone 13 - Adyar',
    supervisor: 'N. Harish',
    membersCount: 13,
    lastAlertMode: 'ai_auto',
    lastAlertAt: hoursAgo(38).toISOString(),
    dispatchedCount: 15,
  },
];

export const BASE_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'cit-kavya', name: 'Kavya Subramanian', area: 'Mylapore', posts: 14, resolved: 11 },
  { id: 'cit-arjun', name: 'Arjun Venkat', area: 'Perambur', posts: 12, resolved: 9 },
  { id: 'cit-meera', name: 'Meera Krishnan', area: 'Adyar', posts: 10, resolved: 8 },
  { id: 'cit-karthik', name: 'Karthik Raj', area: 'Triplicane', posts: 9, resolved: 7 },
  { id: 'cit-priya', name: 'Priya Sundaram', area: 'Velachery', posts: 7, resolved: 6 },
  { id: 'cit-surya', name: 'Surya Prakash', area: 'Anna Nagar', posts: 5, resolved: 4 },
];

export function createInitialActivityLogs(): ActivityLogEntry[] {
  return [
    {
      id: 'log-1',
      reportId: 'EQ-2026-102',
      reportTitle: 'Overflowing Bin on Paper Mills Road',
      area: 'Perambur',
      actor: 'AI Triage Monitor',
      actorRole: 'system',
      action: 'AI automatic alert sent to Perambur Corporation Team',
      timestamp: hoursAgo(3.5).toISOString(),
      dateLabel: formatReportTimestamp(hoursAgo(3.5)).dateLabel,
    },
    {
      id: 'log-2',
      reportId: 'EQ-2026-103',
      reportTitle: 'Plastic Litter Along Luz Corner Curb',
      area: 'Mylapore',
      actor: 'Mylapore Heritage Unit',
      actorRole: 'authority',
      action: 'Cleanup work started on site',
      timestamp: hoursAgo(1.2).toISOString(),
      dateLabel: formatReportTimestamp(hoursAgo(1.2)).dateLabel,
    },
    {
      id: 'log-3',
      reportId: 'EQ-2026-105',
      reportTitle: 'Beachfront Wrapper Drift at Marina Loop',
      area: 'Marina & Triplicane',
      actor: 'Mylapore Heritage Unit',
      actorRole: 'authority',
      action: 'Resolved with verified clean photo',
      timestamp: hoursAgo(10).toISOString(),
      dateLabel: formatReportTimestamp(hoursAgo(10)).dateLabel,
    },
  ];
}
