import { NextResponse } from 'next/server';
import { Asset, Location } from '../../../../types';
import GlobalDataStore from '../../../../lib/global-data-store';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const dataStore = GlobalDataStore.getInstance();
    await dataStore.initialize();
    
    const asset = dataStore.getAssetById(params.id);
    
    if (!asset) {
      return NextResponse.json(
        { error: 'Asset not found' },
        { status: 404 }
      );
    }

    // Add location information
    const location = dataStore.getLocationById(asset.location_id);
    const assetWithLocation = {
      ...asset,
      location
    };

    return NextResponse.json(assetWithLocation);
  } catch (error) {
    console.error('Error fetching asset:', error);
    return NextResponse.json(
      { error: 'Failed to fetch asset' },
      { status: 500 }
    );
  }
}
