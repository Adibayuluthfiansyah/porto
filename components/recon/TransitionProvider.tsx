"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocale } from "next-intl";
import { routing, usePathname, useRouter } from "@/i18n/routing";

export type TransitionVariant = "portal" | "exhibit" | "document" | "signal" | "buffer";

interface TransitionState {
  phase: "idle" | "in" | "hold" | "out";
  variant: TransitionVariant;
  code: string;
  label: string;
  sublabel: string;
}

interface NavigateOptions {
  mode?: "pointer" | "keyboard" | "terminal";
  artifact?: string;
  locale?: string;
}

interface TransitionContextValue {
  navigate: (href: string, opts?: NavigateOptions) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigate: () => {},
  isTransitioning: false,
});

export function useReconTransition() {
  return useContext(TransitionContext);
}

const BLADES = [0, 1, 2, 3, 4];

function resolveRouteDescriptor(href: string, isId: boolean, mode: NavigateOptions["mode"]) {
  const [rawPath, hash] = href.split("#");
  const clean = rawPath.replace(/^\/(en|id)(?=\/|$)/, "") || "/";

  if (mode === "keyboard") {
    return {
      variant: "buffer" as TransitionVariant,
      code:
        clean === "/"
          ? "01"
          : clean.startsWith("/about")
            ? "02"
            : clean.startsWith("/projects")
              ? "03"
              : clean.startsWith("/resume")
                ? "04"
                : clean.startsWith("/contact")
                  ? "05"
                  : "06",
      label: clean === "/" ? "RECON" : clean.slice(1).toUpperCase(),
      sublabel: isId ? "BUFFER" : "BUFFER",
    };
  }

  if (clean.startsWith("/projects")) {
    return {
      variant: "exhibit" as TransitionVariant,
      code: "03",
      label: hash ? hash.toUpperCase() : isId ? "PROYEK" : "PROJECTS",
      sublabel: "~/projects/",
    };
  }
  if (clean.startsWith("/about")) {
    return {
      variant: "portal" as TransitionVariant,
      code: "02",
      label: isId ? "PROFIL" : "ABOUT",
      sublabel: "~/about.md",
    };
  }
  if (clean.startsWith("/resume")) {
    return {
      variant: "document" as TransitionVariant,
      code: "04",
      label: "RESUME",
      sublabel: "~/resume.md",
    };
  }
  if (clean.startsWith("/contact")) {
    return {
      variant: "signal" as TransitionVariant,
      code: "05",
      label: isId ? "KONTAK" : "CHANNEL",
      sublabel: "~/.contacts",
    };
  }
  if (clean.startsWith("/blog")) {
    return {
      variant: "document" as TransitionVariant,
      code: "06",
      label: isId ? "CATATAN" : "JOURNAL",
      sublabel: "~/blog/",
    };
  }
  return {
    variant: "portal" as TransitionVariant,
    code: "01",
    label: "RECON",
    sublabel: "~/recon",
  };
}

export default function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const isId = locale === "id";

  const [state, setState] = useState<TransitionState>({
    phase: "idle",
    variant: "portal",
    code: "01",
    label: "",
    sublabel: "",
  });

  const timersRef = useRef<number[]>([]);
  const pendingPathRef = useRef<string | null>(null);
  const lastPathnameRef = useRef(pathname);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Sync phase to <html> so <main> performs genuine 3D spatial recoil & emergence
  useEffect(() => {
    if (state.phase === "idle") {
      document.documentElement.removeAttribute("data-recon-transition");
    } else {
      document.documentElement.setAttribute("data-recon-transition", state.phase);
    }
    return () => {
      document.documentElement.removeAttribute("data-recon-transition");
    };
  }, [state.phase]);

  const finishExit = useCallback(() => {
    clearTimers();
    pendingPathRef.current = null;
    setState((prev) => (prev.phase === "idle" ? prev : { ...prev, phase: "out" }));
    const endTimer = window.setTimeout(() => {
      setState((prev) => ({ ...prev, phase: "idle" }));
    }, 280);
    timersRef.current.push(endTimer);
  }, [clearTimers]);

  useEffect(() => {
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname;
      if (pendingPathRef.current !== null) {
        const settle = window.setTimeout(() => finishExit(), 45);
        return () => window.clearTimeout(settle);
      }
    }
  }, [pathname, finishExit]);

  const navigate = useCallback(
    (href: string, opts: NavigateOptions = {}) => {
      const mode = opts.mode ?? "pointer";
      const targetLocale = opts.locale ?? locale;
      const [rawPath] = href.split("#");
      const cleanPath = rawPath.replace(/^\/(en|id)(?=\/|$)/, "") || "/";

      if (cleanPath === pathname && targetLocale === locale) {
        if (href.includes("#")) {
          const hash = href.split("#")[1];
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        router.push(href, { locale: targetLocale });
        return;
      }

      clearTimers();
      const desc = resolveRouteDescriptor(href, isId, mode);
      const inDuration =
        mode === "keyboard" ? 110 : desc.variant === "document" ? 160 : 210;

      pendingPathRef.current = cleanPath;
      setState({
        phase: "in",
        variant: desc.variant,
        code: desc.code,
        label: opts.artifact ? opts.artifact.toUpperCase() : desc.label,
        sublabel: desc.sublabel,
      });

      const pushTimer = window.setTimeout(() => {
        setState((prev) => ({ ...prev, phase: "hold" }));
        router.push(href, { locale: targetLocale });
      }, inDuration);

      // Bounded fail-open safeguard: overlay can NEVER stay stuck
      const failOpenTimer = window.setTimeout(() => {
        finishExit();
      }, 1100);

      timersRef.current.push(pushTimer, failOpenTimer);
    },
    [clearTimers, finishExit, isId, locale, pathname, router],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("http://") ||
        rawHref.startsWith("https://") ||
        rawHref.endsWith(".pdf")
      ) {
        return;
      }

      const firstSeg = rawHref.split("/")[1];
      const hasLocale = routing.locales.includes(firstSeg as (typeof routing.locales)[number]);
      const normalized = hasLocale ? rawHref.replace(/^\/(en|id)(?=\/|$)/, "") || "/" : rawHref;
      const targetLocale = hasLocale ? firstSeg : locale;

      const [cleanTarget] = normalized.split("#");
      if ((cleanTarget || "/") === pathname && targetLocale === locale) return;

      e.preventDefault();
      navigate(normalized, { mode: "pointer", locale: targetLocale });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [locale, navigate, pathname]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const active = state.phase !== "idle";

  return (
    <TransitionContext.Provider value={{ navigate, isTransitioning: active }}>
      {children}

      {/* 5-Blade Staggered Architectural Louvers + Monumental Spatial Wordmark */}
      {active && (
        <div
          aria-hidden="true"
          data-phase={state.phase}
          data-variant={state.variant}
          className={`recon-portal-overlay fixed inset-0 z-[90] overflow-hidden ${
            state.phase === "out" ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {/* 5 Staggered Vertical Louver Blades */}
          <div className="absolute inset-0 grid grid-cols-5">
            {BLADES.map((idx) => (
              <div
                key={idx}
                className="recon-louver-blade relative h-full w-full border-r border-recon-border/40 bg-[#090B0E]"
                style={{
                  ["--blade-delay" as string]: `${idx * 22}ms`,
                  ["--blade-exit-delay" as string]: `${(4 - idx) * 18}ms`,
                }}
              >
                <div className="absolute inset-x-0 top-0 h-[1.5px] bg-recon-amber/80" />
                <div className="absolute inset-x-0 bottom-0 h-[1px] bg-recon-border/60" />
              </div>
            ))}
          </div>

          {/* Signal Variant Crosshair */}
          {state.variant === "signal" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-px w-72 bg-recon-amber/60" />
              <div className="absolute h-72 w-px bg-recon-amber/60" />
            </div>
          )}

          {/* Precision Architectural Wordmark (Unified Host Grotesk) */}
          <div className="recon-portal-content relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <p className="font-mono text-xs tracking-[0.2em] text-recon-muted">
              <span className="text-recon-amber">{state.code}</span> · {state.sublabel}
            </p>
            <p className="mt-3 font-display text-[clamp(2.5rem,9vw,6.5rem)] leading-[0.92] font-semibold tracking-[-0.045em] text-recon-fg">
              {state.label}
            </p>
          </div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}
