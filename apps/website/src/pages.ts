export const site = new URL("https://xiaolinggmm.github.io/cordantry-site/");
export const githubUrl = "https://github.com/xiaolinggmm/cordantry";
export const downloadUrl = "https://mah.bot/download";

export const pages = {
  home: {
    path: "",
    title: "Cordantry — Local AI agent team management for solo founders",
    description: "Cordantry is an open-source local workbench for solo founders. Track AI agent assignments, blockers, decisions and deliverables. Requires MAH.",
  },
  proposalPilot: {
    path: "case-studies/proposalpilot/",
    title: "Managing AI agents with Cordantry | ProposalPilot case study",
    description: "Follow a solo founder’s AI agent team from research to a working prototype. Watch the demo, see why three draft PDFs failed review and repeat the tests with fictional briefs.",
  },
  faq: {
    path: "faq/",
    title: "Cordantry FAQ — MAH, privacy, licensing and costs",
    description: "Learn why Cordantry requires MAH, what runs locally, which actions start real work, and what to check before using an agent.",
  },
  guide: {
    path: "getting-started/",
    title: "Install Cordantry locally — Getting started with MAH",
    description: "Set up MAH and an agent, install Cordantry from the official GitHub repository, start the local dashboard and try the demo.",
  },
};

export type Page = keyof typeof pages;
