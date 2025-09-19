import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Global initialization state
let serverInitialized = false;
let initializationPromise: Promise<void> | null = null;
let initializationInProgress = false;

export async function middleware(request: NextRequest) {
  // Only initialize once and only for API routes
  if (!serverInitialized && !initializationInProgress && request.nextUrl.pathname.startsWith('/api/')) {
    initializationInProgress = true;
    
    if (!initializationPromise) {
      initializationPromise = (async () => {
        try {
          // Import and initialize server data
          const { preloadData } = await import('./lib/preload-data');
          await preloadData();
          serverInitialized = true;
          initializationInProgress = false;
          console.log('✓ Server data initialized via middleware');
        } catch (error) {
          console.error('✗ Middleware initialization failed:', error);
          serverInitialized = true;
          initializationInProgress = false;
        }
      })();
    }
    
    // Wait for initialization to complete
    await initializationPromise;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match only API routes to prevent unnecessary middleware runs
     */
    '/api/:path*',
  ],
};
