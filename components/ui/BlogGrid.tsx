import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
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
  const isId = useLocale() === "id";

  return (
    <div className="editorial-surface min-h-[calc(100dvh-var(--tmux-topbar)-var(--tmux-statusline))]">
      <div className="border-b border-recon-border bg-recon-bg text-recon-fg">
        <div className="workspace-page py-10 sm:py-14">
          <h1 className="workspace-heading text-recon-fg">{t("heading")}</h1>
        </div>
      </div>

      <section className="workspace-page">
        {posts.length === 0 ? (
          <div className="max-w-[58ch] space-y-5">
            <p className="font-mono text-xs text-recon-amber">
              {isId ? "ARSIP KOSONG · 00 CATATAN" : "EMPTY ARCHIVE · 00 NOTES"}
            </p>
            <p className="text-base leading-relaxed text-recon-body">
              {isId
                ? "Belum ada catatan yang dibuka ke publik. Tulisan tentang keamanan web, sistem Rust, dan arsitektur produksi akan muncul di sini saat sudah siap."
                : "No notes are public yet. Write-ups on web security, Rust internals, and production systems will appear here once they are ready."}
            </p>
            <p className="font-mono text-xs text-recon-muted">
              {(isId
                ? ["Riset Keamanan", "Sistem Rust", "Catatan Full-Stack"]
                : ["Security Research", "Rust Systems", "Full-Stack Notes"]
              ).join("  ·  ")}
            </p>
            <div className="pt-2">
              <Link href="/projects" className="terminal-link">
                {isId ? "Lihat proyek dan bukti keamanan" : "Browse projects and security evidence"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-10 sm:grid-cols-2">
            {posts.map((post, idx) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex min-w-0 flex-col border-t border-recon-border pt-5 transition-colors hover:border-recon-amber"
              >
                <div className="mb-3 flex items-center justify-between font-mono text-xs text-recon-muted">
                  <span className="font-semibold text-recon-amber">
                    {String(idx + 1).padStart(2, "0")} · {post.slug}.mdx
                  </span>
                  {post.date && (
                    <time dateTime={post.date} className="tabular-nums">
                      {post.date}
                    </time>
                  )}
                </div>
                <div className="relative mb-4 aspect-[16/10] overflow-hidden bg-recon-surface">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 94vw, 48vw"
                    className="object-cover"
                  />
                </div>
                <h2 className="font-display text-2xl leading-snug font-medium text-recon-fg transition-colors group-hover:text-recon-amber">
                  {post.title}
                </h2>
                <p className="mt-2 mb-4 grow text-sm leading-relaxed text-recon-body sm:text-base">
                  {post.description}
                </p>
                <span className="font-mono text-xs font-semibold text-recon-amber">
                  {t("readMore")}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
