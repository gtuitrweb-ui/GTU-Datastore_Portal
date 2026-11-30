import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { ROLE_HOME } from "@/lib/constants";

export const Route = createFileRoute("/app/iqac")({
  beforeLoad: ({ context }) => {
    if (context.me.role !== "iqac_admin") throw redirect({ to: ROLE_HOME[context.me.role] });
  },
  component: () => <Outlet />,
});
