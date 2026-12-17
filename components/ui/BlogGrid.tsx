import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import "@/app/[locale]/blog/notes.css";

interface BlogPost {
  slug: string;
  title: string;
  date?: string;
  description: string;
  image: string;
}

export default function BlogGrid({ posts }: { posts: BlogPost[] }) {
  const t = useTranslations("blog");
  const isId = useLocale() === "id";

  return (
    <div
      className={posts.length ? "notes-edition" : "notes-edition notes-empty"}
    >
      <h1>{t("heading")}</h1>
      {posts.length === 0 ? (
        <>
          <svg
            viewBox="0 0 900 210"
            preserveAspectRatio="none"
            className="notes-flow"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="note-ink">
                <stop stopColor="#256565" />
                <stop offset=".45" stopColor="#75beae" />
                <stop offset="1" stopColor="var(--recon-amber)" />
              </linearGradient>
            </defs>
            {Array.from({ length: 50 }, (_, i) => {
              const bend = i * 0.075;
              return (
                <path pathLength="1"
                  key={i}
                  d={`M0 ${120 + i}
              C180 ${40 + 120 * Math.cos(bend)} 230 ${65 + 120 * Math.sin(bend)} 390 ${75 + i}
              S590 ${195 - i * 4} 720 ${116 - i * 0.7}
              Q815 ${90 + 30 * Math.sin(bend)} 900 102`}
                />
              );
            })}
          </svg>
          <div>
            <p>
              {isId
                ? "Belum ada catatan yang terbit."
                : "I haven’t published any notes yet."}
            </p>
            <Link href="/projects">
              {isId ? "Lihat proyek saya" : "Browse my projects"} ↗
            </Link>
          </div>
        </>
      ) : (
        <ol>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>
                <Image src={post.image} alt="" width={360} height={210} />
                <div>
                  {post.date && <time dateTime={post.date}>{post.date}</time>}
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                  {t("readMore")} →
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
