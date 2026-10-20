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

// GET /country_user_roles/country/{countryId}/project-managers
export interface CountryProjectManager {
  id: number;
  user?: CountryUserRoleUser;
  role?: CountryUserRoleRole;
  country?: CountryUserRoleCountry;
}
