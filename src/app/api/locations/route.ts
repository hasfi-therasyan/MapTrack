import { NextResponse } from 'next/server';
import { generateLocations } from '../../../lib/data-generator';

// Generate data once and cache it
let cachedLocations: any[] | null = null;

export async function GET() {
  try {
    if (!cachedLocations) {
      cachedLocations = generateLocations(15);
    }

    return NextResponse.json({
      locations: cachedLocations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch locations' },
      { status: 500 }
    );
  }
}
