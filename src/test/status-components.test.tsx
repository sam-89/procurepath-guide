import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CertificationBadge } from "@/components/CertificationBadge";
import { StatusPill } from "@/components/StatusPill";

// Status must never rely on color alone: each one carries a text label and an icon.
describe("status indicators", () => {
  it.each([
    ["certified", "Certified"],
    ["review_due", "Review due soon"],
    ["expired", "Expired"],
    ["uncertified", "Uncertified"],
  ] as const)("shows a label and an icon for %s content", (status, label) => {
    const { container } = render(<CertificationBadge status={status} />);

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it.each([
    ["active", "Active"],
    ["paused", "Paused"],
    ["confirmation_pending", "Confirmation pending"],
    ["submitted", "Submitted"],
    ["escalated", "Escalated"],
  ] as const)("shows a label and an icon for a %s session", (status, label) => {
    const { container } = render(<StatusPill status={status} />);

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
