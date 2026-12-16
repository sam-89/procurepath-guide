import { getResponse } from "msw";
import { handlers } from "./handlers";

/**
 * Resolves a request against the MSW handlers inside the page, without a service
 * worker and without touching the network. This is the default demo transport
 * because it also works in embedded previews and in tests.
 *
 * Optional: set VITE_MSW_MODE=worker to intercept real fetch calls with the MSW
 * service worker instead (see src/mocks/browser.ts and the README).
 */
let workerReady: Promise<boolean> | null = null;

function workerModeEnabled(): boolean {
  return import.meta.env["VITE_MSW_MODE"] === "worker" && typeof window !== "undefined";
}

async function ensureWorker(): Promise<boolean> {
  workerReady ??= import("./browser")
    .then(({ startWorker }) => startWorker())
    .then(
      () => true,
      () => false,
    );
  return workerReady;
}

export async function mockFetch(input: string, init?: RequestInit): Promise<Response> {
  if (workerModeEnabled() && (await ensureWorker())) {
    return fetch(input, init);
  }
  const origin = typeof window === "undefined" ? "http://localhost" : window.location.origin;
  const request = new Request(new URL(input, origin), init);
  const response = await getResponse(handlers, request);
  return (
    response ??
    new Response(JSON.stringify({ message: "No mock handler for this request." }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    })
  );
}
