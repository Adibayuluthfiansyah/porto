import fs from "fs";
import matter from "gray-matter";
import IdeShell from "@/components/ide/IdeShell";
import BlogGrid from "@/components/ui/BlogGrid";
import { getBlogDate, getBlogPostPath, getBlogSlugs } from "@/lib/blog";
import { buildPageMetadata } from "@/lib/seo";
import { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata.pages.blog" });
  const description = t("description");
  const title = t("title");

  const metadata = buildPageMetadata({
    locale,
    title,
    description,
    path: "/blog",
  });
  return getBlogSlugs().length ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function BlogMainPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const posts = getBlogSlugs()
    .flatMap((slug) => {
      const filePath = getBlogPostPath(slug, locale);
      if (!filePath) return [];
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data } = matter(fileContent);

      return [{
        slug,
        title: data.title || slug,
        topic: data.topic,
        date: getBlogDate(data.date),
        description: data.description || "",
      }];
    })
    .sort((a, b) => (Date.parse(b.date ?? "") || 0) - (Date.parse(a.date ?? "") || 0));

  return (
    <IdeShell>
      <BlogGrid posts={posts} />
    </IdeShell>
  );
}
