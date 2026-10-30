import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/store/authStore";
import {
  getProjectPaginatedByProgramIdForCountryManager,
  getProjectPaginatedByProgramIdForProjectManager,
  getProjectsByProjectId,
} from "../services/project.api";

export function useProjects(
  page: number,
  perPage: number,
  programId: number,
  search: string,
  enabled = true
) {
  const user = useAuthStore((state) => state.user);
  const isCountryManager = (user?.roles ?? []).some((role) => role.name === "country-manager");
  const getProjectsPage = isCountryManager
    ? getProjectPaginatedByProgramIdForCountryManager
    : getProjectPaginatedByProgramIdForProjectManager;

  return useQuery({
    queryKey: ["projects", programId, page, perPage, search, isCountryManager ? "country-manager" : "project-manager"],
    queryFn: () => getProjectsPage(page, perPage, programId, search),
    placeholderData: (prev) => prev,
    staleTime: 1000 * 10,
    enabled,
  });
}

export function useProject(projectId?: number) {
  return useQuery({
    queryKey: ["project", projectId],
    queryFn: () => getProjectsByProjectId(projectId!),
    enabled: !!projectId, 
    staleTime: 0,
    refetchOnMount: "always",
  });
}