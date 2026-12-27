export const demoFile = "demo.rs";
export const demoCommit = "9f2a1c0";
export const demoOutput = "key=****";
export const demo = ["fn main() {", `    println!("${demoOutput}");`, "}"] as const;

export const chapters = [
  { anchor: "creed", slug: "creed", image: 0, size: [1184, 740] },
  { anchor: "riffkernel", slug: "riffkernel", image: 0, size: [1672, 941] },
  { anchor: "posestrip", slug: "posestrip", image: 1, size: [1184, 740] },
  { anchor: "dinsos", slug: "dinsos-kubu-raya", image: 1, size: [1884, 850] },
  { anchor: "o7ong", slug: "o7ong-invoicing", image: 2, size: [1860, 838] },
] as const;
