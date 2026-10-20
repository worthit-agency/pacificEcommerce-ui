import type { JoinRequest } from "@/features/country-join-requests/types";
import type { CountryProjectManager } from "../types/countryDashboardShare.types";

export interface ProjectManagerRow {
  userRoleId: number;
  name: string;
  // Join request that approves/revokes this project manager; undefined when none exists.
  request?: Pick<JoinRequest, "id" | "status">;
}

export function buildProjectManagerRows(
  projectManagers: CountryProjectManager[],
  joinRequests: JoinRequest[],
  countryId: number
): ProjectManagerRow[] {
  const requestByUserRoleId = new Map<number, JoinRequest>();
  joinRequests
    .filter((r) => r.country_id === countryId)
    .forEach((r) => requestByUserRoleId.set(r.requester_user_role_id, r));

  return projectManagers.map((pm) => {
    const request = requestByUserRoleId.get(pm.id);
    return {
      userRoleId: pm.id,
      name: pm.user?.name ?? "Unknown",
      request: request ? { id: request.id, status: request.status } : undefined,
    };
  });
}
