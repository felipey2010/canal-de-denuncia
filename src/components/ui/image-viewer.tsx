"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

export type ViewerImage = { src: string; alt?: string };

type ImageViewerProps = {
  images: ViewerImage | ViewerImage[] | string | string[];
  initialIndex?: number;
  aspectRatio?: string;
  fit?: "cover" | "contain";
  showThumbnails?: boolean;
  showCounter?: boolean;
  enableLightbox?: boolean;
  className?: string;
};

function normalizeImages(input: ImageViewerProps["images"]): ViewerImage[] {
  const list = Array.isArray(input) ? input : [input];
  return list
    .filter(Boolean)
    .map((item) => (typeof item === "string" ? { src: item, alt: "" } : item))
    .filter((item) => Boolean(item.src));
}

export function ImageViewer({
  images,
  initialIndex = 0,
  aspectRatio = "4 / 3",
  fit = "contain",
  showThumbnails = true,
  showCounter = true,
  enableLightbox = true,
  className,
}: ImageViewerProps) {
  const items = useMemo(() => normalizeImages(images), [images]);
  const count = items.length;
  const [index, setIndex] = useState(() => Math.min(Math.max(initialIndex, 0), Math.max(count - 1, 0)));
  const safeIndex = Math.min(index, Math.max(count - 1, 0));
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const didDrag = useRef(false);

  const goTo = useCallback(
    (target: number) => {
      setIndex(count === 0 ? 0 : ((target % count) + count) % count);
    },
    [count],
  );
  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);
  const goPrevious = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);

  if (count === 0) return null;

  const trackStyle: CSSProperties = {
    transform: `translate3d(calc(${-safeIndex * 100}% + ${dragOffset}px), 0, 0)`,
    transition: isDragging ? "none" : "transform 400ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (count < 2 || (event.pointerType === "mouse" && event.button !== 0)) return;
    gesture.current = { x: event.clientX, y: event.clientY };
    didDrag.current = false;
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!gesture.current) return;
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    if (!isDragging && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) {
      gesture.current = null;
      return;
    }
    if (Math.abs(dx) > 6) {
      if (!isDragging) {
        setIsDragging(true);
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }
      didDrag.current = true;
      setDragOffset(dx);
    }
  }

  function endGesture(event: ReactPointerEvent<HTMLDivElement>) {
    if (!gesture.current) return;
    gesture.current = null;
    if (isDragging) {
      const threshold = Math.min(90, event.currentTarget.clientWidth * 0.15);
      if (dragOffset > threshold) goPrevious();
      if (dragOffset < -threshold) goNext();
    }
    setIsDragging(false);
    setDragOffset(0);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") goNext();
    else if (event.key === "ArrowLeft") goPrevious();
    else if (event.key === "Home") goTo(0);
    else if (event.key === "End") goTo(count - 1);
    else return;
    event.preventDefault();
  }

  return (
    <div className={className}>
      <div
        role="region"
        aria-roledescription="carrossel"
        aria-label="Visualizador de imagens"
        tabIndex={count > 1 ? 0 : -1}
        onKeyDown={handleKeyDown}
        style={{ aspectRatio }}
        className="group relative w-full overflow-hidden rounded-xl bg-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-[#123c69]"
      >
        <div
          className={`flex size-full touch-pan-y ${isDragging ? "cursor-grabbing" : count > 1 ? "cursor-grab" : "cursor-default"}`}
          style={trackStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endGesture}
          onPointerCancel={endGesture}
          onClick={() => {
            if (didDrag.current) {
              didDrag.current = false;
              return;
            }
            if (enableLightbox) setLightboxOpen(true);
          }}
        >
          {items.map((item, itemIndex) => (
            <div
              key={`${item.src}-${itemIndex}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${itemIndex + 1} de ${count}`}
              aria-hidden={itemIndex !== safeIndex}
              className="relative size-full shrink-0 select-none"
            >
              {/* Blob URLs and authenticated object URLs are not handled by the Next image optimizer. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt ?? ""}
                draggable={false}
                className={`size-full select-none ${fit === "cover" ? "object-cover" : "object-contain"}`}
              />
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <NavigationButton label="Imagem anterior" side="left" onClick={goPrevious}>
              <ChevronLeft size={20} />
            </NavigationButton>
            <NavigationButton label="Próxima imagem" side="right" onClick={goNext}>
              <ChevronRight size={20} />
            </NavigationButton>
          </>
        )}
        {enableLightbox && (
          <button
            type="button"
            aria-label="Visualizar em tela cheia"
            onClick={(event) => {
              event.stopPropagation();
              setLightboxOpen(true);
            }}
            className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-white/90 text-[#082544] shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123c69]"
          >
            <Expand size={17} />
          </button>
        )}
        {showCounter && count > 1 && (
          <span className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-slate-950/65 px-2.5 py-1 text-xs font-bold text-white">
            {safeIndex + 1} / {count}
          </span>
        )}
      </div>

      {showThumbnails && count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {items.map((item, itemIndex) => (
            <button
              key={`thumbnail-${item.src}-${itemIndex}`}
              type="button"
              onClick={() => goTo(itemIndex)}
              aria-label={`Abrir imagem ${itemIndex + 1}`}
              aria-current={itemIndex === safeIndex}
              className={`relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 ${itemIndex === safeIndex ? "ring-2 ring-[#123c69] ring-offset-2" : "opacity-60 hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && typeof document !== "undefined"
        ? createPortal(
            <ImageLightbox items={items} index={safeIndex} onNavigate={goTo} onClose={() => setLightboxOpen(false)} />,
            document.body,
          )
        : null}
    </div>
  );
}

function NavigationButton({
  label,
  side,
  onClick,
  children,
}: {
  label: string;
  side: "left" | "right";
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={`absolute top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#082544] shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123c69] ${side === "left" ? "left-3" : "right-3"}`}
    >
      {children}
    </button>
  );
}

function ImageLightbox({
  items,
  index,
  onNavigate,
  onClose,
}: {
  items: ViewerImage[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const count = items.length;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") onNavigate(index + 1);
      else if (event.key === "ArrowLeft") onNavigate(index - 1);
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, onClose, onNavigate]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Imagem em tela cheia"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex flex-col bg-slate-950/95 backdrop-blur-sm"
    >
      <header
        className="flex shrink-0 items-center justify-between px-4 py-3"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="text-sm font-bold text-white/70">{count > 1 ? `${index + 1} / ${count}` : ""}</span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar visualização"
          className="grid size-11 place-items-center rounded-full text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X size={22} />
        </button>
      </header>
      <div
        className="relative min-h-0 flex-1"
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null) return;
          const difference = event.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(difference) > 50 && count > 1) onNavigate(difference < 0 ? index + 1 : index - 1);
          touchStartX.current = null;
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={items[index].src} alt={items[index].alt ?? ""} className="size-full select-none object-contain" />
        {count > 1 && (
          <>
            <NavigationButton label="Imagem anterior" side="left" onClick={() => onNavigate(index - 1)}>
              <ChevronLeft size={24} />
            </NavigationButton>
            <NavigationButton label="Próxima imagem" side="right" onClick={() => onNavigate(index + 1)}>
              <ChevronRight size={24} />
            </NavigationButton>
          </>
        )}
      </div>
      {items[index].alt && <p className="shrink-0 px-6 py-4 text-center text-sm text-white/70">{items[index].alt}</p>}
    </div>
  );
}
