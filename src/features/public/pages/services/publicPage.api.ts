import { isAxiosError } from "axios";
import type { ContentPage } from "@/features/pages/types/page.types";
import { publicApiClient } from "@/shared/lib/axios.public";

/** Returns null when the page does not exist or is a draft. */
export async function getPublicPage(slug: string): Promise<ContentPage | null> {
  try {
    const { data } = await publicApiClient.get(`/pages/${slug}`);
    return data.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}
