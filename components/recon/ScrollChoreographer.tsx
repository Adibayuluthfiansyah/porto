"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Continuous, Reversible GSAP ScrollTrigger Spatial Choreography.
 * Drives unmistakable 3D perspective folds, staggered architectural entries,
 * and scrubbed depth reveals across Home scenes — zero scroll hijacking,
 * full reverse-scroll fidelity, and automatic bypass under reduced motion.
 */
export default function ScrollChoreographer() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Scene 01: Capabilities rows scrub into architectural alignment (GPU transform only)
      gsap.utils.toArray<HTMLElement>("[data-scrub='cap-row']").forEach((row, i) => {
        gsap.fromTo(
          row,
          { x: 34 + i * 14, scale: 0.975, force3D: true },
          {
            x: 0,
            scale: 1,
            force3D: true,
            ease: "none",
            scrollTrigger: {
              trigger: row,
              start: "top 92%",
              end: "top 46%",
              scrub: 0.45,
            },
          },
        );
      });

      // Scene 02: CREED Exhibit 3D perspective architectural fold (GPU transform only)
      const creedStage = document.querySelector<HTMLElement>("[data-scrub='creed-stage']");
      if (creedStage) {
        gsap.fromTo(
          creedStage,
          {
            transformPerspective: 1400,
            rotateX: 10,
            y: 40,
            scale: 0.94,
            force3D: true,
          },
          {
            transformPerspective: 1400,
            rotateX: 0,
            y: 0,
            scale: 1,
            force3D: true,
            ease: "none",
            scrollTrigger: {
              trigger: creedStage,
              start: "top 92%",
              end: "top 38%",
              scrub: 0.5,
            },
          },
        );
      }

      // Scene 03: BMKG Evidence Plate GPU depth settle (replaces software-repaint clipPath scrub)
      const evidencePlate = document.querySelector<HTMLElement>("[data-scrub='evidence-plate']");
      if (evidencePlate) {
        gsap.fromTo(
          evidencePlate,
          {
            x: -24,
            y: 28,
            scale: 0.96,
            force3D: true,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            force3D: true,
            ease: "none",
            scrollTrigger: {
              trigger: evidencePlate,
              start: "top 90%",
              end: "top 44%",
              scrub: 0.45,
            },
          },
        );
      }

      // Scene 04: Channel monumental headline spatial convergence
      const channelTitle = document.querySelector<HTMLElement>("[data-scrub='channel-title']");
      if (channelTitle) {
        gsap.fromTo(
          channelTitle,
          { y: 42, scale: 0.94 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: channelTitle,
              start: "top 95%",
              end: "top 52%",
              scrub: 0.5,
            },
          },
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return null;
}
