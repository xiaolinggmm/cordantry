import { readFileSync } from "node:fs";
import { URL } from "node:url";
import { pages } from "./pages";

// Render the exact downloadable test material into the static page at build time.
const path = `../public/${pages.proposalPilot.path}test-kit.txt`;
const kit = readFileSync(new URL(path, import.meta.url), "utf8");
const [briefs, checklist] = kit.trim().split("\n\nAcceptance checklist\n\n");
export const inputs = briefs.split(/\n\n(?=[^\n]+ · )/);
export const checks = checklist.split("\n").map(line => line.replace("[ ] ", ""));
