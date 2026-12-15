import React from 'react';

interface BrandMarkProps {
  className?: string;
  size?: number;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  size = 22,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Interlocking reciprocal time-exchange arcs */}
      <path
        d="M7.5 11.5C7.5 7.91015 10.4101 5 14 5C16.7165 5 19.0439 6.66603 20.0144 9.03152"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M17.2 9.4L20.5 9.8L21.1 6.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 16.5C20.5 20.0899 17.5899 23 14 23C11.2835 23 8.95608 21.334 7.98562 18.9685"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M10.8 18.6L7.5 18.2L6.9 21.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="2.2" fill="currentColor" />
    </svg>
  );
};
