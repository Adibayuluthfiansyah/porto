import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

interface BlogPost {
  slug: string;
  title: string;
  date?: string;
  description: string;
  image: string;
}

interface BlogGridProps {
  posts: BlogPost[];
}

export default function BlogGrid({ posts }: BlogGridProps) {
  const t = useTranslations("blog");

  return (
    <section className="workspace-page">
      <div className="flex flex-col gap-6">
        <header>
          <p className="workspace-kicker mb-2">~ $ ls -la ~/blog</p>
          <h1 className="workspace-heading">{t("heading")}</h1>
        </header>

        {posts.length === 0 ? (
          <p role="status" className="tui-pane p-5 font-mono text-sm text-outline">
            {t("empty")}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {posts.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="tui-pane group flex min-w-0 flex-col transition-colors hover:border-primary"
              >
                <div className="tui-pane-header">
                  <span className="truncate">
                    <span className="tui-pane-index">[{String(idx + 1).padStart(2, "0")}]</span>{" "}
                    <span className="text-on-surface-variant">{post.slug}.mdx</span>
                  </span>
                  {post.date && (
                    <time dateTime={post.date} className="shrink-0 tabular-nums text-outline">
                      {post.date}
                    </time>
                  )}
                </div>
                <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-surface">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex grow flex-col p-4 sm:p-5">
                  <h2 className="mb-2 font-mono text-lg leading-snug font-semibold text-on-surface transition-colors group-hover:text-primary">
                    {post.title}
                  </h2>
                  <p className="mb-4 grow font-sans text-sm leading-6 text-on-surface-variant sm:text-base">
                    {post.description}
                  </p>
                  <span className="flex items-center justify-between border-t border-border/80 pt-3 font-mono text-xs text-primary">
                    <span>{t("readMore")}</span>
                    <span aria-hidden="true">-&gt;</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
