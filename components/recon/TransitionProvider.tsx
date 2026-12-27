"use client";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { returnToOpening } from "@/components/afterimage/navigation";
import { usePathname, useRouter } from "@/i18n/routing";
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

export default function TransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const path = usePathname();
  const previous = useRef(path);
  useEffect(() => {
    if (path !== previous.current && document.activeElement === document.body) {
      document.getElementById("main")?.focus({ preventScroll: true });
    }
    previous.current = path;
  }, [path]);
  return (
    <TransitionContext.Provider
      value={{
        isTransitioning: false,
        navigate: (href, options) => {
          if (href === "/" && returnToOpening()) return;
          router.push(href, { locale: options?.locale });
        },
      }}
    >
      {children}
    </TransitionContext.Provider>
  );
}
