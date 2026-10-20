export interface CountryUserRoleUserState {
  id: number;
  name: string;
}

export interface CountryUserRoleUser {
  id: number;
  name: string;
  email: string;
  // Backend may send either casing (see users/mappers/user.mapper.ts)
  user_state?: CountryUserRoleUserState | null;
  userState?: CountryUserRoleUserState | null;
}

export interface CountryUserRoleRole {
  id: number;
  name: string;
}

export interface CountryUserRoleCountry {
  id: number;
  name: string;
}

// UserRole = user + role, as nested in each item of the project-managers response
export interface UserRole {
  id: number;
  role?: CountryUserRoleRole;
  user?: CountryUserRoleUser;
}

// GET /country_user_roles/country/{countryId}/project-managers (one item of data[])
export interface CountryProjectManager {
  id: number;
  country_id: number;
  user_role_id: number;
  user_role?: UserRole;
  country?: CountryUserRoleCountry;
}
