// @vitest-environment node
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { expect, it } from "vitest";

it("builds self-contained document bodies under the GitHub Pages path", async () => {
  const result = await build({
    root: fileURLToPath(new URL("../", import.meta.url)),
    build: { write: false },
    logLevel: "silent",
  });
  if (!("output" in result)) throw new Error("Expected a single website build");
  const read = (file: string) => {
    const asset = result.output.find(item => item.fileName === file);
    if (asset?.type !== "asset") throw new Error(`Missing ${file}`);
    return String(asset.source);
  };

  const sitemap = read("sitemap.xml");
  const titles = new Set<string>();
  for (const [path, fact] of [
    ["", "open-source local workbench for solo founders"],
    ["faq/", "may send task content to external services"],
    ["getting-started/", "pnpm preview:product"],
    ["case-studies/proposalpilot/", "None passed every check."],
  ]) {
    const html = read(path + "index.html");
    const canonical = "https://xiaolinggmm.github.io/cordantry-site/" + path;
    expect(sitemap).toContain(`<loc>${canonical}</loc>`);
    expect(html).toContain(`rel="canonical" href="${canonical}"`);
    expect(html).toMatch(/<title>[^<]+<\/title>/);
    titles.add(html.match(/<title>([^<]+)/)![1]);
    expect(html).toContain('name="description"');
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html.split("<body>")[1]).toContain(fact);
    expect(html).toContain('href="/cordantry-site/faq/"');
    expect(html).toContain('href="/cordantry-site/getting-started/"');
    expect(html).toContain('href="https://github.com/xiaolinggmm/cordantry"');
    expect(html).toMatch(/href="\/cordantry-site\/assets\/[^"]+\.css"/);
    expect(html.match(/<script\b/g)).toHaveLength(1);
    expect(html).toMatch(/<script type="module"[^>]+src="\/cordantry-site\/assets\/[^"]+\.js"/);
    expect(html).not.toContain("googletagmanager.com");
    expect(html).toContain('id="analytics-choice"');
    expect(html.match(/data-command=/g)?.length ?? 0).toBe(path === "getting-started/" ? 2 : 0);
  }
  expect(titles.size).toBe(4);
  const study = "/cordantry-site/case-studies/proposalpilot/";
  for (const path of ["index.html", "getting-started/index.html"]) {
    expect(read(path)).toContain(`href="${study}"`);
  }
  const article = read("case-studies/proposalpilot/index.html");
  expect(article).toContain('href="https://www.youtube.com/watch?v=N9xZOEFDvpw"');
  expect(article).toContain('data-youtube="N9xZOEFDvpw"');
  expect(article).toContain('href="https://github.com/xiaolinggmm/cordantry/tree/main/docs/tutorials/proposalpilot"');
  expect(article).not.toContain("<iframe");
  expect(article).toContain("Limit revisions to two consolidated rounds");
  expect(article).toContain("Acceptance checklist");
  for (const file of ["test-kit.txt", "reprints.json", "results.csv", "timeline.png", "video.jpg"]) {
    expect(article).toContain(study + file);
  }
});
