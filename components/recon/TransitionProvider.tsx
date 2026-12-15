"use client";
import { createContext, useContext, type ReactNode } from "react";
import { useRouter } from "@/i18n/routing";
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
  return (
    <TransitionContext.Provider
      value={{
        isTransitioning: false,
        navigate: (href, options) =>
          router.push(href, { locale: options?.locale }),
      }}
    >
      {children}
    </TransitionContext.Provider>
  );
}
