import { useState } from 'react';

interface PerfumeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function PerfumeImage({ src, alt, className = '' }: PerfumeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0D1914] via-[#080E0B] to-[#060908] text-[#A6B4AC] p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="48"
          height="64"
          viewBox="0 0 48 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-3 opacity-60"
          aria-hidden="true"
        >
          <rect x="17" y="4" width="14" height="8" rx="1" stroke="#C9A96E" strokeWidth="1.25" />
          <rect x="20" y="12" width="8" height="5" stroke="#A6B4AC" strokeWidth="1.25" />
          <rect
            x="9"
            y="17"
            width="30"
            height="41"
            rx="3"
            fill="#12231B"
            stroke="#2B8A63"
            strokeWidth="1.25"
          />
          <rect x="14" y="27" width="20" height="18" stroke="#C9A96E" strokeOpacity="0.45" strokeWidth="1" />
        </svg>
        <span className="font-display text-sm tracking-wide text-[#F1F4F0] text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
