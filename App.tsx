import React, { useState, useEffect, useRef } from 'react';
import { RouteData, RideStats, ConnectionStatus } from './types';
import { INITIAL_STATS, DEMO_ROUTE } from './constants';
import { generateRoute } from './services/geminiService';
import { BluetoothService } from './services/bluetoothService';
import { calculateSpeed } from './services/physicsService';

import StatCard from './components/StatCard';
import ElevationProfile from './components/ElevationProfile';
import BluetoothPanel from './components/BluetoothPanel';
import StreetView from './components/StreetView';

const App: React.FC = () => {
  // State
  const [routeData, setRouteData] = useState<RouteData>(DEMO_ROUTE);
  const [stats, setStats] = useState<RideStats>(INITIAL_STATS);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [routeInput, setRouteInput] = useState({ start: '', end: '' });
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Services
  const bluetoothRef = useRef<BluetoothService | null>(null);

  // Initialize Bluetooth Service
  useEffect(() => {
    bluetoothRef.current = new BluetoothService(
      (power, cadence) => {
        setStats(prev => ({ ...prev, power, cadence }));
      },
      (status) => {
        setConnectionStatus(status);
      }
    );
    return () => {
      bluetoothRef.current?.disconnect();
    };
  }, []);

  // Main Physics Loop (Runs constantly)
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(currentStats => {
        // 1. Determine active segment for Grade
        const currentSegment = routeData.segments.find(
          seg => currentStats.distance >= seg.distanceStart && currentStats.distance <= seg.distanceEnd
        ) || routeData.segments[routeData.segments.length - 1];
        
        const currentGrade = currentSegment ? currentSegment.grade : 0;

        // 2. Physics Engine: Calculate Speed from Real Power & Grade
        const realSpeedKph = calculateSpeed(currentStats.power, currentGrade);

        // 3. Update Distance
        // Distance = Speed * Time. Interval is 1s (1/3600 h)
        const distanceDelta = realSpeedKph / 3600; 
        const newDistance = Math.min(routeData.totalDistance, currentStats.distance + distanceDelta);

        // 4. Energy
        const kJ = (currentStats.power * 1) / 1000;
        const kCalDelta = kJ / 4.18 / 0.24;

        return {
          ...currentStats,
          speed: realSpeedKph,
          distance: newDistance,
          currentGrade: currentGrade,
          calories: currentStats.calories + kCalDelta,
          elapsedTime: realSpeedKph > 0.1 ? currentStats.elapsedTime + 1 : currentStats.elapsedTime
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [routeData]); // Re-bind if route changes

  const handleConnect = () => {
    bluetoothRef.current?.connect();
  };

  const handleDisconnect = () => {
    bluetoothRef.current?.disconnect();
  };

  const handlePlanRoute = async () => {
    if (!routeInput.start || !routeInput.end) return;
    setIsLoadingRoute(true);
    setErrorMsg(null);
    try {
      const data = await generateRoute(routeInput.start, routeInput.end);
      setRouteData(data);
      setStats(INITIAL_STATS); 
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Route generation failed");
    } finally {
      setIsLoadingRoute(false);
    }
  };

  return (
    <div className="relative h-screen w-screen bg-black overflow-hidden flex flex-col">
      
      {/* 1. Real Street View Layer */}
      <StreetView routeData={routeData} distance={stats.distance} />

      {/* 2. Top Bar */}
      <header className="relative z-10 p-4 flex justify-between items-start pointer-events-none">
        <div className="pointer-events-auto">
          <h1 className="text-3xl font-black italic tracking-tighter text-white drop-shadow-lg">VELO<span className="text-velo-accent">SYNTH</span> <span className="text-xs font-normal opacity-50 not-italic align-middle">PRO</span></h1>
          <div className="mt-2 bg-black/60 backdrop-blur-md p-3 rounded border border-white/10 inline-block shadow-lg">
            <div className="text-xs text-slate-400">ACTIVE ROUTE</div>
            <div className="text-lg font-bold text-white leading-tight">{routeData.name}</div>
            <div className="text-xs text-velo-accent">{routeData.startLocation} ➔ {routeData.endLocation}</div>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col gap-2 items-end">
           <div className="bg-velo-card p-3 rounded-lg border border-slate-700 shadow-xl w-64">
             <div className="space-y-2">
               <input 
                 type="text" 
                 placeholder="Start (e.g. Taipei 101)" 
                 className="w-full bg-slate-800 text-xs p-2 rounded border border-slate-600 text-white focus:border-velo-accent outline-none"
                 value={routeInput.start}
                 onChange={(e) => setRouteInput({...routeInput, start: e.target.value})}
               />
               <input 
                 type="text" 
                 placeholder="End (e.g. Yangmingshan)" 
                 className="w-full bg-slate-800 text-xs p-2 rounded border border-slate-600 text-white focus:border-velo-accent outline-none"
                 value={routeInput.end}
                 onChange={(e) => setRouteInput({...routeInput, end: e.target.value})}
               />
               <button 
                onClick={handlePlanRoute}
                disabled={isLoadingRoute}
                className="w-full bg-velo-accent text-velo-dark text-xs font-bold py-2 rounded hover:brightness-110 disabled:opacity-50"
               >
                 {isLoadingRoute ? 'GENERATING WAYPOINTS...' : 'PLAN ROUTE'}
               </button>
             </div>
           </div>
           {errorMsg && <div className="bg-red-500/80 text-white text-[10px] p-2 rounded max-w-[250px]">{errorMsg}</div>}
        </div>
      </header>

      {/* 3. Main HUD */}
      <main className="relative z-10 flex-1 flex flex-col justify-end p-6 pb-8 gap-6 pointer-events-none">
        
        {/* Connection Overlay */}
        {connectionStatus !== ConnectionStatus.CONNECTED && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-50 backdrop-blur-sm pointer-events-auto">
             <BluetoothPanel 
               status={connectionStatus} 
               onConnect={handleConnect}
               onDisconnect={handleDisconnect}
             />
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 pointer-events-auto">
          
          <div className="md:col-span-4 lg:col-span-2 row-span-2 h-[220px]">
             <ElevationProfile routeData={routeData} currentDistance={stats.distance} />
          </div>

          <StatCard label="Watts" value={stats.power} unit="w" color={stats.power > 250 ? 'danger' : stats.power > 150 ? 'warning' : 'accent'} subValue="REAL INPUT" />
          <StatCard label="Speed" value={stats.speed.toFixed(1)} unit="km/h" color="default" />
          <StatCard label="Cadence" value={stats.cadence} unit="rpm" />
          <StatCard label="Grade" value={stats.currentGrade.toFixed(1)} unit="%" color={stats.currentGrade > 5 ? 'danger' : 'default'} />
          
          <StatCard label="Distance" value={stats.distance.toFixed(2)} unit="km" subValue={`Total: ${routeData.totalDistance.toFixed(1)}`} />
          <StatCard label="Time" value={new Date(stats.elapsedTime * 1000).toISOString().substr(11, 8)} />
          <StatCard label="Calories" value={Math.floor(stats.calories)} unit="kcal" />
          
        </div>
      </main>
    </div>
  );
};

export default App;