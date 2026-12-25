export function MosaicTrim({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-full overflow-hidden leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        width="100%"
        height="6"
        viewBox="0 0 120 6"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block w-full h-[6px]"
      >
        <defs>
          <pattern
            id="nile-mosaic-pattern"
            x="0"
            y="0"
            width="24"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <rect x="0" y="0" width="24" height="6" fill="#0066B2" />
            <polygon points="0,3 6,0 12,3 6,6" fill="#F5B700" />
            <polygon points="12,3 18,0 24,3 18,6" fill="#0A2239" />
            <rect x="5" y="2" width="2" height="2" fill="#FFFFFF" />
            <rect x="17" y="2" width="2" height="2" fill="#F5B700" />
          </pattern>
        </defs>
        <rect width="120" height="6" fill="url(#nile-mosaic-pattern)" />
      </svg>
    </div>
  );
}
