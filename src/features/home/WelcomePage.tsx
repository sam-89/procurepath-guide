import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  ClipboardList,
  Compass,
  FileText,
  HandCoins,
  MessageSquare,
  Plane,
  Receipt,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const services = [
  { name: "NSPR", description: "Prepare a non-standard payment request.", icon: HandCoins },
  { name: "PO creation", description: "Get guidance for your purchase order.", icon: FileText },
  {
    name: "Vendor onboarding",
    description: "Understand the steps to onboard a vendor.",
    icon: Building2,
  },
  { name: "Travel & Expense", description: "Find guidance for travel and expenses.", icon: Plane },
  {
    name: "Invoice & payment",
    description: "Navigate invoice and payment questions.",
    icon: Receipt,
  },
  { name: "MSC navigation", description: "Find the right process and next step.", icon: Compass },
];

const steps = [
  {
    number: "01",
    title: "Start with a question",
    text: "Use your own words. Ask about a process, a requirement or a request you need to prepare.",
    icon: MessageSquare,
  },
  {
    number: "02",
    title: "Get clarity, with context",
    text: "Explore guidance with its source, owner and review date. If knowledge is out of date, get a hand-off to a person.",
    icon: BookOpen,
  },
  {
    number: "03",
    title: "Take the next step",
    text: "Prepare a request one question at a time, review the details and confirm before submitting for MSC review.",
    icon: ClipboardList,
  },
];

export function WelcomePage() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <section
          aria-labelledby="welcome-title"
          className="grid items-center gap-12 border-b py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-24"
        >
          <div>
            <p className="mb-6 flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              <span className="h-px w-8 bg-primary" aria-hidden="true" />
              Your MSC AI Assistant
            </p>
            <h1
              id="welcome-title"
              className="max-w-xl text-4xl leading-[1.12] font-semibold tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]"
            >
              Less searching.
              <br />
              More clarity.
              <br />
              <span className="text-brand-text">A better next step.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
              Meet M.A.G.E.N.T.A. Your starting point for procurement and finance guidance — from a
              first question to a request ready for review.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/assistant"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Open the assistant
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
              >
                See how it works
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-5 text-xs leading-5 text-muted-foreground">
              Wave 1 demo. Explore with sample data only.
            </p>
          </div>
          <div className="rounded-xl border bg-surface p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                From question to next step
              </p>
              <span className="rounded border bg-card px-2 py-1 text-[11px] text-muted-foreground">
                Illustrative preview
              </span>
            </div>
            <div className="rounded-lg border bg-card p-5 sm:p-6">
              <p className="text-xs font-medium text-muted-foreground">You</p>
              <p className="mt-2 text-[15px] font-medium leading-6">
                I need to create a purchase order.
                <br />
                Where do I start?
              </p>
              <div className="my-5 border-t" />
              <p className="text-xs font-semibold tracking-wider">M.A.G.E.N.T.A.</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Let’s prepare your request together. I’ll guide you through the details, one step at
                a time.
              </p>
              <div className="mt-5 space-y-3 rounded-md bg-surface p-4">
                {[
                  "Understand what’s required",
                  "Prepare the request details",
                  "Review before you submit",
                ].map((text, index) => (
                  <div key={text} className="flex items-center gap-3 text-sm">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border bg-card text-[10px] text-muted-foreground">
                      {index + 1}
                    </span>
                    {text}
                  </div>
                ))}
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                <UserRound className="size-4 shrink-0" aria-hidden="true" />
                You confirm. MSC reviews. People decide.
              </p>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              Designed around certified knowledge and human review.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="services-title"
          id="capabilities"
          className="scroll-mt-6 py-14 sm:py-16"
        >
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Six areas. One starting point.
              </p>
              <h2
                id="services-title"
                className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Make sense of the next step.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Guidance for everyday Source-to-Pay questions, all in one place.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ name, description, icon: Icon }) => (
              <Link
                key={name}
                to="/assistant"
                className="group rounded-lg border bg-card p-5 transition-colors hover:bg-accent"
              >
                <div className="flex items-start justify-between">
                  <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
                  <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-sm font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="how-title"
          id="how-it-works"
          className="scroll-mt-6 border-t py-14 sm:py-16"
        >
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Simple by design
          </p>
          <h2 id="how-title" className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            A conversation that moves work forward.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map(({ number, title, text, icon: Icon }) => (
              <div key={number}>
                <div className="flex items-center justify-between border-t pt-4">
                  <span className="text-xs text-muted-foreground tabular-nums">{number}</span>
                  <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-base font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="control-title"
          className="mb-14 flex flex-col justify-between gap-8 rounded-lg border bg-surface p-6 sm:p-8 md:flex-row md:items-center"
        >
          <div className="max-w-xl">
            <h2 id="control-title" className="text-xl font-semibold tracking-tight">
              Helpful guidance. Human decisions.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              The assistant prepares requests for MSC review. It does not approve requests or
              release payments. You stay in control of what gets submitted.
            </p>
            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Check className="size-4" aria-hidden="true" />
              Review first. Confirm explicitly. Resume when you’re ready.
            </p>
          </div>
          <Link
            to="/assistant"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-md border border-input bg-card px-5 text-sm font-semibold transition-colors hover:bg-accent"
          >
            Start a conversation
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
        <footer className="flex flex-col justify-between gap-3 border-t py-6 text-xs text-muted-foreground sm:flex-row">
          <p>M.A.G.E.N.T.A. · MSC AI Assistant</p>
          <p>Wave 1 demo · Sample data · No live systems connected</p>
        </footer>
      </div>
    </div>
  );
}
