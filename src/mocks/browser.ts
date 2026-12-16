import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

/** Optional service-worker mode (VITE_MSW_MODE=worker). Needs public/mockServiceWorker.js. */
export async function startWorker(): Promise<void> {
  const worker = setupWorker(...handlers);
  await worker.start({ quiet: true });
}
