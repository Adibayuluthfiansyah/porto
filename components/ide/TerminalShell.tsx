"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";

interface OutputLine {
  id: number;
  command?: string;
  lines: string[];
  tone?: "default" | "accent" | "error";
}

const ROUTES: Record<string, "/" | "/about" | "/projects" | "/blog" | "/resume" | "/contact"> = {
  home: "/",
  "~": "/",
  about: "/about",
  "about.md": "/about",
  projects: "/projects",
  "projects/": "/projects",
  blog: "/blog",
  "blog/": "/blog",
  writing: "/blog",
  resume: "/resume",
  "resume.md": "/resume",
  "resume.pdf": "/resume",
  cv: "/resume",
  contact: "/contact",
  contacts: "/contact",
};

const COMMAND_LIST = [
  "help",
  "whoami",
  "neofetch",
  "ls",
  "cd about",
  "cd projects",
  "cd blog",
  "cd resume",
  "cd contact",
  "cat about.md",
  "cat contact",
  "lang en",
  "lang id",
  "clear",
];

const QUICK_CHIPS = ["help", "neofetch", "ls", "cd projects", "cd resume"];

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
  const pathname = usePathname();

  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [output, setOutput] = useState<OutputLine[]>([
    {
      id: 0,
      lines: [
        isId
          ? "Ketik 'help' untuk daftar perintah, atau klik chip di bawah."
          : "Type 'help' for available commands, or click a chip below.",
      ],
    },
  ]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (autoFocus) {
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
    setOutput((prev) => [...prev.slice(-14), { id: nextId.current++, command, lines, tone }]);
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
      pushOutput(trimmed, [
        "whoami          -> identity & current focus",
        "neofetch        -> system & tech stack summary",
        "ls              -> list portfolio routes",
        "cd <target>     -> navigate (home, about, projects, blog, resume, contact)",
        "cat about.md    -> quick bio",
        "cat contact     -> email & social links",
        "lang <en|id>    -> switch language",
        "clear           -> clear terminal output",
      ]);
      return;
    }

    if (cmd === "whoami") {
      pushOutput(
        trimmed,
        [
          "Adibayu Luthfiansyah Setyawan",
          isId
            ? "Full-Stack Developer | Co-Founder @ PT Cangkir Tech | Belajar Keamanan Siber"
            : "Full-Stack Developer | Co-Founder @ PT Cangkir Tech | Learning Cybersecurity",
          "Pontianak, Indonesia",
        ],
        "accent",
      );
      return;
    }

    if (cmd === "neofetch") {
      pushOutput(trimmed, [
        "user   : adibayu@portfolio",
        "role   : Full-Stack Developer / Lead Engineer",
        "org    : PT Cangkir Tech (Pontianak, ID)",
        "stack  : TypeScript, Go, Rust, Next.js, PostgreSQL",
        "tools  : Docker, Nginx, Linux, Git",
        "focus  : Web Systems & Bug Hunting (CSIRT BMKG Appreciated)",
      ]);
      return;
    }

    if (cmd === "ls" || cmd === "dir") {
      pushOutput(trimmed, [
        "drwxr-xr-x  projects/   (5 works + certificates)",
        "drwxr-xr-x  blog/       (technical notes)",
        "-rw-r--r--  about.md    (man adibayu)",
        "-rw-r--r--  resume.md   (experience & CV.pdf)",
        "-rw-r--r--  contact     (email & socials)",
      ]);
      return;
    }

    if (cmd === "cat") {
      if (arg === "about" || arg === "about.md") {
        pushOutput(trimmed, [
          isId
            ? "Full-Stack Developer di Pontianak. Membangun aplikasi web produksi untuk layanan publik (Dinsos Kubu Raya) dan UMKM (PT Cangkir Tech). Saat ini mendalami keamanan siber dan bug hunting."
            : "Full-Stack Developer in Pontianak. Built production web apps for public services (Dinsos Kubu Raya) and MSMEs (PT Cangkir Tech). Currently focusing on cybersecurity and bug hunting.",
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
      pushOutput(trimmed, [`cat: ${arg || "(empty)"}: No such file. Try 'cat about.md' or 'cat contact'.`], "error");
      return;
    }

    if (cmd === "lang" || cmd === "locale") {
      if (arg === "en" || arg === "id") {
        pushOutput(trimmed, [`Switching locale -> ${arg.toUpperCase()}...`], "accent");
        router.replace(pathname, { locale: arg });
        onNavigate?.();
        return;
      }
      pushOutput(trimmed, ["Usage: lang en | lang id"], "error");
      return;
    }

    if (cmd === "cd" || cmd === "open" || cmd === "go") {
      const target = ROUTES[arg];
      if (target) {
        pushOutput(trimmed, [`Opening ${target}...`], "accent");
        router.push(target);
        onNavigate?.();
        return;
      }
      pushOutput(trimmed, [`cd: no such route '${arg}'. Try: home, about, projects, blog, resume, contact.`], "error");
      return;
    }

    if (ROUTES[cmd]) {
      const target = ROUTES[cmd];
      pushOutput(trimmed, [`Opening ${target}...`], "accent");
      router.push(target);
      onNavigate?.();
      return;
    }

    pushOutput(
      trimmed,
      [
        isId
          ? `zsh: command not found: ${cmd}. Ketik 'help' untuk bantuan.`
          : `zsh: command not found: ${cmd}. Type 'help' for available commands.`,
      ],
      "error",
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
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
    if (e.key === "Tab") {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(q));
      if (match) setInput(match);
    }
  };

  return (
    <div className="flex flex-col font-mono text-xs sm:text-[13px]">
      {output.length > 0 && (
        <div
          ref={scrollRef}
          aria-live="polite"
          className={`space-y-2 overflow-y-auto px-3.5 py-3 text-on-surface-variant ${
            compact ? "max-h-44" : "max-h-52"
          }`}
        >
          {output.map((entry) => (
            <div key={entry.id} className="space-y-0.5">
              {entry.command && (
                <p className="text-on-surface">
                  <span className="text-primary">adibayu@portfolio</span>
                  <span className="text-outline">:</span>
                  <span className="text-secondary">~</span>
                  <span className="text-outline">$ </span>
                  <span>{entry.command}</span>
                </p>
              )}
              {entry.lines.map((line, i) => (
                <p
                  key={i}
                  className={`whitespace-pre-wrap wrap-anywhere pl-2 ${
                    entry.tone === "error"
                      ? "text-error"
                      : entry.tone === "accent"
                        ? "text-primary"
                        : "text-on-surface-variant"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-border bg-surface-container-lowest/60 px-3.5 py-2">
        <label htmlFor={compact ? "cmd-palette-input" : "home-shell-input"} className="sr-only">
          {isId ? "Perintah terminal" : "Terminal command"}
        </label>
        <span aria-hidden="true" className="shrink-0 select-none">
          <span className="hidden text-primary sm:inline">adibayu@portfolio</span>
          <span className="hidden text-outline sm:inline">:</span>
          <span className="text-secondary">~</span>
          <span className="text-outline">$</span>
        </span>
        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            id={compact ? "cmd-palette-input" : "home-shell-input"}
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            placeholder={isId ? "ketik help, ls, cd projects..." : "type help, ls, cd projects..."}
            className="min-h-10 w-full bg-transparent text-base text-on-surface placeholder:text-outline/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-8 sm:text-[13px]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 px-3.5 py-2">
        <span className="mr-1 text-[11px] text-outline">{isId ? "cepat:" : "quick:"}</span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => runCommand(chip)}
            className="inline-flex min-h-10 cursor-pointer items-center border border-border bg-surface-container-high/50 px-2.5 py-1 text-xs text-on-surface-variant transition-colors hover:border-primary hover:text-primary sm:min-h-8 sm:text-[11px]"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
