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
  "cat .signal",
  "decrypt",
  "certs",
  "cat contact",
  "lang en",
  "lang id",
  "clear",
];

const QUICK_CHIPS = ["help", "ls", "decrypt", "cd projects"];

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
          ? "Ketik 'help' untuk daftar perintah."
          : "Type 'help' for available commands.",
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
      pushOutput(
        trimmed,
        isId
          ? [
              "whoami          -> identitas & fokus saat ini",
              "neofetch        -> ringkasan sistem & tech stack",
              "ls              -> daftar rute portofolio",
              "cd <target>     -> navigasi (home, about, projects, blog, resume, contact)",
              "cat about.md    -> ringkasan bio",
              "cat contact     -> email & tautan sosial",
              "decrypt         -> baca catatan dari arsip",
              "certs           -> buka sertifikat BMKG",
              "lang <en|id>    -> ganti bahasa",
              "clear           -> bersihkan output terminal",
            ]
          : [
              "whoami          -> identity & current focus",
              "neofetch        -> system & tech stack summary",
              "ls              -> list portfolio routes",
              "cd <target>     -> navigate (home, about, projects, blog, resume, contact)",
              "cat about.md    -> quick bio",
              "cat contact     -> email & social links",
              "decrypt         -> read an archive note",
              "certs           -> open the BMKG certificate entry",
              "lang <en|id>    -> switch language",
              "clear           -> clear terminal output",
            ],
      );
      return;
    }

    if (cmd === "whoami") {
      pushOutput(
        trimmed,
        [
          "Adibayu Luthfiansyah Setyawan",
          isId
            ? "Independent Full-Stack Developer | Keamanan Siber"
            : "Independent Full-Stack Developer | Cybersecurity",
          "Pontianak, Indonesia",
        ],
        "accent",
      );
      return;
    }

    if (cmd === "neofetch") {
      pushOutput(trimmed, [
        "user   : adibayu@portfolio",
        "role   : Full-Stack Developer",
        "status : Independent (Pontianak, ID)",
        "stack  : TypeScript, Go, Rust, Next.js, PostgreSQL",
        "tools  : Docker, Nginx, Linux, Git",
        isId
          ? "fokus  : Sistem Web & Bug Hunting (Apresiasi CSIRT BMKG)"
          : "focus  : Web Systems & Bug Hunting (CSIRT BMKG disclosure)",
      ]);
      return;
    }

    if (cmd === "ls" || cmd === "dir") {
      pushOutput(
        trimmed,
        isId
          ? [
              "drwxr-xr-x  projects/   (proyek & sertifikat)",
              "drwxr-xr-x  blog/       (catatan teknis)",
              "-rw-r--r--  about.md    (man adibayu)",
              "-rw-r--r--  resume.md   (pengalaman & CV.pdf)",
              "-rw-r--r--  contact     (email & media sosial)",
            ]
          : [
              "drwxr-xr-x  projects/   (projects & certificate)",
              "drwxr-xr-x  blog/       (technical notes)",
              "-rw-r--r--  about.md    (man adibayu)",
              "-rw-r--r--  resume.md   (experience & CV.pdf)",
              "-rw-r--r--  contact     (email & socials)",
            ],
      );
      return;
    }

    if (cmd === "decrypt" || (cmd === "cat" && arg === ".signal")) {
      pushOutput(
        trimmed,
        [
          "~/certs/CSIRT-BMKG.pdf",
          isId ? "BMKG memberi sertifikat ini atas laporan celah keamanan." : "BMKG issued this certificate for a vulnerability report.",
          isId ? "Ketik 'certs' untuk membuka arsipnya." : "Type 'certs' to open the archive.",
        ],
        "accent",
      );
      return;
    }

    if (cmd === "certs" || cmd === "security") {
      router.push("/projects#certificates");
      onNavigate?.();
      return;
    }

    if (cmd === "dossier" || (cmd === "man" && arg === "adibayu")) {
      router.push("/about");
      onNavigate?.();
      return;
    }

    if (cmd === "cat") {
      if (arg === "about" || arg === "about.md") {
        pushOutput(trimmed, [
          isId
            ? "Full-Stack Developer independen di Pontianak. Membangun aplikasi web produksi dan mendalami keamanan siber serta bug hunting."
            : "Independent Full-Stack Developer in Pontianak. Building production web systems and focusing on cybersecurity & bug hunting.",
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
            ? `cat: ${arg || "(kosong)"}: File tidak ditemukan. Coba 'cat about.md' atau 'cat contact'.`
            : `cat: ${arg || "(empty)"}: No such file. Try 'cat about.md' or 'cat contact'.`,
        ],
        "error",
      );
      return;
    }

    if (cmd === "lang" || cmd === "locale") {
      if (arg === "en" || arg === "id") {
        pushOutput(
          trimmed,
          [isId ? `Mengganti bahasa -> ${arg.toUpperCase()}...` : `Switching locale -> ${arg.toUpperCase()}...`],
          "accent",
        );
        router.replace(pathname, { locale: arg });
        onNavigate?.();
        return;
      }
      pushOutput(trimmed, [isId ? "Penggunaan: lang en | lang id" : "Usage: lang en | lang id"], "error");
      return;
    }

    if (cmd === "cd" || cmd === "open" || cmd === "go") {
      const target = ROUTES[arg];
      if (target) {
        pushOutput(trimmed, [isId ? `Membuka ${target}...` : `Opening ${target}...`], "accent");
        router.push(target);
        onNavigate?.();
        return;
      }
      pushOutput(
        trimmed,
        [
          isId
            ? `cd: rute '${arg}' tidak ditemukan. Coba: home, about, projects, blog, resume, contact.`
            : `cd: no such route '${arg}'. Try: home, about, projects, blog, resume, contact.`,
        ],
        "error",
      );
      return;
    }

    if (ROUTES[cmd]) {
      const target = ROUTES[cmd];
      pushOutput(trimmed, [isId ? `Membuka ${target}...` : `Opening ${target}...`], "accent");
      router.push(target);
      onNavigate?.();
      return;
    }

    pushOutput(
      trimmed,
      [
        isId
          ? `zsh: perintah tidak ditemukan: ${cmd}. Ketik 'help' untuk bantuan.`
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
      // Fix keyboard trap: only preventDefault when an autocomplete match actually exists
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
    <div className={`flex flex-col bg-ink font-mono text-xs text-white-wash sm:text-[13px] ${compact ? "" : "home-terminal"}`}>
      {output.length > 0 && (compact || output.length > 1 || output[0].command) && (
        <div
          ref={scrollRef}
          aria-live="polite"
          className={`space-y-2 overflow-y-auto px-4 py-3.5 text-muted-olive ${
            compact ? "max-h-44" : "max-h-56"
          }`}
        >
          {output.map((entry) => (
            <div key={entry.id} className={entry.command ? "terminal-output space-y-0.5" : "space-y-0.5"}>
              {entry.command && (
                <p className="text-white-wash">
                  <span className="text-pink-dark">adibayu@portfolio</span>
                  <span className="text-muted-olive">:~$ </span>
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
                        ? "text-pink-dark"
                        : "text-white-wash/85"
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-dark-border bg-ink-panel px-4 py-2.5">
        <label htmlFor={compact ? "cmd-palette-input" : "home-shell-input"} className="sr-only">
          {isId ? "Perintah terminal" : "Terminal command"}
        </label>
        <span aria-hidden="true" className="shrink-0 select-none">
          <span className="hidden text-pink-dark sm:inline">adibayu@portfolio</span>
          <span className="text-muted-olive">:~$</span>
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
            className="min-h-10 w-full bg-transparent text-base text-white-wash placeholder:text-muted-olive/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink sm:min-h-8 sm:text-[13px]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-dark-border/80 px-4 py-2.5">
        {compact && <span className="mr-1 text-[11px] text-muted-olive">{isId ? "cepat:" : "quick:"}</span>}
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => runCommand(chip)}
            className="inline-flex min-h-10 cursor-pointer items-center border border-dark-border bg-ink-panel px-2.5 py-1 text-xs text-muted-olive transition-colors hover:border-pink hover:text-white-wash sm:min-h-8 sm:text-[11px]"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
