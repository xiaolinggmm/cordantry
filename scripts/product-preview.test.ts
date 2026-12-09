import { describe, expect, it } from "vitest";

import { createProductPreviewPlan } from "./product-preview";

describe("createProductPreviewPlan", () => {
  it("starts the local API and opens the product dashboard through its proxy", () => {
    const plan = createProductPreviewPlan("/project/cordantry", "/project/mah");

    expect(plan.runtime).toEqual({
      command: "pnpm",
      args: ["--filter", "@cordantry/cli", "start"],
      cwd: "/project/cordantry",
      env: {
        CORDANTRY_PORT: "8787",
        INIT_CWD: "/project/cordantry",
        CORDANTRY_MAH_PROJECT_ROOT: "/project/mah",
      },
    });
    expect(plan.dashboard).toEqual({
      command: "pnpm",
      args: [
        "--filter",
        "@cordantry/dashboard",
        "dev",
        "--host",
        "127.0.0.1",
        "--port",
        "5173",
        "--open",
      ],
      cwd: "/project/cordantry",
      env: {
        CORDANTRY_API_PROXY: "http://127.0.0.1:8787",
      },
    });
  });

  it("refuses to open a product preview without an explicit MAH project root", async () => {
    const { requireMahProjectRoot } = await import("./product-preview");

    expect(() => requireMahProjectRoot({})).toThrow(
      "Set CORDANTRY_MAH_PROJECT_ROOT before running pnpm preview:product.",
    );
    expect(requireMahProjectRoot({ CORDANTRY_MAH_PROJECT_ROOT: " /project/mah " })).toBe("/project/mah");
  });
});
