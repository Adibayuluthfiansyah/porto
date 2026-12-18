import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { PROJECTS } from "@/lib/projects";
import Currents from "./Currents";

export default function DashboardHero() {
  const id = useLocale() === "id";
  const kinds = [
    id ? "CLI keamanan" : "Security CLI",
    "Audio DSP",
    id ? "Bilik foto" : "Photo booth",
    id ? "Arsip digital" : "Digital archive",
    id ? "Aplikasi faktur" : "Invoicing",
  ];
  return (
    <div className="river-map river-home">
      <Currents />
      <div className="river-intro">
        <h1>
          Adibayu <span>Luthfiansyah Setyawan</span>
        </h1>
        <p>
          {id ? "Pengembang full-stack" : "Full-stack developer"}
          <i>Pontianak, Indonesia</i>
        </p>
        <span className="river-specialty">
          {id
            ? "Saya membuat aplikasi web untuk instansi pemerintah dan UMKM."
            : "I build web apps for public agencies and small businesses."}
        </span>
      </div>
      <nav aria-label={id ? "Proyek" : "Projects"}>
        {PROJECTS.map(({ slug }, i) => (
          <Link key={slug} className="outlet" href={`/projects#${slug}`}>
            <strong>
              {["CREED", "RiffKernel", "PoseStrip", "Dinsos", "o7ong"][i]}
            </strong>
            <small>{kinds[i]}</small>
          </Link>
        ))}
      </nav>
      <span className="river-cue">
        {id ? "Pilih proyek" : "Select a project"} · ↑ ↓
      </span>
    </div>
  );
}
