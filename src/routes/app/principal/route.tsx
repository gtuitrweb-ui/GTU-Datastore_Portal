import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { ROLE_HOME } from "@/lib/constants";

export const Route = createFileRoute("/app/principal")({
  beforeLoad: ({ context }) => {
    if (context.me.role !== "school_principal") throw redirect({ to: ROLE_HOME[context.me.role] });
  },
  component: () => <Outlet />,
});
