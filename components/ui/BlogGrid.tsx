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
    <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
      <div className="border-b border-dark-border bg-ink text-white-wash">
        <div className="mx-auto max-w-[72rem] px-[clamp(1.125rem,3.5vw,2.75rem)] py-10 sm:py-14">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dark-border pb-3 font-mono text-xs text-muted-olive">
            <span>
              ~ $ ls ~/blog
            </span>
          </div>
          <h1 className="workspace-heading text-white-wash">{t("heading")}</h1>
        </div>
      </div>

      <section className="workspace-page">
        {posts.length === 0 ? (
          <p className="flex items-center gap-2 font-mono text-sm text-reading">
            <span aria-hidden="true" className="terminal-caret inline-block h-3 w-1.5 bg-pink-dark" />
            {t("empty")}
          </p>
        ) : (
          <div className="grid gap-10 sm:grid-cols-2">
            {posts.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex min-w-0 flex-col border-t border-dark-border pt-5 transition-colors hover:border-pink"
              >
                <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted-olive-dark">
                  <span className="font-bold text-pink-light">
                    {String(idx + 1).padStart(2, "0")} · {post.slug}.mdx
                  </span>
                  {post.date && (
                    <time dateTime={post.date} className="tabular-nums">
                      {post.date}
                    </time>
                  )}
                </div>
                <div className="relative mb-4 aspect-[16/10] overflow-hidden bg-ink">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 94vw, 48vw"
                    className="object-cover"
                  />
                </div>
                <h2 className="font-display text-2xl leading-snug font-bold text-white-wash transition-colors group-hover:text-pink-dark">
                  {post.title}
                </h2>
                <p className="mt-2 mb-4 grow font-sans text-sm leading-relaxed text-reading sm:text-base">
                  {post.description}
                </p>
                <span className="font-mono text-xs font-bold text-pink-light">
                  {t("readMore")} -&gt;
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
