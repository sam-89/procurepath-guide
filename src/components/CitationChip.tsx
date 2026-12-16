import { FileText } from "lucide-react";
import type { Source } from "@/api/types";
import { useUi } from "@/features/sessions/ui-store";

/** One chip per source. Opens the source drawer. */
export function CitationChip({ source, index }: { source: Source; index: number }) {
  const openSource = useUi((state) => state.openSource);
  return (
    <button
      type="button"
      onClick={() => openSource(source)}
      aria-label={`Source ${index + 1}: ${source.title}. Open details.`}
      className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-md border bg-card px-2 py-1 text-left text-[13px] text-foreground transition-colors hover:bg-accent"
    >
      <FileText aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="tabular-nums text-muted-foreground">{index + 1}</span>
      <span className="truncate font-medium">{source.sopId}</span>
    </button>
  );
}
