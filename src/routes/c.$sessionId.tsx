import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { PageSkeleton } from "@/components/AppShell";
import { ConversationPage } from "@/features/conversation/ConversationPage";

const title = "Conversation | M.A.G.E.N.T.A. (demo)";
const description = "A conversation with the MSC AI Assistant demo. Sample data.";

export const Route = createFileRoute("/c/$sessionId")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConversationRoute,
});

function ConversationRoute() {
  const { sessionId } = Route.useParams();
  return (
    <ClientOnly fallback={<PageSkeleton />}>
      <ConversationPage sessionId={sessionId} />
    </ClientOnly>
  );
}
