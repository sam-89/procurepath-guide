import { useQuery } from "@tanstack/react-query";
import { TriangleAlert } from "lucide-react";
import { useRef } from "react";
import { api } from "@/api";
import type { Source } from "@/api/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useUi } from "@/features/sessions/ui-store";
import { formatDate } from "@/lib/format";
import { CertificationBadge, certificationConfig } from "./CertificationBadge";
import { Markdown } from "./Markdown";

export function SourceDrawer() {
  const active = useUi((state) => state.activeSource);
  const openSource = useUi((state) => state.openSource);
  // Keep the last source while the drawer animates closed.
  const last = useRef<Source | null>(null);
  if (active) last.current = active;
  const shown = active ?? last.current;

  const query = useQuery({
    queryKey: ["source", shown?.id],
    queryFn: () => api.getSource(shown?.id ?? ""),
    enabled: active !== null,
    staleTime: 60_000,
  });
  const source = query.data ?? shown;
  const blocked =
    source?.certificationStatus === "expired" || source?.certificationStatus === "uncertified";

  return (
    <Sheet open={active !== null} onOpenChange={(open) => !open && openSource(null)}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-md">
        {source ? (
          <div className="flex flex-col gap-6 p-6">
            <SheetHeader className="space-y-3 pr-8 text-left">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Source
              </p>
              <SheetTitle className="text-lg leading-snug">{source.title}</SheetTitle>
              <SheetDescription className="sr-only">
                Source details: owner, review dates, certification status and excerpt.
              </SheetDescription>
              <div>
                <CertificationBadge status={source.certificationStatus} />
              </div>
            </SheetHeader>

            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 border-y py-4 text-sm">
              <dt className="text-muted-foreground">SOP reference</dt>
              <dd className="font-medium tabular-nums">{source.sopId}</dd>
              <dt className="text-muted-foreground">Content owner</dt>
              <dd className="font-medium">{source.owner}</dd>
              <dt className="text-muted-foreground">Last reviewed</dt>
              <dd className="font-medium tabular-nums">{formatDate(source.reviewDate)}</dd>
              <dt className="text-muted-foreground">
                {blocked ? "Review was due" : "Next review due"}
              </dt>
              <dd className="font-medium tabular-nums">{formatDate(source.nextReviewDate)}</dd>
              <dt className="text-muted-foreground">Certification</dt>
              <dd>{certificationConfig[source.certificationStatus].description}</dd>
            </dl>

            <section aria-labelledby="source-excerpt-heading" className="space-y-3">
              <h3 id="source-excerpt-heading" className="text-sm font-semibold">
                {blocked ? "Excerpt withheld" : "Excerpt"}
              </h3>
              {query.isPending && !shown ? (
                <Skeleton className="h-24 w-full" />
              ) : (
                <Markdown className="rounded-md border bg-surface p-4 text-sm">
                  {source.excerpt}
                </Markdown>
              )}
            </section>

            {query.isError ? (
              <p role="status" className="flex items-start gap-2 text-sm text-warning">
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                Couldn't refresh this source. Showing the details that came with the answer.
              </p>
            ) : null}

            <p className="text-xs text-muted-foreground">Sample data for demonstration only.</p>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
