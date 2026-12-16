import { Clock, ShieldCheck, ShieldOff, ShieldX } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CertificationStatus } from "@/api/types";
import { cn } from "@/lib/utils";
import { pillBase, toneClasses, type Tone } from "./tone";

export const certificationConfig: Record<
  CertificationStatus,
  { label: string; description: string; tone: Tone; icon: LucideIcon }
> = {
  certified: {
    label: "Certified",
    description: "Reviewed and certified by its content owner.",
    tone: "success",
    icon: ShieldCheck,
  },
  review_due: {
    label: "Review due soon",
    description: "Still certified. Its scheduled review is coming up.",
    tone: "warning",
    icon: Clock,
  },
  expired: {
    label: "Expired",
    description: "Past its review date. Not shown as an answer.",
    tone: "danger",
    icon: ShieldX,
  },
  uncertified: {
    label: "Uncertified",
    description: "Never certified. Not shown as an answer.",
    tone: "danger",
    icon: ShieldOff,
  },
};

export function CertificationBadge({
  status,
  className,
}: {
  status: CertificationStatus;
  className?: string;
}) {
  const { label, tone, icon: Icon } = certificationConfig[status];
  return (
    <span className={cn(pillBase, toneClasses[tone], className)} data-status={status}>
      <Icon aria-hidden="true" />
      <span className="sr-only">Certification status: </span>
      {label}
    </span>
  );
}
