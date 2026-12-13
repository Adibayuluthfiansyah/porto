import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#15170E",
          color: "#EBE7E2",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <main style={{ padding: "2rem", textAlign: "center" }}>
          <p style={{ color: "#F472C1", font: "700 0.8125rem ui-monospace, monospace" }}>
            EXIT 404 · ENOENT
          </p>
          <h1 style={{ fontSize: "2rem", margin: "0.75rem 0", letterSpacing: "-0.03em" }}>
            Page not found.
          </h1>
          <Link
            href="/"
            style={{
              color: "#0C0D08",
              background: "#D9399C",
              padding: "0.625rem 1.25rem",
              display: "inline-block",
              marginTop: "0.75rem",
              textDecoration: "none",
              fontFamily: "ui-monospace, monospace",
              fontWeight: 700,
              fontSize: "0.8125rem",
            }}
          >
            $ cd ~
          </Link>
        </main>
      </body>
    </html>
  );
}
