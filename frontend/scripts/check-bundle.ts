import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

type ManifestChunk = {
  file: string;
  isEntry?: boolean;
  imports?: string[];
  css?: string[];
};

const LIMITS = { js: 200_000, css: 30_000 };
const dist = new URL("../dist/", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("manifest.json", dist), "utf8")) as Record<
  string,
  ManifestChunk
>;

function gzipSize(file: string): number {
  return gzipSync(readFileSync(new URL(file, dist))).length;
}

function collect(key: string, seen: Set<string>): void {
  if (seen.has(key)) {
    return;
  }
  seen.add(key);
  for (const imported of manifest[key]?.imports ?? []) {
    collect(imported, seen);
  }
}

const chunks = new Set<string>();
for (const [key, chunk] of Object.entries(manifest)) {
  if (chunk.isEntry) {
    collect(key, chunks);
  }
}

const jsFiles = [...chunks].map((key) => manifest[key]?.file ?? "");
const cssFiles = [...new Set([...chunks].flatMap((key) => manifest[key]?.css ?? []))];

const totals = {
  js: jsFiles.reduce((sum, file) => sum + gzipSize(file), 0),
  css: cssFiles.reduce((sum, file) => sum + gzipSize(file), 0),
};

let failed = false;
for (const kind of ["js", "css"] as const) {
  const kb = (totals[kind] / 1000).toFixed(1);
  const limit = (LIMITS[kind] / 1000).toFixed(0);
  const over = totals[kind] > LIMITS[kind];
  failed ||= over;
  console.log(
    `${kind.toUpperCase()} entry: ${kb} kB gzip (limit ${limit} kB)${over ? " OVER" : ""}`,
  );
}

process.exitCode = failed ? 1 : 0;
