"use client";

import Image from "next/image";
import { useState } from "react";

interface ProjectCarouselProps {
  images: { src: string; alt: string; controlLabel: string }[];
  label: string;
  nextLabel: string;
  previousLabel: string;
  sizes: string;
}

export default function ProjectCarousel({
  images,
  label,
  nextLabel,
  previousLabel,
  sizes,
}: ProjectCarouselProps) {
  const [index, setIndex] = useState(0);
  const image = images[index];

  const move = (direction: number) => {
    setIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <div role="group" aria-label={label} className="relative aspect-video">
      <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-contain" />
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label={previousLabel}
        className="absolute top-1/2 left-2 flex size-11 -translate-y-1/2 items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:text-primary"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
          chevron_left
        </span>
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label={nextLabel}
        className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:text-primary"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
          chevron_right
        </span>
      </button>
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 border border-outline-variant bg-surface-container-lowest">
        {images.map(({ src, controlLabel }, position) => (
          <button
            key={src}
            type="button"
            onClick={() => setIndex(position)}
            aria-label={controlLabel}
            aria-current={position === index ? "true" : undefined}
            className="flex h-11 w-11 items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={`block h-1 ${position === index ? "w-5 bg-primary" : "w-2 bg-outline"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
