import { RideStats } from './types';

export const INITIAL_STATS: RideStats = {
  speed: 0,
  power: 0,
  cadence: 0,
  heartRate: 0,
  distance: 0,
  elapsedTime: 0,
  currentGrade: 0,
  calories: 0
};

// Clean Alpe d'Huez demo data with Coordinates for fallback
export const DEMO_ROUTE = {
  name: "Alpe d'Huez (Demo)",
  startLocation: "Bourg d'Oisans",
  endLocation: "Alpe d'Huez",
  totalDistance: 13.8,
  totalElevationGain: 1100,
  description: "The legendary climb.",
  segments: [
    { 
      distanceStart: 0, distanceEnd: 2, grade: 10.4, description: "Start", 
      elevationStart: 717, elevationEnd: 925,
      startCoord: { lat: 45.0544, lng: 6.0289 },
      endCoord: { lat: 45.0601, lng: 6.0350 }
    },
    { 
      distanceStart: 2, distanceEnd: 6, grade: 8.5, description: "Switchbacks", 
      elevationStart: 925, elevationEnd: 1200,
      startCoord: { lat: 45.0601, lng: 6.0350 },
      endCoord: { lat: 45.0720, lng: 6.0500 }
    },
    { 
      distanceStart: 6, distanceEnd: 13.8, grade: 7.9, description: "Summit Push", 
      elevationStart: 1200, elevationEnd: 1850,
      startCoord: { lat: 45.0720, lng: 6.0500 },
      endCoord: { lat: 45.0930, lng: 6.0690 }
    }
  ]
};