import React from 'react';

interface RiskGaugeProps {
  score: number;
  label: string;
  tone: 'safe' | 'low' | 'medium' | 'high' | 'critical';
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score, label, tone }) => {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeClass =
    tone === 'critical' || tone === 'high'
      ? 'stroke-red-500'
      : tone === 'medium'
        ? 'stroke-amber-500'
        : tone === 'low'
          ? 'stroke-cyan-500'
          : 'stroke-emerald-500';

  const textClass =
    tone === 'critical' || tone === 'high'
      ? 'text-red-600 dark:text-red-400'
      : tone === 'medium'
        ? 'text-amber-600 dark:text-amber-400'
        : tone === 'low'
          ? 'text-cyan-600 dark:text-cyan-400'
          : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-slate-200 dark:stroke-slate-800"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`${strokeClass} transition-[stroke-dashoffset] duration-300 ease-out`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {clamped}
          </span>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            / 100
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Assessment Classification
        </div>
        <div className={`mt-1 text-xl font-bold tracking-tight ${textClass}`}>
          {label}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Score reflects weighted browser heuristics across structural, domain, and linguistic rules.
        </p>
      </div>
    </div>
  );
};
