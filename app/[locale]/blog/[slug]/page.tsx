import fs from "fs";
import matter from "gray-matter";
import { MDXRemote } from "next-mdx-remote/rsc";
import IdeShell from "@/components/ide/IdeShell";
import { BLOG_DIR, getBlogDate, getBlogPostPath } from "@/lib/blog";
import { SITE_URL, buildPageMetadata } from "@/lib/seo";
import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".mdx"));

  return files
    .map((filename) => filename.slice(0, -4))
    .filter(getBlogPostPath)
    .map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const filePath = getBlogPostPath(slug);
  if (!filePath || !fs.existsSync(filePath)) return {};
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data } = matter(fileContent);
  const t = await getTranslations({ locale, namespace: "metadata.pages.blog" });
  const title = typeof data.title === "string" && data.title ? data.title : t("title");
  const description = data.description || t("postFallbackDescription");

  return buildPageMetadata({
    locale,
    title,
    description,
    path: `/blog/${slug}`,
    type: "article",
    image: typeof data.image === "string" ? data.image : undefined,
    imageAlt: title,
    publishedTime: getBlogDate(data.date),
  });
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const filePath = getBlogPostPath(slug);
  if (!filePath || !fs.existsSync(filePath)) notFound();
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);
  const t = await getTranslations({ locale, namespace: "metadata.pages.blog" });
  const description = data.description || t("postFallbackDescription");
  const date = getBlogDate(data.date);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: data.title,
    description,
    datePublished: date,
    inLanguage: locale,
    mainEntityOfPage: `${SITE_URL}/${locale}/blog/${slug}`,
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Adibayu Luthfiansyah Setyawan",
      url: `${SITE_URL}/${locale}/about`,
    },
  };

  return (
    <IdeShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <article className="workspace-page max-w-4xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <p className="workspace-kicker wrap-anywhere">
            ~ $ glow ~/blog/{slug}.mdx
          </p>
          {date && (
            <time dateTime={date} className="tabular-nums text-muted-olive">
              {date}
            </time>
          )}
        </div>

        <div className="tui-pane">
          <div className="tui-pane-header">
            <span className="truncate text-on-surface-variant">~/blog/{slug}.mdx</span>
            <span className="shrink-0 text-muted-olive">READER</span>
          </div>
          <div className="p-5 sm:p-8">
            <h1 className="workspace-heading mb-6 border-b border-border pb-5">
              {data.title}
            </h1>

            <div className="prose prose-invert max-w-none wrap-break-word font-sans md:prose-lg prose-headings:font-display prose-headings:font-semibold prose-headings:text-on-surface prose-p:text-reading prose-a:text-secondary prose-strong:text-on-surface prose-code:font-mono prose-code:text-pink-dark prose-pre:border prose-pre:border-border prose-pre:bg-surface-container-lowest">
              <MDXRemote source={content} />
            </div>
          </div>
        </div>
      </article>
    </IdeShell>
  );
}
