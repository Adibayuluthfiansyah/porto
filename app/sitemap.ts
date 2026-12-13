import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getBlogSlugs } from "@/lib/blog";
import { getLocalizedUrls } from "@/lib/seo";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getBlogSlugs().map((slug) => `/blog/${slug}`);
  const pages = ["", "/about", "/projects", "/resume", "/contact"];
  if (posts.length) pages.push("/blog", ...posts);

  return pages.flatMap((page) => {
    const languages = getLocalizedUrls(page);
    return routing.locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }));
  });
}
