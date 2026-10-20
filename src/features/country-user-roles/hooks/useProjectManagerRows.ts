import { useMemo } from "react";
import { useCountryJoinRequests } from "@/features/country-join-requests/hooks/useCountryJoinRequests";
import type { JoinRequest } from "@/features/country-join-requests/types";
import type { CountryProjectManager, CountryUserRoleUser } from "../types";
import { useCountryProjectManagers } from "./useCountryProjectManagers";

export interface ProjectManagerRow {
  countryUserRole: CountryProjectManager;
  user?: CountryUserRoleUser;
  // Name of the user's state (e.g. active, pending); undefined when the API did not send it.
  userState?: string;
  // Join request that approves/revokes this project manager; undefined when none exists.
  request?: Pick<JoinRequest, "id" | "status">;
}

// Project managers of the country come from the country_user_roles endpoint;
// join requests only supply their status and the id used to approve/revoke.
export function useProjectManagerRows(countryId: number | undefined) {
  const { data: projectManagers, isLoading: isLoadingManagers } = useCountryProjectManagers(countryId);
  const { data: joinRequestsData, isLoading: isLoadingRequests } = useCountryJoinRequests();

  const rows = useMemo<ProjectManagerRow[]>(() => {
    if (!countryId) return [];

    const requestByUserRoleId = new Map<number, JoinRequest>();
    (joinRequestsData?.data?.requests ?? [])
      .filter((r) => r.country_id === countryId)
      .forEach((r) => requestByUserRoleId.set(r.requester_user_role_id, r));

    return (projectManagers ?? []).map((pm) => {
      const request = requestByUserRoleId.get(pm.user_role_id);
      return {
        countryUserRole: pm,
        user: pm.user_role?.user,
        userState: (pm.user_role?.user?.user_state ?? pm.user_role?.user?.userState)?.name,
        request: request ? { id: request.id, status: request.status } : undefined,
      };
    });
  }, [projectManagers, joinRequestsData, countryId]);

  return { rows, isLoading: isLoadingManagers || isLoadingRequests };
}
