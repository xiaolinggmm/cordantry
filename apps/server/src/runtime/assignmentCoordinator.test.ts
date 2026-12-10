import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MahCommand } from "../adapters/mahCli";
import { assignment, createTestRepositories, seedOrganization } from "../test/fixtures";
import { runAssignmentCoordinatorOnce } from "./assignmentCoordinator";

const roots: string[] = [];
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));

describe("Assignment coordinator", () => {
  it("delegates only through MAH and persists the selected Agent/model judgment", async () => {
    const { database, repositories } = createTestRepositories();
    seedOrganization(repositories);
    repositories.createDepartmentAssignment(assignment());
    const root = mkdtempSync(join(tmpdir(), "cordantry-assignment-")); roots.push(root);
    let submitted = false;
    const result = {
      schemaVersion: 2, kind: "assignment_result", assignmentId: "assignment-1", completionSummary: "Implemented and verified the change.",
      deliveredOutputs: [{ label: "Working change", summary: "The requested behavior works.", artifactReferences: ["artifacts/evidence.txt"] }],
      keyOutcomes: ["The behavior was verified"], limitations: [], handoffFacts: [{ key: "status", value: "ready" }], recommendedFollowUp: "Continue",
      judgment: { decision: "accepted", rationale: "Meets the outcome", satisfiedObligations: ["Implemented"], unsatisfiedObligations: [], evidenceReferences: ["artifacts/evidence.txt"], agentId: "codex-agent", modelId: "gpt-codex" },
    };
    const command = vi.fn<MahCommand>(async (args) => {
      if (args[0] === "task" && args[1] === "submit") { submitted = true; return { exitCode: 0, stdout: JSON.stringify({ task_id: "mah-task-1" }), stderr: "" }; }
      if (args[0] === "task" && args[1] === "show") return submitted
        ? { exitCode: 0, stdout: JSON.stringify({ ok: true, task: { task_id: "mah-task-1", status: "completed" } }), stderr: "" }
        : { exitCode: 1, stdout: JSON.stringify({ error: { code: "task_not_found" } }), stderr: "" };
      if (args.includes("artifacts/assignment-result.json")) return { exitCode: 0, stdout: JSON.stringify({ content: JSON.stringify(result) }), stderr: "" };
      if (args.includes("artifacts/evidence.txt")) return { exitCode: 0, stdout: JSON.stringify({ content: "evidence" }), stderr: "" };
      return { exitCode: 1, stdout: "", stderr: "unexpected command" };
    });
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: root, mahProjectRoot: "/mah-project", command, createTaskId: () => "mah-task-1" });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("completed");
    expect(repositories.assignmentExecution.getResult("assignment-1")?.result.judgment).toMatchObject({ agentId: "codex-agent", modelId: "gpt-codex" });
    expect(command.mock.calls.some(([args]) => args.slice(0, 2).join(" ") === "task submit")).toBe(true);
    database.close();
  });

  it("stops after MAH commits a terminal failure instead of invoking a direct executor", async () => {
    const { database, repositories } = createTestRepositories();
    seedOrganization(repositories);
    repositories.createDepartmentAssignment(assignment({ status: "in_progress" }));
    repositories.assignmentExecution.saveBinding({ assignmentId: "assignment-1", companyId: "company-1", mahTaskId: "mah-task-1", projectRoot: "/mah-project", requestDigest: "digest", state: "admitted", submitCount: 1, taskNotFoundCount: 0, reconciliationDeadline: "2026-01-01T00:00:00.000Z", detail: "running", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
    const command = vi.fn<MahCommand>(async () => ({
      exitCode: 0,
      stdout: JSON.stringify({
        ok: true,
        task: { task_id: "mah-task-1", status: "failed", last_request_id: "request-1" },
        terminalCommit: { request_id: "request-1", decision: "committed" },
      }),
      stderr: "",
    }));
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("stopped");
    expect(command).toHaveBeenCalledTimes(1);
    database.close();
  });

  it("does not resubmit completed work while its Result is pending readback", async () => {
    const { database, repositories } = createTestRepositories();
    seedOrganization(repositories);
    repositories.createDepartmentAssignment(assignment({ status: "in_progress" }));
    repositories.assignmentExecution.saveBinding({ assignmentId: "assignment-1", companyId: "company-1", mahTaskId: "mah-task-1", projectRoot: "/mah-project", requestDigest: "digest", state: "result_pending", submitCount: 1, taskNotFoundCount: 0, reconciliationDeadline: "2030-01-01T00:00:00.000Z", detail: "Waiting for the completed Assignment result to become readable.", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
    const command = vi.fn<MahCommand>(async () => ({ exitCode: 1, stdout: JSON.stringify({ error: { code: "task_not_found" } }), stderr: "" }));

    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command });
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command });

    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("in_progress");
    expect(repositories.assignmentExecution.getBinding("assignment-1")?.state).toBe("result_pending");
    expect(command.mock.calls.some(([args]) => args[1] === "submit")).toBe(false);
    database.close();
  });

  it("keeps an Assignment running while MAH recovers from a rate limit", async () => {
    const { database, repositories } = createTestRepositories();
    seedOrganization(repositories);
    repositories.createDepartmentAssignment(assignment({ status: "in_progress" }));
    repositories.assignmentExecution.saveBinding({ assignmentId: "assignment-1", companyId: "company-1", mahTaskId: "mah-task-1", projectRoot: "/mah-project", requestDigest: "digest", state: "admitted", submitCount: 1, taskNotFoundCount: 0, reconciliationDeadline: "2030-01-01T00:00:00.000Z", detail: "running", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
    const result = {
      schemaVersion: 2, kind: "assignment_result", assignmentId: "assignment-1", completionSummary: "Implemented and verified the change.",
      deliveredOutputs: [{ label: "Working change", summary: "The requested behavior works.", artifactReferences: [] }],
      keyOutcomes: ["The behavior was verified"], limitations: [], handoffFacts: [], recommendedFollowUp: "Continue",
      judgment: { decision: "accepted", rationale: "Meets the outcome", satisfiedObligations: [], unsatisfiedObligations: [], evidenceReferences: [], agentId: "codex-agent", modelId: "gpt-codex" },
    };
    let observation = "recovering" as "recovering" | "running" | "completed";
    const command = vi.fn<MahCommand>(async (args) => {
      if (args[1] === "show") {
        if (observation === "recovering") return {
          exitCode: 0,
          stdout: JSON.stringify({
            ok: true,
            task: { task_id: "mah-task-1", status: "failed", active_request_id: "request-1", last_request_id: "request-1" },
            terminalCommit: { request_id: "request-1", decision: "unreadable" },
          }),
          stderr: "",
        };
        return {
          exitCode: 0,
          stdout: JSON.stringify({
            ok: true,
            task: { task_id: "mah-task-1", status: observation, active_request_id: observation === "completed" ? null : "request-1", last_request_id: "request-1" },
          }),
          stderr: "",
        };
      }
      return { exitCode: 0, stdout: JSON.stringify({ content: JSON.stringify(result) }), stderr: "" };
    });

    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("in_progress");
    expect(repositories.assignmentExecution.getBinding("assignment-1")?.detail).toMatch(/recover/i);

    observation = "running";
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("in_progress");

    observation = "completed";
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("completed");
    database.close();
  });

  it("reconciles a completed MAH Task until its canonical Result becomes readable", async () => {
    const { database, repositories } = createTestRepositories();
    seedOrganization(repositories);
    repositories.createDepartmentAssignment(assignment({ status: "in_progress" }));
    repositories.assignmentExecution.saveBinding({ assignmentId: "assignment-1", companyId: "company-1", mahTaskId: "mah-task-1", projectRoot: "/mah-project", requestDigest: "digest", state: "admitted", submitCount: 1, taskNotFoundCount: 0, reconciliationDeadline: "2026-01-01T00:00:00.000Z", detail: "running", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
    let readable = false;
    const result = {
      schemaVersion: 2, kind: "assignment_result", assignmentId: "assignment-1", completionSummary: "Implemented and verified the change.",
      deliveredOutputs: [{ label: "Working change", summary: "The requested behavior works.", artifactReferences: [] }],
      keyOutcomes: ["The behavior was verified"], limitations: [], handoffFacts: [], recommendedFollowUp: "Continue",
      judgment: { decision: "accepted", rationale: "Meets the outcome", satisfiedObligations: [], unsatisfiedObligations: [], evidenceReferences: [], agentId: "codex-agent", modelId: "gpt-codex" },
    };
    const command = vi.fn<MahCommand>(async (args) => {
      if (args[1] === "show") return { exitCode: 0, stdout: JSON.stringify({ ok: true, task: { task_id: "mah-task-1", status: "completed" } }), stderr: "" };
      return readable
        ? { exitCode: 0, stdout: JSON.stringify({ content: JSON.stringify(result) }), stderr: "" }
        : { exitCode: 0, stdout: JSON.stringify({ content: null }), stderr: "" };
    });

    const now = () => new Date("2026-12-10T08:00:00.000Z");
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command, now });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("in_progress");
    expect(repositories.assignmentExecution.getBinding("assignment-1")?.detail).toMatch(/become readable/);

    readable = true;
    await runAssignmentCoordinatorOnce({ repositories, cordantryProjectRoot: "/project", mahProjectRoot: "/mah-project", command, now });
    expect(repositories.listDepartmentAssignments("company-1")[0].status).toBe("completed");
    database.close();
  });
});
