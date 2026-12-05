import Link from 'next/link';
import React from 'react';

interface SignovaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showTagline?: boolean;
  href?: string;
}

export const SignovaLogo: React.FC<SignovaLogoProps> = ({
  size = 'md',
  inverted = false,
  showTagline = false,
  href,
}) => {
  const textColor = inverted ? 'text-[#F8F7F4]' : 'text-[#141414]';

  const dimensions = {
    sm: { icon: 24, text: 'text-[18px]' },
    md: { icon: 30, text: 'text-[21px]' },
    lg: { icon: 36, text: 'text-[25px]' },
  }[size];

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/Logo%20Signova.jpg"
        alt=""
        width={dimensions.icon}
        height={dimensions.icon}
        aria-hidden="true"
        className={`shrink-0 rounded-full object-cover ${
          inverted ? 'invert' : 'mix-blend-multiply'
        }`}
        style={{ width: dimensions.icon, height: dimensions.icon }}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-sans font-semibold tracking-[-0.035em] lowercase ${dimensions.text} ${textColor}`}
        >
          signova
        </span>
        {showTagline && (
          <span
            className={`text-[10px] tracking-[0.06em] uppercase mt-1 ${
              inverted ? 'text-[#C5C2B8]' : 'text-[#595955]'
            }`}
          >
            A New Way to Connect
          </span>
        )}
      </span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
        aria-label="Signova Beranda"
      >
        {content}
      </Link>
    );
  }

  return content;
};
