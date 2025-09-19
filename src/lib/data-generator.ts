import { v4 as uuidv4 } from 'uuid';
import { Asset, Location } from '../types';

// Melbourne/Victoria coordinates for realistic data
const MELBOURNE_CENTER = { lat: -37.8136, lng: 144.9631 };
const MELBOURNE_BOUNDS = {
  north: -37.7,
  south: -37.9,
  east: 145.1,
  west: 144.8
};

const ASSET_TYPES = ['vehicle', 'laptop', 'tool', 'sensor', 'equipment', 'furniture'];
const CONDITIONS = ['New', 'Good', 'Fair', 'Poor', 'Damaged', 'Written Off'];
const VEHICLE_NAMES = [
  'Toyota Hilux', 'Ford Ranger', 'Holden Colorado', 'Isuzu D-Max',
  'Mitsubishi Triton', 'Nissan Navara', 'Mazda BT-50', 'Volkswagen Amarok'
];
const LAPTOP_NAMES = [
  'Dell Latitude', 'HP EliteBook', 'Lenovo ThinkPad', 'MacBook Pro',
  'Surface Laptop', 'ASUS ZenBook', 'Acer Swift', 'MSI Prestige'
];
const TOOL_NAMES = [
  'Drill Set', 'Circular Saw', 'Angle Grinder', 'Impact Driver',
  'Multimeter', 'Cable Tester', 'Pressure Gauge', 'Flow Meter'
];
const SENSOR_NAMES = [
  'Temperature Sensor', 'Humidity Monitor', 'Motion Detector', 'Air Quality Sensor',
  'Vibration Sensor', 'Pressure Sensor', 'Light Sensor', 'Noise Monitor'
];

const ASSIGNMENT_OPTIONS = [
  'Warehouse A', 'Warehouse B', 'Maintenance Crew 1', 'Maintenance Crew 2',
  'Maintenance Crew 3', 'Field Team Alpha', 'Field Team Beta', 'Office Staff',
  'Security Team', 'Cleaning Crew', null
];

const TAG_OPTIONS = [
  'construction', 'fleet', 'office', 'maintenance', 'security', 'safety',
  'electrical', 'plumbing', 'HVAC', 'IT', 'warehouse', 'field'
];

const LOCATION_NAMES = [
  'Warehouse A', 'Warehouse B', 'Office Building', 'Maintenance Depot',
  'Construction Site Alpha', 'Construction Site Beta', 'Storage Facility',
  'Distribution Center', 'Service Center', 'Field Office'
];

const MELBOURNE_ADDRESSES = [
  '123 Collins St, Melbourne VIC 3000',
  '456 Bourke St, Melbourne VIC 3000',
  '789 Flinders St, Melbourne VIC 3000',
  '321 Swanston St, Melbourne VIC 3000',
  '654 Elizabeth St, Melbourne VIC 3000',
  '987 Lonsdale St, Melbourne VIC 3000',
  '147 Russell St, Melbourne VIC 3000',
  '258 Exhibition St, Melbourne VIC 3000',
  '369 Spring St, Melbourne VIC 3000',
  '741 Little Collins St, Melbourne VIC 3000'
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomElements<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateRandomCoordinate(): { lat: number; lng: number } {
  return {
    lat: MELBOURNE_BOUNDS.south + Math.random() * (MELBOURNE_BOUNDS.north - MELBOURNE_BOUNDS.south),
    lng: MELBOURNE_BOUNDS.west + Math.random() * (MELBOURNE_BOUNDS.east - MELBOURNE_BOUNDS.west)
  };
}

function generateAssetName(type: string): string {
  switch (type) {
    case 'vehicle':
      return getRandomElement(VEHICLE_NAMES);
    case 'laptop':
      return getRandomElement(LAPTOP_NAMES);
    case 'tool':
      return getRandomElement(TOOL_NAMES);
    case 'sensor':
      return getRandomElement(SENSOR_NAMES);
    default:
      return `${type.charAt(0).toUpperCase() + type.slice(1)} ${Math.floor(Math.random() * 1000)}`;
  }
}

function generateQRCode(): string {
  return `QR-${Math.floor(Math.random() * 900000) + 100000}`;
}

function generateLastSeenAt(): string {
  const now = new Date();
  const hoursAgo = Math.floor(Math.random() * 72); // Within last 3 days
  const lastSeen = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
  return lastSeen.toISOString();
}

export function generateLocations(count: number = 10): Location[] {
  return Array.from({ length: count }, (_, index) => {
    const center = generateRandomCoordinate();
    const offset = 0.01; // Small offset for geofence
    
    return {
      id: uuidv4(),
      name: LOCATION_NAMES[index] || `Location ${index + 1}`,
      address: getRandomElement(MELBOURNE_ADDRESSES),
      geofence: {
        type: 'Polygon' as const,
        coordinates: [[
          [center.lng - offset, center.lat - offset],
          [center.lng + offset, center.lat - offset],
          [center.lng + offset, center.lat + offset],
          [center.lng - offset, center.lat + offset],
          [center.lng - offset, center.lat - offset]
        ]]
      }
    };
  });
}

// Simple seeded random number generator for consistent coordinates
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  nextInt(max: number): number {
    return Math.floor(this.next() * max);
  }
}

export function generateAssets(count: number = 2000, locations: Location[]): Asset[] {
  return Array.from({ length: count }, (_, index) => {
    const type = getRandomElement(ASSET_TYPES);
    const location = getRandomElement(locations);
    
    // Generate coordinate within the location's geofence area using seeded random
    const geofence = location.geofence.coordinates[0];
    const minLng = Math.min(...geofence.map(coord => coord[0]));
    const maxLng = Math.max(...geofence.map(coord => coord[0]));
    const minLat = Math.min(...geofence.map(coord => coord[1]));
    const maxLat = Math.max(...geofence.map(coord => coord[1]));
    
    // Use asset index as seed for consistent coordinates
    const seededRandom = new SeededRandom(index + 1000);
    const coordinate = {
      lng: minLng + seededRandom.next() * (maxLng - minLng),
      lat: minLat + seededRandom.next() * (maxLat - minLat)
    };
    
    return {
      id: uuidv4(),
      qr_code_id: generateQRCode(),
      name: generateAssetName(type),
      type,
      condition: getRandomElement(CONDITIONS) as 'New' | 'Good' | 'Fair' | 'Poor' | 'Damaged' | 'Written Off',
      location_id: location.id,
      geolocation: coordinate,
      last_seen_at: generateLastSeenAt(),
      assigned_to: getRandomElement(ASSIGNMENT_OPTIONS),
      tags: getRandomElements(TAG_OPTIONS, Math.floor(Math.random() * 3) + 1),
      image_url: Math.random() > 0.3 ? `https://i.pravatar.cc/300?img=${Math.floor(Math.random() * 70)}` : null
    };
  });
}
