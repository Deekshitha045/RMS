import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  color = 'purple', // 'purple' | 'emerald' | 'amber' | 'rose' | 'blue'
  to,
  onClick
}) {
  const navigate = useNavigate();

  const colorStyles = {
    purple: {
      bg: 'bg-gradient-to-br from-purple-500/10 to-indigo-500/5',
      iconBg: 'bg-purple-600 text-white',
      border: 'hover:border-purple-200',
      text: 'text-purple-600'
    },
    emerald: {
      bg: 'bg-gradient-to-br from-emerald-500/10 to-teal-500/5',
      iconBg: 'bg-emerald-600 text-white',
      border: 'hover:border-emerald-200',
      text: 'text-emerald-600'
    },
    amber: {
      bg: 'bg-gradient-to-br from-amber-500/10 to-yellow-500/5',
      iconBg: 'bg-amber-500 text-white',
      border: 'hover:border-amber-200',
      text: 'text-amber-600'
    },
    rose: {
      bg: 'bg-gradient-to-br from-rose-500/10 to-pink-500/5',
      iconBg: 'bg-rose-600 text-white',
      border: 'hover:border-rose-200',
      text: 'text-rose-600'
    },
    blue: {
      bg: 'bg-gradient-to-br from-blue-500/10 to-cyan-500/5',
      iconBg: 'bg-blue-600 text-white',
      border: 'hover:border-blue-200',
      text: 'text-blue-600'
    }
  };

  const currentStyle = colorStyles[color] || colorStyles.purple;

  const handleClick = () => {
    if (onClick) onClick();
    else if (to) navigate(to);
  };

  return (
    <div
      onClick={handleClick}
      className={`p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm ${currentStyle.border} transition-all duration-200 cursor-pointer hover:shadow-md group flex flex-col justify-between relative overflow-hidden`}
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">{title}</span>
        {Icon && (
          <div className={`p-2.5 rounded-xl ${currentStyle.iconBg} shadow-sm group-hover:scale-110 transition-transform`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
        {subtext && <p className="text-xs font-semibold text-slate-500">{subtext}</p>}
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
          <span className={trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}>
            {trend.value}
          </span>
          <span className="text-slate-400 font-normal">{trend.label || 'vs last month'}</span>
        </div>
      )}
    </div>
  );
}
