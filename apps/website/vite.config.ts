import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { defineConfig, type Plugin, type UserConfig } from "vite";
import App from "./src/App";
import { pages, site, type Page } from "./src/pages";

const routes = Object.keys(pages) as Page[];

function renderPage(template: string, page: Page, base: string) {
  const { title, description, path } = pages[page];
  const head = renderToStaticMarkup(createElement("title", null, title))
    + renderToStaticMarkup(createElement("meta", { name: "description", content: description }))
    + renderToStaticMarkup(createElement("link", { rel: "canonical", href: new URL(path, site).href }));
  const body = renderToStaticMarkup(createElement(App, { page, base }));
  return template.replace("</head>", () => head + "</head>").replace("</body>", () => body + "</body>");
}

function staticPages(): Plugin {
  return {
    name: "cordantry-static-pages",
    // Vite serves the same HTML template for each directory in development.
    transformIndexHtml(html, context) {
      if (!context.server) return html;
      const path = (context.originalUrl ?? context.path).split("?")[0].replace(/index\.html$/, "");
      const page = routes.find(key => path === "/" + pages[key].path) ?? "home";
      return renderPage(html, page, "/");
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        // Use the built template so every page shares Vite's fingerprinted stylesheet.
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          this.error("Missing website HTML template");
        }
        const template = index.source;
        for (const page of routes) {
          const source = renderPage(template, page, site.pathname);
          if (page === "home") index.source = source;
          else this.emitFile({ type: "asset", fileName: pages[page].path + "index.html", source });
        }
        const urls = routes.map(key => `<url><loc>${new URL(pages[key].path, site)}</loc></url>`);
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
        });
      },
    },
  };
}

export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? site.pathname : "/",
  plugins: [react(), staticPages()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
} as UserConfig & { test: { environment: string; setupFiles: string } }));
