import { NextResponse } from 'next/server';
import { Asset, Location } from '../../../types';
import GlobalDataStore from '../../../lib/global-data-store';

export async function GET(request: Request) {
  try {
    const dataStore = GlobalDataStore.getInstance();
    await dataStore.initialize();

    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit');
    const offset = searchParams.get('offset');
    const type = searchParams.get('type');
    const condition = searchParams.get('condition');
    const assigned = searchParams.get('assigned');

    let assets = dataStore.getAssets();

    // Apply filters
    if (type) {
      assets = assets.filter(asset => asset.type === type);
    }

    if (condition) {
      assets = assets.filter(asset => asset.condition === condition);
    }

    if (assigned === 'true') {
      assets = assets.filter(asset => asset.assigned_to !== null);
    } else if (assigned === 'false') {
      assets = assets.filter(asset => asset.assigned_to === null);
    }

    // Apply pagination
    const startIndex = offset ? parseInt(offset) : 0;
    const endIndex = limit ? startIndex + parseInt(limit) : assets.length;
    const paginatedAssets = assets.slice(startIndex, endIndex);

    // Add location information
    const locations = dataStore.getLocations();
    const assetsWithLocation = paginatedAssets.map(asset => ({
      ...asset,
      location: locations.find(loc => loc.id === asset.location_id)
    }));

    return NextResponse.json({
      assets: assetsWithLocation,
      total: assets.length,
      hasMore: endIndex < assets.length
    });
  } catch (error) {
    console.error('Error fetching assets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch assets' },
      { status: 500 }
    );
  }
}
