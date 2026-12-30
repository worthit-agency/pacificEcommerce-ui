const STORAGE_BASE = `${(import.meta.env.VITE_API_BASE_URL ?? "").replace("/api/v1", "")}/storage`;

/** URL of a file stored by the backend, from its path (e.g. "pages/logo.png"). */
export function storageUrl(path: string): string {
  return `${STORAGE_BASE}/${path}`;
}

/** Links to stored files are saved as "/storage/...". The API can be on another domain. */
export function withStorageLinks(html: string): string {
  return html.replace(/href="\/storage\//g, `href="${STORAGE_BASE}/`);
}
