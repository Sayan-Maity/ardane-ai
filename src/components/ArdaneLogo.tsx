import { useId, type SVGProps } from 'react';

interface ArdaneLogoProps {
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

interface ArdaneMarkProps extends SVGProps<SVGSVGElement> {
  animate?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ArdaneLogoProps['size']>, string> = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-12 w-12',
};

/**
 * Floating Drift Wisp mark for Ardane.
 * Uses a scoped SVG mask so eye cutouts stay transparent on any surface while blinking cleanly on hover.
 */
export function ArdaneMark({
  className = 'h-6 w-6',
  animate = false,
  ...props
}: ArdaneMarkProps) {
  const maskId = useId();

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`ardane-wisp overflow-visible ${animate ? 'ardane-wisp-ambient' : ''} ${className}`}
      {...props}
    >
      <defs>
        <mask id={maskId}>
          <rect width="32" height="32" fill="#ffffff" />
          <ellipse cx="13.8" cy="14" rx="1.55" ry="2.45" fill="#000000" className="ardane-wisp-eye" />
          <ellipse cx="19.6" cy="14" rx="1.55" ry="2.45" fill="#000000" className="ardane-wisp-eye" />
        </mask>
      </defs>
      <g className="ardane-wisp-bob">
        <path
          d="M16.5 4.2C10.4 4.2 6.8 9 6.8 14.8C6.8 18.6 5.8 21.5 4.8 23.6C4.3 24.7 5.4 26.2 6.8 25.5C9 24.4 10.6 25.4 12.2 26.6C13.5 27.6 15.2 27.4 16.5 26.2C18.1 24.7 20 24.8 22 25.8C23.6 26.6 25.2 25.2 25.2 23.3C25.2 20.2 25.8 17.5 25.8 14.5C25.8 8.6 22.2 4.2 16.5 4.2Z"
          fill="currentColor"
          mask={`url(#${maskId})`}
        />
      </g>
    </svg>
  );
}

/** Standalone Ardane brand emblem used across navigation, auth, and headers. */
export function ArdaneLogo({ size = 'sm', animate = false, className = '' }: ArdaneLogoProps) {
  return (
    <ArdaneMark
      animate={animate}
      className={`shrink-0 text-teal-300 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
