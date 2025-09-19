import GlobalDataStore from './global-data-store';

// Preload data in the background
let preloadPromise: Promise<void> | null = null;

export function preloadData(): Promise<void> {
  if (preloadPromise) {
    return preloadPromise;
  }

  preloadPromise = (async () => {
    try {
      console.log('Starting data preload...');
      const dataStore = GlobalDataStore.getInstance();
      await dataStore.initialize();
      console.log('Data preloaded successfully');
    } catch (error) {
      console.error('Data preload failed:', error);
      throw error;
    }
  })();

  return preloadPromise;
}
