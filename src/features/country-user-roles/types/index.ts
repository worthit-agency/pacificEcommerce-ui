export interface CountryUserRoleUser {
  id: number;
  name: string;
  email: string;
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
