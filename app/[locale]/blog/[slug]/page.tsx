import { Link } from "@/i18n/routing";
import "../notes.css";
import { DeskFrames, RustLines, StringLoops } from "./Figures";
import Reading from "@/components/afterimage/Reading";
import Code from "@/components/afterimage/Code";
import fs from "fs";
import matter from "gray-matter";
import { MDXRemote } from "next-mdx-remote/rsc";
import IdeShell from "@/components/ide/IdeShell";
import { getBlogSlugs, getBlogDate, getBlogPostPath } from "@/lib/blog";
import { SITE_URL, buildPageMetadata } from "@/lib/seo";
import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const filePath = getBlogPostPath(slug, locale);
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
  const filePath = getBlogPostPath(slug, locale);
  if (!filePath || !fs.existsSync(filePath)) notFound();
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(fileContent);
  const t = await getTranslations({ locale, namespace: "metadata.pages.blog" });
  const description = data.description || t("postFallbackDescription");
  const date = getBlogDate(data.date);

  const others = getBlogSlugs().filter(other=>other!==slug).map(other=>{
    const {data}=matter(fs.readFileSync(getBlogPostPath(other, locale)!,"utf8"));
    return {slug:other,title:data.title,date:Date.parse(getBlogDate(data.date)??"")||0};
  }).sort((a,b)=>b.date-a.date);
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
          <Link href={"/blog#note-" + slug}>← {locale === "id" ? "Catatan" : "Field Notes"}</Link>
          {data.topic && <span>{data.topic}</span>}
          {date && <time dateTime={date}>{date}</time>}
        </div>
        <h1>{data.title || slug}</h1>
        <Reading key={slug} id={locale==="id"} />
        <div className="note-body">
          <MDXRemote source={content} components={{
            code: Code,
            DeskFrames: () => <DeskFrames id={locale === "id"} />,
            RustLines: () => <RustLines id={locale === "id"} />,
            StringLoops: () => <StringLoops id={locale === "id"} />,
          }} />
          <nav aria-label={locale==="id"?"Catatan lain":"Other notes"}>
            {others.map(post=><Link key={post.slug} href={"/blog/"+post.slug}>{post.title} →</Link>)}
            <Link href={"/blog#note-" + slug}>← {locale==="id"?"Semua catatan":"All notes"}</Link>
          </nav>
        </div>
      </article>
    </IdeShell>
  );
}
