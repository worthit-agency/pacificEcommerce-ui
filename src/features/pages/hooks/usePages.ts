import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getPage, getPages, showPageError, updatePage } from "../services/page.api";
import type { ContentPageDTO } from "../types/page.types";

export function usePages(page: number) {
  return useQuery({
    queryKey: ["pages", "list", page],
    queryFn: () => getPages(page),
  });
}

export function usePage(id: number) {
  return useQuery({
    queryKey: ["pages", "detail", id],
    queryFn: () => getPage(id),
    // A background refetch must not compete with the edits in the form
    refetchOnWindowFocus: false,
    gcTime: 0,
  });
}

export function useUpdatePage(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: ContentPageDTO) => updatePage(id, dto),
    onSuccess: () => {
      toast.success("Page saved");
      queryClient.invalidateQueries({ queryKey: ["pages", "list"] });
      queryClient.invalidateQueries({ queryKey: ["public-page"] });
    },
    onError: showPageError,
  });
}
