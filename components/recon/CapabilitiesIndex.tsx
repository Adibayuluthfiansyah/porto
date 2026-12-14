"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import KineticHeading from "./KineticHeading";

interface CapabilityEntry {
  code: string;
  tag: string;
  title: string;
  summary: string;
  artifacts: string[];
  href: string;
  cta: string;
  isAnchor?: boolean;
}

export default function CapabilitiesIndex({ isId }: { isId: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const items: CapabilityEntry[] = [
    {
      code: "01",
      tag: "FULL-STACK WEB",
      title: isId ? "Sistem Web Produksi" : "Production Web Systems",
      summary: isId
        ? "Saya membangun aplikasi web untuk instansi dan bisnis lokal dengan Next.js, TypeScript, Go, dan PostgreSQL. Dipakai langsung di operasional harian, dari sistem arsip Dinas Sosial Kubu Raya hingga penagihan otomatis Midtrans."
        : "I build web applications for public offices and small teams with Next.js, TypeScript, Go, and PostgreSQL. They run in daily operations, from the Kubu Raya Social Services archive to automated Midtrans billing.",
      artifacts: ["Dinsos Kubu Raya", "Automated Invoicing SaaS", "PoseStrip"],
      href: "/projects#dinsos-kubu-raya",
      cta: isId ? "Lihat studi kasus web" : "Inspect web builds",
    },
    {
      code: "02",
      tag: "SYSTEMS & TOOLING",
      title: isId ? "CLI & WebAssembly" : "Rust CLI & WebAssembly",
      summary: isId
        ? "Saya membuat tools lokal yang berjalan cepat tanpa bergantung pada server luar. CREED memindai kredensial yang bocor di repositori dengan Rust dan Tokio, sementara RiffKernel mengolah DSP gitar langsung di browser lewat WebAssembly."
        : "I write local-first tools in Rust that need no cloud round-trip. CREED scans repositories for forgotten credentials with Tokio, and RiffKernel runs guitar amp DSP inside the browser through WebAssembly.",
      artifacts: ["CREED (Rust CLI)", "RiffKernel (Rust + WASM)"],
      href: "/projects#riffkernel",
      cta: isId ? "Lihat RiffKernel" : "Inspect RiffKernel",
    },
    {
      code: "03",
      tag: "WEB SECURITY",
      title: isId ? "Riset Keamanan Web" : "Web Security Research",
      summary: isId
        ? "Saya terbiasa membongkar cara kerja sistem web untuk melihat bagian mana yang rapuh. Di luar pekerjaan produk, saya melaporkan celah keamanan secara bertanggung jawab dan menerima Sertifikat Apresiasi dari CSIRT BMKG."
        : "I read web systems from the side nobody documents. Alongside product work, I practice responsible disclosure and received a Certificate of Appreciation from BMKG's CSIRT.",
      artifacts: ["BMKG CSIRT Certificate", "CREED Secret Auditing"],
      href: "#evidence",
      cta: isId ? "Lihat bukti BMKG" : "View BMKG evidence",
      isAnchor: true,
    },
  ];

  const active = items[activeIdx] ?? items[0];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-20 border-b border-recon-border bg-recon-bg py-16 sm:py-24"
    >
      <div className="site-container grid gap-12 lg:grid-cols-12 lg:items-start">
        {/* Left 4 cols: Anchored Editorial Thesis + Live Active Artifact Readout */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <div>
            <p className="font-mono text-xs text-recon-muted">
              <span className="text-recon-amber">01</span> · {isId ? "FOKUS" : "CAPABILITIES"}
            </p>
            <KineticHeading id="capabilities-heading" className="mt-2.5 section-heading text-recon-fg">
              {isId
                ? "Bangun sistemnya, lalu uji celahnya."
                : "What gets built, and what gets tested."}
            </KineticHeading>
          </div>

          <div className="border-t border-recon-border pt-4 font-mono text-xs">
            <p className="text-recon-muted">
              {isId ? "ARTEFAK TERVERIFIKASI" : "VERIFIED ARTIFACTS"} ·{" "}
              <span className="text-recon-amber">{active.code}</span>
            </p>
            <ul className="mt-2.5 space-y-1.5 text-recon-fg">
              {active.artifacts.map((art) => (
                <li key={art} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-recon-amber">&gt;</span>
                  <span>{art}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right 8 cols: Asymmetric Horizontal Editorial Index */}
        <div className="divide-y divide-recon-border border-y border-recon-border lg:col-span-8">
          {items.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <article
                key={item.code}
                data-scrub="cap-row"
                onMouseEnter={() => setActiveIdx(idx)}
                onFocusCapture={() => setActiveIdx(idx)}
                className={`group relative grid gap-4 py-7 transition-colors duration-200 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6 sm:px-5 ${
                  isSelected ? "bg-recon-surface/65" : "hover:bg-recon-surface/40"
                }`}
              >
                {/* Animated amber edge bar */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-[2px] origin-top bg-recon-amber transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    isSelected ? "scale-y-100" : "scale-y-0"
                  }`}
                />

                <div className="flex items-baseline justify-between sm:block">
                  <span
                    className={`font-display text-4xl font-semibold leading-none tracking-[-0.04em] tabular-nums transition-colors sm:text-5xl ${
                      isSelected ? "text-recon-amber" : "text-recon-muted group-hover:text-recon-fg"
                    }`}
                  >
                    {item.code}
                  </span>
                  <p className="font-mono text-[11px] text-recon-muted sm:mt-2">{item.tag}</p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-2xl font-medium tracking-tight text-recon-fg sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="max-w-[58ch] text-base leading-relaxed text-recon-body">
                    {item.summary}
                  </p>
                  <div className="pt-1">
                    {item.isAnchor ? (
                      <a href={item.href} className="terminal-link">
                        {item.cta}
                      </a>
                    ) : (
                      <Link href={item.href} className="terminal-link">
                        {item.cta}
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
