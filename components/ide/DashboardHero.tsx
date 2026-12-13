import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import VideoAsciiHero from "@/components/motion/VideoAsciiHero";
import RiftTransition from "@/components/motion/RiftTransition";
import CylinderCarousel from "@/components/motion/CylinderCarousel";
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
    return [{
      ...copy,
      slug: project.slug,
      image: project.images[0],
      externalUrl: project.url,
      externalLabel: projectCopy(project.action),
    }];
  });

  return (
    <div className="w-full overflow-x-clip">
      <VideoAsciiHero
        firstName={name("firstName")}
        middleName={name("middleName")}
        lastName={name("lastName")}
        isId={isId}
      />

      <RiftTransition outgoing={
        <CylinderCarousel
          projects={projects}
          heading={isId ? "Proyek pilihan" : "Selected work"}
          viewAllLabel={isId ? "Semua proyek" : "All projects"}
          openDetailsLabel={isId ? "Lihat detail" : "View details"}
          isId={isId}
        />
      }>
        <section id="about-preview" aria-labelledby="about-preview-heading" className="scroll-mt-24 border-b border-dark-border bg-ink-panel">
          <div className="site-container grid items-start gap-7 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <p className="workspace-kicker mb-3">~ $ cat ~/certs/CSIRT-BMKG.pdf</p>
              <h2 id="about-preview-heading" className="section-heading">{isId ? "Riset keamanan" : "Security research"}</h2>
              <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-reading sm:text-lg">
                {isId ? "Saya melaporkan celah keamanan ke BMKG dan menerima sertifikat apresiasi atas laporan itu." : "I reported a security vulnerability to BMKG and received a certificate of appreciation for the report."}
              </p>
            </div>
            <div id="security" className="scroll-mt-24 border-t border-dark-border">
              <div className="grid grid-cols-[4.5rem_1fr] items-start gap-5 py-3 sm:grid-cols-[8rem_1fr]">
                <Image src="/csirt-bmkg.webp" alt="" width={144} height={102} className="border border-dark-border object-contain" />
                <div>
                  <h3 className="font-display text-xl font-semibold leading-tight">
                    {isId ? "Sertifikat Apresiasi BMKG" : "BMKG Certificate of Appreciation"}
                  </h3>
                  <a href="/CSIRT-BMKG.pdf" target="_blank" rel="noopener noreferrer" className="terminal-link mt-2">
                    {isId ? "Buka sertifikat PDF" : "Open certificate PDF"} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RiftTransition>

      <section id="contact-preview" aria-labelledby="contact-preview-heading" className="scroll-mt-24 bg-ink">
        <div className="site-container flex flex-wrap items-end justify-between gap-x-8 gap-y-5 py-10 sm:py-14">
          <div>
            <p className="workspace-kicker mb-3">~ $ cat ~/.contacts</p>
            <h2 id="contact-preview-heading" className="section-heading">{isId ? "Hubungi saya" : "Get in touch"}</h2>
            <p className="mt-3 text-base text-reading">
              {isId ? "Untuk posisi full-stack atau proyek freelance." : "For full-stack roles and freelance projects."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="mailto:adibayu@adibayuluthfiansyah.dev" className="terminal-action">{isId ? "Kirim email" : "Send an email"} <span aria-hidden="true">↗</span></a>
            <Link href="/resume" className="terminal-link">{isId ? "Lihat CV" : "View résumé"} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
