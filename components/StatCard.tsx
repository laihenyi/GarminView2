import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: 'default' | 'accent' | 'success' | 'warning' | 'danger';
  subValue?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, unit, color = 'default', subValue }) => {
  const colorClasses = {
    default: 'text-white',
    accent: 'text-velo-accent',
    success: 'text-velo-success',
    warning: 'text-velo-warning',
    danger: 'text-velo-danger',
  };

  return (
    <div className="bg-velo-card bg-opacity-80 backdrop-blur-md rounded-xl p-4 border border-slate-700 shadow-lg flex flex-col items-center justify-center min-w-[120px]">
      <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">{label}</span>
      <div className={`text-4xl font-mono font-bold ${colorClasses[color]} flex items-baseline gap-1`}>
        {value}
        {unit && <span className="text-sm font-sans text-slate-500 font-normal">{unit}</span>}
      </div>
      {subValue && <span className="text-xs text-slate-500 mt-1">{subValue}</span>}
    </div>
  );
};

export default StatCard;