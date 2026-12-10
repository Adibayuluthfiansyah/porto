import fs from "fs";
import path from "path";
import matter from "gray-matter";
import IdeShell from "@/components/ide/IdeShell";
import BlogGrid from "@/components/ui/BlogGrid";
import { BLOG_DIR, getBlogDate, getBlogPostPath } from "@/lib/blog";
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

  return buildPageMetadata({
    locale,
    title,
    description,
    path: "/blog",
  });
}

export default async function BlogMainPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const files = fs.readdirSync(BLOG_DIR).filter((file) => file.endsWith(".mdx"));

  const posts = files
    .flatMap((filename) => {
      const slug = path.basename(filename, ".mdx");
      const filePath = getBlogPostPath(slug);
      if (!filePath) return [];
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const { data } = matter(fileContent);

      return [{
        slug,
        title: data.title,
        date: getBlogDate(data.date),
        description: data.description,
        image: data.image || "/hero-og.png",
      }];
    })
    .sort((a, b) => (Date.parse(b.date ?? "") || 0) - (Date.parse(a.date ?? "") || 0));

  return (
    <IdeShell>
      <BlogGrid posts={posts} />
    </IdeShell>
  );
}
