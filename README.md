# M.A.G.E.N.T.A. — MSC AI Assistant (Wave 1 demo)

A front-end **demo** of an enterprise conversational assistant for procurement and
finance (Source-to-Pay) questions. It is built for a stakeholder walkthrough. It is
**not** a production build.

- All data is mock and labeled "(sample)". No real systems, people, SOP numbers or policies.
- Assistant answers, requests, tickets, escalations and status checks are simulated in the
  browser with sample data. No backend or live business systems are connected.
- No logos or trademarked assets. The magenta accent is a placeholder theme:
  **brand usage needs confirmation before any customer-facing demo.**
- Sessions are stored in the browser (localStorage) for the demo only.

## Setup

```bash
bun install        # or npm install
bun run dev        # start the dev server
```

| Script             | What it does                                                         |
| ------------------ | -------------------------------------------------------------------- |
| `bun run dev`      | Dev server                                                           |
| `bun run build`    | Production build                                                     |
| `bun run test`     | Unit and component tests (Vitest + Testing Library)                  |
| `bun run test:e2e` | Happy-path end-to-end test with an axe check (Playwright, see below) |
| `bun run lint`     | ESLint + Prettier rules                                              |
| `bun run format`   | Prettier                                                             |

### End-to-end test

`e2e/happy-path.spec.ts` covers: certified answer → guided NSPR intake → confirm →
mock ticket, plus an axe-core accessibility scan. Run it against a running dev server:

```bash
npx playwright install chromium   # once
bun run dev                       # in one terminal
bun run test:e2e                  # in another (BASE_URL defaults to http://localhost:8080)
```

## Switching scenarios

Choose **Explore demos** in the app header, or press **Alt + Shift + D**, to open the demo
scenario controls. Each scenario runs locally with sample data.

| #   | Scenario               | What it shows                                                           |
| --- | ---------------------- | ----------------------------------------------------------------------- |
| 1   | Certified answer       | T&E answer from two certified sources, citation chips, source drawer    |
| 2   | Review-due answer      | Invoice answer with the amber "Review due soon" badge                   |
| 3   | Expired content        | Refusal: no answer shown, reason, one-click hand-off with summary       |
| 4   | Escalation             | No certified answer, closest topics, hand-off to a person               |
| 5   | NSPR happy path        | Answer → guided intake → form review → confirm → mock ticket            |
| 6   | PO with missing fields | Form review with one missing and one invalid field, fixed inline        |
| 7   | Submission failure     | First submit fails, draft kept, retry returns one ticket (no duplicate) |
| 8   | Request status         | A submitted request: ask for its status, see progress and next steps    |

You can also ask for a status in any conversation: click **Check status** on a created
ticket, or type a question such as "What is the status of REQ-DEMO-0001?".

**Reset demo data** in the same panel clears all sessions and mock tickets and restores
the seeded history (including the paused PO draft at step 3 of 5).

The homepage introduces the product; **Open the assistant** leads to `/assistant`.
The six tiles on the assistant start screen and free-typed questions also work: the mock backend
matches keywords to the same fixtures.

Other things to try: open the same conversation in two tabs (banner), refresh in the
middle of an intake (it resumes), switch your network off (offline banner and retry),
and toggle the theme in the header.

## Stack (demo choices, not approved decisions)

React + TypeScript on TanStack Start (Vite), Tailwind CSS v4, shadcn/ui on Radix,
lucide-react, Framer Motion, Zustand (+ persist), React Hook Form + Zod, TanStack Query,
MSW, react-markdown, Vitest + Testing Library, Playwright + axe-core.

Two deliberate differences from the original brief:

- **TanStack Start / React 19** instead of a plain Vite + React 18 SPA. This is the
  platform the project runs on. The app itself is client-rendered state behind a typed
  API client, so moving it to a plain Vite SPA is mostly a routing change.
- **MSW without a service worker by default.** The MSW request handlers are the mock
  backend, but they are resolved in-page (`getResponse`) so the demo also works in
  embedded previews and in tests. Classic service-worker interception is available with
  `VITE_MSW_MODE=worker` (the worker script is in `public/`); that mode has not been
  exercised in this build.

## Project layout

```text
src/
  api/            typed client: askQuestion, getSource, escalate, savedDraft, saveDraft, submitTicket
  mocks/          MSW handlers, in-page transport, mock DB, fixtures (all "(sample)")
  features/
    home/         branded welcome page; assistant composer, tiles, resume card
    conversation/ three-zone conversation view, answer card, context panel
    intake/       guided intake: step indicator, SOP-driven questions (sample definitions)
    form-review/  Zod schemas, review-and-confirm panel
    sessions/     Zustand store, seed data, session rail, multi-tab + online hooks
    demo-panel/   hidden scenario switcher
  components/     CitationChip, CertificationBadge, SourceDrawer, ChecklistPanel,
                  FormReview, StatusPill, EscalationCard, AppShell
  theme/          design tokens (documented); CSS variables live in src/styles.css
  routes/         "/" (welcome), "/assistant" and "/c/$sessionId"
  test/           unit and component tests
e2e/              Playwright happy path
docs/             DEMO_SCRIPT.md, MOCKED.md
```

## Connecting a real backend

Everything the UI needs goes through `AssistantApi` in `src/api/client.ts`. Replace the
transport in `src/api/index.ts`:

```ts
export const api = createHttpApi((input, init) => fetch(input, init), API_BASE_URL);
```

See `docs/MOCKED.md` for the full list of what is mocked and what replaces it.
