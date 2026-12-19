/**
 * Build small card thumbnails for the portfolio grid.
 *
 * The CDN originals run from 20 KB to 2.3 MB (9.6 MB for the whole page, measured
 * 2026-12-18) for a card that displays at about 378x213. This writes a 760x428 WebP per
 * project and src/data/portfolio-thumbs.json, which maps each original URL to its small
 * copy. The CDN files stay untouched: their keys are cached as immutable for a year.
 *
 * Runs as part of `npm run sync:portfolio`. On its own: npx tsx scripts/optimize-thumbnails.ts
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { getProjectDetailOverride } from "../src/data/projectDetails";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const OUT_DIR = join(PUBLIC, "images/portfolio/thumbs");
const MANIFEST = join(ROOT, "src/data/portfolio-thumbs.json");

interface Project {
  name: string;
  priority: number;
  thumbnail: string | null;
  slides?: { src: string }[];
}

const { projects } = JSON.parse(
  readFileSync(join(ROOT, "src/data/projects.generated.json"), "utf-8"),
) as { projects: Project[] };
const previous: Record<string, string> = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, "utf-8"))
  : {};

async function load(source: string): Promise<Buffer> {
  if (source.startsWith("/")) return readFileSync(join(PUBLIC, source));
  const res = await fetch(source, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

mkdirSync(OUT_DIR, { recursive: true });
const manifest: Record<string, string> = {};
const failures: string[] = [];
let before = 0;
let after = 0;

for (const project of projects.filter((p) => p.priority < 99)) {
  // Same order the portfolio pages use to pick a card image.
  const source =
    getProjectDetailOverride(project.name)?.thumbnail ||
    project.thumbnail ||
    project.slides?.[0]?.src;
  if (!source || source.endsWith(".svg")) continue;
  try {
    const input = await load(source);
    const output = await sharp(input)
      .resize(760, 428, { fit: "cover", position: "centre" })
      .webp({ quality: 80 })
      .toBuffer();
    const file = `${project.name}-thumb.webp`;
    writeFileSync(join(OUT_DIR, file), output);
    const version = createHash("sha256").update(output).digest("hex").slice(0, 8);
    manifest[source] = `/images/portfolio/thumbs/${file}?v=${version}`;
    before += input.length;
    after += output.length;
  } catch (error) {
    failures.push(`${project.name}: ${(error as Error).message}`);
    if (previous[source]) manifest[source] = previous[source];
  }
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
const kb = (n: number) => Math.round(n / 1024);
console.log(`${Object.keys(manifest).length} thumbnails: ${kb(before)} KB -> ${kb(after)} KB`);
if (failures.length > 0) {
  console.error(`Failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
