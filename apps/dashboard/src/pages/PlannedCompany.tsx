import { useState, type ReactNode } from "react";
import { Building2, Check, CircleDot, Crown, FileText, Pause, Play, Send, Settings, Square, Users } from "lucide-react";
import type { CompanyProblem, CompanyStateResponse, DepartmentAssignmentSummary } from "../api/client";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui";
import "../components/ice-mist/ice-mist.css";
import { LanguageSwitch } from "../components/workbench/LanguageSwitch";
import { useLanguage } from "../ui/language";
import "./planned-company.css";

const progress = {
  en: ["Your vision is saved", "Preparing your company plan", "Company plan received", "Plan content confirmed", "Departments and work created", "Company ready"],
  zh: ["已保存你的愿景", "正在制定公司计划", "已收到公司计划", "已确认计划内容", "已建立部门和工作安排", "公司已准备好"],
} as const;
const statusText = {
  en: { waiting: "Waiting for earlier work", ready: "Ready to start", in_progress: "In progress", needs_founder: "Needs your decision", completed: "Completed", stopped: "Stopped", active: "Active", met: "Met" },
  zh: { waiting: "正在等待前一项工作", ready: "可以开始", in_progress: "正在进行", needs_founder: "需要你决定", completed: "已完成", stopped: "已停止", active: "进行中", met: "已达成" },
} as const;
type Location = { page: "ceo" | "status" | "deliverables" | "settings" } | { page: "department"; departmentId: string };
type Props = { state: CompanyStateResponse; busy: boolean; problem?: CompanyProblem | null; onPause(): void; onResume(): void; onStop(): void; onRecheck(): void };

export function PlannedCompany({ state, busy, problem, onPause, onResume, onStop, onRecheck }: Props) {
  const { language } = useLanguage();
  const zh = language === "zh";
  const activeProblem = problem ?? state.problem ?? null;
  if (state.company.status === "creating") return <main className="min-h-screen bg-background p-6 text-foreground"><section className="mx-auto grid max-w-2xl gap-6" aria-live="polite"><header className="flex items-start justify-between gap-4"><div><p className="text-sm text-muted-foreground">Cordantry</p><h1 className="text-3xl font-semibold">{zh ? "正在创建公司" : "Creating your company"}</h1></div><LanguageSwitch /></header><ol className="grid gap-3">{progress[language].map((label, index) => <li key={label} className="rounded-xl border bg-card p-4" aria-current={index === state.lastEventSequence ? "step" : undefined}><span aria-hidden="true">{index < state.lastEventSequence ? "✓" : index === state.lastEventSequence ? "●" : "○"}</span> {label}</li>)}</ol></section></main>;
  if (state.company.status === "creation_failed") {
    const download = activeProblem?.availableActions.find((action): action is { kind: "download_mah"; url: string } => action.kind === "download_mah");
    const copy = problemCopy(activeProblem?.category, zh);
    return <main className="min-h-screen bg-background p-6 text-foreground"><section className="mx-auto grid max-w-2xl gap-5" role="alert"><div className="flex items-start justify-between gap-4"><p className="text-sm text-muted-foreground">Cordantry</p><LanguageSwitch /></div><h1 className="text-3xl font-semibold">{copy.title}</h1><p>{copy.body}</p><div className="flex gap-3">{download && <a href={download.url} target="_blank" rel="noreferrer">{zh ? "下载 MAH" : "Download MAH"}</a>}{activeProblem?.availableActions.some((action) => action.kind !== "download_mah") && <button disabled={busy} onClick={onRecheck}>{copy.action}</button>}</div></section></main>;
  }
  return <Workbench state={state} busy={busy} onPause={onPause} onResume={onResume} onStop={onStop} />;
}

function Workbench({ state, busy, onPause, onResume, onStop }: Pick<Props, "state" | "busy" | "onPause" | "onResume" | "onStop">) {
  const { language } = useLanguage(); const zh = language === "zh";
  const [location, setLocation] = useState<Location>({ page: "ceo" });
  const department = location.page === "department" ? state.departments.find((item) => item.id === location.departmentId) : undefined;
  const title = department?.name ?? (location.page === "status" ? (zh ? "公司状态" : "Company Status") : location.page === "deliverables" ? (zh ? "交付物" : "Deliverables") : location.page === "settings" ? (zh ? "设置" : "Settings") : (zh ? "CEO 办公室" : "CEO Office"));
  const needs = state.assignments.filter((a) => a.status === "needs_founder" && (!department || a.departmentId === department.id));
  return <div className="im-ambient workbench-enter"><div className="im-shell plan-workbench">
    <Rail state={state} location={location} navigate={setLocation} />
    <div className="plan-workbench-body"><header className="plan-workbench-header"><div className="min-w-0"><p className="plan-eyebrow">Cordantry Workbench</p><h1>{title}</h1></div><div className="plan-header-actions"><LanguageSwitch />{state.company.status === "active" && <Button variant="outline" disabled={busy} onClick={onPause}><Pause />{zh ? "暂停" : "Pause"}</Button>}{state.company.status === "paused" && <Button disabled={busy} onClick={onResume}><Play />{zh ? "继续" : "Resume"}</Button>}</div></header>
      <div className="plan-workspace"><main className="plan-main" aria-label={`${title} workspace`}>
        {location.page === "ceo" && <CeoOffice state={state} openDepartment={(id) => setLocation({ page: "department", departmentId: id })} />}
        {department && <DepartmentPage state={state} department={department} />}
        {location.page === "status" && <StatusPage state={state} busy={busy} onPause={onPause} onResume={onResume} />}
        {location.page === "deliverables" && <ResultPage state={state} />}
        {location.page === "settings" && <SettingsPage state={state} busy={busy} onStop={onStop} />}
      </main><NeedsYou assignments={needs} state={state} openDepartment={(id) => setLocation({ page: "department", departmentId: id })} /></div>
    </div></div></div>;
}

function Rail({ state, location, navigate }: { state: CompanyStateResponse; location: Location; navigate(location: Location): void }) {
  const { language } = useLanguage(); const zh = language === "zh";
  const item = (key: string, label: string, icon: ReactNode, next: Location, count = 0) => <button key={key} type="button" className="plan-rail-item" aria-current={sameLocation(location, next) ? "page" : undefined} onClick={() => navigate(next)}>{icon}<span>{label}</span>{count > 0 && <strong>{count}</strong>}</button>;
  return <nav className="plan-rail" aria-label={zh ? "工作台" : "Workbench"}>
    <div className="plan-company">
      <span className="plan-company-mark">{Array.from(state.company.name.trim())[0] || "C"}</span>
      <div><h2>{state.company.name}</h2><CompanyStatus status={state.company.status} /></div>
    </div>
    {item("ceo", zh ? "CEO 办公室" : "CEO Office", <Crown />, { page: "ceo" }, state.assignments.filter((a) => a.status === "needs_founder").length)}
    <p className="plan-rail-label">{zh ? "部门" : "Departments"}</p>
    <div className="plan-departments">
      {state.departments.map((d) => item(d.id, d.name, <Users />, { page: "department", departmentId: d.id }, state.assignments.filter((a) => a.departmentId === d.id && a.status === "needs_founder").length))}
    </div>
    <div className="plan-rail-bottom">
      {item("status", zh ? "公司状态" : "Company Status", <Building2 />, { page: "status" })}
      {item("deliverables", zh ? "交付物" : "Deliverables", <FileText />, { page: "deliverables" })}
      {item("settings", zh ? "设置" : "Settings", <Settings />, { page: "settings" })}
    </div>
  </nav>;
}

function CeoOffice({ state, openDepartment }: { state: CompanyStateResponse; openDepartment(id: string): void }) {
  const { language } = useLanguage(); const zh = language === "zh";
  return <div className="plan-center-page"><section className="plan-vision"><p>{zh ? "创始人愿景" : "Founder Vision"}</p><h2>{state.company.founderVision}</h2></section><Tabs className="plan-tabs" defaultValue="plan"><TabsList aria-label={zh ? "CEO 办公室视图" : "CEO Office views"}><TabsTrigger value="timeline">Timeline</TabsTrigger><TabsTrigger value="plan">Plan</TabsTrigger><TabsTrigger value="outcomes">Outcomes</TabsTrigger></TabsList><TabsContent className="plan-tab-content" value="timeline"><Timeline state={state} openDepartment={openDepartment} /></TabsContent><TabsContent className="plan-tab-content" value="plan"><Plan state={state} openDepartment={openDepartment} /></TabsContent><TabsContent className="plan-tab-content" value="outcomes"><Results state={state} /></TabsContent></Tabs><Composer label={zh ? "给 CEO 办公室留言" : "Message CEO Office"} placeholder={zh ? "告诉 CEO 你想调整什么…" : "Tell the CEO what you want to adjust…"} /></div>;
}

function Plan({ state, openDepartment }: { state: CompanyStateResponse; openDepartment(id: string): void }) {
  const { language } = useLanguage(); const zh = language === "zh";
  return <div className="plan-overview"><section><Heading eyebrow={zh ? "公司目标" : "Company goals"} title={zh ? "愿景将通过这些目标推进" : "How the vision moves forward"} count={state.objectives.length} /><div className="plan-goals">{state.objectives.map((o, i) => <article className="plan-goal" key={o.id}><span>{String(i + 1).padStart(2, "0")}</span><h4>{o.title}</h4><Status status={o.status} /></article>)}</div></section><section><Heading eyebrow={zh ? "部门计划" : "Department plan"} title={zh ? "职责与工作拆分" : "Responsibilities and work split"} count={state.departments.length} /><div className="plan-department-grid">{state.departments.map((d) => { const work = state.assignments.filter((a) => a.departmentId === d.id); return <button type="button" className="plan-department-card" key={d.id} onClick={() => openDepartment(d.id)}><div><Users /><Status status={departmentStatus(work)} /></div><h4>{d.name}</h4><p>{d.responsibility}</p><span>{zh ? `${work.length} 项工作` : `${work.length} assignments`}</span></button>; })}</div></section></div>;
}

function Timeline({ state, openDepartment }: { state: CompanyStateResponse; openDepartment(id: string): void }) { const { language } = useLanguage(); const zh = language === "zh"; return <section className="plan-list"><Heading eyebrow={zh ? "正在发生" : "In motion"} title={zh ? "公司工作的最新状态" : "The latest state of company work"} />{state.assignments.map((a) => <button className="plan-timeline-item" type="button" key={a.id} onClick={() => openDepartment(a.departmentId)}><CircleDot /><div><h4>{a.title}</h4><p>{state.departments.find((d) => d.id === a.departmentId)?.name} · {progressStateText(a, language)}</p><p>{a.progress.work.summary}</p></div></button>)}</section>; }
function Results({ state }: { state: CompanyStateResponse }) { const { language } = useLanguage(); const zh = language === "zh"; const done = state.assignments.filter((a) => a.result); return <section className="plan-list"><Heading eyebrow={zh ? "成果" : "Outcomes"} title={zh ? "已完成并保留的结果" : "Completed results kept for the company"} count={done.length} />{done.length ? done.map((a) => <Assignment key={a.id} assignment={a} all={state.assignments} language={language} />) : <Empty>{zh ? "还没有完成的成果。" : "No outcomes have been completed yet."}</Empty>}</section>; }

function DepartmentPage({ state, department }: { state: CompanyStateResponse; department: CompanyStateResponse["departments"][number] }) { const { language } = useLanguage(); const zh = language === "zh"; const work = state.assignments.filter((a) => a.departmentId === department.id).sort((a, b) => a.order - b.order); return <div className="plan-center-page"><section className="plan-vision"><p>{zh ? "部门职责" : "Responsibility"}</p><h2>{department.responsibility}</h2></section><section className="plan-list"><Heading eyebrow={zh ? "工作安排" : "Assignments"} title={zh ? "当前部门的工作" : "Work owned by this department"} count={work.length} />{work.length ? work.map((a) => <Assignment key={a.id} assignment={a} all={state.assignments} language={language} />) : <Empty>{zh ? "这个部门还没有工作安排。" : "This department has no assignments yet."}</Empty>}</section><Composer label={zh ? `给${department.name}留言` : `Message ${department.name}`} placeholder={zh ? "补充背景或提出新的工作…" : "Add context or suggest new work…"} /></div>; }

function NeedsYou({ assignments, state, openDepartment }: { assignments: DepartmentAssignmentSummary[]; state: CompanyStateResponse; openDepartment(id: string): void }) { const { language } = useLanguage(); const zh = language === "zh"; return <aside className="plan-needs" aria-label={zh ? "需要你处理" : "Needs You"}><Heading eyebrow={zh ? "行动队列" : "Action queue"} title={zh ? "需要你处理" : "Needs You"} count={assignments.length || undefined} />{assignments.length ? <div className="plan-needs-list">{assignments.map((a) => <button type="button" key={a.id} onClick={() => openDepartment(a.departmentId)}><span className="im-tag" data-tone="yourTurn">{zh ? "需要决定" : "Decision"}</span><h3>{a.title}</h3><p>{state.departments.find((d) => d.id === a.departmentId)?.name}</p></button>)}</div> : <Empty>{zh ? "当前没有需要你处理的事项。" : "Nothing needs your attention right now."}</Empty>}</aside>; }

function StatusPage({ state, busy, onPause, onResume }: { state: CompanyStateResponse; busy: boolean; onPause(): void; onResume(): void }) { const { language } = useLanguage(); const zh = language === "zh"; return <section className="plan-list"><Heading eyebrow={zh ? "运营状态" : "Operating state"} title={state.company.name} /><div className="im-reading"><CompanyStatus status={state.company.status} /><p className="mt-4">{state.company.status === "active" ? (zh ? "公司正在推进计划中的工作。" : "The company is moving its planned work forward.") : (zh ? "新工作已暂停，已有结果仍会保留。" : "New work is paused; existing results remain available.")}</p><div className="mt-5">{state.company.status === "active" ? <Button variant="outline" disabled={busy} onClick={onPause}><Pause />{zh ? "暂停公司" : "Pause Company"}</Button> : state.company.status === "paused" ? <Button disabled={busy} onClick={onResume}><Play />{zh ? "继续公司" : "Resume Company"}</Button> : null}</div></div></section>; }
function ResultPage({ state }: { state: CompanyStateResponse }) { const { language } = useLanguage(); const zh = language === "zh"; const done = state.assignments.filter((a) => a.result); return <section className="plan-list"><Heading eyebrow={zh ? "交付物" : "Deliverables"} title={zh ? "各部门完成的结果" : "Results completed by your departments"} count={done.length} />{done.length ? done.map((a) => <Assignment key={a.id} assignment={a} all={state.assignments} language={language} />) : <Empty>{zh ? "工作完成后，交付物会出现在这里。" : "Deliverables will appear here as work completes."}</Empty>}</section>; }
function SettingsPage({ state, busy, onStop }: { state: CompanyStateResponse; busy: boolean; onStop(): void }) { const { language } = useLanguage(); const zh = language === "zh"; return <section className="plan-list"><Heading eyebrow={zh ? "当前公司" : "Current company"} title={state.company.name} /><div className="im-reading"><p className="text-sm text-muted-foreground">{zh ? "界面语言" : "Interface language"}</p><div className="mt-2"><LanguageSwitch /></div></div>{state.company.status !== "stopped" && <div className="im-reading"><h4 className="font-semibold">{zh ? "停止公司" : "Stop company"}</h4><p className="mt-2 text-sm text-muted-foreground">{zh ? "停止后将不再开始新的工作。已有结果仍会保留。" : "No new work starts after stopping. Existing results remain available."}</p><Button className="mt-4" variant="danger" disabled={busy} onClick={onStop}><Square />{zh ? "停止公司" : "Stop Company"}</Button></div>}</section>; }

function Composer({ label, placeholder }: { label: string; placeholder: string }) { const { language } = useLanguage(); return <form className="plan-composer" onSubmit={(e) => e.preventDefault()}><label htmlFor={`composer-${label}`}>{label}</label><div><textarea id={`composer-${label}`} placeholder={placeholder} /><Button type="submit" disabled aria-label={language === "zh" ? "发送" : "Send"}><Send /></Button></div></form>; }
function Assignment({ assignment: a, all, language }: { assignment: DepartmentAssignmentSummary; all: DepartmentAssignmentSummary[]; language: "en" | "zh" }) {
  const zh = language === "zh";
  const progress = a.progress;
  const waitingFor = progress.state.waitingForAssignmentIds.map((id) => all.find((item) => item.id === id)?.title ?? id);
  const downstream = progress.impact.downstreamAssignments.map(({ title }) => title);
  return <article className="plan-assignment" aria-label={a.title}>
    <div className="plan-assignment-title"><div><p>{zh ? `第 ${progress.position.assignmentNumber}/${all.length} 步 · 目标 ${progress.position.objectiveNumber}` : `Step ${progress.position.assignmentNumber} of ${all.length} · Objective ${progress.position.objectiveNumber}`}</p><h4>{a.title}</h4></div><StatusLabel status={progressStateText(a, language)} tone={progressStateTone(a)} /></div>
    <ProgressSection label={zh ? "当前状态" : "Current state"}><p>{progressStateText(a, language)}</p>{waitingFor.length > 0 && <p className="plan-supporting">{zh ? `等待：${waitingFor.join("、")}` : `Waiting for: ${waitingFor.join(", ")}`}</p>}</ProgressSection>
    <ProgressSection label={progress.work.kind === "completed" ? (zh ? "完成了什么" : "What was completed") : (zh ? "这项工作要做什么" : "What this work does")}><p>{progress.work.summary}</p></ProgressSection>
    <ProgressSection label={progress.outputs.kind === "delivered" ? (zh ? "已交付产物" : "Delivered outputs") : (zh ? "预期产物" : "Expected outputs")}><ul>{progress.outputs.items.map((item) => <li key={`${item.label}-${item.summary ?? ""}`}><strong>{item.label}</strong>{item.summary && <span>{item.summary}</span>}</li>)}</ul></ProgressSection>
    <ProgressSection label={zh ? "如何推进计划" : "How it advances the plan"}><p>{progress.impact.kind === "advanced" ? (zh ? `已推进目标：${progress.impact.objectiveTitle}` : `Advanced objective: ${progress.impact.objectiveTitle}`) : progress.impact.kind === "blocked" ? (zh ? `解除依赖后将推进目标：${progress.impact.objectiveTitle}` : `Will advance ${progress.impact.objectiveTitle} after dependencies finish`) : (zh ? `将推进目标：${progress.impact.objectiveTitle}` : `Will advance objective: ${progress.impact.objectiveTitle}`)}</p>{downstream.length > 0 && <p className="plan-supporting">{zh ? `为后续工作解锁：${downstream.join("、")}` : `Unlocks: ${downstream.join(", ")}`}</p>}</ProgressSection>
    <ProgressSection label={zh ? "下一步" : "Next step"}><p>{nextStepText(a, all, language)}</p></ProgressSection>
    {a.result && <details className="plan-result-details"><summary>{zh ? "查看完整结果与限制" : "View full result and limitations"}</summary><div><h5>{zh ? "关键结果" : "Key outcomes"}</h5><ul>{a.result.keyOutcomes.map((item) => <li key={item}>{item}</li>)}</ul>{a.result.limitations.length > 0 && <><h5>{zh ? "限制" : "Limitations"}</h5><ul>{a.result.limitations.map((item) => <li key={item}>{item}</li>)}</ul></>}</div></details>}
  </article>;
}
function ProgressSection({ label, children }: { label: string; children: ReactNode }) { return <section className="plan-progress-section"><h5>{label}</h5>{children}</section>; }
function StatusLabel({ status, tone }: { status: string; tone: string }) { return <span className="im-tag" data-tone={tone}>{status}</span>; }
function progressStateTone(a: DepartmentAssignmentSummary) { return a.progress.state.reason === "completed" ? "success" : a.progress.state.reason === "running" ? "running" : a.progress.state.reason === "founder_decision" ? "yourTurn" : a.progress.state.reason === "stopped" ? "failed" : "queued"; }
function progressStateText(a: DepartmentAssignmentSummary, language: "en" | "zh") { const zh = language === "zh"; const reason = a.progress.state.reason; if (reason === "product_direction") return zh ? "前置工作已完成，可准备产品方向" : "Prerequisites complete; ready to prepare product direction"; if (reason === "dependencies") return zh ? "正在等待前置工作" : "Waiting for prerequisite work"; if (reason === "founder_decision") return zh ? "需要你决定" : "Needs your decision"; if (reason === "running") return zh ? "正在进行" : "In progress"; if (reason === "completed") return zh ? "已完成" : "Completed"; if (reason === "stopped") return zh ? "已停止" : "Stopped"; return zh ? "可以开始" : "Ready to start"; }
function nextStepText(a: DepartmentAssignmentSummary, all: DepartmentAssignmentSummary[], language: "en" | "zh") { const zh = language === "zh"; const next = a.progress.nextStep; if (next.kind === "await_dependencies") { const titles = next.waitingForAssignmentIds.map((id) => all.find((item) => item.id === id)?.title ?? id); return zh ? `等待 ${titles.join("、")} 完成` : `Wait for ${titles.join(", ")} to finish`; } if (next.kind === "prepare_product_direction") return zh ? `准备“${next.title}”` : `Prepare ${next.title}`; if (next.kind === "founder_decision") return zh ? `请你决定“${next.title}”` : `Founder decision on ${next.title}`; if (next.kind === "continue_assignment") return zh ? `继续“${next.title}”` : `Continue ${next.title}`; if (next.kind === "start_assignment") return zh ? `开始“${next.title}”` : `Start ${next.title}`; if (next.kind === "stopped") return zh ? "先处理停止原因" : "Resolve the stop reason"; return zh ? "当前计划已完成" : "The current plan is complete"; }
function Heading({ eyebrow, title, count }: { eyebrow: string; title: string; count?: number }) { return <div className="plan-section-heading"><div><p>{eyebrow}</p><h3>{title}</h3></div>{count !== undefined && <span>{count}</span>}</div>; }
function Empty({ children }: { children: ReactNode }) { return <div className="plan-empty"><Check /><p>{children}</p></div>; }
function CompanyStatus({ status }: { status: string }) { const { language } = useLanguage(); const zh = language === "zh"; return <span className="im-tag" data-tone={status === "active" ? "running" : "queued"}>{status === "active" ? (zh ? "运营中" : "Active") : status === "paused" ? (zh ? "已暂停" : "Paused") : (zh ? "已停止" : "Stopped")}</span>; }
function Status({ status }: { status: string }) { const { language } = useLanguage(); const tone = status === "completed" || status === "met" ? "success" : status === "in_progress" || status === "active" ? "running" : status === "needs_founder" ? "yourTurn" : status === "stopped" ? "failed" : "queued"; return <span className="im-tag" data-tone={tone}>{displayStatus(status, language)}</span>; }
function displayStatus(status: string, language: "en" | "zh") { return statusText[language][status as keyof typeof statusText.en] ?? (language === "zh" ? "等待中" : "Waiting"); }
function departmentStatus(a: DepartmentAssignmentSummary[]) { return a.some((x) => x.status === "needs_founder") ? "needs_founder" : a.some((x) => x.status === "in_progress") ? "in_progress" : a.length && a.every((x) => x.status === "completed") ? "completed" : "ready"; }
function sameLocation(a: Location, b: Location) { return a.page === b.page && (a.page !== "department" || (b.page === "department" && a.departmentId === b.departmentId)); }
function problemCopy(category: CompanyProblem["category"] | undefined, zh: boolean) { if (category === "installation_required") return zh ? { title: "需要安装 MAH", body: "你的愿景已保存。请安装 MAH，然后返回这里重新检查。", action: "重新检查" } : { title: "MAH is required", body: "Your vision is saved. Install MAH, then return here and recheck.", action: "Recheck" }; if (category === "setup_required") return zh ? { title: "请先完成 MAH 设置", body: "你的愿景已保存。完成 MAH 设置后，请重新检查。", action: "重新检查" } : { title: "Finish MAH setup", body: "Your vision is saved. Finish MAH setup, then recheck.", action: "Recheck" }; if (category === "plan_needs_new_attempt") return zh ? { title: "公司计划需要重新制定", body: "现有计划未通过检查。你的愿景已保存，可以开始一次新的规划。", action: "重新制定" } : { title: "The company plan needs a new attempt", body: "The current plan did not pass its checks. Your vision is saved.", action: "Start New Attempt" }; return zh ? { title: "暂时无法完成规划", body: "你的愿景已保存。请稍后再试。", action: "再试一次" } : { title: "Planning is temporarily unavailable", body: "Your vision is saved. Try again later.", action: "Try Again" }; }
