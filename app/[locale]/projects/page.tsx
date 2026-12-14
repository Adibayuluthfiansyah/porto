import { getTranslations, setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";
import ProjectsExhibition, {
  type ExhibitionProject,
} from "@/components/recon/ProjectsExhibition";
import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/seo";

interface RawProjectItem {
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

export default async function Project({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "projects.certificates" }),
  ]);

  const rawItems = t.raw("items") as RawProjectItem[];
  const projects: ExhibitionProject[] = PROJECTS.flatMap((listing) => {
    const item = rawItems.find((entry) => entry.id === listing.id);
    if (!item) return [];
    return [
      {
        id: item.id,
        slug: listing.slug,
        title: item.title,
        type: isId ? listing.statusId : listing.statusEn,
        description: item.description,
        techStack: item.techStack,
        images: listing.images,
        imageAlts: item.imageAlts ?? [item.title],
        url: listing.url,
        actionLabel: t(listing.action),
      },
    ];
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
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: `${pageUrl}#${project.slug}`,
      })),
    },
  };

  return (
    <IdeShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectDirectory).replace(/</g, "\\u003c"),
        }}
      />
      <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
        <ProjectsExhibition
          projects={projects}
          certificates={certificates}
          isId={isId}
        />
      </div>
    </IdeShell>
  );
}
