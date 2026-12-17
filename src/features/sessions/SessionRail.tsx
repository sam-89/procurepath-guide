import { Link } from "@tanstack/react-router";
import { formatDistanceToNowStrict } from "date-fns";
import { MessagesSquare, Plus } from "lucide-react";
import { StatusPill } from "@/components/StatusPill";
import { useSessions } from "./store";

/** Left rail: sessions and history with their status. */
export function SessionRail({ onNavigate }: { onNavigate?: () => void }) {
  const order = useSessions((state) => state.order);
  const sessions = useSessions((state) => state.sessions);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="p-3">
        <Link
          to="/assistant"
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className="flex h-10 items-center justify-center gap-2 rounded-md border border-input bg-card text-sm font-medium transition-colors hover:bg-accent"
        >
          <Plus aria-hidden="true" className="size-4" />
          New conversation
        </Link>
      </div>
      <nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <h2 className="px-2 pt-2 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Recent
        </h2>
        {order.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-2 py-10 text-center">
            <MessagesSquare aria-hidden="true" className="size-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No conversations yet. Ask a question to start one.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {order.map((id) => {
              const session = sessions[id];
              if (!session) return null;
              return (
                <li key={id}>
                  <Link
                    to="/c/$sessionId"
                    params={{ sessionId: id }}
                    {...(onNavigate ? { onClick: onNavigate } : {})}
                    className="block rounded-md px-2 py-2.5 transition-colors hover:bg-accent"
                    activeProps={{ className: "bg-accent", "aria-current": "page" }}
                  >
                    <span className="block truncate text-sm font-medium">{session.title}</span>
                    <span className="mt-1.5 flex items-center justify-between gap-2">
                      <StatusPill status={session.status} />
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {formatDistanceToNowStrict(new Date(session.updatedAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
      <p className="border-t px-5 py-3 text-xs text-muted-foreground">
        Sessions are kept in this browser only. Demo data.
      </p>
    </div>
  );
}
