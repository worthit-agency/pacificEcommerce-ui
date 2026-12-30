import type { ColumnsBlock, HeroBlock, ImageBlock, PageBlock, RichTextBlock } from "@/features/pages/types/page.types";
import { storageUrl, withStorageLinks } from "@/features/pages/utils/storageUrl";
import { cn } from "@/lib/utils";
import { LightboxImage } from "./LightboxImage";

// Sizes measured on the original website. Tablet is up to 1024 px (64rem) and mobile up to 767 px.
const HEADING_CLASS = "font-medium text-[#1E3291]";

/** Consecutive texts belong to the same section, as in the original pages. */
function groupBlocks(blocks: PageBlock[]): (PageBlock | RichTextBlock[])[] {
  return blocks.reduce<(PageBlock | RichTextBlock[])[]>((groups, block) => {
    const last = groups.at(-1);
    if (block.type !== "rich_text") return [...groups, block];
    if (Array.isArray(last)) return [...groups.slice(0, -1), [...last, block]];
    return [...groups, [block]];
  }, []);
}

export function PageBlocks({ blocks }: { blocks: PageBlock[] }) {
  return (
    <div data-page-content className="flow-root bg-white text-[#5F6069]">
      {groupBlocks(blocks).map((block, index) => {
        if (Array.isArray(block)) return <TextSection key={index} blocks={block} />;
        if (block.type === "hero") return <Hero key={index} block={block} />;
        if (block.type === "image") return <ImageSection key={index} block={block} />;
        if (block.type === "columns") return <Columns key={index} block={block} />;
        return null;
      })}
    </div>
  );
}

function Hero({ block }: { block: HeroBlock }) {
  return (
    <section
      data-section
      className="bg-[#EDF7FC] bg-cover bg-center bg-no-repeat py-[30px] md:py-[60px]"
      style={block.background_image ? { backgroundImage: `url("${storageUrl(block.background_image)}")` } : undefined}
    >
      <div className="mx-auto flex min-h-[200px] max-w-[800px] flex-col justify-center gap-5 px-2.5 text-center md:min-h-[300px]">
        <h1 className="text-[34px] leading-[1.4] font-normal text-[#1E3291] md:text-[52px] min-[64.0625rem]:text-[72px]">{block.title}</h1>
        <Html html={block.subtitle} className="text-base md:text-xl" />
      </div>
    </section>
  );
}

function TextSection({ blocks }: { blocks: RichTextBlock[] }) {
  return (
    <section data-section className="mx-auto mt-[60px] mb-[30px] max-w-[820px] p-2.5">
      {blocks.map((block, index) => {
        const isLast = index === blocks.length - 1;
        // 20 px between elements. The extra space is one more element, with 20 px on each side
        const marginBottom = isLast ? 0 : 20 + (block.space_after ? block.space_after + 20 : 0);

        return (
          <div key={index} className="flow-root space-y-5" style={{ marginBottom }}>
            <Heading level={block.heading_level} text={block.heading} className="text-[34px]" />
            <Html html={block.html} className="text-base min-[64.0625rem]:text-lg" />
          </div>
        );
      })}
    </section>
  );
}

function ImageSection({ block }: { block: ImageBlock }) {
  return (
    <section data-section className="mx-auto max-w-[1140px] p-2.5">
      {block.src && <LightboxImage src={storageUrl(block.src)} alt={block.alt ?? ""} enabled={block.lightbox} />}
      {block.divider_after && <hr className="mt-[35px] mb-[15px] border-t border-black" />}
    </section>
  );
}

function Columns({ block }: { block: ColumnsBlock }) {
  return (
    <section data-section className="mx-auto my-[60px] grid max-w-[820px] md:grid-cols-2">
      {block.columns.map((column, index) => (
        <div key={index} className="flow-root space-y-5 p-2.5">
          <Heading level={column.heading_level} text={column.heading} className="text-[28px]" />
          <Html html={column.html} className="text-xl" />
          {column.image && <img src={storageUrl(column.image)} alt={column.image_alt ?? ""} width={200} className="w-[200px]" />}
        </div>
      ))}
    </section>
  );
}

function Heading({ level, text, className }: { level: number; text: string | null; className: string }) {
  if (!text) return null;
  const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4";

  return <Tag className={cn(HEADING_CLASS, className, level === 1 ? "leading-[1.4]" : "leading-[1.3]")}>{text}</Tag>;
}

/** The backend sanitizes this HTML every time it is stored. */
function Html({ html, className }: { html: string | null; className: string }) {
  if (!html) return null;

  return <div className={cn("page-html flow-root leading-[1.5]!", className)} dangerouslySetInnerHTML={{ __html: withStorageLinks(html) }} />;
}
