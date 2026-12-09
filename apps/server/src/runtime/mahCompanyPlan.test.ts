import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { MahCommand } from "../adapters/mahCli";
import { createTestRepositories } from "../test/fixtures";
import { createMahCompanyPlanProvider } from "./mahCompanyPlan";

const roots: string[] = [];

afterEach(() => {
  roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true }));
});

const plan = {
  schemaVersion: 2 as const,
  company: { name: "Creator Studio" },
  objectives: [{ id: "objective-1", title: "Launch" }],
  departments: [{ id: "department-1", name: "Product", responsibility: "Deliver" }],
  assignments: [{
    id: "assignment-1",
    departmentId: "department-1",
    objectiveId: "objective-1",
    title: "Build",
    purpose: "Make the first useful capability available",
    expectedOutcome: "Built",
    expectedOutputs: ["Working capability"],
    acceptanceCriteria: ["The capability is verified"],
    dependsOnAssignmentIds: [],
    route: { kind: "ordinary_task" as const, rationale: "Execution" },
    order: 0,
    stage: "research" as const,
  }],
};

describe("MAH company planning reconciliation", () => {
  it("keeps reconciling when an ambiguous submit appears after the first missing readback", async () => {
    const fixture = createFixture();
    let showCount = 0;
    let submitCount = 0;
    const command: MahCommand = async (args) => {
      if (args[1] === "show") {
        showCount += 1;
        return showCount < 3 ? missing() : completed(fixture.taskId);
      }
      if (args[1] === "submit") {
        submitCount += 1;
        return readonlyFailure();
      }
      if (args[1] === "context") return artifact();
      throw new Error(`Unexpected MAH command: ${args.join(" ")}`);
    };

    const result = await createMahCompanyPlanProvider({
      repositories: fixture.repositories,
      mahProjectRoot: fixture.projectRoot,
      command,
      createTaskId: () => fixture.taskId,
      pollMs: 0,
      now: fixture.now,
    })(fixture.input);

    expect(result).toEqual(plan);
    expect(submitCount).toBe(1);
    expect(fixture.repositories.mahCompanyPlanning.get(fixture.companyId)).toMatchObject({
      mahTaskId: fixture.taskId,
      state: "completed",
      submitCount: 1,
    });
    fixture.database.close();
  });

  it("polls the stable task after the single recovery submit remains temporarily missing", async () => {
    const fixture = createFixture();
    let showCount = 0;
    let submitCount = 0;
    const command: MahCommand = async (args) => {
      if (args[1] === "show") {
        showCount += 1;
        return showCount < 5 ? missing() : completed(fixture.taskId);
      }
      if (args[1] === "submit") {
        submitCount += 1;
        return readonlyFailure();
      }
      if (args[1] === "context") return artifact();
      throw new Error(`Unexpected MAH command: ${args.join(" ")}`);
    };

    const result = await createMahCompanyPlanProvider({
      repositories: fixture.repositories,
      mahProjectRoot: fixture.projectRoot,
      command,
      createTaskId: () => fixture.taskId,
      pollMs: 0,
      now: fixture.now,
    })(fixture.input);

    expect(result).toEqual(plan);
    expect(submitCount).toBe(2);
    expect(fixture.repositories.mahCompanyPlanning.get(fixture.companyId)).toMatchObject({
      mahTaskId: fixture.taskId,
      state: "completed",
      submitCount: 2,
    });
    fixture.database.close();
  });

  it("does not resubmit when an accepted task is temporarily missing from readback", async () => {
    const fixture = createFixture();
    let showCount = 0;
    let submitCount = 0;
    const command: MahCommand = async (args) => {
      if (args[1] === "show") {
        showCount += 1;
        return showCount < 4 ? missing() : completed(fixture.taskId);
      }
      if (args[1] === "submit") {
        submitCount += 1;
        return accepted(fixture.taskId);
      }
      if (args[1] === "context") return artifact();
      throw new Error(`Unexpected MAH command: ${args.join(" ")}`);
    };

    await expect(createMahCompanyPlanProvider({
      repositories: fixture.repositories,
      mahProjectRoot: fixture.projectRoot,
      command,
      createTaskId: () => fixture.taskId,
      pollMs: 0,
      now: fixture.now,
    })(fixture.input)).resolves.toEqual(plan);

    expect(submitCount).toBe(1);
    fixture.database.close();
  });

  it("keeps polling when an admitted task has one unavailable readback", async () => {
    const fixture = createFixture();
    let showCount = 0;
    const command: MahCommand = async (args) => {
      if (args[1] === "show") {
        showCount += 1;
        if (showCount === 1) return missing();
        if (showCount === 2) return running(fixture.taskId);
        if (showCount === 3) return unavailable();
        return completed(fixture.taskId);
      }
      if (args[1] === "submit") return accepted(fixture.taskId);
      if (args[1] === "context") return artifact();
      throw new Error(`Unexpected MAH command: ${args.join(" ")}`);
    };

    await expect(createMahCompanyPlanProvider({
      repositories: fixture.repositories,
      mahProjectRoot: fixture.projectRoot,
      command,
      createTaskId: () => fixture.taskId,
      pollMs: 0,
      now: fixture.now,
    })(fixture.input)).resolves.toEqual(plan);

    fixture.database.close();
  });

  it("ends reconciliation at the persisted deadline even before a submit receipt exists", async () => {
    const fixture = createFixture();
    let showCount = 0;
    let nowCount = 0;
    const command: MahCommand = async (args) => {
      if (args[1] === "show") {
        showCount += 1;
        if (showCount === 1) return unavailable();
        throw new Error("Reconciliation polled past its deadline.");
      }
      throw new Error(`Unexpected MAH command: ${args.join(" ")}`);
    };
    const now = () => {
      nowCount += 1;
      return new Date(nowCount <= 2 ? "2026-12-07T00:00:00.000Z" : "2026-12-07T00:20:00.000Z");
    };

    await expect(createMahCompanyPlanProvider({
      repositories: fixture.repositories,
      mahProjectRoot: fixture.projectRoot,
      command,
      createTaskId: () => fixture.taskId,
      pollMs: 0,
      now,
    })(fixture.input)).rejects.toThrow("admission deadline expired");

    expect(showCount).toBe(1);
    fixture.database.close();
  });
});

function createFixture() {
  const projectRoot = mkdtempSync(join(tmpdir(), "cordantry-mah-planning-"));
  roots.push(projectRoot);
  const { database, repositories } = createTestRepositories();
  const companyId = "company-1";
  const taskId = "planning-task-1";
  const timestamp = "2026-12-07T00:00:00.000Z";
  repositories.createCompany({
    id: companyId,
    name: "Creator Studio",
    founderVision: "Build a useful product",
    status: "creating",
    creationIdempotencyKey: "creation-1",
    creationInput: { companyName: "Creator Studio", founderVision: "Build a useful product" },
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  return {
    database,
    repositories,
    companyId,
    taskId,
    projectRoot,
    now: () => new Date(timestamp),
    input: { companyId, companyName: "Creator Studio", founderVision: "Build a useful product", projectRoot },
  };
}

function missing() {
  return { exitCode: 1, stdout: JSON.stringify({ ok: false, error: { code: "task_not_found" } }), stderr: "" };
}

function completed(taskId: string) {
  return { exitCode: 0, stdout: JSON.stringify({ ok: true, task: { task_id: taskId, status: "completed" } }), stderr: "" };
}

function running(taskId: string) {
  return { exitCode: 0, stdout: JSON.stringify({ ok: true, task: { task_id: taskId, status: "running" } }), stderr: "" };
}

function accepted(taskId: string) {
  return { exitCode: 0, stdout: JSON.stringify({ task_id: taskId }), stderr: "" };
}

function unavailable() {
  return { exitCode: 1, stdout: "", stderr: "MAH Task status response is temporarily unavailable." };
}

function readonlyFailure() {
  return {
    exitCode: 1,
    stdout: JSON.stringify({ error: { code: "task_submit_failed", message: "attempt to write a readonly database" } }),
    stderr: "",
  };
}

function artifact() {
  return { exitCode: 0, stdout: JSON.stringify({ content: JSON.stringify(plan) }), stderr: "" };
}
