// Runs after "vite build". Writes the home page into dist/index.html and makes dist/404.html.
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import { Trip } from "../public/core/trip.js";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { home, notFound } = await vite.ssrLoadModule("/src/prerender.tsx");
  const file = new URL("../dist/index.html", import.meta.url);
  const html = await readFile(file, "utf8");
  const empty = '<div id="root"></div>';
  if (!html.includes(empty)) throw new Error("dist/index.html has no empty #root to fill");
  await writeFile(file, html.replace(empty, () => `<div id="root">${home(new Trip())}</div>`));

  const css = html.match(/href="\.(\/assets\/[^"]+\.css)"/)?.[1];
  if (!css) throw new Error("dist/index.html has no stylesheet");
  await writeFile(new URL("../dist/404.html", import.meta.url), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Go Once</title><link rel="icon" href="/img/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="${css}"></head><body>${notFound()}</body></html>
`);
} finally {
  await vite.close();
}
