import { useQuery } from "@tanstack/react-query";
import { countryUserRoleService } from "../services";
import { countryUserRoleKeys } from "../api/queryKeys";

export function useCountryProjectManagers(countryId: number | undefined) {
  return useQuery({
    queryKey: countryUserRoleKeys.projectManagers(countryId),
    queryFn: () => countryUserRoleService.getProjectManagers(countryId as number),
    enabled: !!countryId,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
