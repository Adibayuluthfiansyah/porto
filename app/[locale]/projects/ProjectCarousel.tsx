"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ProjectCarouselProps {
  images: { src: string; alt: string; controlLabel: string }[];
  label: string;
  nextLabel: string;
  previousLabel: string;
  sizes: string;
  preload?: boolean;
}

export default function ProjectCarousel({
  images,
  label,
  nextLabel,
  previousLabel,
  sizes,
  preload = false,
}: ProjectCarouselProps) {
  const [index, setIndex] = useState(0);
  const image = images[index];

  const move = (direction: number) => {
    setIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <div role="group" aria-label={label} className="relative aspect-[16/10] bg-ink">
      <div key={image.src} className="terminal-frame absolute inset-0 overflow-hidden">
        <Image src={image.src} alt={image.alt} fill sizes={sizes} preload={preload && index === 0} className="object-contain" />
        <div aria-hidden="true" className="terminal-scan pointer-events-none absolute inset-0" />
      </div>
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label={previousLabel}
        className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center bg-ink/85 text-white-wash transition-colors hover:bg-pink hover:text-[#0c0d08]"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label={nextLabel}
        className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center bg-ink/85 text-white-wash transition-colors hover:bg-pink hover:text-[#0c0d08]"
      >
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 bg-ink/85 px-1">
        {images.map(({ src, controlLabel }, position) => (
          <button
            key={src}
            type="button"
            onClick={() => setIndex(position)}
            aria-label={controlLabel}
            aria-current={position === index ? "true" : undefined}
            className="flex size-11 cursor-pointer items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={`block h-1 transition-all ${
                position === index ? "w-5 bg-pink" : "w-2 bg-muted-olive/70"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
