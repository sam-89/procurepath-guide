<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (M.A.G.E.N.T.A. demo)

- **Stack.** TanStack Start (React 19, Vite, file routes in `src/routes`), not a plain Vite SPA. Why: it is the project's fixed platform stack; the brief's other choices (Tailwind, shadcn/ui, Zustand, RHF + Zod, TanStack Query, MSW, Framer Motion) are used on top of it.
- **API boundary.** UI code calls only `api` from `src/api` (`AssistantApi`). Why: swapping the mock for a real backend must be a one-file change in `src/api/index.ts`.
- **Mock backend.** MSW handlers in `src/mocks/handlers.ts` are resolved in-page by `src/mocks/transport.ts` (`getResponse`), loaded lazily. Why: no real network calls, works in embedded previews and tests, never runs during SSR. Service-worker mode is opt-in (`VITE_MSW_MODE=worker`).
- **Client-only state.** Sessions and drafts live in Zustand + localStorage; pages that read them render inside `<ClientOnly>`. Why: the server cannot see browser storage, and this avoids hydration mismatches.
- **Structure.** `src/features/<feature>` for screens and logic, `src/components` for shared UI, `src/mocks/fixtures` for sample data, color tokens in `src/styles.css` (documented in `src/theme/tokens.ts`). Why: matches the hand-off architecture in the brief.
- **Request state.** Read in-flight/failed request state from the mutation cache (`useMutationState`) when a mutation can start inside an effect. Why: observer state gets stuck pending under React StrictMode.
