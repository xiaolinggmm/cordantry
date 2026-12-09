import { describe, expect, it } from "vitest";
import type { AssignmentResult, DepartmentAssignment, Objective } from "@cordantry/core";
import { projectAssignmentProgress } from "./assignmentProgress";

const objective: Objective = {
  id: "objective-1",
  companyId: "company-1",
  title: "Validate demand",
  status: "active",
  priority: 0,
};

function assignment(overrides: Partial<DepartmentAssignment> = {}): DepartmentAssignment {
  return {
    id: "assignment-1",
    companyId: "company-1",
    departmentId: "department-1",
    objectiveId: objective.id,
    title: "Interview customers",
    purpose: "Learn whether the problem is urgent enough to pay for",
    expectedOutcome: "A supported demand decision",
    expectedOutputs: ["Interview evidence", "Demand conclusion"],
    acceptanceCriteria: ["Five relevant interviews are recorded"],
    dependsOnAssignmentIds: [],
    route: { kind: "ordinary_task", rationale: "Research work" },
    order: 0,
    stage: "research",
    status: "ready",
    directionKey: null,
    ...overrides,
  };
}

const result: AssignmentResult = {
  schemaVersion: 2,
  kind: "assignment_result",
  assignmentId: "assignment-1",
  completionSummary: "Interviewed five buyers and confirmed the problem is urgent.",
  deliveredOutputs: [{ label: "Interview evidence", summary: "Five interview records", artifactReferences: [] }],
  keyOutcomes: ["Four of five buyers currently pay for a workaround"],
  limitations: ["Only one buyer segment was sampled"],
  handoffFacts: [{ key: "confirmedSegment", value: "Independent studios" }],
  recommendedFollowUp: "Test the offer with independent studios.",
  judgment: { decision: "accepted", rationale: "The evidence supports completion", satisfiedObligations: ["Interview evidence"], unsatisfiedObligations: [], agentId: "agent-1", modelId: "model-1", evidenceReferences: [] },
};

describe("assignment progress projection", () => {
  it("answers all six questions for planned work", () => {
    const projected = projectAssignmentProgress(assignment(), [assignment()], [objective], new Map());

    expect(projected).toMatchObject({
      position: { assignmentNumber: 1, objectiveNumber: 1, objectiveTitle: "Validate demand" },
      state: { status: "ready", reason: "ready", waitingForAssignmentIds: [] },
      work: { kind: "planned", summary: "Learn whether the problem is urgent enough to pay for" },
      outputs: { kind: "expected", items: [{ label: "Interview evidence" }, { label: "Demand conclusion" }] },
      impact: { kind: "will_advance", objectiveTitle: "Validate demand" },
      nextStep: { kind: "start_assignment", assignmentId: "assignment-1", title: "Interview customers" },
    });
  });

  it("uses accepted outputs and the actual dependency graph for completed work", () => {
    const completed = assignment({ status: "completed" });
    const downstream = assignment({
      id: "assignment-2", title: "Test the offer", purpose: "Measure willingness to pay",
      order: 1, status: "waiting", dependsOnAssignmentIds: [completed.id],
    });
    const projected = projectAssignmentProgress(completed, [completed, downstream], [objective], new Map([[completed.id, result]]));

    expect(projected.work).toEqual({ kind: "completed", summary: result.completionSummary });
    expect(projected.outputs).toMatchObject({ kind: "delivered", items: [{ label: "Interview evidence", summary: "Five interview records" }] });
    expect(projected.impact).toMatchObject({
      kind: "advanced",
      downstreamAssignments: [{ id: downstream.id, title: downstream.title, status: "waiting", remainingDependencyIds: [] }],
    });
    expect(projected.nextStep).toEqual({ kind: "start_assignment", assignmentId: downstream.id, title: downstream.title });
    expect(projected.nextStep).not.toMatchObject({ title: result.recommendedFollowUp });
  });

  it("reports product direction as ready when all prerequisites are complete", () => {
    const completed = assignment({ status: "completed" });
    const direction = assignment({
      id: "direction-1", title: "Choose product direction", purpose: "Turn evidence into a decision",
      order: 1, stage: "direction_preparation", status: "waiting", dependsOnAssignmentIds: [completed.id],
      route: { kind: "product_direction", rationale: "Founder decision" },
    });

    const projected = projectAssignmentProgress(direction, [completed, direction], [objective], new Map([[completed.id, result]]));

    expect(projected.state).toMatchObject({ reason: "product_direction", waitingForAssignmentIds: [] });
    expect(projected.nextStep).toEqual({ kind: "prepare_product_direction", assignmentId: direction.id, title: direction.title });
  });

  it("does not call a branch complete while its downstream work still has another prerequisite", () => {
    const completed = assignment({ status: "completed" });
    const other = assignment({ id: "assignment-2", title: "Measure retention", order: 1, status: "in_progress" });
    const downstream = assignment({ id: "assignment-3", title: "Choose direction", order: 2, status: "waiting", dependsOnAssignmentIds: [completed.id, other.id], route: { kind: "product_direction", rationale: "Decision" } });

    const projected = projectAssignmentProgress(completed, [completed, other, downstream], [objective], new Map([[completed.id, result]]));

    expect(projected.nextStep).toEqual({ kind: "await_dependencies", waitingForAssignmentIds: [other.id] });
  });

  it("keeps a migrated completed Assignment readable when no v2 Result is available", () => {
    const completed = assignment({ status: "completed" });

    const projected = projectAssignmentProgress(completed, [completed], [objective], new Map());

    expect(projected.work).toEqual({ kind: "completed", summary: completed.expectedOutcome });
    expect(projected.outputs).toMatchObject({ kind: "expected", items: [{ label: "Interview evidence" }, { label: "Demand conclusion" }] });
  });
});
