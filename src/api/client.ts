import type {
  AskRequest,
  AskResponse,
  EscalateRequest,
  EscalationResult,
  SaveDraftRequest,
  SavedDraft,
  Source,
  SubmitTicketRequest,
  Ticket,
} from "./types";

/**
 * The only surface the UI talks to. The demo backs it with MSW handlers
 * (src/mocks); a real integration swaps the fetch implementation and base URL.
 */
export interface AssistantApi {
  askQuestion(request: AskRequest): Promise<AskResponse>;
  getSource(id: string): Promise<Source>;
  escalate(request: EscalateRequest): Promise<EscalationResult>;
  /** Returns the server-side saved draft for a session, or null when none exists. */
  savedDraft(sessionId: string): Promise<SavedDraft | null>;
  saveDraft(request: SaveDraftRequest): Promise<SavedDraft>;
  submitTicket(request: SubmitTicketRequest): Promise<Ticket>;
  resetDemo(): Promise<void>;
}

export type ApiErrorCode = "offline" | "network" | "http";

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number | null;

  constructor(code: ApiErrorCode, message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function createHttpApi(fetchImpl: FetchLike, baseUrl = ""): AssistantApi {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    if (isOffline()) {
      throw new ApiError("offline", "You appear to be offline.");
    }
    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", ...init?.headers },
      });
    } catch {
      throw new ApiError("network", "The assistant service could not be reached.");
    }
    if (!response.ok) {
      let message = `Request failed (${response.status}).`;
      try {
        const body: unknown = await response.json();
        if (body && typeof body === "object" && "message" in body) {
          const candidate = (body as { message: unknown }).message;
          if (typeof candidate === "string") message = candidate;
        }
      } catch {
        // Keep the generic message when the body is not JSON.
      }
      throw new ApiError("http", message, response.status);
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  return {
    askQuestion: (body) =>
      request<AskResponse>("/api/assistant/ask", { method: "POST", body: JSON.stringify(body) }),
    getSource: (id) => request<Source>(`/api/sources/${encodeURIComponent(id)}`),
    escalate: (body) =>
      request<EscalationResult>("/api/escalations", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    savedDraft: async (sessionId) => {
      try {
        return await request<SavedDraft>(`/api/drafts/${encodeURIComponent(sessionId)}`);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    saveDraft: (body) =>
      request<SavedDraft>(`/api/drafts/${encodeURIComponent(body.sessionId)}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    submitTicket: ({ idempotencyKey, demoScenario, ...body }) =>
      request<Ticket>("/api/tickets", {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKey,
          ...(demoScenario ? { "X-Demo-Scenario": demoScenario } : {}),
        },
        body: JSON.stringify(body),
      }),
    resetDemo: () => request<void>("/api/demo/reset", { method: "POST" }),
  };
}
