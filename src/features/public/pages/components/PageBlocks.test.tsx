import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { PageBlock } from "@/features/pages/types/page.types";
import { PageBlocks } from "./PageBlocks";

const STORAGE = "http://api.test/storage";

function renderBlocks(...blocks: PageBlock[]) {
  return render(<PageBlocks blocks={blocks} />).container;
}

describe("hero", () => {
  it("shows the title, the subtitle and the background image", () => {
    const container = renderBlocks({ type: "hero", title: "About Us", subtitle: "<p>The portal</p>", background_image: "pages/banner.png" });

    expect(screen.getByRole("heading", { level: 1, name: "About Us" })).toBeInTheDocument();
    expect(screen.getByText("The portal")).toBeInTheDocument();
    expect(container.querySelector("section")).toHaveStyle({ backgroundImage: `url("${STORAGE}/pages/banner.png")` });
  });

  it("leaves no empty elements without subtitle and image", () => {
    const container = renderBlocks({ type: "hero", title: "About Us", subtitle: null, background_image: null });

    expect(container.querySelector(".page-html")).toBeNull();
    expect(container.querySelector("section")).not.toHaveAttribute("style");
  });
});

describe("rich text", () => {
  it("shows the heading with its level, the format and the links", () => {
    renderBlocks({
      type: "rich_text",
      heading: "Our vision",
      heading_level: 3,
      html: '<p><strong>Bold</strong> <a href="https://example.com/page">Page</a> <a href="/storage/pages/roadmap.pdf">Roadmap</a></p>',
      space_after: 0,
    });

    expect(screen.getByRole("heading", { level: 3, name: "Our vision" })).toBeInTheDocument();
    expect(screen.getByText("Bold").tagName).toBe("STRONG");
    expect(screen.getByRole("link", { name: "Page" })).toHaveAttribute("href", "https://example.com/page");
    expect(screen.getByRole("link", { name: "Roadmap" })).toHaveAttribute("href", `${STORAGE}/pages/roadmap.pdf`);
  });

  it("leaves no empty elements without heading and text", () => {
    const container = renderBlocks({ type: "rich_text", heading: "", heading_level: 2, html: "", space_after: 0 });

    expect(screen.queryByRole("heading")).toBeNull();
    expect(container.querySelector(".page-html")).toBeNull();
  });

  it("puts consecutive texts in the same section", () => {
    const text: PageBlock = { type: "rich_text", heading: "Text", heading_level: 2, html: null, space_after: 0 };
    const image: PageBlock = { type: "image", src: null, alt: null, lightbox: false, divider_after: false };

    expect(renderBlocks(text, text, image, text).querySelectorAll("section")).toHaveLength(3);
  });
});

describe("image", () => {
  it("shows the image with its alternative text and the divider", () => {
    renderBlocks({ type: "image", src: "pages/table.png", alt: "Priority areas", lightbox: false, divider_after: true });

    expect(screen.getByRole("img", { name: "Priority areas" })).toHaveAttribute("src", `${STORAGE}/pages/table.png`);
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens the enlarged image and closes it with Escape", async () => {
    const user = userEvent.setup();
    renderBlocks({ type: "image", src: "pages/table.png", alt: "Priority areas", lightbox: true, divider_after: false });

    await user.click(screen.getByRole("button", { name: "Priority areas" }));
    expect(within(screen.getByRole("dialog")).getByRole("img")).toHaveAttribute("src", `${STORAGE}/pages/table.png`);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("leaves no empty elements without image", () => {
    const container = renderBlocks({ type: "image", src: null, alt: null, lightbox: true, divider_after: false });

    expect(container.querySelector("img, button, hr")).toBeNull();
  });
});

describe("columns", () => {
  it("shows the text and the image of each column", () => {
    renderBlocks({
      type: "columns",
      columns: [
        { heading: "Our Location", heading_level: 2, html: "<p>Suva, Fiji</p>", image: null, image_alt: null },
        { heading: "Funded By", heading_level: 3, html: null, image: "pages/logo.png", image_alt: "Donor logo" },
      ],
    });

    expect(screen.getByRole("heading", { level: 2, name: "Our Location" })).toBeInTheDocument();
    expect(screen.getByText("Suva, Fiji")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Funded By" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Donor logo" })).toHaveAttribute("src", `${STORAGE}/pages/logo.png`);
  });

  it("leaves no empty elements in an empty column", () => {
    const empty = { heading: null, heading_level: 2, html: null, image: null, image_alt: null };
    const container = renderBlocks({ type: "columns", columns: [empty, empty] });

    expect(container.querySelector("h1, h2, h3, h4, img, .page-html")).toBeNull();
  });
});
