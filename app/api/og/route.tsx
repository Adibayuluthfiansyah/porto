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

  const mark = await readFile(join(process.cwd(), "public", "icon-192.png"), "base64");
  const label = locale === "id" ? "Pengembang full-stack" : "Full-stack developer";
  const tagline = "Pontianak, Indonesia";

  const image = new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "row",
        background: "#070807",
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
              background: "#110908",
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
            background: "linear-gradient(to right, transparent, #070807)",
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
            background: "linear-gradient(to bottom, transparent, #070807)",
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
            color: "#ff7864",
            alignItems: "center",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            marginBottom: 16,
            display: "flex",
          }}
        >
          <img src={`data:image/png;base64,${mark}`} width={42} height={42} alt="" style={{ marginRight: 16 }} />
          MORN1NGST4R · {label}
        </div>

        <div
          style={{
            width: 120,
            height: "3px",
            background: "#ff604c",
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
            color: "#e9e6db",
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
            color: "#cfcbc0",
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
            color: "#cfcbc0",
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
