import { Asset, Location } from '../types';
import { generateAssets, generateLocations } from './data-generator';

// Global data store to ensure consistency across all API routes
class GlobalDataStore {
  private static instance: GlobalDataStore;
  private assets: Asset[] | null = null;
  private locations: Location[] | null = null;
  private initialized = false;

  private constructor() {}

  public static getInstance(): GlobalDataStore {
    if (!GlobalDataStore.instance) {
      GlobalDataStore.instance = new GlobalDataStore();
    }
    return GlobalDataStore.instance;
  }

  private initializationPromise: Promise<void> | null = null;

  public async initialize(): Promise<void> {
    if (this.initialized) return;
    
    // If initialization is already in progress, wait for it
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this._doInitialize();
    return this.initializationPromise;
  }

  private async _doInitialize(): Promise<void> {
    if (this.initialized) return;

    console.log('Initializing global data store...');
    
    try {
      // Generate locations first (fast)
      this.locations = generateLocations(15);
      console.log(`Generated ${this.locations.length} locations`);
      
      // Generate assets in chunks to prevent blocking
      this.assets = [];
      const chunkSize = 500;
      const totalAssets = 2000;
      
      for (let i = 0; i < totalAssets; i += chunkSize) {
        const endIndex = Math.min(i + chunkSize, totalAssets);
        const chunk = generateAssets(endIndex - i, this.locations);
        this.assets.push(...chunk);
        
        // Allow other operations to run
        if (i + chunkSize < totalAssets) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      
      this.initialized = true;
      console.log(`Generated ${this.assets.length} assets and ${this.locations.length} locations`);
    } catch (error) {
      console.error('Error during data store initialization:', error);
      // Set minimal data to prevent crashes
      this.locations = generateLocations(5);
      this.assets = generateAssets(100, this.locations);
      this.initialized = true;
      console.log(`Fallback: Generated ${this.assets.length} assets and ${this.locations.length} locations`);
    }
  }

  public getAssets(): Asset[] {
    if (!this.assets) {
      throw new Error('Data store not initialized');
    }
    return this.assets;
  }

  public getAllAssetsForMap(): Asset[] {
    // Return all assets for map clustering (thousands of assets)
    return this.getAssets();
  }

  public getLocations(): Location[] {
    if (!this.locations) {
      throw new Error('Data store not initialized');
    }
    return this.locations;
  }

  public getAssetById(id: string): Asset | undefined {
    return this.assets?.find(asset => asset.id === id);
  }

  public getLocationById(id: string): Location | undefined {
    return this.locations?.find(location => location.id === id);
  }

  public getAssetsByLocation(locationId: string): Asset[] {
    return this.assets?.filter(asset => asset.location_id === locationId) || [];
  }

  public getAssetsByType(type: string): Asset[] {
    return this.assets?.filter(asset => asset.type === type) || [];
  }

  public getAssetsByCondition(condition: string): Asset[] {
    return this.assets?.filter(asset => asset.condition === condition) || [];
  }

  public getAssetsByAssignedTo(assignedTo: string): Asset[] {
    return this.assets?.filter(asset => asset.assigned_to === assignedTo) || [];
  }

  public getUnassignedAssets(): Asset[] {
    return this.assets?.filter(asset => !asset.assigned_to) || [];
  }

  public getRecentAssets(hours: number = 24): Asset[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.assets?.filter(asset => new Date(asset.last_seen_at) > cutoff) || [];
  }

  public getAssetStats() {
    if (!this.assets || !this.locations) {
      return null;
    }

    const totalAssets = this.assets.length;
    const totalLocations = this.locations.length;
    const assignedAssets = this.assets.filter(asset => asset.assigned_to).length;
    const unassignedAssets = totalAssets - assignedAssets;

    const typeStats = this.assets.reduce((acc, asset) => {
      acc[asset.type] = (acc[asset.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const conditionStats = this.assets.reduce((acc, asset) => {
      acc[asset.condition] = (acc[asset.condition] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const recentAssets = this.getRecentAssets(24).length;

    return {
      totalAssets,
      totalLocations,
      assignedAssets,
      unassignedAssets,
      typeStats,
      conditionStats,
      recentAssets,
      lastUpdated: new Date().toISOString()
    };
  }
}

export default GlobalDataStore;
