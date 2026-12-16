import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

/** Renders answer text and SOP excerpts. Raw HTML is not rendered. */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-answer", className)}>
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
