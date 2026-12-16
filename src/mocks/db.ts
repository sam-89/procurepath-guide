import type { EscalationResult, SavedDraft, Ticket } from "@/api/types";

/**
 * In-browser stand-in for backend state. Kept in localStorage so a retried
 * submission still returns the same ticket after a page refresh. Demo only:
 * nothing sensitive is stored and nothing leaves the browser.
 */
interface MockDb {
  tickets: Record<string, Ticket>;
  failedOnce: string[];
  escalations: Record<string, EscalationResult>;
  drafts: Record<string, SavedDraft>;
}

const KEY = "magenta-demo-mock-backend-v1";

const empty = (): MockDb => ({ tickets: {}, failedOnce: [], escalations: {}, drafts: {} });

let memory: MockDb | null = null;

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function readDb(): MockDb {
  if (memory) return memory;
  const raw = storage()?.getItem(KEY);
  if (raw) {
    try {
      memory = { ...empty(), ...(JSON.parse(raw) as Partial<MockDb>) };
      return memory;
    } catch {
      // Fall through to a fresh database when the stored value is unreadable.
    }
  }
  memory = empty();
  return memory;
}

export function writeDb(db: MockDb): void {
  memory = db;
  try {
    storage()?.setItem(KEY, JSON.stringify(db));
  } catch {
    // Storage may be full or blocked; the in-memory copy still serves this tab.
  }
}

export function resetDb(): void {
  memory = empty();
  try {
    storage()?.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

export function reference(prefix: string, count: number): string {
  return `${prefix}-DEMO-${String(count).padStart(4, "0")}`;
}
