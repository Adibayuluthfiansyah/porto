"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { shortcuts as TMUX_WINDOWS } from "@/components/afterimage/navigation";
import Fastfetch from "./Fastfetch";
import { PROJECTS } from "@/lib/projects";
import { techStack } from "@/lib/tech-stack";
import { useReconTransition } from "@/components/recon/TransitionProvider";

type Resource = { href: string; text: string };

interface OutputLine {
  id: number;
  command?: string;
  lines: (string | Resource | { command: string; description: string })[];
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

const email = "adibayu@adibayuluthfiansyah.dev";
const stackLines = (isId: boolean) =>
  techStack(isId).map(({ field, value }) => `${field.padEnd(9)}: ${value}`);
const projectName = (slug: string) => slug.split("-")[0];
const COMMAND_LIST = [
  "fastfetch", "tree", ...PROJECTS.map(({slug}) => "cat projects/" + slug + ".md"),
  "help", "inspect adibayu", "whoami", "neofetch", "ls", "ls projects",
  "ls | grep rust", "cat about.md", "cat contact", "certs",
  "lang en", "lang id", "clear", "history", "pwd",
  "stack", "experience", "education", "projects --list", "download cv", "theme", "ocean",
  ...PROJECTS.map(({slug}) => "inspect " + projectName(slug)),
  ...Object.keys(ROUTES).map(route => "cd " + route),
  ...PROJECTS.map(({slug}) => "open " + projectName(slug)),
];

function showProjectSection(hash: string) {
  if (window.location.hash !== hash) {
    const oldURL = window.location.href;
    window.history.pushState(window.history.state, "", hash);
    window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: window.location.href }));
  }
  if (hash === "#security") document.getElementById("security")?.scrollIntoView();
  else window.scrollTo({ top: 0, behavior: "instant" });
}

function starters(path: string, section: string) {
  const project = PROJECTS.find(({ slug }) => slug === section || projectName(slug) === section);
  if (project) {
    const name = projectName(project.slug);
    return ["help", "ls projects", "inspect " + name, path === "/projects" ? "tree" : "open " + name];
  }
  if (path === "/resume") return ["help", "experience", "education", "download cv"];
  if (path === "/about" || section === "profil") return ["help", "stack", "cat about.md", "experience"];
  if (path === "/contact" || section === "kontak") return ["help", "cat contact", "whoami", "download cv"];
  if (path.startsWith("/blog")) return ["help", "ls", "tree", "cat about.md"];
  return ["help", "tree", "inspect creed", "cat contact"];
}

function correction(query: string) {
  if (query.length < 3) return;
  return [...COMMAND_LIST, ...Object.keys(ROUTES)].find(word => {
    if (Math.abs(word.length - query.length) > 1) return false;
    let i = 0;
    while (i < word.length && word[i] === query[i]) i++;
    if (word.length !== query.length)
      return word.slice(i + Number(word.length > query.length)) === query.slice(i + Number(query.length > word.length));
    return word.slice(i + 1) === query.slice(i + 1) ||
      (word[i] === query[i + 1] && word[i + 1] === query[i] && word.slice(i + 2) === query.slice(i + 2));
  });
}

export default function TerminalShell({
  compact = false,
  autoFocus = false,
  section = "",
  onNavigate,
}: {
  compact?: boolean;
  autoFocus?: boolean;
  section?: string;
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
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [copied, setCopied] = useState<number>();
  const draft = useRef("");
  const query = input.trimStart().toLowerCase();
  const shortcuts = starters(pathname, section);
  const matches = query ? COMMAND_LIST.filter(item => item.startsWith(query) && item !== query) : [];
  const suggestions = query ? matches.slice(0, 4) : shortcuts;

  const ghost = matches[0] && input === query ? matches[0].slice(input.length) : "";

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (autoFocus && !window.matchMedia("(pointer: coarse)").matches) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const log = scrollRef.current;
    const latest = log?.lastElementChild;
    if (log && latest) log.scrollTop = log.scrollHeight - Math.max(log.clientHeight, latest.clientHeight + 24);
  }, [output]);

  const pushOutput = (
    command: string,
    lines: OutputLine["lines"],
    tone: OutputLine["tone"] = "default",
  ) => {
    const entry = { id: nextId.current++, command, lines, tone };
    setOutput((prev) => [...prev.slice(-14), entry]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    draft.current = "";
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
      const commands = [
        ["fastfetch", "Ruang kerja", "Workspace"],
        ["tree", "Jelajahi berkas", "Browse files"],
        ["ls", "Halaman dan pintasan", "Pages and shortcuts"],
        ["ls projects", "Daftar proyek", "List projects"],
        ["open creed", "Buka proyek", "Open a project"],
        ["ls | grep rust", "Cari proyek Rust", "Find Rust projects"],
        ["inspect adibayu", "Profil dan teknologi", "Profile and tools"],
        ["inspect riffkernel", "Detail proyek", "Project details"],
        ["stack", "Teknologi", "Languages and tools"],
        ["experience", "Pengalaman", "Experience"],
        ["education", "Pendidikan", "Education"],
        ["download cv", "Unduh CV (PDF)", "Download CV (PDF)"],
        ["theme", "Palet warna", "Colour palette"],
        ["cd about", "Buka profil", "Open About"],
        ["cat contact", "Email dan akun sosial", "Email and social links"],
        ["certs", "Sertifikat BMKG", "BMKG certificate"],
        [isId ? "lang en" : "lang id", "Ganti ke bahasa Inggris", "Switch to Indonesian"],
        ["pwd", "Halaman saat ini", "Current page"],
        ["history", "Riwayat perintah", "Command history"],
        ["clear", "Bersihkan layar", "Clear the screen"],
      ];
      pushOutput(trimmed, commands.map(([command, id, en]) => ({
        command, description: isId ? id : en,
      })));
      return;
    }
    if (cmd === "history" || cmd === "pwd") {
      pushOutput(trimmed, cmd === "pwd" ? ["~" + pathname] : history.length
        ? history.slice().reverse().map((line, i) => `${i + 1}  ${line}`)
        : [isId ? "Belum ada perintah." : "No commands yet."]);
      return;
    }

    if (cmd === "tree") {
      pushOutput(trimmed, [
        {command:"cat about.md",description:"~/about.md"},
        {command:"cat contact",description:"~/contact"},
        "projects/",
        ...PROJECTS.map(({slug},i)=>({command:"cat projects/"+slug+".md",description:(i===PROJECTS.length-1?"└─ ":"├─ ")+slug+".md"})),
        {command:"download cv",description:"CV.pdf"},
      ]);
      return;
    }
    if (cmd === "fastfetch") {
      pushOutput(trimmed, []);
      return;
    }
    if (cmd === "inspect" && arg && arg !== "adibayu" || cmd === "cat" && arg.startsWith("projects/")) {
      const key = cmd==="cat" ? arg.slice(9).replace(/\.md$/, "") : arg;
      const project = PROJECTS.find(({slug}) => slug === key || projectName(slug) === key);
      if (!project) {
        pushOutput(trimmed, [isId ? "Proyek tidak ditemukan." : "Project not found.",
          {command: "ls projects", description: isId ? "Daftar proyek" : "List projects"}], "error");
        return;
      }
      pushOutput(trimmed, [
        isId ? project.statusId : project.statusEn,
        {command: "open " + projectName(project.slug), description: isId ? "Lihat proyek" : "View project"},
        {href: project.url, text: project.url.replace("https://", "")},
      ]);
      return;
    }
    if (cmd === "stack") {
      pushOutput(trimmed, stackLines(isId));
      return;
    }
    if (cmd === "experience") {
      pushOutput(trimmed, [
        isId ? "Magang frontend · Nov 2025 – Jan 2026" : "Frontend internship · Nov 2025 – Jan 2026",
        "Dinas Sosial Kabupaten Kubu Raya",
        {command: "open dinsos", description: isId ? "Lihat arsip digital" : "View the digital archive"},
      ]);
      return;
    }
    if (cmd === "education") {
      pushOutput(trimmed, ["Universitas Muhammadiyah Pontianak",
        isId ? "S1 Teknik Informatika · 2022–2026" : "B.Sc. in Informatics Engineering · 2022–2026"]);
      return;
    }
    if (cmd === "download" && arg === "cv") {
      pushOutput(trimmed, [{href: "/CV.pdf", text: isId ? "Unduh CV (PDF)" : "Download CV (PDF)"}]);
      return;
    }
    if (cmd === "theme" || cmd === "ocean") {
      pushOutput(trimmed, cmd === "theme"
        ? ["AFTERIMAGE   #070707  #F0EEE3  #FF6753", {command: "ocean", description: isId ? "Ikuti arus" : "Follow the current"}]
        : ["     .-~~~-.     °", "    (_______)  ·", "     ) ) ( (", "    ( (   ) )"], "accent");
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
          ...stackLines(isId),
          isId
            ? "keamanan : Riset keamanan web, CLI CREED, sertifikat apresiasi BMKG"
            : "security : Web security research, CREED CLI, BMKG certificate of appreciation",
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
    if (filter || (cmd === "projects" && arg === "--list") || (cmd === "ls" && /^projects\/?$/.test(arg))) {
      const rows = PROJECTS.filter(project =>
        !filter || [project.slug, project.statusId, project.statusEn].some(value =>
          value.toLowerCase().includes(filter[1].toLowerCase())),
      ).map(project => ({
        command: "open " + projectName(project.slug),
        description: isId ? project.statusId : project.statusEn,
      }));
      pushOutput(
        trimmed,
        rows.length ? rows : [
          isId ? "Tidak ada proyek yang cocok." : "No matching projects.",
          { command: "ls projects", description: isId ? "Lihat semua proyek" : "Show all projects" },
        ],
      );
      return;
    }

    if (cmd === "ls" || cmd === "dir") {
      pushOutput(trimmed, TMUX_WINDOWS.map(win =>
        `${win.key}  ${win.href.padEnd(11)} ${isId ? win.id : win.en}`,
      ));
      return;
    }

    if (cmd === "certs" || cmd === "security") {
      if (pathname === "/projects") showProjectSection("#security");
      else navigate("/projects#security", { mode: "terminal", artifact: "BMKG" });
      onNavigate?.();
      return;
    }

    if (cmd === "cat" || (cmd === "contact" && !arg)) {
      if (arg === "about" || arg === "about.md") {
        pushOutput(trimmed, [
          isId
            ? "Saya tinggal di Pontianak. Saya mengembangkan aplikasi web dengan Go dan TypeScript. Saat ini saya juga belajar Rust dan keamanan web."
            : "I live in Pontianak. I build web apps with Go and TypeScript. I’m also learning Rust and studying web security.",
        ]);
        return;
      }
      if (cmd === "contact" || arg === "contact" || arg === ".contacts" || arg === "contacts") {
        pushOutput(trimmed, [
          {href: "mailto:" + email, text: email},
          {href: "https://github.com/Adibayuluthfiansyah", text: "GitHub"},
          {href: "https://www.linkedin.com/in/adibayuluthfiansyah/", text: "LinkedIn"},
          {href: "https://instagram.com/adibayuluthfiansyah", text: "Instagram"},
        ]);
        return;
      }
      pushOutput(
        trimmed,
        [
          arg
            ? (isId ? `Berkas “${arg}” tidak ditemukan.` : `File “${arg}” not found.`)
            : (isId ? "Pilih berkas untuk dibaca." : "Choose a file to read."),
          { command: "tree", description: isId ? "Jelajahi berkas" : "Browse files" },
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

    const page = TMUX_WINDOWS.find(win => win.key === trimmed);
    if (page) {
      navigate(page.href, { mode: "terminal" });
      onNavigate?.();
      return;
    }

    if (cmd === "cd" || cmd === "open" || cmd === "go") {
      const project = PROJECTS.find(({ slug }) => slug === arg || projectName(slug) === arg);
      if (project) {
        if (pathname === "/projects") {
          showProjectSection(`#${project.slug}`);
        } else {
          navigate(`/projects#${project.slug}`, { mode: "terminal" });
        }
        onNavigate?.();
        return;
      }
      const route = arg === "/" ? "home" : arg.replace(/^\//, "");
      const target = Object.hasOwn(ROUTES, route) ? ROUTES[route] : undefined;
      if (target) {
        navigate(target, { mode: "terminal" });
        onNavigate?.();
        return;
      }
    }

    if (Object.hasOwn(ROUTES, cmd)) {
      navigate(ROUTES[cmd], { mode: "terminal" });
      onNavigate?.();
      return;
    }

    const suggestion = correction(trimmed.toLowerCase());
    pushOutput(
      trimmed,
      [
        isId ? "Perintah tidak dikenali." : "Unknown command.",
        suggestion
          ? { command: suggestion, description: isId ? "Maksud Anda ini?" : "Did you mean this?" }
          : { command: "help", description: isId ? "Lihat daftar perintah" : "Show available commands" },
      ],
      "error",
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setOutput([]);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      if (historyIndex < 0) draft.current = input;
      const next = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(next);
      setInput(history[next]);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex < 0) return;
      if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput(draft.current);
        return;
      }
      const next = historyIndex - 1;
      setHistoryIndex(next);
      setInput(history[next]);
      return;
    }
    if (e.key === "Tab" && !e.shiftKey) {
      const match = matches[0];
      if (match) {
        e.preventDefault();
        setInput(match);
      }
    }
  };

  return (
    <div className="command-body flex flex-col bg-recon-bg font-mono text-xs text-recon-fg sm:text-[13px]">
      {!output.length && <Fastfetch isId={isId} />}
      {!output.length && (
        <p className="command-guide">
          {isId ? "Ketik help atau pilih perintah." : "Type help or pick a command."}
          <span className="hidden sm:inline">
            {isId ? "Pintasan" : "Shortcuts"} <kbd>ls</kbd> · {isId ? "Lengkapi" : "Complete"} <kbd>Tab</kbd> · {isId ? "Riwayat" : "History"} <kbd>↑ ↓</kbd>
          </span>
        </p>
      )}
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
                  <span className="text-recon-amber">$ </span>
                  <span>{entry.command}</span>
                  {["help", "?"].includes(entry.command.toLowerCase()) && (
                    <span className="command-count">{entry.lines.length} {isId ? "perintah" : "commands"} ↓</span>
                  )}
                  {entry.lines.some(line => typeof line !== "string" && "href" in line && line.href.startsWith("mailto:")) && (
                    <button type="button" className="command-copy" onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(email);
                        setCopied(entry.id);
                      } catch { setCopied(-entry.id); }
                    }}>
                      {copied === entry.id ? (isId ? "Disalin" : "Copied") : copied === -entry.id
                        ? (isId ? "Salin manual" : "Select to copy") : (isId ? "Salin email" : "Copy email")}
                    </button>
                  )}
                </p>
              )}
              {entry.command?.toLowerCase()==="fastfetch" && <Fastfetch isId={isId} />}
              {entry.lines.map((line, i) => typeof line !== "string" && "href" in line ? (
                <a key={line.href} className="command-link" href={line.href}
                  download={line.href === "/CV.pdf" || undefined}
                  target={line.href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">
                  {line.text} {line.href.startsWith("https:") && "↗"}
                </a>
              ) : typeof line !== "string" ? (
                <button type="button" className={"command-result"+(entry.command?.toLowerCase()==="tree"?" file-row":"")} key={line.command}
                  onClick={() => {
                    runCommand(line.command);
                    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
                  }}>
                  <span>{line.command}</span>
                  <span>{line.description}</span>
                </button>
              ) : (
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

      <div className="command-entry">
        <label htmlFor="recon-shell-input" className="sr-only">
          {isId ? "Perintah terminal" : "Terminal command"}
        </label>
        <span aria-hidden="true"><b>morn1ngst4r </b>~ ❯</span>
        <div className="command-field">
          {ghost && <span aria-hidden="true"><b>{input}</b>{ghost}</span>}
          <input
            id="recon-shell-input"
            ref={inputRef}
            type="text"
            maxLength={256}
            value={input}
            onChange={(e) => { setInput(e.target.value); setHistoryIndex(-1); }}
            autoCorrect="off"
            enterKeyHint="go"
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            placeholder={shortcuts[1]}
            className="min-h-10 w-full bg-transparent text-base text-recon-fg placeholder:text-recon-muted/70 sm:min-h-8 sm:text-[13px]"
          />
        </div>
        <button type="button" aria-label={isId ? "Jalankan perintah" : "Run command"}
          disabled={!input.trim()} onClick={() => runCommand(input)}>↵</button>
      </div>
      <div className="command-suggestions">
        {suggestions.map(command => (
          <button key={command} type="button" onClick={() => runCommand(command)}>
            {command}
          </button>
        ))}
        {!suggestions.length && <button type="button" onClick={() => runCommand("help")}>help</button>}
      </div>
    </div>
  );
}
