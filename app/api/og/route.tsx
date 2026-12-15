import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const revalidate = 86400;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get("locale") === "id" ? "id" : "en";

  const photoBase64 = await readFile(join(process.cwd(), "public", "hero-og.png"), "base64").then(
    (photo) => `data:image/png;base64,${photo}`,
    () => null,
  );

  const label = locale==="id"?"Pengembang full-stack":"Full-stack developer";
  const tagline =
    locale === "id"
      ? "Pontianak, Indonesia"
      : "Pontianak, Indonesia";

  const image = new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "row",
        background: "#061115",
        color: "#EBE7E2",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          width: "46%",
          height: "100%",
          position: "relative",
          display: "flex",
        }}
      >
        {photoBase64 ? (
          <img
            src={photoBase64}
            alt="Adibayu Luthfiansyah Setyawan"
            width={552}
            height={630}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
              filter: "grayscale(100%)",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "#0b2026",
              display: "flex",
            }}
          />
        )}

        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: "60%",
            height: "100%",
            background: "linear-gradient(to right, transparent, #061115)",
            display: "flex",
          }}
        />

        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: "30%",
            background: "linear-gradient(to bottom, transparent, #061115)",
            display: "flex",
          }}
        />
      </div>

      <div
        style={{
          flex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "52px 52px 52px 32px",
        }}
      >
        <div
          style={{
            fontSize: 14,
            color: "#e1ee98",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            marginBottom: 16,
            display: "flex",
          }}
        >
          {label}
        </div>

        <div
          style={{
            width: 120,
            height: "3px",
            background: "#75c4b3",
            marginBottom: 28,
            display: "flex",
          }}
        />

        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 0.95,
            letterSpacing: "-0.03em",
            color: "#f5f5f5",
            display: "flex",
          }}
        >
          Adibayu
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 0.95,
            letterSpacing: "-0.03em",
            color: "#c4d8d4",
            display: "flex",
          }}
        >
          Luthfiansyah
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 0.95,
            letterSpacing: "-0.03em",
            color: "#f5f5f5",
            marginBottom: 32,
            display: "flex",
          }}
        >
          Setyawan
        </div>

        <div
          style={{
            width: "100%",
            height: "0.5px",
            background: "#2a2a2a",
            marginBottom: 20,
            display: "flex",
          }}
        />

        {/* Tagline */}
        <div
          style={{
            fontSize: 18,
            color: "#9ebbb9",
            lineHeight: 1.4,
            marginBottom: 24,
            display: "flex",
          }}
        >
          {tagline}
        </div>

        <div
          style={{
            fontSize: 14,
            color: "#9ebbb9",
            letterSpacing: "0.08em",
            display: "flex",
          }}
        >
          adibayuluthfiansyah.dev
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );

  return new Response(image.body, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
