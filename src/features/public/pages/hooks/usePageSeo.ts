import { useEffect } from "react";
import type { ContentPage } from "@/features/pages/types/page.types";
import { storageUrl } from "@/features/pages/utils/storageUrl";

// Until the final cutover, search engines must keep the original address
const SITE_URL = "https://pacificecommerce.org";

/** Sets the SEO tags of a page and restores the previous ones when leaving it. */
export function usePageSeo(page: ContentPage | null | undefined) {
  useEffect(() => {
    if (!page) return;

    const title = page.seo_title || page.title;
    const url = `${SITE_URL}/${page.slug}/`;
    const previousTitle = document.title;
    document.title = title;

    const undo = [
      setTag("link", "rel", "canonical", "href", url),
      setTag("meta", "name", "description", "content", page.seo_description),
      setTag("meta", "property", "og:type", "content", "article"),
      setTag("meta", "property", "og:title", "content", title),
      setTag("meta", "property", "og:description", "content", page.seo_description),
      setTag("meta", "property", "og:url", "content", url),
      setTag("meta", "property", "og:image", "content", page.og_image && storageUrl(page.og_image)),
    ];

    return () => {
      document.title = previousTitle;
      undo.forEach((restore) => restore());
    };
  }, [page]);
}

/** Reuses the tag if it exists, so there are no duplicates. Without a value, the tag is removed. */
function setTag(tag: "link" | "meta", key: string, name: string, attribute: string, value: string | null) {
  const existing = document.head.querySelector(`${tag}[${key}="${name}"]`);
  existing?.remove();

  let created: Element | null = null;
  if (value) {
    created = document.createElement(tag);
    created.setAttribute(key, name);
    created.setAttribute(attribute, value);
    document.head.append(created);
  }

  return () => {
    created?.remove();
    if (existing) document.head.append(existing);
  };
}
