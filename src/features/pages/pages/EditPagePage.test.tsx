import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/features/auth/store/authStore";
import { apiClient } from "@/shared/lib/axios";
import type { ContentPage, ContentPageDTO } from "../types/page.types";
import EditPagePage from "./EditPagePage";

const page: ContentPage = {
  id: 7,
  slug: "about",
  title: "About",
  blocks: [
    { type: "hero", title: "About Us", subtitle: "<p>The portal</p>", background_image: null },
    { type: "rich_text", heading: "Vision", heading_level: 2, html: "<p>Original text</p>", space_after: 20 },
    { type: "image", src: "pages/old.png", alt: "Old image", lightbox: true, divider_after: true },
  ],
  seo_title: "Old title",
  seo_description: "Old description",
  og_image: null,
  status: "draft",
  updated_at: "2026-12-30T00:00:00Z",
};

const put = vi.fn();
const post = vi.fn();

async function openEditor(...scopes: string[]) {
  useAuthStore.setState({ scopes });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/7"]}>
        <Routes>
          <Route path="/:id" element={<EditPagePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { level: 1, name: "About" });
  return userEvent.setup();
}

/** The part of the form with this title. */
const section = (name: string) => within(screen.getByRole("group", { name }));

async function savedContent(user: ReturnType<typeof userEvent.setup>): Promise<ContentPageDTO> {
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(put).toHaveBeenCalledOnce());
  expect(put.mock.calls[0][0]).toBe("/pages/7");
  return put.mock.calls[0][1];
}

beforeEach(() => {
  put.mockReset().mockResolvedValue({ data: { data: page } });
  post.mockReset().mockResolvedValue({ data: { data: { path: "pages/new.png" } } });
  vi.spyOn(apiClient, "get").mockResolvedValue({ data: { data: page } });
  vi.spyOn(apiClient, "put").mockImplementation(put);
  vi.spyOn(apiClient, "post").mockImplementation(post);
});

describe("with permission to edit", () => {
  it("sends the same content when nothing was edited", async () => {
    const user = await openEditor("pages:read", "pages:write");

    const { title, blocks, seo_title, seo_description, og_image, status } = page;
    expect(await savedContent(user)).toEqual({ title, blocks, seo_title, seo_description, og_image, status });
  });

  it("sends the edited texts and keeps the layout fields", async () => {
    const user = await openEditor("pages:write");

    await user.clear(section("Header banner").getByLabelText("Title"));
    await user.type(section("Header banner").getByLabelText("Title"), "New banner");
    await user.click(section("Text").getByRole("textbox", { name: "Text" }));
    await user.keyboard("{Control>}a{/Control}New text");

    const { blocks } = await savedContent(user);
    expect(blocks[0]).toMatchObject({ title: "New banner", subtitle: "<p>The portal</p>" });
    expect(blocks[1]).toMatchObject({ heading: "Vision", heading_level: 2, space_after: 20 });
    expect(blocks[1]).toHaveProperty("html", "<p>New text</p>");
    expect(blocks[2]).toEqual(page.blocks[2]);
  });

  it("sends a new link", async () => {
    const user = await openEditor("pages:write");
    const text = section("Text");

    await user.click(text.getByRole("textbox", { name: "Text" }));
    await user.keyboard("{Control>}a{/Control}");
    await user.click(text.getByRole("button", { name: "Link" }));
    await user.type(text.getByLabelText("Link address"), "https://example.com{Enter}");

    const { blocks } = await savedContent(user);
    expect(blocks[1]).toHaveProperty("html", '<p><a href="https://example.com">Original text</a></p>');
  });

  it("uploads an image and sends its path and alternative text", async () => {
    const user = await openEditor("pages:write");
    const image = section("Image");
    const file = new File(["image"], "new.png", { type: "image/png" });

    await user.upload(image.getByLabelText("Image"), file);
    await waitFor(() => expect(post).toHaveBeenCalledOnce());
    expect(post.mock.calls[0][0]).toBe("/pages/7/images");
    expect((post.mock.calls[0][1] as FormData).get("image")).toBe(file);
    await user.clear(image.getByLabelText("Alternative text"));
    await user.type(image.getByLabelText("Alternative text"), "New image");

    const { blocks } = await savedContent(user);
    expect(blocks[2]).toEqual({ type: "image", src: "pages/new.png", alt: "New image", lightbox: true, divider_after: true });
  });

  it("sends the SEO fields and the status", async () => {
    const user = await openEditor("pages:write");
    const seo = section("Search engines and social networks");

    await user.clear(seo.getByLabelText("Title"));
    await user.type(seo.getByLabelText("Title"), "New title");
    await user.clear(seo.getByLabelText("Description"));
    await user.type(seo.getByLabelText("Description"), "New description");
    await user.selectOptions(screen.getByLabelText("Status"), "published");

    expect(await savedContent(user)).toMatchObject({ seo_title: "New title", seo_description: "New description", status: "published" });
  });

  it("shows every validation error and keeps the edits", async () => {
    const showError = vi.spyOn(toast, "error");
    const response = { status: 422, data: { message: "Invalid", errors: { title: ["The title is required."], blocks: ["Invalid block."] } } };
    put.mockRejectedValue(new AxiosError("Invalid", undefined, undefined, undefined, response as unknown as AxiosResponse));
    const user = await openEditor("pages:write");
    await user.type(screen.getByLabelText("Name"), " edited");

    await savedContent(user);

    await waitFor(() => expect(showError.mock.calls.map(([message]) => message)).toEqual(["The title is required.", "Invalid block."]));
    expect(screen.getByLabelText("Name")).toHaveValue("About edited");
  });
});

describe("without permission to edit", () => {
  it("shows the content as read-only and has no save button", async () => {
    await openEditor("pages:read");

    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    screen.getAllByRole("group").forEach((group) => expect(group).toBeDisabled());
    expect(document.querySelectorAll('[contenteditable="false"][aria-label]')).toHaveLength(2);
    expect(document.querySelector('[contenteditable="true"]')).toBeNull();
    expect(screen.queryByRole("button", { name: "Bold" })).toBeNull();
  });
});
