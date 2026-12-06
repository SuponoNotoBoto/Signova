import Link from 'next/link';
import React from 'react';

interface SignovaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  showTagline?: boolean;
  collapsed?: boolean;
  href?: string;
}

export const SignovaLogo: React.FC<SignovaLogoProps> = ({
  size = 'md',
  inverted = false,
  showTagline = false,
  collapsed = false,
  href,
}) => {
  const textColor = inverted ? 'text-[#F8F7F4]' : 'text-[#141414]';

  const dimensions = {
    sm: { width: 15, height: 28, text: 'text-[18px]', gap: 'gap-2' },
    md: { width: 18, height: 34, text: 'text-[21px]', gap: 'gap-2.5' },
    lg: { width: 21, height: 40, text: 'text-[25px]', gap: 'gap-2.5' },
  }[size];

  const content = (
    <span className={`inline-flex items-center select-none ${collapsed ? 'gap-0' : dimensions.gap}`}>
      <img
        src="/images/logo-signova.png"
        alt=""
        width={dimensions.width}
        height={dimensions.height}
        aria-hidden="true"
        className={`shrink-0 object-contain ${inverted ? 'brightness-0 invert' : ''}`}
        style={{ height: dimensions.height, width: 'auto' }}
      />
      <span
        className={`flex flex-col leading-[1.28] py-0.5 overflow-hidden whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'max-w-0 opacity-0 -translate-x-1' : 'max-w-[160px] opacity-100 translate-x-0'
        }`}
      >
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
