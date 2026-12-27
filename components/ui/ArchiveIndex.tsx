import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";

export interface BlogPost {
  slug: string;
  title: string;
  topic?: string;
  date?: string;
  description: string;
}

export default function ArchiveIndex({ posts }: { posts: BlogPost[] }) {
  const locale = useLocale();
  const format = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    dateStyle: "medium", timeZone: "UTC",
  });

  return (
    <ol id="notes" className="archive-list" aria-label={locale === "id" ? "Daftar catatan" : "Notes"}>
      {posts.map((post, index) => (
        <li key={post.slug} id={"note-" + post.slug}>
          <Link href={"/blog/" + post.slug} prefetch={false}>
            <span className="slug" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h2>{post.title}</h2>
            <div>
              {post.topic && <span className="note-topic">{post.topic}</span>}
              {post.date && <time dateTime={post.date}>{format.format(new Date(post.date))}</time>}
              {post.description && <p>{post.description}</p>}
            </div>
            <span aria-hidden="true">↗</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
