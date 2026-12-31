export type PageStatus = "draft" | "published";

export interface HeroBlock {
  type: "hero";
  title: string;
  subtitle: string | null;
  background_image: string | null;
}

export interface RichTextBlock {
  type: "rich_text";
  heading: string | null;
  heading_level: number;
  html: string | null;
  space_after: number;
}

export interface ImageBlock {
  type: "image";
  src: string | null;
  alt: string | null;
  lightbox: boolean;
  divider_after: boolean;
}

export interface PageColumn {
  heading: string | null;
  heading_level: number;
  html: string | null;
  image: string | null;
  image_alt: string | null;
}

export interface ColumnsBlock {
  type: "columns";
  columns: PageColumn[];
}

export type PageBlock = HeroBlock | RichTextBlock | ImageBlock | ColumnsBlock;

export interface ContentPage {
  id: number;
  slug: string;
  title: string;
  blocks: PageBlock[];
  seo_title: string | null;
  seo_description: string | null;
  og_image: string | null;
  status: PageStatus;
  updated_at: string;
}

export type ContentPageDTO = Omit<ContentPage, "id" | "slug" | "updated_at">;
