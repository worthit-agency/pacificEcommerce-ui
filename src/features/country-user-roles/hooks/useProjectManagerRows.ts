import { useMemo } from "react";
import type { CountryProjectManager, CountryUserRoleUser } from "../types";
import { useCountryProjectManagers } from "./useCountryProjectManagers";

export interface ProjectManagerRow {
  countryUserRole: CountryProjectManager;
  user?: CountryUserRoleUser;
  // Name of the user's state (e.g. active, pending); undefined when the API did not send it.
  userState?: string;
}

export function useProjectManagerRows(countryId: number | undefined) {
  const { data: projectManagers, isLoading } = useCountryProjectManagers(countryId);

  const rows = useMemo<ProjectManagerRow[]>(
    () =>
      (projectManagers ?? []).map((pm) => {
        const user = pm.user_role?.user;
        return {
          countryUserRole: pm,
          user,
          userState: (user?.user_state ?? user?.userState)?.name,
        };
      }),
    [projectManagers]
  );

  return { rows, isLoading };
}
