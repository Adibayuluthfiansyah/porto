import { getTranslations, setRequestLocale } from "next-intl/server";
import IdeShell from "@/components/ide/IdeShell";
import ProjectsExhibition, {
  type ExhibitionProject,
} from "@/components/recon/ProjectsExhibition";
import { PROJECTS } from "@/lib/projects";
import "./exhibit.css";
import { SITE_URL } from "@/lib/seo";

interface RawProjectItem {
  id: string;
  title: string;
  type: string;
  summary: string;
  takeaway: string;
  description: string;
  techStack: string[];
  imageAlts?: string[];
}

interface CertificateItem {
  id: string;
  title: string;
  description: string;
  url?: string;
  image?: string;
  imageAlt?: string;
}

function projectNotes(isId: boolean) {
  return {
    creed: {
      title: isId ? "Di berkas atau di riwayat?" : "Working copy or history?",
      detail: isId
        ? "Bandingkan dua temuan dalam simulasi ini. Di .env.example, kunci masih ada di baris 14. Pilih demo.rs untuk melihat jejak baris 02 dari Beranda di revisi 9f2a1c0."
        : "Compare two simulated findings. In .env.example, the key is still on line 14. Select demo.rs to trace the missing line 02 from the homepage back to revision 9f2a1c0.",
      note: { href: "/blog/line-02", label: isId ? "Kisah baris 02" : "The story of line 02" },
    },
    riffkernel: {
      title: isId ? "Satu nada, dua warna" : "One note, two tones",
      detail: isId
        ? "Putar nada lalu matikan Overdrive. Di simulasi Web Audio ini, grafik menunjukkan dua siklus nada A. Perhatikan bentuk gelombang dan dengarkan warna bunyinya saat efek dan batas filter berubah. Nada dasarnya tetap 110 Hz."
        : "Play the tone and switch off Overdrive. This Web Audio demo shows two cycles of an A note. Watch the waveform and listen as the effect and filter cutoff change. The pitch stays at 110 Hz.",
      note: { href: "/blog/riffkernel", label: isId ? "Cara kerja senar virtual" : "How the virtual strings work" },
    },
    posestrip: {
      title: isId ? "Satu strip dari dua sumber" : "One strip, two sources",
      detail: isId
        ? "Satu slot bisa berisi foto lama, satu lagi hasil kamera. Di layar kamera yang saya buat, pengguna bisa memeriksa urutan foto sambil memotret, sebelum beralih ke pemilih bingkai."
        : "An old photo can fill one slot and a new shot the next. On the camera screen I built, people can check the sequence as they shoot, before moving on to choose a frame.",
    },
    "project-2": {
      title: isId ? "Suratnya sudah masuk?" : "Was the letter filed?",
      detail: isId
        ? "Di dasbor, staf bisa memeriksa status surat. Di log aktivitas, mereka bisa melihat kapan surat diunggah. Ikuti satu surat contoh sampai bisa dibuka kembali."
        : "Staff check the dashboard to see whether a letter was filed and the activity log to find out when. Follow a sample letter from upload to retrieval.",
    },
    "project-3": {
      title: isId ? "Kapan tagihan dianggap lunas?" : "When is an invoice paid?",
      detail: isId
        ? "Klien menerima PDF sebelum uang masuk. Di dasbor yang saya buat, pekerja lepas bisa memantau pembayaran. Coba ikuti perubahan sisa tagihan saat Midtrans memberi konfirmasi."
        : "A client can receive a PDF before the money arrives. I built the dashboard where freelancers track payments. Watch the balance change when Midtrans confirms the payment.",
    },
  };
}

export default async function Project({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isId = locale === "id";
  const [t, tc] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "projects.certificates" }),
  ]);

  const film = await getTranslations({ locale, namespace: "afterimage" });
  const rawItems = t.raw("items") as RawProjectItem[];
  const notes = projectNotes(isId);
  const projects: ExhibitionProject[] = PROJECTS.flatMap((listing) => {
    const item = rawItems.find((entry) => entry.id === listing.id);
    if (!item) return [];
    const order = listing.id === "posestrip" || listing.id === "project-3"
      ? [1, 2, 0]
      : listing.images.map((_, i) => i);
    return [
      {
        id: item.id,
        slug: listing.slug,
        title: item.title,
        type: isId ? listing.statusId : listing.statusEn,
        summary: film.has("exhibition."+item.id) ? film("exhibition."+item.id) : item.summary,
        takeaway: item.takeaway,
        description: item.description,
        proof: notes[listing.id],
        techStack: item.techStack,
        images: order.map(i => listing.images[i]),
        imageAlts: order.map(i => item.imageAlts?.[i] ?? item.title),
        url: listing.url,
        actionLabel: t(listing.action),
      },
    ];
  });

  const certificates: CertificateItem[] = tc.raw("items");

  const pageUrl = `${SITE_URL}/${locale}/projects`;
  const projectDirectory = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: pageUrl,
    name: `${t("heading1")} ${t("heading2")}`,
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: `${pageUrl}#${project.slug}`,
      })),
    },
  };

  return (
    <IdeShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectDirectory).replace(/</g, "\\u003c"),
        }}
      />
      <ProjectsExhibition controls={film.raw("controls")} projects={projects} certificates={certificates} isId={isId} />
    </IdeShell>
  );
}
