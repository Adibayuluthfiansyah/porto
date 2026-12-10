import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import HomeProjectsPane, { type HomeProjectItem } from "./HomeProjectsPane";
import TerminalShell from "./TerminalShell";

interface RawProject {
  id: string;
  title: string;
  type: string;
  description: string;
  techStack: string[];
}

const PROJECT_META: Record<string, { slug: string; image: string; url: string }> = {
  "project-2": {
    slug: "dinsos-kubu-raya",
    image: "/dashboard-dinsos.webp",
    url: "https://github.com/DinsosKubuRaya/DinsosFrontend",
  },
  "project-4": {
    slug: "cangkir-tech",
    image: "/cangkir1.webp",
    url: "https://www.cangkir.tech/",
  },
  "project-3": {
    slug: "o7ong-invoicing",
    image: "/inv-lp.webp",
    url: "https://o7ong.me/",
  },
  "project-1": {
    slug: "ecommerce-platform",
    image: "/shop1.webp",
    url: "https://github.com/Adibayuluthfiansyah/shop-frontend",
  },
  "project-5": {
    slug: "physicshub-oss",
    image: "/opensource3.webp",
    url: "https://github.com/physicshub/physicshub.github.io/pull/203",
  },
};

const DISPLAY_ORDER = ["project-2", "project-4", "project-3", "project-1", "project-5"];

export default function DashboardHero() {
  const locale = useLocale();
  const isId = locale === "id";
  const th = useTranslations("ide.hero");
  const tn = useTranslations("hero");
  const tp = useTranslations("projects");
  const rawProjects = tp.raw("items") as RawProject[];

  const orderedProjects: HomeProjectItem[] = DISPLAY_ORDER.flatMap((id) => {
    const found = rawProjects.find((p) => p.id === id);
    const meta = PROJECT_META[id];
    if (!found || !meta) return [];
    return [
      {
        id: found.id,
        slug: meta.slug,
        title: found.title,
        type: found.type,
        description: found.description,
        techStack: found.techStack,
        image: meta.image,
        externalUrl: meta.url,
      },
    ];
  });

  const specs = [
    { key: "org", value: "Co-Founder @ PT Cangkir Tech" },
    { key: "stack", value: "TypeScript · Go · Rust · Next.js · PostgreSQL" },
    { key: "focus", value: isId ? "Web Systems & Keamanan Siber (Bug Hunting)" : "Web Systems & Cybersecurity (Bug Hunting)" },
    { key: "cert", value: "CSIRT BMKG Certificate of Appreciation" },
    { key: "loc", value: th("location") },
  ];

  return (
    <div className="tui-workspace space-y-3">
      {/* Row 1: Asymmetric Tmux Panes [1] whoami + [2] portrait.webp */}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        {/* Pane 1: whoami + neofetch specs */}
        <section aria-labelledby="whoami-heading" className="tui-pane flex flex-col justify-between">
          <div>
            <div className="tui-pane-header">
              <span>
                <span className="tui-pane-index">[1]</span>{" "}
                <span className="font-semibold text-on-surface">whoami</span>
              </span>
              <span className="text-outline">~/portfolio</span>
            </div>

            <div className="p-4 sm:p-6">
              <p aria-hidden="true" className="mb-3 font-mono text-xs text-on-surface-variant">
                <span className="text-primary">~ $</span> whoami
              </p>

              <h1
                id="whoami-heading"
                className="font-mono text-2xl leading-tight font-bold tracking-tight text-on-surface sm:text-4xl"
              >
                {tn("firstName")} {tn("middleName")}
                <span className="block text-primary">{tn("lastName")}</span>
              </h1>

              <p className="mt-2 font-mono text-xs font-medium text-secondary sm:text-sm">
                {th("role")}
              </p>

              <p className="mt-3 max-w-[58ch] font-sans text-sm leading-6 text-on-surface-variant sm:text-base sm:leading-7">
                {th("intro")}
              </p>

              {/* Neofetch-style structured key-value specs */}
              <dl className="mt-5 grid gap-y-1.5 border-t border-border/80 pt-4 font-mono text-xs">
                {specs.map((item) => (
                  <div key={item.key} className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-2">
                    <dt className="text-primary">{item.key}</dt>
                    <dd className="wrap-anywhere text-on-surface-variant">
                      <span aria-hidden="true" className="mr-2 text-outline">:</span>
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-border/80 bg-surface-container-lowest/40 px-4 py-3 font-mono text-xs sm:px-6">
            <Link
              href="/projects"
              className="inline-flex min-h-10 items-center border border-primary bg-primary/10 px-3.5 font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
            >
              $ cd ~/projects
            </Link>
            <Link
              href="/resume"
              className="inline-flex min-h-10 items-center border border-border px-3.5 text-on-surface-variant transition-colors hover:border-secondary hover:text-secondary"
            >
              $ cat ~/resume.md
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-10 items-center border border-border px-3.5 text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
            >
              $ cat ~/.contacts
            </Link>
          </div>
        </section>

        {/* Pane 2: portrait.webp */}
        <aside className="tui-pane flex flex-col">
          <div className="tui-pane-header">
            <span>
              <span className="tui-pane-index">[2]</span>{" "}
              <span className="font-semibold text-on-surface">portrait.webp</span>
            </span>
            <span className="text-outline">4:5</span>
          </div>

          <div className="relative flex-1 min-h-[16rem] bg-surface sm:min-h-[19rem]">
            <Image
              src="/hero.webp"
              alt={tn("imageAlt")}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 32vw, 94vw"
              className="object-cover object-[50%_18%] grayscale-[15%] contrast-[1.03] transition-[filter] duration-200 hover:grayscale-0"
            />
          </div>

          <div className="flex items-center justify-between border-t border-border bg-surface-container-lowest/40 px-3.5 py-2 font-mono text-[11px] text-outline">
            <span>hero.webp</span>
            <span className="text-on-surface-variant">{th("location")}</span>
          </div>
        </aside>
      </div>

      {/* Row 2: Pane [3] Lazygit-style Projects Split View */}
      <HomeProjectsPane
        projects={orderedProjects}
        viewAllLabel={isId ? "semua proyek" : "all projects"}
        openDetailsLabel={isId ? "buka detail" : "open details"}
        visitExternalLabel={isId ? "kunjungi link" : "open link"}
        hintLabel={isId ? "j/k pilih · Enter buka" : "j/k move · Enter open"}
      />

      {/* Row 3: Pane [4] Live Interactive Shell */}
      <section aria-label="Interactive terminal shell" className="tui-pane">
        <div className="tui-pane-header">
          <span>
            <span className="tui-pane-index">[4]</span>{" "}
            <span className="font-semibold text-on-surface">shell</span>
          </span>
          <span className="text-outline">
            {isId ? "Tab lengkapi · ↑/↓ riwayat" : "Tab complete · ↑/↓ history"}
          </span>
        </div>
        <TerminalShell />
      </section>
    </div>
  );
}
