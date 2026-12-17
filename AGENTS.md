## Project rules (M.A.G.E.N.T.A. demo)

- **Stack.** TanStack Start (React 19, Vite, file routes in `src/routes`), not a plain Vite SPA. Why: it is the project's fixed platform stack; the brief's other choices (Tailwind, shadcn/ui, Zustand, RHF + Zod, TanStack Query, MSW, Framer Motion) are used on top of it.
- **API boundary.** UI code calls only `api` from `src/api` (`AssistantApi`). Why: swapping the mock for a real backend must be a one-file change in `src/api/index.ts`.
- **Mock backend.** MSW handlers in `src/mocks/handlers.ts` are resolved in-page by `src/mocks/transport.ts` (`getResponse`), loaded lazily. Why: no real network calls, works in embedded previews and tests, never runs during SSR. Service-worker mode is opt-in (`VITE_MSW_MODE=worker`).
- **Client-only state.** Sessions and drafts live in Zustand + localStorage; pages that read them render inside `<ClientOnly>`. Why: the server cannot see browser storage, and this avoids hydration mismatches.
- **Structure.** `src/features/<feature>` for screens and logic, `src/components` for shared UI, `src/mocks/fixtures` for sample data, color tokens in `src/styles.css` (documented in `src/theme/tokens.ts`). Why: matches the hand-off architecture in the brief.
- **Request state.** Read in-flight/failed request state from the mutation cache (`useMutationState`) when a mutation can start inside an effect. Why: observer state gets stuck pending under React StrictMode.
