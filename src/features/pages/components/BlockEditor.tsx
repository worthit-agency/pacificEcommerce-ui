import { Input } from "@/components/ui/input";
import type { PageBlock, PageColumn } from "../types/page.types";
import { PageImageField } from "./PageImageField";
import { RichTextEditor } from "./RichTextEditor";

interface BlockEditorProps {
  pageId: number;
  block: PageBlock;
  disabled: boolean;
  onChange: (block: PageBlock) => void;
}

const BLOCK_NAMES: Record<PageBlock["type"], string> = {
  hero: "Header banner",
  rich_text: "Text",
  image: "Image",
  columns: "Two columns",
};

/** Edits texts, links and images. The layout of each block is fixed. */
export function BlockEditor({ pageId, block, disabled, onChange }: BlockEditorProps) {
  return (
    <fieldset className="space-y-4 rounded-lg border border-gray-200 bg-white p-4" disabled={disabled}>
      <legend className="px-2 text-sm font-semibold text-[#1E3291]">{BLOCK_NAMES[block.type]}</legend>

      {block.type === "hero" && (
        <>
          <TextField label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
          <RichTextEditor label="Subtitle" value={block.subtitle ?? ""} disabled={disabled} onChange={(subtitle) => onChange({ ...block, subtitle })} />
          <PageImageField pageId={pageId} label="Background image" value={block.background_image} disabled={disabled} onChange={(path) => onChange({ ...block, background_image: path })} />
        </>
      )}

      {block.type === "rich_text" && (
        <>
          <TextField label="Heading" value={block.heading} onChange={(heading) => onChange({ ...block, heading })} />
          <RichTextEditor label="Text" value={block.html ?? ""} disabled={disabled} onChange={(html) => onChange({ ...block, html })} />
        </>
      )}

      {block.type === "image" && (
        <>
          <PageImageField pageId={pageId} label="Image" value={block.src} disabled={disabled} onChange={(src) => onChange({ ...block, src })} />
          <TextField label="Alternative text" value={block.alt} onChange={(alt) => onChange({ ...block, alt })} />
        </>
      )}

      {block.type === "columns" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {block.columns.map((column, index) => {
            const update = (changes: Partial<PageColumn>) =>
              onChange({ ...block, columns: block.columns.map((item, i) => (i === index ? { ...item, ...changes } : item)) });

            return (
              <div key={index} className="space-y-4">
                <TextField label="Heading" value={column.heading} onChange={(heading) => update({ heading })} />
                {column.image ? (
                  <>
                    <PageImageField pageId={pageId} label="Image" value={column.image} disabled={disabled} onChange={(image) => update({ image })} />
                    <TextField label="Alternative text" value={column.image_alt} onChange={(image_alt) => update({ image_alt })} />
                  </>
                ) : (
                  <RichTextEditor label="Text" value={column.html ?? ""} disabled={disabled} onChange={(html) => update({ html })} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

interface TextFieldProps {
  label: string;
  value: string | null;
  onChange: (value: string) => void;
}

function TextField({ label, value, onChange }: TextFieldProps) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium">{label}</span>
      <Input value={value ?? ""} maxLength={255} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
