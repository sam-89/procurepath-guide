import { CircleCheck, CircleDot, CirclePause, ClipboardCheck, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SessionStatus } from "@/features/sessions/types";
import { cn } from "@/lib/utils";
import { pillBase, toneClasses, type Tone } from "./tone";

const config: Record<SessionStatus, { label: string; tone: Tone; icon: LucideIcon }> = {
  active: { label: "Active", tone: "info", icon: CircleDot },
  paused: { label: "Paused", tone: "neutral", icon: CirclePause },
  confirmation_pending: { label: "Confirmation pending", tone: "warning", icon: ClipboardCheck },
  submitted: { label: "Submitted", tone: "success", icon: CircleCheck },
  escalated: { label: "Escalated", tone: "neutral", icon: UserRound },
};

export function StatusPill({ status, className }: { status: SessionStatus; className?: string }) {
  const { label, tone, icon: Icon } = config[status];
  return (
    <span className={cn(pillBase, toneClasses[tone], className)}>
      <Icon aria-hidden="true" />
      {label}
    </span>
  );
}
