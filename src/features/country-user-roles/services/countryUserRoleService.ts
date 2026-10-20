import { apiClient, type ApiResponse } from "@/shared/lib/axios";
import type { CountryProjectManager } from "../types";

export const countryUserRoleService = {
  getProjectManagers: async (countryId: number): Promise<CountryProjectManager[]> => {
    const { data } = await apiClient.get<ApiResponse<CountryProjectManager[]>>(
      `/country_user_roles/country/${countryId}/project-managers`
    );

    return data.data;
  },
};
