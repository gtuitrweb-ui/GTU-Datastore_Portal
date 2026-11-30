import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GTU Publication Data Management Portal" },
      { name: "description", content: "Sign in to manage GTU research publications." },
      { property: "og:title", content: "GTU Publication Data Management Portal" },
      { property: "og:description", content: "Sign in to manage GTU research publications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});
