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
          background: "#15181d",
          color: "#f2f1eb",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main style={{ padding: "2rem", textAlign: "center" }}>
          <p style={{ color: "#f6a9a1", font: "0.8125rem ui-monospace, monospace" }}>
            ERROR 404
          </p>
          <h1 style={{ fontSize: "1.5rem", margin: "0.5rem 0" }}>Page not found.</h1>
          <Link href="/" style={{ color: "#a6e6ce" }}>
            Back to homepage
          </Link>
        </main>
      </body>
    </html>
  );
}
