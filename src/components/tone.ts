/** Status tones. Every status pairs a tone with an icon and a text label, never color alone. */
export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export const toneClasses: Record<Tone, string> = {
  success: "border-success-border bg-success-subtle text-success",
  warning: "border-warning-border bg-warning-subtle text-warning",
  danger: "border-danger-border bg-danger-subtle text-danger",
  info: "border-info-border bg-info-subtle text-info",
  neutral: "border-border bg-muted text-muted-foreground",
};

export const pillBase =
  "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium leading-4 whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0";
