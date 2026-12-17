import { ChennaiArea } from './types';

export const CHENNAI_CENTER: [number, number] = [13.0627, 80.2450];

export const CHENNAI_BOUNDS: [[number, number], [number, number]] = [
  [12.86, 80.10], // Southwest Chennai
  [13.21, 80.34], // Northeast Chennai
];

export const CHENNAI_AREAS: ChennaiArea[] = [
  {
    name: 'T. Nagar',
    zone: 'Zone 10 - Kodambakkam',
    ward: 'Ward 136',
    lat: 13.0418,
    lng: 80.2341,
    landmarks: ['Panagal Park', 'Usman Road', 'Pondy Bazaar', 'Mambalam Station'],
  },
  {
    name: 'Adyar',
    zone: 'Zone 13 - Adyar',
    ward: 'Ward 173',
    lat: 13.0012,
    lng: 80.2565,
    landmarks: ['Adyar Depot', 'Gandhi Nagar', 'Indira Nagar', 'Theosophical Society'],
  },
  {
    name: 'Mylapore',
    zone: 'Zone 9 - Teynampet',
    ward: 'Ward 124',
    lat: 13.0339,
    lng: 80.2676,
    landmarks: ['Kapaleeshwarar Temple', 'Luz Corner', 'Santhome', 'Kutchery Road'],
  },
  {
    name: 'Marina & Triplicane',
    zone: 'Zone 9 - Teynampet',
    ward: 'Ward 119',
    lat: 13.0500,
    lng: 80.2824,
    landmarks: ['Marina Beach', 'Lighthouse', 'Triplicane High Road', 'Chepauk'],
  },
  {
    name: 'Anna Nagar',
    zone: 'Zone 8 - Anna Nagar',
    ward: 'Ward 102',
    lat: 13.0850,
    lng: 80.2101,
    landmarks: ['Anna Nagar Tower Park', 'Roundtana', 'Shanthi Colony', 'Thirumangalam'],
  },
  {
    name: 'Perambur',
    zone: 'Zone 6 - Thiru-Vi-Ka Nagar',
    ward: 'Ward 71',
    lat: 13.1187,
    lng: 80.2335,
    landmarks: ['Perambur Railway Station', 'Sembium', 'Paper Mills Road', 'Madhavaram High Rd'],
  },
  {
    name: 'Velachery',
    zone: 'Zone 13 - Adyar',
    ward: 'Ward 178',
    lat: 12.9791,
    lng: 80.2212,
    landmarks: ['Velachery Lake', 'Vijayanagar Bus Stand', 'Phoenix MarketCity', 'Taramani Link'],
  },
  {
    name: 'Besant Nagar',
    zone: 'Zone 13 - Adyar',
    ward: 'Ward 176',
    lat: 13.0002,
    lng: 80.2668,
    landmarks: ["Elliot's Beach", 'Karl Schmidt Memorial', 'Ashtalakshmi Temple', '2nd Avenue'],
  },
  {
    name: 'Nungambakkam',
    zone: 'Zone 9 - Teynampet',
    ward: 'Ward 113',
    lat: 13.0569,
    lng: 80.2425,
    landmarks: ['Valluvar Kottam', 'Khader Nawaz Khan Rd', 'Sterling Road', 'Loyola College'],
  },
  {
    name: 'Guindy',
    zone: 'Zone 13 - Adyar',
    ward: 'Ward 170',
    lat: 13.0067,
    lng: 80.2206,
    landmarks: ['Guindy National Park', 'Kathipara Junction', 'Olympia Tech Park', 'Anna University'],
  },
  {
    name: 'Egmore',
    zone: 'Zone 5 - Royapuram',
    ward: 'Ward 61',
    lat: 13.0732,
    lng: 80.2609,
    landmarks: ['Egmore Station', 'Government Museum', 'Pantheon Road', 'Cooum Bank'],
  },
  {
    name: 'Royapettah',
    zone: 'Zone 9 - Teynampet',
    ward: 'Ward 118',
    lat: 13.0542,
    lng: 80.2640,
    landmarks: ['Express Avenue', 'Royapettah High Rd', 'Whites Road', 'Peters Road'],
  },
];

export interface SearchPlace {
  label: string;
  area: string;
  lat: number;
  lng: number;
  subtitle: string;
}

export const CHENNAI_SEARCH_PLACES: SearchPlace[] = [
  ...CHENNAI_AREAS.map((area) => ({
    label: area.name,
    area: area.name,
    lat: area.lat,
    lng: area.lng,
    subtitle: `${area.zone} · ${area.ward}`,
  })),
  {
    label: 'Marina Beach Promenade',
    area: 'Marina & Triplicane',
    lat: 13.0499,
    lng: 80.2824,
    subtitle: 'Kamarajar Salai, Triplicane',
  },
  {
    label: 'Kapaleeshwarar Temple Tank',
    area: 'Mylapore',
    lat: 13.0335,
    lng: 80.2698,
    subtitle: 'North Mada St, Mylapore',
  },
  {
    label: 'Pondy Bazaar',
    area: 'T. Nagar',
    lat: 13.0405,
    lng: 80.2367,
    subtitle: 'Sir Thyagaraya Rd, T. Nagar',
  },
  {
    label: "Elliot's Beach",
    area: 'Besant Nagar',
    lat: 12.9989,
    lng: 80.2718,
    subtitle: 'Besant Nagar Coastline',
  },
  {
    label: 'Anna Nagar Tower Park',
    area: 'Anna Nagar',
    lat: 13.0846,
    lng: 80.2116,
    subtitle: '3rd Main Rd, Anna Nagar',
  },
  {
    label: 'Chennai Central',
    area: 'Egmore',
    lat: 13.0827,
    lng: 80.2750,
    subtitle: 'Park Town, Chennai',
  },
  {
    label: 'Kathipara Flyover',
    area: 'Guindy',
    lat: 13.0073,
    lng: 80.2054,
    subtitle: 'Guindy Industrial Estate',
  },
  {
    label: 'Perambur Loco Works',
    area: 'Perambur',
    lat: 13.1120,
    lng: 80.2372,
    subtitle: 'Paper Mills Rd, Perambur',
  },
];

export function calculateDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestChennaiArea(lat: number, lng: number): ChennaiArea {
  let nearest = CHENNAI_AREAS[0];
  let bestDist = Infinity;
  for (const area of CHENNAI_AREAS) {
    const dist = calculateDistanceMeters(lat, lng, area.lat, area.lng);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = area;
    }
  }
  return nearest;
}

export function isWithinChennaiBounds(lat: number, lng: number): boolean {
  return (
    lat >= CHENNAI_BOUNDS[0][0] &&
    lat <= CHENNAI_BOUNDS[1][0] &&
    lng >= CHENNAI_BOUNDS[0][1] &&
    lng <= CHENNAI_BOUNDS[1][1]
  );
}
