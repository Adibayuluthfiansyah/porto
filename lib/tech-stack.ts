export function techStack(isId: boolean) {
  return [
    {
      label: isId ? "Bahasa pemrograman" : "Languages",
      field: isId ? "bahasa" : "languages",
      value: `Go · TypeScript · Rust (${isId ? "sedang dipelajari" : "learning"})`,
    },
    {
      label: isId ? "Framework & runtime" : "Frameworks & runtime",
      field: "web",
      value: "Next.js · React · Node.js",
    },
    {
      label: isId ? "Database" : "Databases",
      field: "database",
      value: "MySQL · PostgreSQL",
    },
    {
      label: isId ? "Alat" : "Tools",
      field: isId ? "alat" : "tools",
      value: "Linux · Git",
    },
  ];
}
