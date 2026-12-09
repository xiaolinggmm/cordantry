import { afterEach, expect, it, vi } from "vitest";
import { CompanyProblemError, createApiClient } from "./client";

afterEach(() => vi.unstubAllGlobals());

it("retains the saved Company identity on a Company Problem response", async () => {
  const company = {
    id: "company_1", name: "Creator Studio", founderVision: "Help creators.", status: "creation_failed" as const,
    createdAt: "2026-12-09T00:00:00.000Z", updatedAt: "2026-12-09T00:00:00.000Z",
  };
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
    schemaVersion: 1,
    kind: "company_problem",
    category: "installation_required",
    message: "Cordantry needs MAH.",
    availableActions: [{ kind: "recheck" }],
    company,
  }), { status: 503, headers: { "content-type": "application/json" } })));

  const error = await createApiClient().createCompany({ companyName: "Creator Studio", founderVision: "Help creators." }).catch((cause) => cause);

  expect(error).toBeInstanceOf(CompanyProblemError);
  expect((error as CompanyProblemError).company).toEqual(company);
});
