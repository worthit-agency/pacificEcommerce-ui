import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MinusIcon, PlusIcon, RotateCcwIcon, SearchIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

type ZoomableImageProps = {
  src: string;
  alt: string;
  wrapperClassName?: string;
  imageClassName?: string;
};

const clampZoom = (value: number) =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value.toFixed(2))));

export default function ZoomableImage({ src, alt, wrapperClassName, imageClassName }: ZoomableImageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [isDragging, setIsDragging] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null);

  const changeZoom = useCallback((delta: number) => {
    setZoom((cur) => clampZoom(cur + delta));
  }, []);

  const resetZoom = useCallback(() => setZoom(MIN_ZOOM), []);

  const closeViewer = useCallback(() => {
    setIsOpen(false);
    setZoom(MIN_ZOOM);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeViewer(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [closeViewer, isOpen]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const handleWheelNative = (e: globalThis.WheelEvent) => {
            e.preventDefault();
            changeZoom(e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
        };
        el.addEventListener("wheel", handleWheelNative, { passive: false });
        return () => el.removeEventListener("wheel", handleWheelNative);
    }, [changeZoom]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: scrollRef.current.scrollLeft,
      scrollTop: scrollRef.current.scrollTop,
    };
    e.preventDefault();
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStart.current || !scrollRef.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    scrollRef.current.scrollLeft = dragStart.current.scrollLeft - dx;
    scrollRef.current.scrollTop = dragStart.current.scrollTop - dy;
  }, [isDragging]);

  const stopDrag = useCallback(() => {
    setIsDragging(false);
    dragStart.current = null;
  }, []);

  const handleDoubleClick = useCallback(() => {
    setZoom((cur) => {
      const next = clampZoom(cur + ZOOM_STEP);
      return next === cur && cur >= MAX_ZOOM ? MIN_ZOOM : next;
    });
  }, []);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={cn( "group max-w-6xl relative block w-full rounded-lg overflow-hidden", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", wrapperClassName )} aria-label={`Open ${alt} image`}>
        <img src={src} alt={alt} className={cn("w-full h-auto object-contain block", imageClassName)} />
        <span aria-hidden="true" className={cn("absolute inset-0 flex flex-col items-center justify-center gap-2","bg-black/0 group-hover:bg-black/40","transition-colors duration-200"  )}>
          <span className={cn( "flex items-center gap-1.5 rounded-full px-4 py-2", "bg-black/70 text-white text-sm font-medium", "opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100", "transition-all duration-200" )}>
            <SearchIcon className="size-4 shrink-0" />
            Click to zoom
          </span>
        </span>
      </button>

      {isOpen &&
        createPortal(
          <div className="fixed inset-0 z-9999 bg-black/90 flex flex-col" role="dialog" aria-modal="true" aria-label={alt} >
            <div className="flex shrink-0 items-center justify-between border-b border-white/20 px-3 py-2 sm:px-4">
              <p className="text-xs text-white/80 sm:text-sm">
                Zoom: {Math.round(zoom * 100)}%
              </p>

              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon-sm" onClick={() => changeZoom(-ZOOM_STEP)} disabled={zoom <= MIN_ZOOM} className="border-white/30 bg-white/10 text-white hover:bg-white/20" aria-label="Zoom out" >
                  <MinusIcon className="size-4" />
                </Button>
                <Button type="button" variant="outline" size="icon-sm" onClick={() => changeZoom(ZOOM_STEP)} disabled={zoom >= MAX_ZOOM} className="border-white/30 bg-white/10 text-white hover:bg-white/20" aria-label="Zoom in" >
                  <PlusIcon className="size-4" />
                </Button>
                <Button type="button" variant="outline" size="icon-sm" onClick={resetZoom} disabled={zoom === MIN_ZOOM} className="border-white/30 bg-white/10 text-white hover:bg-white/20" aria-label="Reset zoom" >
                  <RotateCcwIcon className="size-4" />
                </Button>
                <Button type="button" variant="outline" size="icon-sm" onClick={closeViewer} className="border-white/30 bg-white/10 text-white hover:bg-white/20" aria-label="Close image viewer" >
                  <XIcon className="size-4" />
                </Button>
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 overflow-auto p-3 sm:p-6 select-none"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={stopDrag}
              onMouseLeave={stopDrag}
              onDoubleClick={handleDoubleClick}
              style={{ cursor: isDragging ? "grabbing" : zoom > MIN_ZOOM ? "grab" : "default" }}
            >
              <div style={{width: `${zoom * 100}%`,minWidth: `${zoom * 100}%`,transition: "width 150ms ease-out, min-width 150ms ease-out",margin: "0 auto",}}>
                <img src={src} alt={alt} className="w-full h-auto block" draggable={false} />
              </div>
            </div>

            <p className="shrink-0 border-t border-white/20 px-3 py-2 text-xs text-white/80 sm:px-4 sm:text-sm">
              Rueda del mouse o +/- para zoom · Doble clic para acercar · Arrastra para navegar
            </p>
          </div>,
          document.body
        )}
    </>
  );
}