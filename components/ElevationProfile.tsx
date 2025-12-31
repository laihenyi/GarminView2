import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { RouteData } from '../types';

interface ElevationProfileProps {
  routeData: RouteData;
  currentDistance: number;
}

const ElevationProfile: React.FC<ElevationProfileProps> = ({ routeData, currentDistance }) => {
  // Transform segments into a plottable array
  const data = React.useMemo(() => {
    const points: any[] = [];
    routeData.segments.forEach(seg => {
      points.push({ km: seg.distanceStart, elev: seg.elevationStart, grade: seg.grade });
      points.push({ km: seg.distanceEnd, elev: seg.elevationEnd, grade: seg.grade });
    });
    return points;
  }, [routeData]);

  return (
    <div className="h-full w-full bg-velo-card bg-opacity-60 backdrop-blur-sm rounded-xl p-4 border border-slate-700">
      <h3 className="text-slate-400 text-sm font-semibold mb-2 flex justify-between">
        <span>ELEVATION PROFILE</span>
        <span className="text-velo-accent">{routeData.totalElevationGain}m Gain</span>
      </h3>
      <div className="h-[120px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorElev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="km" 
              type="number" 
              domain={[0, 'auto']} 
              tick={{fill: '#64748b', fontSize: 10}} 
              unit="km"
            />
            <YAxis 
              hide 
              domain={['auto', 'auto']}
            />
            <Tooltip 
              contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9'}}
              itemStyle={{color: '#38bdf8'}}
              labelFormatter={(val) => `${Number(val).toFixed(1)} km`}
            />
            <Area 
              type="monotone" 
              dataKey="elev" 
              stroke="#38bdf8" 
              fillOpacity={1} 
              fill="url(#colorElev)" 
              strokeWidth={2}
            />
            <ReferenceLine x={currentDistance} stroke="#facc15" strokeDasharray="3 3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ElevationProfile;