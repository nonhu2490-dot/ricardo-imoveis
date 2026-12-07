import type { SVGProps } from 'react';

interface BrandLogoMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
  animateStrokes?: boolean;
}

/**
 * Exclusive transparent-background, free-standing architectural monogram for Ricardo Kretli.
 * Open composition with zero enclosing square or circle: sculpted R & K, coastal horizon wave, and crest.
 */
export function BrandLogoMark({
  size = 48,
  animateStrokes = false,
  className = '',
  ...props
}: BrandLogoMarkProps) {
  const height = Math.round((size * 84) / 120);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 120 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`bg-transparent overflow-visible ${className}`}
      {...props}
    >
      {/* Subtle architectural roofline crest */}
      <path
        d="M22 25 L60 6 L98 25"
        stroke="#B08D4C"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />
      <path
        d="M42 15.5 L60 24 L78 15.5"
        stroke="#B08D4C"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      {/* Sculpted Serif-inspired R */}
      <path
        d="M30 60 V26 H47 C54.5 26 59 30.2 59 36.2 C59 42 54.2 46 47 46 H30 M44.5 46 L59.5 60"
        stroke="#14161A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      {/* Sculpted K */}
      <path
        d="M68 26 V60 M89 26 L69 44.5 L90.5 60"
        stroke="#14161A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />

      {/* Sweeping ocean horizon wave */}
      <path
        d="M10 70 C28 65 44 75 62 70 C80 65 95 74 110 68.5"
        stroke="#B08D4C"
        strokeWidth="1.6"
        strokeLinecap="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />
      <path
        d="M28 77 C45 74 75 79 92 75.5"
        stroke="#B08D4C"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinecap="round"
        className={animateStrokes ? 'logo-stroke' : undefined}
      />
    </svg>
  );
}
