export default function BrandLogo({ variant = 'teal', size = 'md' }) {
  const isLight = variant === 'light';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={size === 'lg' ? 28 : 24}
        height={size === 'lg' ? 28 : 24}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="28"
          height="28"
          rx="7"
          fill={isLight ? '#299D91' : '#299D91'}
        />
        <path
          d="M8.5 14.5C8.5 11.4624 10.9624 9 14 9H19.5V12H14C12.6193 12 11.5 13.1193 11.5 14.5C11.5 15.8807 12.6193 17 14 17H19.5V20H14C10.9624 20 8.5 17.5376 8.5 14.5Z"
          fill="#FFFFFF"
        />
        <circle cx="18" cy="14.5" r="1.75" fill="#FFFFFF" />
      </svg>
      <span
        className={`${textSize} font-bold tracking-tight ${
          isLight ? 'text-white' : 'text-[#299D91]'
        }`}
      >
        CAMPUS<span className="font-medium">desk</span>
      </span>
    </div>
  );
}
