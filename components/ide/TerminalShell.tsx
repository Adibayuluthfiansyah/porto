"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { PROJECTS } from "@/lib/projects";
import { useReconTransition } from "@/components/recon/TransitionProvider";

interface OutputLine {
  id: number;
  command?: string;
  lines: string[];
  tone?: "default" | "accent" | "error";
}

const ROUTES: Record<
  string,
  | "/"
  | "/about"
  | "/projects"
  | "/blog"
  | "/resume"
  | "/contact"
  | "/recon-gallery"
> = {
  home: "/",
  "~": "/",
  about: "/about",
  "about.md": "/about",
  projects: "/projects",
  "projects/": "/projects",
  blog: "/blog",
  "blog/": "/blog",
  notes: "/blog",
  resume: "/resume",
  "resume.md": "/resume",
  cv: "/resume",
  contact: "/contact",
  contacts: "/contact",
  gallery:
    process.env.NODE_ENV === "development" ? "/recon-gallery" : "/projects",
};

const COMMAND_LIST = [
  "help",
  "inspect adibayu",
  "whoami",
  "neofetch",
  "ls",
  "ls | grep rust",
  "cd about",
  "cd projects",
  "cd blog",
  "cd resume",
  "cd contact",
  "cat about.md",
  "certs",
  "cat contact",
  "lang en",
  "lang id",
  "clear",
];

const QUICK_CHIPS = ["inspect adibayu", "ls", "certs", "cd projects"];

export default function TerminalShell({
  compact = false,
  autoFocus = false,
  onNavigate,
}: {
  compact?: boolean;
  autoFocus?: boolean;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const isId = locale === "id";
  const router = useRouter();
  const { navigate } = useReconTransition();
  const pathname = usePathname();

  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [output, setOutput] = useState<OutputLine[]>([
    {
      id: 0,
      lines: [
        isId
          ? "Ketik 'help' atau 'inspect adibayu' untuk mulai."
          : "Type 'help' or 'inspect adibayu' to start.",
      ],
    },
  ]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (autoFocus && window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  const pushOutput = (
    command: string,
    lines: string[],
    tone: OutputLine["tone"] = "default",
  ) => {
    setOutput((prev) => [
      ...prev.slice(-14),
      { id: nextId.current++, command, lines, tone },
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    setHistoryIndex(-1);
    setInput("");

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ").toLowerCase();

    if (cmd === "clear" || cmd === "cls") {
      setOutput([]);
      return;
    }

    if (cmd === "help" || cmd === "?") {
      pushOutput(
        trimmed,
        isId
          ? [
              "inspect adibayu -> ringkasan profil, stack & bukti keamanan",
              "whoami          -> identitas & lokasi",
              "ls              -> daftar halaman",
              "ls | grep rust  -> cari proyek Rust",
              "cd <target>     -> pindah halaman (home, about, projects, resume, contact, blog)",
              "certs           -> buka sertifikat CSIRT BMKG",
              "cat contact     -> email & profil",
              "lang <en|id>    -> ganti bahasa",
              "clear           -> bersihkan terminal",
            ]
          : [
              "inspect adibayu -> profile summary, stack & security evidence",
              "whoami          -> identity & location",
              "ls              -> list pages",
              "ls | grep rust  -> find Rust projects",
              "cd <target>     -> navigate (home, about, projects, resume, contact, blog)",
              "certs           -> open BMKG CSIRT evidence",
              "cat contact     -> email & verified profiles",
              "lang <en|id>    -> switch language",
              "clear           -> clear output",
            ],
      );
      return;
    }

    if (cmd === "inspect" || cmd === "recon" || cmd === "neofetch") {
      pushOutput(
        trimmed,
        [
          isId
            ? "nama     : Adibayu Luthfiansyah Setyawan"
            : "name     : Adibayu Luthfiansyah Setyawan",
          isId
            ? "peran    : Pengembang full-stack"
            : "role     : Full-stack developer",
          isId
            ? "lokasi   : Pontianak, Indonesia"
            : "location : Pontianak, Indonesia",
          "stack    : TypeScript, Go, Rust, Next.js, PostgreSQL, Docker",
          isId
            ? "keamanan : Riset keamanan web, CLI CREED, Apresiasi CSIRT BMKG"
            : "security : Web security research, CREED CLI, BMKG CSIRT acknowledgment",
        ],
        "accent",
      );
      return;
    }

    if (cmd === "whoami") {
      pushOutput(
        trimmed,
        [
          "Adibayu Luthfiansyah Setyawan",
          isId
            ? "Pengembang full-stack, Pontianak"
            : "Full-stack developer, Pontianak",
        ],
        "accent",
      );
      return;
    }

    const filter = trimmed.match(/^ls\s*\|\s*grep\s+(.+)$/i);
    if (filter) {
      const rows = PROJECTS.map(
        (project) =>
          project.slug + "   " + (isId ? project.statusId : project.statusEn),
      ).filter((row) => row.toLowerCase().includes(filter[1].toLowerCase()));
      pushOutput(
        trimmed,
        rows.length ? rows : [isId ? "Tidak ada hasil" : "No matches"],
      );
      return;
    }

    if (cmd === "ls" || cmd === "dir") {
      pushOutput(
        trimmed,
        isId
          ? [
              "drwxr-xr-x  projects/   (CREED, RiffKernel, PoseStrip, Dinsos, Invoicing)",
              "-rw-r--r--  about.md    (profil teknis & pengalaman)",
              "-rw-r--r--  resume.md   (CV & unduh PDF)",
              "-rw-r--r--  contact     (email dan profil)",
              "drwxr-xr-x  blog/       (catatan riset)",
            ]
          : [
              "drwxr-xr-x  projects/   (CREED, RiffKernel, PoseStrip, Dinsos, Invoicing)",
              "-rw-r--r--  about.md    (profile and experience)",
              "-rw-r--r--  resume.md   (CV & PDF download)",
              "-rw-r--r--  contact     (email and profiles)",
              "drwxr-xr-x  blog/       (research notes)",
            ],
      );
      return;
    }

    if (cmd === "certs" || cmd === "security") {
      navigate("/projects#security", { mode: "terminal", artifact: "BMKG" });
      onNavigate?.();
      return;
    }

    if (cmd === "cat") {
      if (arg === "about" || arg === "about.md") {
        pushOutput(trimmed, [
          isId
            ? "Saya tinggal di Pontianak. Saya membuat aplikasi web dan alat baris perintah dengan Rust, serta mempelajari keamanan web."
            : "I live in Pontianak. I build web apps and Rust command-line tools, and I study web security.",
        ]);
        return;
      }
      if (arg === "contact" || arg === ".contacts" || arg === "contacts") {
        pushOutput(trimmed, [
          "email     : adibayu@adibayuluthfiansyah.dev",
          "github    : github.com/Adibayuluthfiansyah",
          "linkedin  : linkedin.com/in/adibayuluthfiansyah",
          "instagram : @adibayuluthfiansyah",
        ]);
        return;
      }
      pushOutput(
        trimmed,
        [
          isId
            ? `cat: ${arg || "(kosong)"}: file tidak ditemukan. Coba 'cat about.md' atau 'cat contact'.`
            : `cat: ${arg || "(empty)"}: no such file. Try 'cat about.md' or 'cat contact'.`,
        ],
        "error",
      );
      return;
    }

    if (cmd === "lang" || cmd === "locale") {
      if (arg === "en" || arg === "id") {
        router.replace(
          pathname + window.location.search + window.location.hash,
          { locale: arg },
        );
        onNavigate?.();
        return;
      }
      pushOutput(
        trimmed,
        [isId ? "Penggunaan: lang en | lang id" : "Usage: lang en | lang id"],
        "error",
      );
      return;
    }

    if (cmd === "cd" || cmd === "open" || cmd === "go") {
      const target = Object.hasOwn(ROUTES, arg) ? ROUTES[arg] : undefined;
      if (target) {
        navigate(target, { mode: "terminal" });
        onNavigate?.();
        return;
      }
      pushOutput(
        trimmed,
        [
          isId
            ? `cd: rute '${arg}' tidak ditemukan.`
            : `cd: no such route '${arg}'.`,
        ],
        "error",
      );
      return;
    }

    if (Object.hasOwn(ROUTES, cmd)) {
      navigate(ROUTES[cmd], { mode: "terminal" });
      onNavigate?.();
      return;
    }

    pushOutput(
      trimmed,
      [
        isId
          ? `sh: perintah tidak ditemukan: ${cmd}. Ketik 'help'.`
          : `sh: command not found: ${cmd}. Type 'help'.`,
      ],
      "error",
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setInput(history[next]);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput("");
        return;
      }
      const next = historyIndex - 1;
      setHistoryIndex(next);
      setInput(history[next]);
      return;
    }
    if (e.key === "Tab" && !e.shiftKey) {
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(q) && c !== q);
      if (match) {
        e.preventDefault();
        setInput(match);
      }
    }
  };

  return (
    <div className="flex flex-col bg-recon-bg font-mono text-xs text-recon-fg sm:text-[13px]">
      {output.length > 0 && (
        <div
          ref={scrollRef}
          role="log"
          tabIndex={0}
          aria-label={isId ? "Keluaran terminal" : "Terminal output"}
          aria-live="polite"
          className={`space-y-2 overflow-y-auto px-4 py-3.5 text-recon-muted ${
            compact ? "max-h-48" : "max-h-56"
          }`}
        >
          {output.map((entry) => (
            <div
              key={entry.id}
              className={
                entry.command ? "terminal-output space-y-0.5" : "space-y-0.5"
              }
            >
              {entry.command && (
                <p className="text-recon-fg">
                  <span className="text-recon-amber">adibayu@estuary</span>
                  <span className="text-recon-muted">:~$ </span>
                  <span>{entry.command}</span>
                </p>
              )}
              {entry.lines.map((line, i) => (
                <p
                  key={i}
                  className={`whitespace-pre-wrap break-words pl-2 ${
                    entry.tone === "error"
                      ? "text-recon-alert"
                      : entry.tone === "accent"
                        ? "text-recon-amber"
                        : "text-recon-body"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-recon-border bg-recon-surface px-4 py-2.5">
        <label htmlFor="recon-shell-input" className="sr-only">
          {isId ? "Perintah terminal" : "Terminal command"}
        </label>
        <span aria-hidden="true" className="shrink-0 select-none">
          <span className="hidden text-recon-amber sm:inline">
            adibayu@estuary
          </span>
          <span className="text-recon-muted">:~$</span>
        </span>
        <input
          id="recon-shell-input"
          ref={inputRef}
          type="text"
          maxLength={256}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          placeholder={isId ? "Coba help atau ls" : "Try help or ls"}
          className="min-h-10 w-full bg-transparent text-base text-recon-fg placeholder:text-recon-muted/70 sm:min-h-8 sm:text-[13px]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-recon-border/80 px-4 py-2.5">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => runCommand(chip)}
            className="inline-flex min-h-9 cursor-pointer items-center border border-recon-border bg-recon-surface px-2.5 py-1 text-xs text-recon-body transition-colors hover:border-recon-amber hover:text-recon-amber sm:min-h-8 sm:text-[11px]"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
