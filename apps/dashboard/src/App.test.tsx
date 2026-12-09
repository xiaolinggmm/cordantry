// @vitest-environment jsdom
import "./test/setup";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import App from "./App";
import { CompanyProblemError, type ApiClient, type CompanyCreationReceipt, type CompanyProblem, type CompanyStateResponse } from "./api/client";

it("creates a company from Founder Vision without asking for an Agent or execution mode", async () => {
  const state = companyState();
  const client = mockClient(state);
  const user = userEvent.setup();
  render(<App apiClient={client} />);

  await user.click(await screen.findByRole("button", { name: "Create directly" }));
  await user.type(await screen.findByLabelText("Company name"), "Creator Studio");
  await user.type(await screen.findByLabelText("Founder vision"), "Help creators crop video faster.");
  await user.click(screen.getByRole("button", { name: "Create Company" }));

  expect(client.createCompany).toHaveBeenCalledWith(expect.objectContaining({ companyName: "Creator Studio", founderVision: "Help creators crop video faster." }));
  expect(screen.queryByText(/Codex|Claude|execution mode/i)).not.toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "Creator Studio" })).toBeInTheDocument();
});

it("reuses one onboarding idempotency key after a failed request and remount", async () => {
  const state = companyState();
  const client = mockClient(state);
  vi.mocked(client.createCompany).mockRejectedValue(new Error("Network unavailable"));
  const user = userEvent.setup();
  const firstRender = render(<App apiClient={client} />);

  await user.click(await screen.findByRole("button", { name: "Create directly" }));
  await user.type(await screen.findByLabelText("Company name"), "Creator Studio");
  await user.type(await screen.findByLabelText("Founder vision"), "Help creators crop video faster.");
  await user.click(screen.getByRole("button", { name: "Create Company" }));
  await screen.findByRole("alert");
  const firstKey = vi.mocked(client.createCompany).mock.calls[0]?.[0].creationIdempotencyKey;

  firstRender.unmount();
  render(<App apiClient={client} />);
  await user.click(await screen.findByRole("button", { name: "Create Company" }));

  expect(client.createCompany).toHaveBeenCalledTimes(2);
  const secondKey = vi.mocked(client.createCompany).mock.calls[1]?.[0].creationIdempotencyKey;
  expect(firstKey).toMatch(/[0-9a-f-]{36}/);
  expect(secondKey).toBe(firstKey);
});

it("opens the saved Company recovery view when creation returns a Company Problem", async () => {
  const problem: CompanyProblem = { schemaVersion: 1, kind: "company_problem", category: "installation_required", message: "Cordantry needs MAH.", availableActions: [{ kind: "recheck" }] };
  const base = companyState();
  const failed = { ...base, company: { ...base.company, status: "creation_failed" as const }, problem };
  const client = mockClient(failed);
  vi.mocked(client.createCompany).mockRejectedValue(new CompanyProblemError(problem, failed.company));
  const user = userEvent.setup();
  render(<App apiClient={client} />);

  await user.click(await screen.findByRole("button", { name: "Create directly" }));
  await user.type(await screen.findByLabelText("Company name"), "Creator Studio");
  await user.type(await screen.findByLabelText("Founder vision"), "Help creators crop video faster.");
  await user.click(screen.getByRole("button", { name: "Create Company" }));

  expect(await screen.findByRole("heading", { name: "MAH is required" })).toBeInTheDocument();
  expect(client.getCompanyState).toHaveBeenCalledWith(failed.company.id);
  expect(screen.queryByRole("button", { name: "Create Company" })).not.toBeInTheDocument();
});

it("discards a stale selected Company and returns to fresh onboarding", async () => {
  const state = companyState();
  const client = mockClient(state);
  localStorage.setItem("cordantry.currentCompanyId", "deleted_company");
  vi.mocked(client.listCompanies).mockResolvedValue({ companies: [] });
  vi.mocked(client.getCompanyState).mockRejectedValue(new Error("Company not found."));

  render(<App apiClient={client} />);

  expect(await screen.findByRole("button", { name: "Create directly" })).toBeInTheDocument();
  expect(client.getCompanyState).not.toHaveBeenCalled();
  expect(localStorage.getItem("cordantry.currentCompanyId")).toBeNull();
  expect(screen.queryByText("Company not found.")).not.toBeInTheDocument();
});

it("opens a planned company in the three-column Workbench on the Plan tab", async () => {
  const state = companyState();
  localStorage.setItem("cordantry.currentCompanyId", state.company.id);
  render(<App apiClient={mockClient(state)} />);

  expect(await screen.findByRole("navigation", { name: "Workbench" })).toBeInTheDocument();
  expect(screen.getByRole("main", { name: "CEO Office workspace" })).toBeInTheDocument();
  expect(screen.getByRole("complementary", { name: "Needs You" })).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "Plan" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByText("Help creators.")).toBeInTheDocument();
});

it("keeps each department on its own page instead of stacking departments", async () => {
  const state = companyState();
  localStorage.setItem("cordantry.currentCompanyId", state.company.id);
  const user = userEvent.setup();
  render(<App apiClient={mockClient(state)} />);

  await user.click(await screen.findByRole("button", { name: "Research" }));
  expect(screen.getByRole("main", { name: "Research workspace" })).toHaveTextContent("Interview creators");
  expect(screen.queryByRole("article", { name: "Build prototype" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Product" }));
  expect(screen.getByRole("main", { name: "Product workspace" })).toHaveTextContent("Build prototype");
  expect(screen.queryByRole("article", { name: "Interview creators" })).not.toBeInTheDocument();
});

it("answers the six progress questions on every Assignment card", async () => {
  const state = companyState();
  localStorage.setItem("cordantry.currentCompanyId", state.company.id);
  const user = userEvent.setup();
  render(<App apiClient={mockClient(state)} />);

  await user.click(await screen.findByRole("button", { name: "Research" }));
  const card = screen.getByRole("article", { name: "Interview creators" });
  expect(card).toHaveTextContent("Step 1 of 2");
  expect(card).toHaveTextContent("Ready to start");
  expect(card).toHaveTextContent("What this work does");
  expect(card).toHaveTextContent("Learn which creator problem is most urgent.");
  expect(card).toHaveTextContent("Expected outputs");
  expect(card).toHaveTextContent("Interview evidence");
  expect(card).toHaveTextContent("How it advances the plan");
  expect(card).toHaveTextContent("Validate demand");
  expect(card).toHaveTextContent("Next step");
  expect(card).toHaveTextContent("Start Interview creators");
});

function mockClient(state: CompanyStateResponse): ApiClient {
  const receipt: CompanyCreationReceipt = { schemaVersion: 1, kind: "company_creation_receipt", company: state.company, createdAt: state.company.createdAt };
  return {
    listCompanies: vi.fn(async () => ({ companies: localStorage.getItem("cordantry.currentCompanyId") === state.company.id ? [state.company] : [] })),
    createCompany: vi.fn(async () => receipt),
    retryCompanyCreation: vi.fn(async () => receipt),
    getCompanyState: vi.fn(async () => state),
    pauseCompany: vi.fn(async () => ({ ...state, company: { ...state.company, status: "paused" as const } })),
    resumeCompany: vi.fn(async () => state),
    stopCompany: vi.fn(async () => ({ ...state, company: { ...state.company, status: "stopped" as const } })),
    subscribeEvents: vi.fn(() => () => undefined),
  };
}

function companyState(): CompanyStateResponse {
  const at = "2026-11-12T00:00:00.000Z";
  return {
    schemaVersion: 2, kind: "company_state", lastEventSequence: 6,
    company: { id: "company_1", name: "Creator Studio", founderVision: "Help creators.", status: "active", createdAt: at, updatedAt: at },
    problem: null,
    objectives: [{ id: "objective_1", title: "Validate demand", status: "active", priority: 0 }],
    departments: [
      { id: "department_1", name: "Research", responsibility: "Learn what creators need." },
      { id: "department_2", name: "Product", responsibility: "Turn validated needs into a product." },
    ],
    assignments: [
      { id: "assignment_1", departmentId: "department_1", objectiveId: "objective_1", title: "Interview creators", purpose: "Learn which creator problem is most urgent.", expectedOutcome: "Ranked problems.", expectedOutputs: ["Interview evidence", "Ranked problems"], acceptanceCriteria: ["Relevant creators were interviewed"], dependsOnAssignmentIds: [], route: { kind: "ordinary_task", rationale: "Business research." }, order: 0, stage: "research", status: "ready", result: null, progress: { assignmentId: "assignment_1", position: { assignmentNumber: 1, objectiveNumber: 1, objectiveTitle: "Validate demand" }, state: { status: "ready", stage: "research", reason: "ready", waitingForAssignmentIds: [] }, work: { kind: "planned", summary: "Learn which creator problem is most urgent." }, outputs: { kind: "expected", items: [{ label: "Interview evidence" }, { label: "Ranked problems" }] }, impact: { kind: "will_advance", objectiveTitle: "Validate demand", downstreamAssignments: [{ id: "assignment_2", title: "Build prototype", status: "waiting", remainingDependencyIds: ["assignment_1"] }] }, nextStep: { kind: "start_assignment", assignmentId: "assignment_1", title: "Interview creators" } } },
      { id: "assignment_2", departmentId: "department_2", objectiveId: "objective_1", title: "Build prototype", purpose: "Turn validated needs into a testable workflow.", expectedOutcome: "A testable workflow.", expectedOutputs: ["Prototype"], acceptanceCriteria: ["The workflow is testable"], dependsOnAssignmentIds: ["assignment_1"], route: { kind: "ordinary_task", rationale: "Product validation." }, order: 1, stage: "delivery", status: "waiting", result: null, progress: { assignmentId: "assignment_2", position: { assignmentNumber: 2, objectiveNumber: 1, objectiveTitle: "Validate demand" }, state: { status: "waiting", stage: "delivery", reason: "dependencies", waitingForAssignmentIds: ["assignment_1"] }, work: { kind: "planned", summary: "Turn validated needs into a testable workflow." }, outputs: { kind: "expected", items: [{ label: "Prototype" }] }, impact: { kind: "blocked", objectiveTitle: "Validate demand", downstreamAssignments: [] }, nextStep: { kind: "await_dependencies", waitingForAssignmentIds: ["assignment_1"] } } },
    ],
  };
}
