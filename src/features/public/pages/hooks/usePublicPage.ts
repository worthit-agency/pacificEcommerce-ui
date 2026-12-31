import { useQuery } from "@tanstack/react-query";
import { getPublicPage } from "../services/publicPage.api";

export function usePublicPage(slug: string) {
  return useQuery({
    queryKey: ["public-page", slug],
    queryFn: () => getPublicPage(slug),
    staleTime: 0,
  });
}
