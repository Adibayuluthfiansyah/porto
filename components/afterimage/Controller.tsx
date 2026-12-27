"use client";

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { arrivalScript } from "./arrival";
import { mount } from "./mount";

export type Labels = typeof import("@/messages/en.json").afterimage.controls;

const subscribe = () => () => {};

export function DocumentArrival() {
  const initialDocument = useSyncExternalStore(subscribe, () => false, () => true);
  return initialDocument ? <script dangerouslySetInnerHTML={{ __html: arrivalScript }} /> : null;
}

export default function Controller({ children, className, labels }: {
  children: ReactNode;
  className: string;
  labels: Labels;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (root.current) return mount(root.current, labels);
  }, [labels]);

  return <div ref={root} className={className} id="home" suppressHydrationWarning>
    {children}
  </div>;
}
