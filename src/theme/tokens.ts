/**
 * Design tokens for the M.A.G.E.N.T.A. demo.
 *
 * The CSS custom properties in src/styles.css are the source of truth for color
 * (light and dark). This module names them for use in TypeScript and documents
 * the spacing, radius, typography and motion scales the UI follows.
 *
 * Brand note: the magenta accent is a placeholder product theme. No logos or
 * trademarked assets are used. Brand usage needs confirmation before any
 * customer-facing demo.
 */
export const colorTokens = {
  background: "var(--background)",
  surface: "var(--surface)",
  foreground: "var(--foreground)",
  mutedForeground: "var(--muted-foreground)",
  border: "var(--border)",
  accent: "var(--primary)",
  accentText: "var(--brand-text)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  info: "var(--info)",
} as const;

/** 8-pt spacing grid (px). Tailwind steps 2, 4, 6, 8, 12, 16 map onto it. */
export const spacing = [0, 4, 8, 16, 24, 32, 48, 64] as const;

export const radius = { sm: 4, md: 6, lg: 8, xl: 12 } as const;

export const typography = {
  fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  /** Use the `tabular-nums` utility for dates, amounts and IDs. */
  numeric: "tabular-nums",
  scale: { caption: 12, small: 13, body: 15, title: 18, heading: 24, display: 32 },
} as const;

/** Motion stays between 150 and 250 ms and is disabled for prefers-reduced-motion. */
export const motion = {
  fast: 0.15,
  base: 0.2,
  slow: 0.25,
  ease: [0.2, 0, 0, 1] as [number, number, number, number],
} as const;
