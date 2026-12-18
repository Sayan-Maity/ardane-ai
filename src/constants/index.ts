import type {
  ArdaneLogoProps,
  CanvasNodeId,
  CanvasRouteId,
  NavLinkItem,
  WaitlistQuote,
} from '../types';

export * from './scenarios';

export const ARDANE_WISP_BODY_PATH =
  'M16.5 4.2C10.4 4.2 6.8 9 6.8 14.8C6.8 18.6 5.8 21.5 4.8 23.6C4.3 24.7 5.4 26.2 6.8 25.5C9 24.4 10.6 25.4 12.2 26.6C13.5 27.6 15.2 27.4 16.5 26.2C18.1 24.7 20 24.8 22 25.8C23.6 26.6 25.2 25.2 25.2 23.3C25.2 20.2 25.8 17.5 25.8 14.5C25.8 8.6 22.2 4.2 16.5 4.2Z';

export const ARDANE_WISP_FULL_PATH =
  'M16.5 4.2C10.4 4.2 6.8 9 6.8 14.8C6.8 18.6 5.8 21.5 4.8 23.6C4.3 24.7 5.4 26.2 6.8 25.5C9 24.4 10.6 25.4 12.2 26.6C13.5 27.6 15.2 27.4 16.5 26.2C18.1 24.7 20 24.8 22 25.8C23.6 26.6 25.2 25.2 25.2 23.3C25.2 20.2 25.8 17.5 25.8 14.5C25.8 8.6 22.2 4.2 16.5 4.2ZM13.8 11.55C14.66 11.55 15.35 12.65 15.35 14C15.35 15.35 14.66 16.45 13.8 16.45C12.94 16.45 12.25 15.35 12.25 14C12.25 12.65 12.94 11.55 13.8 11.55ZM19.6 11.55C20.46 11.55 21.15 12.65 21.15 14C21.15 15.35 20.46 16.45 19.6 16.45C18.74 16.45 18.05 15.35 18.05 14C18.05 12.65 18.74 11.55 19.6 11.55Z';

export const ARDANE_LOGO_SIZE_CLASSES: Record<NonNullable<ArdaneLogoProps['size']>, string> = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-12 w-12',
};

export const NAV_LINKS: NavLinkItem[] = [
  { href: '#canvas', label: 'Agent Canvas' },
  { href: '#guardrails', label: 'Guardrails' },
  { href: '#sandbox', label: 'Sandbox' },
  { href: '#hitl', label: 'HITL Gate' },
  { href: '#numbers', label: 'Evals' },
];

export const HERO_MORPH_WORDS = ['reload.', 'Twitter.', 'churn.'];

export const CANVAS_NODE_ORDER: CanvasNodeId[] = ['ingest', 'shield', 'fixer', 'gate'];
export const CANVAS_ROUTE_ORDER: CanvasRouteId[] = ['pr', 'hitl', 'drop'];
export const CANVAS_STEP_DURATION_MS = 4800;

export const GUIDANCE_CHIPS = [
  'Use optional chaining, keep return type',
  'Return null instead of throwing 401',
  'Add edge-case test for empty header',
];

export const WAITLIST_STORAGE_KEY = 'ardane_waitlist_entry';

export const WAITLIST_QUOTES: WaitlistQuote[] = [
  {
    quote: 'Failing test first. Verified checksum. Clean PR waiting for your click.',
    author: 'Reproduce-First Engine',
  },
  {
    quote: 'Zero-LLM shield drops browser noise before spending a single token.',
    author: 'Deterministic Guardrails',
  },
];
