import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import IdeShell from "@/components/ide/IdeShell";
import ProjectCarousel from "./ProjectCarousel";

interface ProjectItem {
  id: string;
  title: string;
  type: string;
  description: string;
  techStack: string[];
}

interface CertificateItem {
  id: string;
  title: string;
  description: string;
  url?: string;
  image?: string;
  imageAlt?: string;
}

// Project links and images mapping
const projectLinks: Record<string, string> = {
  "project-1": "https://github.com/Adibayuluthfiansyah/shop-frontend",
  "project-2": "https://github.com/DinsosKubuRaya/DinsosFrontend",
  "project-3": "https://o7ong.me/",
  "project-4": "https://www.cangkir.tech/",
  "project-5": "https://github.com/physicshub/physicshub.github.io/pull/203",
};

const projectImages: Record<string, string[]> = {
  "project-1": ["/shop1.webp"],
  "project-2": ["/dashboard-dinsos.webp", "/lp-dinsos.webp"],
  "project-3": ["/inv-lp.webp", "/inv-lp2.webp", "/inv-lp3.webp"],
  "project-4": ["/cangkir1.webp", "/cangkir2.webp", "/cangkir3.webp"],
  "project-5": ["/opensource3.webp", "/opensource2.webp", "/opensource1.webp"],
};

const projectImageSizes =
  "(max-width: 889px) 92vw, (max-width: 1023px) 48vw, (max-width: 1104px) 69vw, (max-width: 1399px) 40vw, 540px";

function ProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const t = useTranslations("projects");
  const images = projectImages[project.id] ?? [];
  const [firstImage] = images;
  const link = projectLinks[project.id] || "#";

  return (
    <article id={project.id} className="tui-pane @container scroll-mt-20">
      <div className="tui-pane-header">
        <span>
          <span className="tui-pane-index">[{String(index + 1).padStart(2, "0")}]</span>{" "}
          <span className="text-on-surface-variant">~/projects/{project.id}</span>
        </span>
        <span className="text-primary">{project.type}</span>
      </div>

      <div className="grid gap-5 p-4 sm:gap-7 sm:p-6 @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="self-start border border-border bg-surface">
          {images.length > 1 ? (
            <ProjectCarousel
              images={images.map((src, imgIndex) => ({
                src,
                alt: t("imageAlt", { title: project.title, number: imgIndex + 1 }),
                controlLabel: t("goToImage", { number: imgIndex + 1 }),
              }))}
              label={project.title}
              nextLabel={t("nextImage")}
              previousLabel={t("prevImage")}
              sizes={projectImageSizes}
            />
          ) : (
            <div className="relative flex aspect-video items-center justify-center font-mono text-xs text-outline">
              {firstImage ? (
                <Image
                  src={firstImage}
                  alt={t("imageAlt", { title: project.title, number: 1 })}
                  fill
                  preload={project.id === "project-1"}
                  sizes={projectImageSizes}
                  className="object-contain"
                />
              ) : (
                t("noImage")
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 self-center">
          <h2 className="mb-3 font-mono text-xl leading-tight font-semibold tracking-tight text-on-surface sm:text-2xl">
            {project.title}
          </h2>
          <p className="mb-5 max-w-[65ch] font-sans text-sm leading-6 text-on-surface-variant sm:text-base sm:leading-7">
            {project.description}
          </p>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="border border-border bg-surface-container-high/50 px-2 py-0.5 font-mono text-xs text-on-surface-variant"
              >
                {tech}
              </span>
            ))}
          </div>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border border-primary bg-primary/10 px-3.5 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
          >
            <span>{t("viewProject")}</span>
            <span aria-hidden="true">-&gt;</span>
          </a>
        </div>
      </div>
    </article>
  );
}

function CertificateCard({ certificate }: { certificate: CertificateItem }) {
  const t = useTranslations("projects.certificates");
  const thumbnail = (
    <div className="border border-outline-variant bg-surface">
      <div className="aspect-video relative">
        {certificate.image ? (
          <Image
            src={certificate.image}
            alt={certificate.imageAlt ?? certificate.title}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-contain"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-outline">
            <span aria-hidden="true" className="material-symbols-outlined text-[48px]">
              workspace_premium
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <article className="tui-pane @container">
      <div className="tui-pane-header">
        <span>
          <span className="tui-pane-index">[CERT]</span>{" "}
          <span className="text-on-surface-variant">~/certs/{certificate.id}</span>
        </span>
        {certificate.url && (
          <a
            href={certificate.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-1 text-secondary hover:text-primary sm:min-h-8"
          >
            {t("viewCredential")} -&gt;
          </a>
        )}
      </div>
      <div className="grid items-center gap-5 p-4 sm:gap-7 sm:p-6 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {certificate.url ? (
          <a
            href={certificate.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("viewCredential")}
            className="block focus-visible:outline focus-visible:outline-1 focus-visible:outline-primary"
          >
            {thumbnail}
          </a>
        ) : (
          thumbnail
        )}

        <div className="flex flex-col">
          <h3 className="mb-3 font-mono text-lg leading-tight font-semibold tracking-tight text-on-surface sm:text-xl">
            {certificate.title}
          </h3>
          <p className="max-w-[65ch] font-sans text-sm leading-6 text-on-surface-variant sm:text-base sm:leading-7">
            {certificate.description}
          </p>
        </div>
      </div>
    </article>
  );
}

export default async function Project({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "projects.certificates" }),
  ]);
  const projects: ProjectItem[] = t.raw("items");
  const certificates: CertificateItem[] = tc.raw("items");

  return (
    <IdeShell>
      <div className="workspace-page">
        <section id="projects" className="scroll-mt-20">
          <header className="mb-6 sm:mb-8">
            <p className="workspace-kicker mb-2">~ $ ls -la ~/projects</p>
            <h1 className="workspace-heading">{t("heading1")} {t("heading2")}</h1>
          </header>
          <div className="grid gap-5">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        </section>

        {certificates.length > 0 && (
          <section id="certificates" className="mt-10 scroll-mt-20 border-t border-border pt-8 sm:mt-14 sm:pt-10">
            <header className="mb-6">
              <p className="workspace-kicker mb-2">~ $ ls ~/certs</p>
              <h2 className="font-mono text-2xl leading-tight font-bold tracking-tight text-on-surface sm:text-3xl">
                {tc("heading")}
              </h2>
            </header>
            <div className="grid gap-5">
              {certificates.map((certificate) => (
                <CertificateCard key={certificate.id} certificate={certificate} />
              ))}
            </div>
          </section>
        )}
      </div>
    </IdeShell>
  );
}
