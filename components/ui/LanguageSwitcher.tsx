"use client";

import { usePathname, useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";

function LocaleButton({
  code,
  active,
  onSelect,
  disabled,
  label,
}: {
  code: string;
  active: boolean;
  onSelect: (locale: string) => void;
  disabled: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(code)}
      disabled={disabled}
      aria-pressed={active}
      aria-label={label}
      className={`inline-flex h-11 min-w-9 cursor-pointer items-center justify-center px-1.5 font-mono text-[11px] transition-colors sm:h-6 sm:min-w-7 ${
        active
          ? "font-bold text-recon-fg underline decoration-recon-amber decoration-2 underline-offset-4"
          : "text-recon-muted hover:text-recon-fg"
      }`}
    >
      {code.toUpperCase()}
    </button>
  );
}

export default function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("ide.header");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function onSelectChange(newLocale: string) {
    if (newLocale === locale) return;
    startTransition(() => {
      const { search, hash } = window.location;
      router.replace(`${pathname}${search}${hash}`, { locale: newLocale });
    });
  }

  return (
    <div className="flex items-center" role="group" aria-label={t("languageLabel")}>
      <LocaleButton
        code="en"
        active={locale === "en"}
        onSelect={onSelectChange}
        disabled={isPending}
        label={t("switchToEnglish")}
      />
      <span aria-hidden="true" className="text-[11px] text-recon-muted/60">
        /
      </span>
      <LocaleButton
        code="id"
        active={locale === "id"}
        onSelect={onSelectChange}
        disabled={isPending}
        label={t("switchToIndonesian")}
      />
    </div>
  );
}
