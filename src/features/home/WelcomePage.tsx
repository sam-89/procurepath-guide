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
          className="grid items-center gap-12 border-b py-14 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-20 lg:py-24"
        >
          <div>
            <p className="mb-8 flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase sm:gap-3 sm:text-xs sm:tracking-[0.14em]">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              The MSC assistant <span aria-hidden="true">/</span> Source-to-Pay
            </p>
            <h1
              id="welcome-title"
              className="max-w-xl text-[2rem] leading-[1.06] font-semibold tracking-[-0.05em] min-[380px]:text-[2.5rem] sm:text-[3.25rem] lg:text-[3.5rem]"
            >
              Less searching.
              <br />
              <span className="font-serif font-normal tracking-[-0.045em] italic">
                More clarity.
              </span>
              <br />A better next step.
            </h1>
            <p className="mt-7 max-w-md text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Procurement and finance guidance, without the guesswork. Ask a question, find your
              bearings, and take the next step with confidence.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link
                to="/assistant"
                className="group inline-flex min-h-12 items-center justify-center gap-6 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Open the assistant
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
              >
                See how it works
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-7 flex items-center gap-2 text-xs leading-5 text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
              Demo experience · Sample data, no live systems
            </p>
          </div>
          <div className="relative overflow-hidden rounded-xl border bg-surface p-4 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full border-[32px] border-primary/5"
            />
            <div className="relative mb-5 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                A clearer path forward
              </p>
              <span className="text-xs text-muted-foreground">
                Example <span aria-hidden="true">/</span> PO
              </span>
            </div>
            <div className="relative overflow-hidden rounded-lg border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b px-5 py-4 sm:px-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 items-center justify-center rounded-md bg-brand-subtle text-xs font-bold text-brand-text">
                    M
                  </span>
                  <span className="text-xs font-semibold">M.A.G.E.N.T.A.</span>
                </div>
                <span className="text-xs text-muted-foreground">Illustrative preview</span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-xs font-medium text-muted-foreground">Your question</p>
                <p className="mt-2 text-base font-medium leading-6">
                  I need to create a purchase order. Where do I start?
                </p>
                <div className="mt-6 border-l-2 border-primary pl-4">
                  <p className="text-xs font-semibold text-brand-text">A good place to start</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Let’s prepare your request together. We’ll work through the details, one step at
                    a time.
                  </p>
                </div>
                <div className="mt-6 border-t pt-4">
                  {[
                    "Understand what’s required",
                    "Prepare the request details",
                    "Review before you submit",
                  ].map((text, index) => (
                    <div key={text} className="flex items-center gap-3 py-2 text-sm">
                      <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground">
                        0{index + 1}
                      </span>
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <p className="relative mt-5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span>Guidance with context.</span>
              <span>Always reviewed by you.</span>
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
          <div className="grid overflow-hidden rounded-lg border bg-card sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ name, description, icon: Icon }, index) => (
              <Link
                key={name}
                to="/assistant"
                className="group relative border-b p-6 transition-colors last:border-b-0 hover:bg-accent sm:even:border-l sm:[&:nth-last-child(-n+2)]:border-b-0 lg:even:border-l-0 lg:[&:not(:nth-child(3n+1))]:border-l lg:[&:nth-child(-n+3)]:border-b"
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-10 items-center justify-center rounded-md bg-surface text-brand-text">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span aria-hidden="true" className="font-mono text-xs text-muted-foreground">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 flex items-center justify-between gap-2 text-sm font-semibold">
                  {name}
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </h3>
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
