import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Award } from "lucide-react";
import IdeShell from "@/components/ide/IdeShell";
import ProjectCarousel from "./ProjectCarousel";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/seo";

interface ProjectItem {
  id: string;
  title: string;
  type: string;
  description: string;
  techStack: string[];
  imageAlts?: string[];
}

interface CertificateItem {
  id: string;
  title: string;
  description: string;
  url?: string;
  image?: string;
  imageAlt?: string;
}

const featuredImageSizes = "(max-width: 639px) 92vw, (max-width: 1152px) 58vw, 630px";
const gridImageSizes = "(max-width: 639px) 92vw, (max-width: 1152px) 45vw, 500px";

function ProjectSpread({ project, listing, featured }: { project: ProjectItem; listing: typeof PROJECTS[number]; featured: boolean }) {
  const t = useTranslations("projects");
  const images = listing.images as readonly string[];
  const [firstImage] = images;
  const sizes = featured ? featuredImageSizes : gridImageSizes;
  const imageAlt = (index: number) =>
    project.imageAlts?.[index] ?? t("imageAlt", { title: project.title, number: index + 1 });

  return (
    <article
      id={project.id}
      className={`grid scroll-mt-24 content-start items-start gap-x-8 gap-y-4 border-t border-dark-border py-7 ${featured ? "sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:pb-12" : ""}`}
    >
      <header className={featured ? "sm:col-start-2 sm:row-start-1 sm:self-end" : ""}>
        <h2 className={featured ? "section-heading" : "text-2xl font-semibold leading-tight tracking-tight"}>{project.title}</h2>
        <p className="mt-1 font-mono text-xs leading-relaxed text-muted-olive">{project.type}</p>
      </header>
      <div className={`terminal-preview ${featured ? "sm:col-start-1 sm:row-span-2 sm:row-start-1" : ""}`}>
        {images.length > 1 ? (
          <ProjectCarousel
            images={images.map((src, imgIndex) => ({
              src,
              alt: imageAlt(imgIndex),
              controlLabel: t("goToImage", { number: imgIndex + 1 }),
            }))}
            label={project.title}
            nextLabel={t("nextImage")}
            previousLabel={t("prevImage")}
            sizes={sizes}
            preload={featured}
          />
        ) : (
          <div className="relative flex aspect-[16/10] items-center justify-center bg-ink font-mono text-xs text-muted-olive">
            {firstImage ? (
              <Image
                src={firstImage}
                alt={imageAlt(0)}
                fill
                preload={featured}
                sizes={sizes}
                className="object-contain"
              />
            ) : (
              t("noImage")
            )}
          </div>
        )}
      </div>

      <div className={featured ? "sm:col-start-2 sm:row-start-2" : ""}>
        <p className="max-w-[58ch] text-base leading-relaxed text-reading">
          {project.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-olive">
          {project.techStack.map((tech) => (
            <span key={tech}>
              {tech}
            </span>
          ))}
        </div>
        <a
          href={listing.url}
          target="_blank"
          rel="noopener noreferrer"
          className="terminal-link mt-2"
        >
          <span>{t(listing.action)}</span>
          <span aria-hidden="true">-&gt;</span>
        </a>
      </div>
    </article>
  );
}

function CertificateCard({ certificate }: { certificate: CertificateItem }) {
  const t = useTranslations("projects.certificates");

  return (
    <article className="grid items-center gap-8 border-t border-soft-border py-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <div className="relative aspect-[16/10] bg-ink">
          {certificate.image ? (
            <Image
              src={certificate.image}
              alt={certificate.imageAlt ?? certificate.title}
              fill
              sizes="(max-width: 1024px) 94vw, 40vw"
              className="object-contain"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-olive">
              <Award className="size-12" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <p className="mb-2 font-mono text-xs font-bold text-pink-light">
          ~/certs/{certificate.id}
        </p>
        <h3 className="font-display text-2xl font-bold tracking-tight text-white-wash sm:text-3xl">
          {certificate.title}
        </h3>
        <p className="mt-3 max-w-[60ch] font-sans text-sm leading-relaxed text-reading sm:text-base sm:leading-7">
          {certificate.description}
        </p>
        {certificate.url && (
          <a
            href={certificate.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center border-b-2 border-pink pb-1 font-mono text-xs font-bold text-white-wash transition-colors hover:text-pink-dark"
          >
            {t("viewCredential")} -&gt;
          </a>
        )}
      </div>
    </article>
  );
}

export default async function Project({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "projects.certificates" }),
  ]);
  const items = t.raw("items") as ProjectItem[];
  const projects = PROJECTS.flatMap((listing) => {
    const project = items.find((item) => item.id === listing.id);
    return project ? [{ project, listing }] : [];
  });
  const certificates: CertificateItem[] = tc.raw("items");

  const pageUrl = `${SITE_URL}/${locale}/projects`;
  const projectDirectory = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: pageUrl,
    name: `${t("heading1")} ${t("heading2")}`,
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map(({ project }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: `${pageUrl}#${project.id}`,
      })),
    },
  };
  const [featured, ...remainingProjects] = projects;

  return (
    <IdeShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(projectDirectory).replace(/</g, "\\u003c"),
      }} />
      <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
        {/* Terminal-Native Dark Directory Header */}
        <div className="border-b border-dark-border bg-ink text-white-wash">
          <div className="mx-auto max-w-[72rem] px-[clamp(1.125rem,3.5vw,2.75rem)] py-10 sm:py-14">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dark-border pb-3 font-mono text-xs text-muted-olive">
              <span>
                ~ $ ls -la ~/projects
              </span>
            </div>
            <h1 className="workspace-heading text-white-wash">
              {t("heading1")} {t("heading2")}
            </h1>
            <nav aria-label={isId ? "Indeks proyek" : "Project index"} className="mt-4 flex flex-wrap gap-x-5 font-mono text-xs">
              {projects.map(({ project }) => (
                <a
                  key={project.id}
                  href={`#${project.id}`}
                  className="terminal-link"
                >
                  <span>{project.title}</span>
                </a>
              ))}
              {certificates.length > 0 && (
                <a
                  href="#certificates"
                  className="terminal-link px-2"
                >
                  {tc("heading")}
                </a>
              )}
            </nav>
          </div>
        </div>

        <div className="workspace-page">
          <section id="projects" aria-label={isId ? "Proyek portofolio" : "Portfolio projects"} className="scroll-mt-20">
            {featured && <ProjectSpread {...featured} featured />}
            <div className="grid gap-x-10 sm:grid-cols-2">
              {remainingProjects.map((entry) => (
                <ProjectSpread key={entry.project.id} {...entry} featured={false} />
              ))}
            </div>
          </section>

          {certificates.length > 0 && (
            <section id="certificates" className="mt-14 scroll-mt-24 border-t-2 border-pink/60 pt-12">
              <header className="mb-4">
                <p className="workspace-kicker mb-2">~ $ ls ~/certs</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white-wash sm:text-4xl">
                  {tc("heading")}
                </h2>
              </header>
              <div>
                {certificates.map((certificate) => (
                  <CertificateCard key={certificate.id} certificate={certificate} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </IdeShell>
  );
}
