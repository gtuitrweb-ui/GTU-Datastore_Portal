import { createFileRoute, redirect } from "@tanstack/react-router";
import { ROLE_HOME } from "@/lib/constants";

export const Route = createFileRoute("/app/")({
  beforeLoad: ({ context }) => {
    throw redirect({ to: ROLE_HOME[context.me.role] });
  },
});
