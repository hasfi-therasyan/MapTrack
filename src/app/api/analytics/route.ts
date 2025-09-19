import { NextResponse } from 'next/server';
import GlobalDataStore from '../../../lib/global-data-store';

export async function GET(request: Request) {
  try {
    const dataStore = GlobalDataStore.getInstance();
    await dataStore.initialize();

    // Get date range parameters from query string
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    // Parse dates or use defaults
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const stats = dataStore.getAssetStats();
    
    if (!stats) {
      return NextResponse.json(
        { error: 'Failed to generate analytics' },
        { status: 500 }
      );
    }

    // Generate additional analytics
    const locations = dataStore.getLocations();
    const assets = dataStore.getAssets();
    
    // Location-based analytics
    const locationStats = locations.map(location => {
      const locationAssets = dataStore.getAssetsByLocation(location.id);
      return {
        id: location.id,
        name: location.name,
        address: location.address,
        assetCount: locationAssets.length,
        assignedAssets: locationAssets.filter(asset => asset.assigned_to).length,
        unassignedAssets: locationAssets.filter(asset => !asset.assigned_to).length,
        conditionBreakdown: locationAssets.reduce((acc, asset) => {
          acc[asset.condition] = (acc[asset.condition] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        typeBreakdown: locationAssets.reduce((acc, asset) => {
          acc[asset.type] = (acc[asset.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      };
    });

    // Recent activity filtered by date range
    const allAssets = dataStore.getAssets();
    const recentActivity = allAssets
      .filter(asset => {
        const assetDate = new Date(asset.last_seen_at);
        return assetDate >= start && assetDate <= end;
      })
      .map(asset => ({
        id: asset.id,
        name: asset.name,
        type: asset.type,
        condition: asset.condition,
        lastSeenAt: asset.last_seen_at,
        location: dataStore.getLocationById(asset.location_id)?.name || 'Unknown',
        assignedTo: asset.assigned_to
      }))
      .sort((a, b) => new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime());

    // Maintenance alerts (assets that need attention)
    const maintenanceAlerts = assets.filter(asset => 
      asset.condition === 'Poor' || 
      asset.condition === 'Damaged' || 
      asset.condition === 'Written Off'
    ).map(asset => ({
      id: asset.id,
      name: asset.name,
      type: asset.type,
      condition: asset.condition,
      priority: asset.condition === 'Written Off' ? 'High' : 
                asset.condition === 'Damaged' ? 'Medium' : 'Low',
      location: dataStore.getLocationById(asset.location_id)?.name || 'Unknown',
      assignedTo: asset.assigned_to,
      lastSeenAt: asset.last_seen_at
    }));

    // Utilization metrics
    const totalAssets = assets.length;
    const assignedAssets = assets.filter(asset => asset.assigned_to).length;
    const utilizationRate = totalAssets > 0 ? (assignedAssets / totalAssets) * 100 : 0;

    // Condition health score
    const conditionWeights = {
      'New': 100,
      'Good': 80,
      'Fair': 60,
      'Poor': 30,
      'Damaged': 10,
      'Written Off': 0
    };
    
    const healthScore = assets.reduce((total, asset) => {
      return total + (conditionWeights[asset.condition as keyof typeof conditionWeights] || 0);
    }, 0) / totalAssets;

    // Generate trend data for area charts based on selected date range
    const generateTrendData = (baseValue: number, variance: number = 0.1) => {
      const data = [];
      const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const stepSize = Math.max(1, Math.floor(daysDiff / 30)); // Max 30 data points
      
      for (let i = 0; i <= daysDiff; i += stepSize) {
        const date = new Date(start);
        date.setDate(date.getDate() + i);
        
        // Skip if date is beyond end date
        if (date > end) break;
        
        // Add some realistic variance to the data
        const randomFactor = 1 + (Math.random() - 0.5) * variance;
        const value = Math.max(0, Math.round(baseValue * randomFactor));
        
        data.push({
          date: date.toISOString().split('T')[0],
          value: value
        });
      }
      
      return data;
    };

    return NextResponse.json({
      overview: {
        ...stats,
        utilizationRate: Math.round(utilizationRate * 100) / 100,
        healthScore: Math.round(healthScore * 100) / 100,
        maintenanceAlertsCount: maintenanceAlerts.length,
        recentActivityCount: recentActivity.length
      },
      locationStats,
      recentActivity,
      maintenanceAlerts,
      trends: {
        assetUtilization: generateTrendData(utilizationRate, 0.15),
        maintenanceCosts: generateTrendData(15000, 0.3), // Simulated maintenance costs
        assetHealth: generateTrendData(healthScore, 0.1)
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
