"use client";

import { useState } from "react";
import ContactSignalSculpture from "./ContactSignalSculpture";

interface ProfileLink {
  label: string;
  value: string;
  href: string;
}

export default function ContactChannelClient({
  email,
  heading,
  description,
  emailAction,
  profilesHeading,
  profiles,
  isId,
}: {
  email: string;
  heading: string;
  description: string;
  emailAction: string;
  profilesHeading: string;
  profiles: ProfileLink[];
  isId: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))] overflow-hidden"
    >
      <ContactSignalSculpture />
      <div className="workspace-page relative z-10">
      <p className="font-mono text-xs text-recon-muted mb-5">
        {isId ? "KONTAK · PONTIANAK, ID" : "DIRECT CHANNEL · PONTIANAK, ID"}
      </p>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 id="contact-heading" className="workspace-heading text-recon-fg">
            {heading}
          </h1>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-recon-body sm:text-lg">
            {description}
          </p>

          <address className="mt-10 border-t border-recon-border pt-6 not-italic">
            <p className="font-mono text-xs text-recon-muted">
              {isId ? "EMAIL LANGSUNG" : "DIRECT EMAIL"}
            </p>
            <a
              href={`mailto:${email}`}
              className="mt-2 inline-block break-all font-display text-2xl font-medium tracking-tight text-recon-fg transition-colors hover:text-recon-amber sm:text-3xl"
            >
              {email}
            </a>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={`mailto:${email}`} className="recon-btn-primary">
                {emailAction}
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
            <p aria-live="polite" className="mt-3 font-mono text-xs text-recon-ok">
              {copied
                ? isId
                  ? "Alamat email berhasil disalin ke clipboard."
                  : "Email address copied to clipboard."
                : ""}
            </p>
          </address>
        </div>

        <section
          aria-labelledby="contact-profiles"
          className="border-t border-recon-border pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
        >
          <h2 id="contact-profiles" className="man-section-title mb-4">
            {profilesHeading}
          </h2>
          <ul className="divide-y divide-recon-border">
            {profiles.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-14 flex-col justify-center gap-1 py-3"
                >
                  <span className="font-display text-base font-medium text-recon-fg transition-colors group-hover:text-recon-amber">
                    {link.label}
                  </span>
                  <span className="break-all font-mono text-xs text-recon-muted">
                    {link.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      </div>
    </section>
  );
}
