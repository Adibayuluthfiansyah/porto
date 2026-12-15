import { Link } from "@/i18n/routing";
import "../notes.css";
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
      <article className="notes-reader">
        <div>
          <Link href="/blog">← {locale === "id" ? "Catatan" : "Field Notes"}</Link>
          {date && <time dateTime={date}>{date}</time>}
        </div>
        <h1>{data.title}</h1>
        <div className="prose md:prose-lg">
          <MDXRemote source={content} />
        </div>
      </article>
    </IdeShell>
  );
}
