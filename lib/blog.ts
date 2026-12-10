import path from "path";

export const BLOG_DIR = path.join(process.cwd(), "app/content/blog");

export function getBlogPostPath(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) return null;

  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
  const relative = path.relative(BLOG_DIR, filePath);

  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return filePath;
}

export function getBlogDate(value: unknown): string | undefined {
  if (value instanceof Date && Number.isFinite(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && Number.isFinite(Date.parse(value))) {
    return value;
  }
}
