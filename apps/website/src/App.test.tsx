// @vitest-environment jsdom
import "./test/setup";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("Cordantry landing page", () => {
  it("frames the visitor as the founder and links to the product", () => {
    const { container } = render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Run a company of AI agents." })).toBeVisible();
    expect(screen.getByText(/open-source local workbench for solo founders/)).toHaveTextContent(
      "It requires MAH to plan work, select agents and run tasks.",
    );
    expect(screen.getByRole("link", { name: "Get started with Cordantry" })).toHaveAttribute("href", "/getting-started/");
    expect(screen.getAllByRole("link", { name: "View on GitHub" })).not.toHaveLength(0);
    for (const link of screen.getAllByRole("link", { name: "View on GitHub" })) {
      expect(link).toHaveAttribute("href", "https://github.com/xiaolinggmm/cordantry");
    }
    expect(container).not.toHaveTextContent("Auto-Crop");
  });

  it("shows the company loop as one low-effort illustration instead of feature tabs", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "One direction. A company in motion." })).toBeVisible();
    const illustration = screen.getByRole("img", { name: "Cordantry operating loop" });
    expect(within(illustration).getByText("Founder direction")).toBeVisible();
    expect(within(illustration).getByText("Company operating")).toBeVisible();
    expect(within(illustration).getByText("CEO Agent")).toBeVisible();
    for (const role of ["Founder", "Company lead", "Research", "Product", "Build"]) {
      expect(within(illustration).getByRole("img", { name: `${role} avatar` })).toBeVisible();
    }
    for (const abbreviation of ["F", "CEO", "R", "P", "B"]) {
      expect(within(illustration).queryByText(abbreviation, { exact: true })).not.toBeInTheDocument();
    }
    expect(within(illustration).getAllByLabelText("Codex Agent")).not.toHaveLength(0);
    expect(within(illustration).getAllByLabelText("Claude Code Agent")).not.toHaveLength(0);
    expect(within(illustration).getAllByLabelText("Antigravity Agent")).not.toHaveLength(0);
    expect(within(illustration).queryByText("Codex")).not.toBeInTheDocument();
    expect(within(illustration).queryByText("Claude Code")).not.toBeInTheDocument();
    expect(within(illustration).getByText("Needs you")).toBeVisible();
    expect(within(illustration).getByText("Outcome")).toBeVisible();
    expect(within(illustration).queryByRole("tab")).not.toBeInTheDocument();
    expect(within(illustration).queryByRole("button")).not.toBeInTheDocument();
  });

  it("explains founder control as one continuous operating sequence", () => {
    render(<App />);

    expect(screen.getByText("MAH runs the tasks. Cordantry shows what needs your decision.")).toBeVisible();
    const loop = screen.getByRole("img", { name: "Founder control loop" });
    expect(within(loop).getByText("Founder")).toBeVisible();
    expect(within(loop).getByRole("img", { name: "Founder" })).toBeVisible();
    expect(within(loop).getByRole("img", { name: "CEO Agent" })).toBeVisible();
    expect(within(loop).getByText("Your direction")).toBeVisible();
    expect(within(loop).getByText("Company running")).toBeVisible();
    expect(within(loop).getByText("Needs your judgment")).toBeVisible();
    expect(within(loop).getByText("Founder report ready")).toBeVisible();
    expect(screen.queryByText("Grant sensitive permissions")).not.toBeInTheDocument();
    expect(loop.querySelectorAll("[data-phase]")).toHaveLength(0);
    expect(loop.querySelector(".send-orb")).toBeInTheDocument();
    expect(loop.querySelectorAll(".agent-arrival")).toHaveLength(4);
    expect(Array.from(loop.querySelectorAll(".agent-role")).map((role) => role.textContent)).toEqual(["CEO", "Research", "Product", "Build"]);
    expect(loop.querySelector(".permission-moment")).toBeInTheDocument();
    expect(loop.querySelector(".ceo-result")).toBeInTheDocument();
    expect(loop.querySelector(".control-tracks")).not.toBeInTheDocument();
  });

  it("links to permanent documentation under the GitHub Pages base", () => {
    render(<App base="/cordantry-site/" />);
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/cordantry-site/faq/");
    for (const link of screen.getAllByRole("link", { name: /^Get started/ })) {
      expect(link).toHaveAttribute("href", "/cordantry-site/getting-started/");
    }
  });

  it("publishes product facts even before a visitor expands an answer", () => {
    const { container } = render(<App page="faq" />);
    expect(container.querySelectorAll("details")).toHaveLength(7);
    expect(container).toHaveTextContent("Cordantry requires MAH");
    expect(container).toHaveTextContent("may send task content to external services");
    expect(container).toHaveTextContent("Create Company starts real work");
    expect(container).toHaveTextContent("MIT license");
    expect(container).toHaveTextContent("at least one supported agent");
  });

  it("guides visitors from MAH setup to the source checkout and a safe first demo", () => {
    const { container } = render(<App page="guide" />);
    expect(screen.getByRole("link", { name: "Download and install MAH" })).toHaveAttribute("href", "https://mah.bot/download");
    expect(container).toHaveTextContent("git clone https://github.com/xiaolinggmm/cordantry.git");
    expect(container).toHaveTextContent("CORDANTRY_MAH_PROJECT_ROOT=");
    expect(container).toHaveTextContent("pnpm preview:product");
    expect(container).toHaveTextContent("runs no tasks");
    expect(container).toHaveTextContent("Create Company starts real work");
  });

  it("uses a compact visual to explain local control", () => {
    render(<App />);

    const visual = screen.getByRole("img", { name: "Local control flow" });
    expect(within(visual).getByText("Your project")).toBeVisible();
    expect(within(visual).getByText("Permission gate")).toBeVisible();
    expect(within(visual).getByText("Accepted proof")).toBeVisible();
    expect(screen.queryByText(/Your work stays on your machine/)).not.toBeInTheDocument();
  });
});
