import { getRouteApi } from "@tanstack/react-router";
import type { AppRole } from "./constants";

export interface Me {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  institute_id: string | null;
  institute_name: string | null;
  designation: string | null;
}

const appRoute = getRouteApi("/app");
export function useMe(): Me {
  return appRoute.useRouteContext().me;
}
