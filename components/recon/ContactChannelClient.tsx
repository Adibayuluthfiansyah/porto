"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";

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

  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2600);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setFailed(false);
    } catch {
      setFailed(true);
      setCopied(false);
    }
  };

  return (
    <section className="letter" id="contact">
      <h1>{heading}</h1>
      <p>{description}</p>
      <address>
        <svg
          viewBox="0 0 1000 140"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 30 }, (_, i) => (
            <path pathLength="1"
              key={i}
              d={`M0 ${125 - i * 1.3} C265 ${132 - i * i * 0.11} 365 ${i * 5} 612 86 S862 ${80 - i * 4} 1000 ${60 + i * 0.6}`}
            />
          ))}
        </svg>
        <a href={"mailto:" + email} aria-label={emailAction + " " + email}>
          {email.split("@")[0]}
          <wbr />@{email.split("@")[1]}
        </a>
        <button onClick={handleCopy} data-copied={copied} aria-live="polite">
          {copied ? <Check /> : <Copy />}
          {copied
            ? isId
              ? "Email tersalin"
              : "Copied"
            : isId
              ? "Salin email"
              : "Copy email"}
        </button>
        {failed && (
          <p role="status">
            {isId
              ? "Gagal menyalin. Pilih alamat email di atas dan salin secara manual."
              : "Select the address above to copy it manually."}
          </p>
        )}
      </address>
      <nav aria-label={profilesHeading}>
        {profiles.map((profile) => (
          <a key={profile.href} href={profile.href}>
            {profile.label}
            <ArrowUpRight />
          </a>
        ))}
      </nav>
    </section>
  );
}
