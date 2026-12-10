import fs from "fs";
import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { BLOG_DIR, getBlogPostPath } from "@/lib/blog";
import { getLocalizedUrls } from "@/lib/seo";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = fs
    .readdirSync(BLOG_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
    .map((entry) => entry.name.slice(0, -4))
    .filter((slug) => getBlogPostPath(slug))
    .map((slug) => `/blog/${slug}`);
  const pages = ["", "/about", "/projects", "/resume", "/contact", "/blog", ...posts];

  return pages.flatMap((page) => {
    const languages = getLocalizedUrls(page);
    return routing.locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }));
  });
}
