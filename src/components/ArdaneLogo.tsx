import { useId } from 'react';
import { ARDANE_LOGO_SIZE_CLASSES, ARDANE_WISP_BODY_PATH } from '../constants';
import type { ArdaneLogoProps, ArdaneMarkProps } from '../types';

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
          d={ARDANE_WISP_BODY_PATH}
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
      className={`shrink-0 text-teal-300 ${ARDANE_LOGO_SIZE_CLASSES[size]} ${className}`}
    />
  );
}
