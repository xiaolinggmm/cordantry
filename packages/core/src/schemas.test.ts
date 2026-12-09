import { describe, expect, it } from "vitest";
import { assignmentResultSchema, companyPlanSchema } from "./schemas";

describe("MAH boundary contracts", () => {
  it("requires every planned Assignment to carry the six-question card inputs", () => {
    const assignment = {
      id: "a", departmentId: "d", objectiveId: "o", title: "Work",
      purpose: "Learn whether the customer problem is real.",
      expectedOutcome: "A decision supported by evidence.",
      expectedOutputs: ["Research decision"], acceptanceCriteria: ["Evidence supports the conclusion"],
      dependsOnAssignmentIds: [], route: { kind: "ordinary_task", rationale: "Research" }, order: 0, stage: "research",
    };
    const plan = {
      schemaVersion: 2, company: { name: "Company" }, objectives: [{ id: "o", title: "Objective" }],
      departments: [{ id: "d", name: "Department", responsibility: "Deliver" }], assignments: [assignment],
    };

    expect(companyPlanSchema.safeParse(plan).success).toBe(true);
    expect(companyPlanSchema.safeParse({ ...plan, assignments: [{ ...assignment, expectedOutputs: undefined }] }).success).toBe(false);
    expect(companyPlanSchema.safeParse({ ...plan, assignments: [{ ...assignment, acceptanceCriteria: [] }] }).success).toBe(false);
  });

  it("applies the same contract outside the current product test domain", () => {
    const operationsPlan = {
      schemaVersion: 2,
      company: { name: "Neighborhood Pantry" },
      objectives: [{ id: "o", title: "Reduce stockouts" }],
      departments: [{ id: "d", name: "Operations", responsibility: "Keep essential goods available" }],
      assignments: [{
        id: "a", departmentId: "d", objectiveId: "o", title: "Audit replenishment gaps",
        purpose: "Find where current reorder decisions fail",
        expectedOutcome: "A prioritized replenishment fix",
        expectedOutputs: ["Stockout baseline", "Reorder recommendation"],
        acceptanceCriteria: ["Four weeks of inventory records are covered"],
        dependsOnAssignmentIds: [], route: { kind: "ordinary_task", rationale: "Operational analysis" }, order: 0, stage: "research",
      }],
    };

    expect(companyPlanSchema.safeParse(operationsPlan).success).toBe(true);
  });

  it("rejects Agent routing fields in a company plan", () => {
    const plan = {
      schemaVersion: 2, company: { name: "Company" }, objectives: [{ id: "o", title: "Objective" }],
      departments: [{ id: "d", name: "Department", responsibility: "Deliver" }],
      assignments: [{ id: "a", departmentId: "d", objectiveId: "o", title: "Work", purpose: "Deliver the result", expectedOutcome: "Done", expectedOutputs: ["Result"], acceptanceCriteria: ["Result is usable"], dependsOnAssignmentIds: [], route: { kind: "ordinary_task", rationale: "Work" }, order: 0, stage: "research", assigneeAgentId: "codex" }],
    };
    expect(companyPlanSchema.safeParse(plan).success).toBe(false);
  });

  it("requires a display-ready Result and rejects the superseded free-text contract", () => {
    const result = {
      schemaVersion: 2, kind: "assignment_result", assignmentId: "a",
      completionSummary: "Validated the customer problem and selected one priority.",
      deliveredOutputs: [{ label: "Research decision", summary: "One priority with evidence boundaries.", artifactReferences: [] }],
      keyOutcomes: ["The priority is supported directionally but still needs customer validation."],
      limitations: ["No willingness-to-pay evidence yet."], handoffFacts: [],
      recommendedFollowUp: "Test the priority with real customer work.",
      judgment: { decision: "accepted", rationale: "Valid", satisfiedObligations: [], unsatisfiedObligations: [], evidenceReferences: [], agentId: "codex", modelId: "gpt" },
    };
    expect(assignmentResultSchema.safeParse(result).success).toBe(true);
    expect(assignmentResultSchema.safeParse({ ...result, resultSummary: "Legacy duplicate" }).success).toBe(false);
    expect(assignmentResultSchema.safeParse({ ...result, judgment: { ...result.judgment, agentId: "codex", modelId: "gpt", evidenceReferences: ["/tmp/evidence.txt"] } }).success).toBe(false);
  });
});
