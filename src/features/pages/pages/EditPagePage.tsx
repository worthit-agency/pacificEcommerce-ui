import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useHasScope } from "@/features/auth/hooks/useHasScope";
import { SCOPES } from "@/features/auth/utils/permissions";
import { BlockEditor } from "../components/BlockEditor";
import { PageImageField } from "../components/PageImageField";
import { usePage, useUpdatePage } from "../hooks/usePages";
import type { ContentPage, ContentPageDTO, PageBlock, PageStatus } from "../types/page.types";

export default function EditPagePage() {
  const id = Number(useParams().id);
  const { data, isLoading } = usePage(id);

  if (isLoading) {
    return <Loader2 className="loader-default mt-20" />;
  }

  if (!data) {
    return <p className="page-container font-medium text-red-600">The page could not be loaded.</p>;
  }

  return <PageForm key={data.id} page={data} />;
}

function PageForm({ page }: { page: ContentPage }) {
  const canWrite = useHasScope(SCOPES.PAGES_WRITE);
  const { mutate: save, isPending } = useUpdatePage(page.id);
  const [form, setForm] = useState<ContentPageDTO>({
    title: page.title,
    blocks: page.blocks,
    seo_title: page.seo_title,
    seo_description: page.seo_description,
    og_image: page.og_image,
    status: page.status,
  });

  const update = (changes: Partial<ContentPageDTO>) => setForm((current) => ({ ...current, ...changes }));
  const updateBlock = (index: number, block: PageBlock) =>
    setForm((current) => ({ ...current, blocks: current.blocks.map((item, i) => (i === index ? block : item)) }));

  return (
    <form
      className="page-container max-w-5xl"
      onSubmit={(event) => {
        event.preventDefault();
        save(form);
      }}
    >
      <Link to="/app/content/pages" className="inline-flex items-center gap-1 text-sm text-[#1E3291] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Pages
      </Link>
      <div className="title-container">
        <h1 className="page-title">{page.title}</h1>
        <div className="flex items-center gap-3">
          <a href={`/${page.slug}`} target="_blank" rel="noopener" className="text-sm text-[#1E3291] hover:underline">
            View page
          </a>
          {canWrite && (
            <Button type="submit" className="btn-secondary" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          )}
        </div>
      </div>

      <fieldset className="grid gap-4 rounded-lg border border-gray-200 bg-white p-4 lg:grid-cols-2" disabled={!canWrite}>
        <legend className="px-2 text-sm font-semibold text-[#1E3291]">Page</legend>
        <label className="space-y-2">
          <span className="text-sm font-medium">Name</span>
          <Input required maxLength={255} value={form.title} onChange={(event) => update({ title: event.target.value })} />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium">Status</span>
          <select
            className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"
            value={form.status}
            onChange={(event) => update({ status: event.target.value as PageStatus })}
          >
            <option value="draft">Draft: visitors cannot see it</option>
            <option value="published">Published</option>
          </select>
        </label>
      </fieldset>

      {form.blocks.map((block, index) => (
        <BlockEditor key={index} pageId={page.id} block={block} disabled={!canWrite} onChange={(value) => updateBlock(index, value)} />
      ))}

      <fieldset className="space-y-4 rounded-lg border border-gray-200 bg-white p-4" disabled={!canWrite}>
        <legend className="px-2 text-sm font-semibold text-[#1E3291]">Search engines and social networks</legend>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Title</span>
          <Input maxLength={255} value={form.seo_title ?? ""} onChange={(event) => update({ seo_title: event.target.value })} />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Description</span>
          <Textarea maxLength={500} value={form.seo_description ?? ""} onChange={(event) => update({ seo_description: event.target.value })} />
        </label>
        <PageImageField pageId={page.id} label="Image" value={form.og_image} disabled={!canWrite} onChange={(og_image) => update({ og_image })} />
      </fieldset>
    </form>
  );
}
