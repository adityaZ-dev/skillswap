import React from 'react';

interface CategoryMotifProps {
  category: string;
}

export const CategoryMotif: React.FC<CategoryMotifProps> = ({ category }) => {
  switch (category) {
    case 'Programming':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          fill="none"
          className="h-full w-full"
        >
          <path
            d="M16 54L36 34L16 14M48 54H84M96 20H148M112 36H176M136 52H196"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="148" cy="20" r="3" fill="#00E5A0" fillOpacity="0.7" />
          <circle cx="176" cy="36" r="2.5" fill="#2563EB" fillOpacity="0.8" />
          <circle cx="196" cy="52" r="3" fill="#60A5FA" fillOpacity="0.65" />
        </svg>
      );
    case 'Design':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          fill="none"
          className="h-full w-full"
        >
          <path
            d="M18 56C48 12 104 64 146 20C166 0 192 22 206 44"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect
            x="138"
            y="14"
            width="10"
            height="10"
            rx="2"
            stroke="#00E5A0"
            strokeOpacity="0.75"
            strokeWidth="1.4"
          />
          <circle cx="76" cy="37" r="14" stroke="#2563EB" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="206" cy="44" r="3" fill="#60A5FA" fillOpacity="0.75" />
        </svg>
      );
    case 'Data & AI':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          fill="none"
          className="h-full w-full"
        >
          <path
            d="M24 50L70 22L122 44L168 18L202 38M70 22L122 18L168 50"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="1.4"
          />
          <circle cx="24" cy="50" r="3" fill="#2563EB" fillOpacity="0.75" />
          <circle cx="70" cy="22" r="3.5" fill="#60A5FA" fillOpacity="0.8" />
          <circle cx="122" cy="44" r="3" fill="#00E5A0" fillOpacity="0.7" />
          <circle cx="168" cy="18" r="3.5" fill="#00E5A0" fillOpacity="0.8" />
          <circle cx="202" cy="38" r="2.5" fill="#2563EB" fillOpacity="0.7" />
        </svg>
      );
    case 'Languages':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          fill="none"
          className="h-full w-full"
        >
          <circle cx="164" cy="36" r="26" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.3" />
          <ellipse cx="164" cy="36" rx="13" ry="26" stroke="#2563EB" strokeOpacity="0.45" strokeWidth="1.3" />
          <path
            d="M138 36H190M24 26H86M24 40H68M24 54H94"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Music':
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          fill="none"
          className="h-full w-full"
        >
          {[22, 34, 46, 58, 70, 82, 94, 106, 118, 130, 142, 154, 166, 178, 190].map(
            (x, idx) => {
              const heights = [16, 28, 42, 24, 48, 34, 20, 44, 52, 28, 38, 22, 46, 30, 18];
              const h = heights[idx];
              const y = (72 - h) / 2;
              return (
                <rect
                  key={x}
                  x={x}
                  y={y}
                  width="4"
                  height={h}
                  rx="2"
                  fill={idx % 3 === 0 ? '#00E5A0' : idx % 2 === 0 ? '#2563EB' : 'currentColor'}
                  fillOpacity={idx % 3 === 0 ? 0.5 : idx % 2 === 0 ? 0.45 : 0.2}
                />
              );
            }
          )}
        </svg>
      );
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          fill="none"
          className="h-full w-full"
        >
          <path
            d="M20 22H128M20 36H186M20 50H150"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M178 16L194 32L178 48"
            stroke="#2563EB"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
