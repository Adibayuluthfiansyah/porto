"use client";

import { useEffect, useRef, useState } from "react";

type Copy = { label: string; done: string; error: string };

export default function CopyEmail({ address, copy }: { address: string; copy: Copy }) {
  const controls = useRef<HTMLDivElement>(null);
  const [feedback, setFeedback] = useState<"done" | "error" | null>(null);

  useEffect(() => {
    if (controls.current) controls.current.hidden = !navigator.clipboard?.writeText;
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyAddress() {
    setFeedback(null);
    try {
      await navigator.clipboard.writeText(address);
      setFeedback("done");
    } catch {
      setFeedback("error");
    }
  }

  return (
    <div className="copy-email" ref={controls} hidden>
      <button type="button" onClick={copyAddress}>{copy.label}</button>
      <span role="status">
        {feedback === "done" && <span aria-hidden="true">✓ </span>}
        {feedback && copy[feedback]}
      </span>
    </div>
  );
}
