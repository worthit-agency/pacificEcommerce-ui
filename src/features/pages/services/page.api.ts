import type { AxiosError } from "axios";
import { toast } from "sonner";
import { apiClient, type ValidationErrorResponse } from "@/shared/lib/axios";
import type { ContentPage, ContentPageDTO } from "../types/page.types";

interface PagesResult {
  pages: ContentPage[];
  total: number;
  current_page: number;
  last_page: number;
}

export async function getPages(page: number): Promise<PagesResult> {
  const { data } = await apiClient.get("/pages", { params: { page } });
  return data.data;
}

export async function getPage(id: number): Promise<ContentPage> {
  const { data } = await apiClient.get(`/pages/${id}`);
  return data.data;
}

export async function updatePage(id: number, dto: ContentPageDTO): Promise<ContentPage> {
  const { data } = await apiClient.put(`/pages/${id}`, dto);
  return data.data;
}

export async function uploadPageImage(id: number, image: File): Promise<string> {
  const form = new FormData();
  form.append("image", image);
  const { data } = await apiClient.post(`/pages/${id}/images`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.path;
}

export function showPageError(error: unknown) {
  const response = (error as AxiosError<ValidationErrorResponse>).response;
  const messages = response?.status === 422 ? Object.values(response.data.errors ?? {}).flat() : [];

  if (messages.length === 0) {
    toast.error(response?.data?.message ?? "The changes could not be saved.");
    return;
  }
  messages.forEach((message) => toast.error(message));
}
