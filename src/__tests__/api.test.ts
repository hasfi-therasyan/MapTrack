import { generateAssets, generateLocations } from '@/lib/data-generator';

describe('Data Generation', () => {
  test('should generate locations with correct structure', () => {
    const locations = generateLocations(5);
    
    expect(locations).toHaveLength(5);
    locations.forEach(location => {
      expect(location).toHaveProperty('id');
      expect(location).toHaveProperty('name');
      expect(location).toHaveProperty('address');
      expect(location).toHaveProperty('geofence');
      expect(location.geofence).toHaveProperty('type', 'Polygon');
      expect(location.geofence).toHaveProperty('coordinates');
      expect(Array.isArray(location.geofence.coordinates)).toBe(true);
    });
  });

  test('should generate assets with correct structure', () => {
    const locations = generateLocations(3);
    const assets = generateAssets(10, locations);
    
    expect(assets).toHaveLength(10);
    assets.forEach(asset => {
      expect(asset).toHaveProperty('id');
      expect(asset).toHaveProperty('qr_code_id');
      expect(asset).toHaveProperty('name');
      expect(asset).toHaveProperty('type');
      expect(asset).toHaveProperty('condition');
      expect(asset).toHaveProperty('location_id');
      expect(asset).toHaveProperty('geolocation');
      expect(asset).toHaveProperty('last_seen_at');
      expect(asset).toHaveProperty('assigned_to');
      expect(asset).toHaveProperty('tags');
      expect(asset).toHaveProperty('image_url');
      
      // Check that location_id references a valid location
      expect(locations.some(loc => loc.id === asset.location_id)).toBe(true);
      
      // Check geolocation structure
      expect(asset.geolocation).toHaveProperty('lat');
      expect(asset.geolocation).toHaveProperty('lng');
      expect(typeof asset.geolocation.lat).toBe('number');
      expect(typeof asset.geolocation.lng).toBe('number');
    });
  });

  test('should generate assets with Melbourne coordinates', () => {
    const locations = generateLocations(2);
    const assets = generateAssets(5, locations);
    
    assets.forEach(asset => {
      // Melbourne bounds: lat -37.7 to -37.9, lng 144.8 to 145.1
      expect(asset.geolocation.lat).toBeGreaterThanOrEqual(-37.9);
      expect(asset.geolocation.lat).toBeLessThanOrEqual(-37.7);
      expect(asset.geolocation.lng).toBeGreaterThanOrEqual(144.8);
      expect(asset.geolocation.lng).toBeLessThanOrEqual(145.1);
    });
  });
});








