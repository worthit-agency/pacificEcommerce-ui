export const countryUserRoleKeys = {
  all: ["country-user-roles"] as const,
  projectManagers: (countryId: number | undefined) =>
    [...countryUserRoleKeys.all, "project-managers", countryId] as const,
};
