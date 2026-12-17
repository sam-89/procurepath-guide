import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { PageSkeleton } from "@/components/AppShell";
import { HomePage } from "@/features/home/HomePage";

const title = "Ask a question | M.A.G.E.N.T.A. (demo)";
const description =
  "Ask procurement and finance questions, explore sample guidance or resume an unfinished request with the MSC AI Assistant.";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssistantEntry,
});

function AssistantEntry() {
  return (
    <ClientOnly fallback={<PageSkeleton />}>
      <HomePage />
    </ClientOnly>
  );
}
