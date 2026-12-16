# What is mocked, and what a real integration would replace

Nothing in this demo calls a real service. All content is sample data.

| Area                                      | In the demo                                                                                                       | Real integration would replace it with                                                                     |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Question answering (`askQuestion`)        | Keyword matching against fixtures in `src/mocks/fixtures/scenarios.ts`; fixed intent, route and confidence values | The assistant backend: retrieval over certified SOP content, intent detection and routing, real confidence |
| Knowledge sources (`getSource`)           | Eight invented sources in `src/mocks/fixtures/sources.ts` with made-up owners, dates and excerpts                 | The knowledge store with real certification metadata (owner, review date, status)                          |
| Certification rules                       | Status is a field on each fixture; "review due" and "expired" are hard-coded                                      | Status computed from the governance process and review calendar                                            |
| Streaming                                 | Client-side typing animation over a complete response                                                             | Token streaming from the backend (SSE or similar)                                                          |
| Guided intake questions                   | Static sample definitions in `src/features/intake/definitions.ts`                                                 | Questions, hints and required documents derived from the certified SOP per service                         |
| Form fields and validation                | Sample NSPR and PO field sets; Zod rules such as `CC-0000` are invented                                           | The real request schemas and server-side validation                                                        |
| Profile prefill                           | "Demo Employee (sample)", cost center `CC-4100`                                                                   | Identity and HR/finance profile data via SSO                                                               |
| Document upload                           | Placeholder button; no file is read, stored or sent                                                               | Secure upload with scanning and attachment to the ticket                                                   |
| Draft storage (`savedDraft`, `saveDraft`) | Browser localStorage via the mock handlers                                                                        | Server-side draft storage per user                                                                         |
| Ticket creation (`submitTicket`)          | Mock handler returns `REQ-DEMO-000n`; idempotency key generated in the browser; "ServiceNow (mock)"               | The ServiceNow integration, with server-enforced idempotency and real ticket numbers and status            |
| Submission failure                        | Demo header makes the first attempt fail                                                                          | Real error handling and retries                                                                            |
| Escalation (`escalate`)                   | Mock handler returns `ESC-DEMO-000n` and "MSC Support Desk (sample)"                                              | Hand-off to the real support queue or live agent tool, with the summary attached                           |
| Feedback (helpful / not helpful)          | Stored on the message in the browser only                                                                         | Feedback API feeding content owners and analytics                                                          |
| Sessions and history                      | Zustand store persisted to localStorage; four seeded sample sessions                                              | Server-side conversation history per authenticated user                                                    |
| Multi-tab notice                          | BroadcastChannel within one browser                                                                               | Server-side session locking or presence, if needed                                                         |
| Authentication and authorization          | None                                                                                                              | Enterprise SSO and role-based access                                                                       |
| Audit and analytics                       | None                                                                                                              | Audit trail of answers, sources shown, confirmations and submissions                                       |
| Brand                                     | Text wordmark and a magenta accent only                                                                           | Approved brand assets, once usage is confirmed                                                             |
| Hosting                                   | Runs on the current preview                                                                                       | The chosen host for the separately hosted UI (undecided)                                                   |

## Things the demo deliberately does not do

- It does not approve requests or release payments, and there is no UI for either.
- It does not show expired or uncertified content as an answer.
- It does not submit anything without the explicit confirmation step.
