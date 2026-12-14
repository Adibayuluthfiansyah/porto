import { useLocale, useTranslations } from "next-intl";
import ReconHero from "@/components/recon/ReconHero";
import SignalSpine from "@/components/recon/SignalSpine";
import CapabilitiesIndex from "@/components/recon/CapabilitiesIndex";
import CreedExhibit from "@/components/recon/CreedExhibit";
import EvidenceWorkSection from "@/components/recon/EvidenceWorkSection";
import ChannelSection from "@/components/recon/ChannelSection";
import KineticHeading from "@/components/recon/KineticHeading";
import ScrollChoreographer from "@/components/recon/ScrollChoreographer";
import { PROJECTS } from "@/lib/projects";
import type { HomeProjectItem } from "./HomeProjectsPane";

interface RawProject {
  id: string;
  title: string;
  type: string;
  description: string;
  techStack: string[];
}

export default function DashboardHero() {
  const isId = useLocale() === "id";
  const name = useTranslations("hero");
  const projectCopy = useTranslations("projects");
  const rawProjects = projectCopy.raw("items") as RawProject[];

  const projects: HomeProjectItem[] = PROJECTS.flatMap((project) => {
    const copy = rawProjects.find((item) => item.id === project.id);
    if (!copy) return [];
    return [
      {
        ...copy,
        slug: project.slug,
        image: project.images[0],
        externalUrl: project.url,
        externalLabel: projectCopy(project.action),
      },
    ];
  });

  return (
    <div className="relative w-full overflow-x-clip bg-recon-bg">
      <ScrollChoreographer />
      {/* Reactive Right-Edge Signal Spine (Desktop xl+) */}
      <SignalSpine isId={isId} />

      {/* Scene 00: RECON Spatial Monograph Hero with Scroll-Linked 3D Depth Recession */}
      <ReconHero
        firstName={name("firstName")}
        middleName={name("middleName")}
        lastName={name("lastName")}
        isId={isId}
      />

      {/* Scene 01: Asymmetric Editorial Index (Replaces 3-col SaaS Grid) */}
      <CapabilitiesIndex isId={isId} />

      {/* Scene 02: Featured Tool — High-Density CREED Exhibit */}
      <section
        id="creed"
        aria-labelledby="creed-heading"
        className="scroll-mt-20 border-b border-recon-border bg-[#0c0f14] py-16 sm:py-24"
      >
        <div className="site-container">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-recon-muted">
                <span className="text-recon-amber">02</span> · {isId ? "KEAMANAN" : "SECURITY TOOLING"}
              </p>
              <KineticHeading id="creed-heading" className="mt-1.5 section-heading text-recon-fg">
                {isId ? "CREED: jejak yang tertinggal di git" : "CREED: what stays in git history"}
              </KineticHeading>
            </div>
            <p className="font-mono text-xs text-recon-muted">
              {isId ? "Rust · Tokio · Audit Kredensial" : "Rust · Tokio · Secret Auditing"}
            </p>
          </div>
          <div data-scrub="creed-stage">
            <CreedExhibit isId={isId} />
          </div>
        </div>
      </section>

      {/* Scene 03: Security Evidence & Selected Engineering Work */}
      <EvidenceWorkSection projects={projects} isId={isId} />

      {/* Scene 04: Channel with Interactive Signal Convergence Field */}
      <ChannelSection isId={isId} />
    </div>
  );
}
