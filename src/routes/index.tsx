import { createFileRoute } from "@tanstack/react-router";
import { WelcomePage } from "@/features/home/WelcomePage";

const title = "M.A.G.E.N.T.A. | MSC AI Assistant (demo)";
const description =
  "Meet M.A.G.E.N.T.A., your starting point for procurement and finance guidance. Explore the MSC AI Assistant Wave 1 demo with sample data.";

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
  return <WelcomePage />;
}
