import { createHttpApi, type FetchLike } from "./client";

export * from "./types";
export { ApiError, createHttpApi, type AssistantApi } from "./client";

/**
 * Demo transport: every request is answered by the MSW handlers in src/mocks.
 * No real network call leaves the browser. The mock layer is loaded lazily so it
 * never runs during server rendering.
 *
 * To connect a real backend, replace this with:
 *   export const api = createHttpApi((input, init) => fetch(input, init), API_BASE_URL);
 */
const demoFetch: FetchLike = async (input, init) => {
  const { mockFetch } = await import("@/mocks/transport");
  return mockFetch(input, init);
};

export const api = createHttpApi(demoFetch);
