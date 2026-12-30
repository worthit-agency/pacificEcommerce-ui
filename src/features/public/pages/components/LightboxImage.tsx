import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface LightboxImageProps {
  src: string;
  alt: string;
  enabled: boolean;
}

export function LightboxImage({ src, alt, enabled }: LightboxImageProps) {
  const image = <img src={src} alt={alt} className="w-full" />;
  if (!enabled) return image;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" aria-label={alt || "Enlarge image"} className="block w-full cursor-pointer">
          {image}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[95vh] w-auto max-w-[95vw] overflow-auto p-2 sm:max-w-[95vw]">
        <DialogTitle className="sr-only">{alt || "Enlarged image"}</DialogTitle>
        <DialogDescription className="sr-only">Press Escape to close it</DialogDescription>
        <img src={src} alt={alt} className="max-h-[90vh] w-auto" />
      </DialogContent>
    </Dialog>
  );
}
