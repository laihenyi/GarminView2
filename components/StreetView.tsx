import React, { useEffect, useRef, useState } from 'react';
import { RouteData, GeoCoordinate } from '../types';

interface StreetViewProps {
  routeData: RouteData;
  distance: number; // Current distance in km
}

declare global {
  interface Window {
    google: any;
    initMap?: () => void;
  }
}

// Helper to interpolate position based on distance
const getPositionAtDistance = (route: RouteData, distKm: number): GeoCoordinate | null => {
  if (!route.segments || route.segments.length === 0) return null;

  // Find active segment
  const segment = route.segments.find(s => distKm >= s.distanceStart && distKm <= s.distanceEnd);
  if (!segment) {
    // Return last point if finished
    const last = route.segments[route.segments.length - 1];
    return distKm >= last.distanceEnd ? last.endCoord : route.segments[0].startCoord;
  }

  // Linear Interpolation
  const segmentLen = segment.distanceEnd - segment.distanceStart;
  const progress = (distKm - segment.distanceStart) / segmentLen; // 0 to 1

  const lat = segment.startCoord.lat + (segment.endCoord.lat - segment.startCoord.lat) * progress;
  const lng = segment.startCoord.lng + (segment.endCoord.lng - segment.startCoord.lng) * progress;

  return { lat, lng };
};

const StreetView: React.FC<StreetViewProps> = ({ routeData, distance }) => {
  const panoRef = useRef<HTMLDivElement>(null);
  const streetViewObj = useRef<any>(null);
  const [isApiLoaded, setIsApiLoaded] = useState(false);

  // 1. Load Google Maps API
  useEffect(() => {
    if (window.google && window.google.maps) {
      setIsApiLoaded(true);
      return;
    }

    const apiKey = process.env.GOOGLE_MAPS_API_KEY; 
    if (!apiKey) {
      console.warn("No Google Maps API Key found. Street View will not load.");
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`;
    script.async = true;
    script.defer = true;
    
    window.initMap = () => {
      setIsApiLoaded(true);
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup not really possible for global script, but good habit
    };
  }, []);

  // 2. Initialize Panorama
  useEffect(() => {
    if (isApiLoaded && panoRef.current && !streetViewObj.current) {
      streetViewObj.current = new window.google.maps.StreetViewPanorama(panoRef.current, {
        position: { lat: 0, lng: 0 }, // Init defaults
        pov: { heading: 0, pitch: 0 },
        zoom: 0,
        addressControl: false,
        showRoadLabels: false,
        fullscreenControl: false,
        zoomControl: false,
        motionTracking: false,
        motionTrackingControl: false,
        disableDefaultUI: true,
      });
    }
  }, [isApiLoaded]);

  // 3. Update Position based on Distance
  useEffect(() => {
    if (!streetViewObj.current || !routeData) return;

    const position = getPositionAtDistance(routeData, distance);
    
    if (position) {
      // Set position. StreetViewService handles snapping to nearest road automatically usually,
      // but strictly setting position might land in "ocean" if coordinates are bad.
      // We use setPosition which tries to find the pano.
      streetViewObj.current.setPosition(position);
      
      // Optional: Calculate heading towards next point for "Forward" view
      // This requires a bit more math (bearing calculation), skipping for brevity
      // relying on default behavior or manual POV adjustment.
      streetViewObj.current.setPov({
        heading: streetViewObj.current.getPov().heading, // Keep looking where user looks? Or lock forward?
        pitch: 0
      });
    }

  }, [distance, routeData, isApiLoaded]);

  return (
    <div className="absolute inset-0 z-0 bg-black">
      {!isApiLoaded && (
        <div className="flex items-center justify-center h-full text-slate-500">
           Loading Google Maps API...
        </div>
      )}
      <div ref={panoRef} className="w-full h-full opacity-60 pointer-events-none" />
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-velo-dark via-transparent to-black/40" />
    </div>
  );
};

export default StreetView;