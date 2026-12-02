import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { animateBarColumns } from '../animations/gsapPresets.js';

export default function WeeklyComparisonChart({ series = [] }) {
  const chartRef = useRef(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const maxVal = Math.max(
    4,
    ...series.flatMap((d) => [d.current || 0, d.baseline || 0])
  );

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const bars = el.querySelectorAll('[data-bar="col"]');
      animateBarColumns(bars);
    }, el);
    return () => ctx.revert();
  }, [series]);

  return (
    <div ref={chartRef} className="w-full">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-[#191919]">Weekly Comparison</span>
        <div className="flex items-center gap-4 text-xs text-[#667085]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#299D91]" />
            This week
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#E5E7EB]" />
            Last week
          </span>
        </div>
      </div>

      <div className="relative h-48 flex items-end justify-between gap-2 pt-4 border-b border-[#F0F1F4]">
        {series.map((item, idx) => {
          const baselinePct = Math.round(((item.baseline || 0) / maxVal) * 100);
          const currentPct = Math.round(((item.current || 0) / maxVal) * 100);

          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 h-full flex flex-col items-center justify-end group relative"
            >
              {hoveredIdx === idx && (
                <div className="absolute -top-2 z-10 px-2 py-1 rounded-md bg-[#191919] text-white text-[11px] whitespace-nowrap shadow-md tabular-nums">
                  This week: {item.current} · Last: {item.baseline}
                </div>
              )}

              <div className="w-full flex items-end justify-center gap-1.5 h-36 px-1">
                <div
                  data-bar="col"
                  style={{ height: `${Math.max(8, baselinePct)}%` }}
                  className="w-3 sm:w-3.5 rounded-t-md bg-[#E8EAEE] transition-colors group-hover:bg-[#D5D8DF]"
                />
                <div
                  data-bar="col"
                  style={{ height: `${Math.max(8, currentPct)}%` }}
                  className="w-3 sm:w-3.5 rounded-t-md bg-[#299D91] transition-colors group-hover:bg-[#23877D]"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2.5">
        {series.map((item) => (
          <span
            key={item.label}
            className="flex-1 text-center text-[11px] text-[#878787] tabular-nums truncate"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
