import type { Page } from "@playwright/test";
import about from "../fixtures/about.json" with { type: "json" };

export { about };

const IMAGE = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#cde"/></svg>';

const user = {
  id: 1,
  name: "Test Admin",
  email: "admin@example.com",
  user_state_id: 1,
  roles: [{ id: 1, name: "admin" }],
  country_user_role: null,
  country_user_roles: [],
};

/** Answers the requests of the application. "published" says if visitors can see the About page. */
export async function simulateApi(page: Page, { published = true } = {}) {
  const success = (data: unknown) => ({ json: { success: true, message: "OK", data } });

  await page.route("**/storage/**", (route) => route.fulfill({ contentType: "image/svg+xml", body: IMAGE }));
  await page.route("**/api/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname.replace("/api/v1", "");

    if (path === "/public/pages/about" && published) return route.fulfill(success(about));
    if (path === "/pages/1") return route.fulfill(success(about));
    if (path === "/auth/me") return route.fulfill(success(user));
    return route.fulfill({ status: 404, json: { success: false, message: "Not found", data: [] } });
  });
}

export async function signIn(page: Page, scopes: string[]) {
  const state = { user, token: "test", isAuthenticated: true, scopes, hasCountryScope: false, countryUserRoleId: 0 };

  await page.addInitScript((value) => {
    localStorage.setItem("auth_token", "test");
    localStorage.setItem("auth-storage", value);
  }, JSON.stringify({ state, version: 0 }));
}
