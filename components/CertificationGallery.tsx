"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type GalleryImage = { src: string; width: number; height: number; alt: string };

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d={direction === "left" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
    </svg>
  );
}

const lightboxButtonClass =
  "focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md border border-hairline bg-surface-card text-on-dark-mute transition-colors hover:border-hairline-strong hover:text-on-dark";

export function CertificationGallery({ images }: { images: readonly GalleryImage[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => dialogRef.current?.close(), []);
  const step = useCallback(
    (delta: number) => setOpenIndex((index) => (index === null ? index : (index + delta + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex !== null && !dialog.open) dialog.showModal();
  }, [openIndex]);

  const current = openIndex === null ? null : images[openIndex];

  return (
    <>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            onClick={() => setOpenIndex(index)}
            aria-label={`View larger: ${image.alt}`}
            className="focus-ring group block cursor-zoom-in overflow-hidden rounded-md border border-hairline transition-colors hover:border-primary"
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Certification image viewer"
        onClose={() => setOpenIndex(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="m-auto max-h-[92vh] w-[min(92vw,60rem)] overflow-hidden rounded-lg border border-hairline bg-surface p-0 text-on-dark backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        {current && openIndex !== null ? (
          <div className="flex max-h-[92vh] flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-2">
              <p className="text-caption-md text-mute">
                {openIndex + 1} / {images.length}
              </p>
              <button type="button" onClick={close} aria-label="Close image viewer" className={lightboxButtonClass}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center gap-2 p-3">
              <button type="button" onClick={() => step(-1)} aria-label="Previous image" className={`${lightboxButtonClass} shrink-0`}>
                <ArrowIcon direction="left" />
              </button>
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                sizes="(min-width: 1024px) 60rem, 92vw"
                className="h-auto max-h-[calc(92vh-5rem)] w-auto min-w-0 max-w-full rounded-md object-contain"
              />
              <button type="button" onClick={() => step(1)} aria-label="Next image" className={`${lightboxButtonClass} shrink-0`}>
                <ArrowIcon direction="right" />
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
