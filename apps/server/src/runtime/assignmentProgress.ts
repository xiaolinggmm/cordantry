import type { AssignmentProgress, AssignmentResult, DepartmentAssignment, Objective } from "@cordantry/core";

export function projectAssignmentProgress(
  assignment: DepartmentAssignment,
  assignments: DepartmentAssignment[],
  objectives: Objective[],
  results: ReadonlyMap<string, AssignmentResult>,
): AssignmentProgress {
  const objective = objectives.find(({ id }) => id === assignment.objectiveId);
  if (!objective) throw new Error(`Objective ${assignment.objectiveId} was not found for Assignment ${assignment.id}.`);

  const completedIds = new Set(assignments.filter(({ status }) => status === "completed").map(({ id }) => id));
  const waitingForAssignmentIds = assignment.dependsOnAssignmentIds.filter((id) => !completedIds.has(id));
  const downstreamAssignments = assignments
    .filter(({ dependsOnAssignmentIds }) => dependsOnAssignmentIds.includes(assignment.id))
    .sort(compareAssignments)
    .map((item) => ({
      id: item.id,
      title: item.title,
      status: item.status,
      remainingDependencyIds: item.dependsOnAssignmentIds.filter((id) => !completedIds.has(id)),
    }));
  const result = results.get(assignment.id);
  const objectiveNumber = [...objectives].sort((left, right) => left.priority - right.priority || left.id.localeCompare(right.id))
    .findIndex(({ id }) => id === objective.id) + 1;

  return {
    assignmentId: assignment.id,
    position: {
      assignmentNumber: [...assignments].sort(compareAssignments).findIndex(({ id }) => id === assignment.id) + 1,
      objectiveNumber,
      objectiveTitle: objective.title,
    },
    state: {
      status: assignment.status,
      stage: assignment.stage,
      reason: stateReason(assignment, waitingForAssignmentIds),
      waitingForAssignmentIds,
    },
    work: result
      ? { kind: "completed", summary: result.completionSummary }
      : assignment.status === "completed"
        ? { kind: "completed", summary: assignment.expectedOutcome }
        : { kind: workKind(assignment.status), summary: assignment.purpose },
    outputs: result
      ? { kind: "delivered", items: result.deliveredOutputs.map(({ label, summary }) => ({ label, summary })) }
      : { kind: "expected", items: assignment.expectedOutputs.map((label) => ({ label })) },
    impact: {
      kind: assignment.status === "completed" ? "advanced" : waitingForAssignmentIds.length > 0 ? "blocked" : "will_advance",
      objectiveTitle: objective.title,
      downstreamAssignments,
    },
    nextStep: nextStep(assignment, assignments, completedIds, waitingForAssignmentIds),
  };
}

function compareAssignments(left: DepartmentAssignment, right: DepartmentAssignment) {
  return left.order - right.order || left.id.localeCompare(right.id);
}

function stateReason(assignment: DepartmentAssignment, waitingForAssignmentIds: string[]): AssignmentProgress["state"]["reason"] {
  if (assignment.status === "completed") return "completed";
  if (assignment.status === "stopped") return "stopped";
  if (assignment.status === "needs_founder") return "founder_decision";
  if (waitingForAssignmentIds.length > 0) return "dependencies";
  if (assignment.route.kind === "product_direction") return "product_direction";
  if (assignment.status === "in_progress") return "running";
  return "ready";
}

function workKind(status: DepartmentAssignment["status"]): AssignmentProgress["work"]["kind"] {
  if (status === "in_progress" || status === "needs_founder") return "in_progress";
  if (status === "stopped") return "stopped";
  return "planned";
}

function nextStep(
  assignment: DepartmentAssignment,
  assignments: DepartmentAssignment[],
  completedIds: ReadonlySet<string>,
  waitingForAssignmentIds: string[],
): AssignmentProgress["nextStep"] {
  if (assignment.status === "stopped") return { kind: "stopped" };
  if (assignment.status === "needs_founder") return { kind: "founder_decision", assignmentId: assignment.id, title: assignment.title };
  if (waitingForAssignmentIds.length > 0) return { kind: "await_dependencies", waitingForAssignmentIds };
  if (assignment.status !== "completed") {
    if (assignment.route.kind === "product_direction") return { kind: "prepare_product_direction", assignmentId: assignment.id, title: assignment.title };
    return { kind: assignment.status === "in_progress" ? "continue_assignment" : "start_assignment", assignmentId: assignment.id, title: assignment.title };
  }

  const directDependents = [...assignments].sort(compareAssignments).filter((item) => item.dependsOnAssignmentIds.includes(assignment.id));
  const candidate = directDependents.find((item) => {
    if (item.status === "completed" || item.status === "stopped") return false;
    return item.dependsOnAssignmentIds.every((id) => completedIds.has(id));
  });
  if (!candidate) {
    const remainingDependencyIds = [...new Set(directDependents.flatMap((item) => item.dependsOnAssignmentIds.filter((id) => !completedIds.has(id))))];
    if (remainingDependencyIds.length) return { kind: "await_dependencies", waitingForAssignmentIds: remainingDependencyIds };
    const nextIndependent = [...assignments].sort(compareAssignments).find((item) => item.order > assignment.order && !["completed", "stopped"].includes(item.status) && item.dependsOnAssignmentIds.every((id) => completedIds.has(id)));
    if (!nextIndependent) return { kind: "complete" };
    if (nextIndependent.route.kind === "product_direction") return { kind: "prepare_product_direction", assignmentId: nextIndependent.id, title: nextIndependent.title };
    return { kind: nextIndependent.status === "in_progress" ? "continue_assignment" : "start_assignment", assignmentId: nextIndependent.id, title: nextIndependent.title };
  }
  if (candidate.route.kind === "product_direction") return { kind: "prepare_product_direction", assignmentId: candidate.id, title: candidate.title };
  if (candidate.status === "needs_founder") return { kind: "founder_decision", assignmentId: candidate.id, title: candidate.title };
  return { kind: candidate.status === "in_progress" ? "continue_assignment" : "start_assignment", assignmentId: candidate.id, title: candidate.title };
}
