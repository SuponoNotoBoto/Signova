import React from 'react';

interface SignovaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showTagline?: boolean;
  onClick?: () => void;
}

export const SignovaLogo: React.FC<SignovaLogoProps> = ({
  size = 'md',
  inverted = false,
  showTagline = false,
  onClick,
}) => {
  const textColor = inverted ? 'text-[#F8F7F4]' : 'text-[#141414]';
  const strokeColor = inverted ? '#F8F7F4' : '#141414';
  const dotFill = inverted ? '#E5EAAE' : '#141414';

  const dimensions = {
    sm: { icon: 20, text: 'text-[18px]' },
    md: { icon: 24, text: 'text-[21px]' },
    lg: { icon: 28, text: 'text-[25px]' },
  }[size];

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Logomark abstrak terinspirasi dari dua lengkung dialog dan titik koneksi */}
      <svg
        width={dimensions.icon}
        height={dimensions.icon}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M6.5 18.5C6.5 12.701 11.201 8 17 8H20.5"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M21.5 9.5C21.5 15.299 16.799 20 11 20H7.5"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="14" cy="14" r="2.2" fill={dotFill} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-sans font-semibold tracking-[-0.035em] lowercase ${dimensions.text} ${textColor}`}
        >
          signova
        </span>
        {showTagline && (
          <span
            className={`text-[10px] tracking-[0.06em] uppercase mt-1 ${
              inverted ? 'text-[#A6A49E]' : 'text-[#747470]'
            }`}
          >
            A New Way to Connect
          </span>
        )}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="Signova Beranda"
      >
        {content}
      </button>
    );
  }

  return content;
};
