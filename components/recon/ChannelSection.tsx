"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import SignalFieldCanvas from "./SignalFieldCanvas";
import KineticHeading from "./KineticHeading";

const EMAIL = "adibayu@adibayuluthfiansyah.dev";

export default function ChannelSection({ isId }: { isId: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const openShell = () => {
    window.dispatchEvent(new CustomEvent("recon:open-shell"));
  };

  return (
    <section
      id="channel"
      aria-labelledby="channel-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-recon-bg py-20 sm:py-28"
    >
      <SignalFieldCanvas />

      <div className="site-container relative z-10">
        <p className="font-mono text-xs text-recon-muted">
          <span className="text-recon-amber">04</span> · {isId ? "KONTAK" : "DIRECT CHANNEL"}
        </p>
        <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div data-scrub="channel-title" className="lg:col-span-7">
            <KineticHeading
              id="channel-heading"
              className="font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] text-recon-fg sm:text-5xl lg:text-6xl"
            >
              {isId
                ? "Langsung lewat email."
                : "Open a direct line."}
            </KineticHeading>
            <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-recon-body">
              {isId
                ? "Berbasis di Pontianak dan terbuka untuk posisi full-stack, backend, atau proyek web terpilih. Tidak perlu lewat formulir, kirim saja langsung ke email saya."
                : "I work from Pontianak and am open to full-stack roles, backend systems, and selective web builds. Reach me directly by email without going through a contact form."}
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <a href={`mailto:${EMAIL}`} className="recon-btn-primary">
                {isId ? "Kirim email" : "Send email"}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="recon-btn-ghost cursor-pointer"
              >
                {copied
                  ? isId
                    ? "[OK] Email disalin"
                    : "[OK] Email copied"
                  : isId
                    ? "Salin email"
                    : "Copy email"}
              </button>
            </div>
            <p aria-live="polite" className="break-all font-mono text-xs text-recon-muted">
              {copied ? (
                <span className="text-recon-ok">{EMAIL}</span>
              ) : (
                <span>{EMAIL}</span>
              )}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-5 font-mono text-xs">
              <Link href="/resume" className="terminal-link">
                {isId ? "Lihat CV & PDF" : "View CV & PDF"}
              </Link>
              <Link href="/contact" className="terminal-link">
                {isId ? "Semua tautan" : "All verified links"}
              </Link>
              <button
                type="button"
                onClick={openShell}
                className="cursor-pointer font-mono text-xs text-recon-muted transition-colors hover:text-recon-amber"
              >
                : {isId ? "buka shell" : "open shell"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
