export default function ResolutionGauge({ resolved = 0, total = 0 }) {
  const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const radius = 56;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-40 h-24 flex items-end justify-center">
        <svg viewBox="0 0 140 80" className="w-full h-full overflow-visible">
          <path
            d="M 14 70 A 56 56 0 0 1 126 70"
            fill="none"
            stroke="#E8EAEE"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 14 70 A 56 56 0 0 1 126 70"
            fill="none"
            stroke="#299D91"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute bottom-1 text-center">
          <span className="text-xl font-bold text-[#191919] tabular-nums">{pct}%</span>
        </div>
      </div>
      <p className="text-[11px] text-[#667085] mt-1 tabular-nums">
        {resolved} of {total} cases resolved
      </p>
    </div>
  );
}
