import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { PageSkeleton } from "@/components/AppShell";
import { HomePage } from "@/features/home/HomePage";

const title = "M.A.G.E.N.T.A. | MSC AI Assistant (demo)";
const description =
  "Demo of an enterprise assistant for procurement and finance questions, answered only from certified knowledge. Sample data.";

export const Route = createFileRoute("/")({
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
  component: Index,
});

function Index() {
  // Sessions live in this browser's storage, so the page renders after hydration.
  return (
    <ClientOnly fallback={<PageSkeleton />}>
      <HomePage />
    </ClientOnly>
  );
}
