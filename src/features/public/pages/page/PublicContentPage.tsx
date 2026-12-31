import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useEmbedMode } from "@/hooks/useEmbedMode";
import { cn } from "@/lib/utils";
import { PageBlocks } from "../components/PageBlocks";
import { usePageSeo } from "../hooks/usePageSeo";
import { usePublicPage } from "../hooks/usePublicPage";

export default function PublicContentPage({ slug }: { slug: string }) {
  const isEmbedded = useEmbedMode();
  const { data: page, isLoading, isError } = usePublicPage(slug);
  usePageSeo(page);

  if (isLoading) {
    return <Loader2 className="loader-default mt-40" />;
  }

  if (!page) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 pt-8 text-center">
        <h1 className="text-2xl font-bold text-[#1E3291]">{isError ? "The page could not be loaded" : "Page not found"}</h1>
        <p className="text-gray-500">{isError ? "Please try again in a few minutes." : "This page does not exist or is not available."}</p>
        <Link to="/home" className="text-[#1E3291] underline">Go to the home page</Link>
      </div>
    );
  }

  return (
    // The fixed header is 112 px high and the layout leaves 80 px: the rest is added here
    <div className={cn("bg-white", !isEmbedded && "pt-8")}>
      <PageBlocks blocks={page.blocks} />
    </div>
  );
}
