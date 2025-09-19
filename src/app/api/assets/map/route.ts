import { NextResponse } from 'next/server';
import { Asset, Location } from '../../../../types';
import GlobalDataStore from '../../../../lib/global-data-store';

export async function GET() {
  try {
    const dataStore = GlobalDataStore.getInstance();
    await dataStore.initialize();

    // Get all assets for map clustering (thousands of assets)
    const allAssets = dataStore.getAllAssetsForMap();
    const locations = dataStore.getLocations();

    // Add location information to each asset
    const assetsWithLocation = allAssets.map(asset => ({
      ...asset,
      location: locations.find(loc => loc.id === asset.location_id)
    }));


    return NextResponse.json({
      assets: assetsWithLocation,
      total: assetsWithLocation.length
    });
  } catch (error) {
    console.error('Error fetching map assets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch map assets' },
      { status: 500 }
    );
  }
}
