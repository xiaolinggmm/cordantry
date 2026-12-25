import { ArrowRight, Play } from "lucide-react";
import { githubUrl } from "./pages";
import { inputs, checks } from "./proposalPilotInputs";

const videoId = "N9xZOEFDvpw";
const watch = `https://www.youtube.com/watch?v=${videoId}`;

const sections = [
  ["workflow", "Follow the work"],
  ["choice", "Founder decision"],
  ["conflict", "The missed conflict"],
  ["results", "Test results"],
  ["decision", "What remained open"],
  ["repeat", "Try the experiment"],
];

function Results({ study }: { study: string }) {
  const headers = ["Fictional brief", "Expected behavior", "Observed after review", "Why it failed"];
  const rows = [
    ["Juniper Soap", "Keep two offers distinct. Split the $2,200 base fee equally.", "Two $1,100 payments. The $3,000 alternative stayed optional.", "Fee label stayed reviewed after an edit."],
    ["Harbor Studio", "Flag conflicts in timing, website scope and revisions.", "Only timing triggered a comparison. The reviewer kept the other disputes open.", "Two missed conflicts and a stale fee label."],
    ["Meadow Workshop", "Keep an unknown budget and delivery date open.", "Both stayed open. A proposed $650.01 fee split into $325.00 and $325.01.", "Stale fee label and split PDF terms."],
  ];
  return (
    <>
      <table>
        <caption>ProposalPilot results by fictional brief</caption>
        <thead><tr>{headers.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cells.map((cell, i) => <td key={i} data-label={headers[i + 1]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="case-files">
        <a download href={study + "results.csv"}>Results table (CSV)</a> · <a download href={study + "reprints.json"}>Reprint checks (JSON)</a>
      </p>
    </>
  );
}

export function ProposalPilot({ study, guide, faq }: { study: string; guide: string; faq: string }) {
  return (
    <main className="study">
      <article>
        <div className="study-intro">
          <p className="case-tag"><strong>ProposalPilot</strong> / Case study · Dec 21–22, 2026</p>
          <h1>How we managed an <span>AI agent team</span> with Cordantry</h1>
          <p className="case-lead">We used Cordantry and MAH to build ProposalPilot, a local app that turns client notes into draft proposals. With manual review, all three fictional briefs produced PDFs. <strong>None passed every check.</strong> One client asked for two rounds of revisions and unlimited revisions in the same note. The app missed the conflict.</p>
          <div className="case-metrics">
            <a href="#decision"><strong>10 <small>of 11</small></strong>Assignments complete</a>
            <a href="#results"><strong>3 <small>of 3</small></strong>Draft PDFs after review</a>
            <a href="#conflict"><strong>0 <small>of 3</small></strong>Briefs passed every check</a>
          </div>
        </div>
        <div className="study-content">
          <nav aria-label="In this case study">
            <strong>In this case study</strong>
            <a href="#video">Watch the demo · 3:30</a>
            {sections.map(([id, label], i) => <a key={id} href={"#" + id}><small>0{i + 1}</small>{label}</a>)}
          </nav>
          <div>
            <figure id="video">
              <a data-youtube={videoId} href={watch} aria-label="Play the ProposalPilot demo on YouTube">
                <img src={study + "video.jpg"} alt="Cordantry AI team walkthrough" width="1920" height="1080" />
                <span><Play size={18} fill="currentColor" />Play demo · 3:30</span>
              </a>
              <figcaption><a href={watch}>Watch on YouTube</a> · English captions · The player loads when you press play.</figcaption>
            </figure>
            <section id="workflow">
              <h2>How do you tell when an AI task needs you?</h2>
              <p><strong>Check what the task is waiting for.</strong> In Cordantry, two research tasks were running while Product Design waited for both reports. The founder could wait.</p>
              <p>The founder had asked for an editable English proposal with two USD offers, payment milestones and a PDF export. Designers needed to see where each term came from and leave disputed terms open. The founder left the team structure to MAH.</p>
              <p>Cordantry is an open-source local workbench for solo founders. It requires MAH to plan work, select agents and run tasks. Cordantry checked the plan and grouped 11 assignments under four objectives across six departments.</p>
              <figure>
                <a href={study + "plan.png"} className="case-shot plan" aria-label="Open full screenshot of Plan">
                  <img src={study + "plan.png"} alt="The four goals in CEO Office and six departments in the left sidebar." width="1600" height="1000" loading="lazy" />
                </a>
                <figcaption><strong>Plan.</strong> In CEO Office → Plan, the fourth objective calls for simulated tests and a report on the risks.</figcaption>
              </figure>
              <figure>
                <a href={study + "timeline.png"} className="case-shot timeline" aria-label="Open full screenshot of Timeline">
                  <img src={study + "timeline.png"} alt="Two Market Research tasks in progress above Product Design waiting for prerequisite work." width="1600" height="1000" loading="lazy" />
                </a>
                <figcaption><strong>Timeline.</strong> Market Research owns both reports. Product Design needs both before it can recommend a prototype.</figcaption>
              </figure>
              <p>One research task examined how US freelance brand designers write proposals. The other compared six alternatives. Both ran through Codex. We relied on public documentation for paid features.</p>
              <p><strong>When both reports arrived, the reason to wait changed.</strong> The research dependencies cleared, but the recommendation still needed product direction. The experiment operator, Codex, summarized the options for the founder.</p>
            </section>
            <section id="choice">
              <h2>What did the founder decide?</h2>
              <p><strong>The founder chose guided review for ProposalPilot.</strong> Drafting immediately would have saved a step. Guided review gave the designer a chance to catch a costly promise while the original notes were still in view.</p>
              <p>The founder made that choice in conversation. The operator recorded it in Cordantry. The team then built a local editor, a save-and-reopen workflow and a PDF export. It also prepared an unpublished landing page.</p>
              <figure>
                <a href={study + "approval.png"} className="case-shot approval" aria-label="Open full screenshot of Decision record">
                  <img src={study + "approval.png"} alt="The product decision panel records approval of guided review for a private local trial." width="1440" height="1024" loading="lazy" />
                </a>
                <figcaption><strong>Decision record.</strong> The recorded decision authorized a private prototype. Publishing, contacting customers and spending money still required separate approval.</figcaption>
              </figure>
            </section>
            <section id="conflict">
              <h2>What did ProposalPilot miss in the Harbor Studio brief?</h2>
              <p><strong>ProposalPilot caught a deadline conflict and missed two other contradictions.</strong> The fictional client first allowed six weeks and then demanded delivery in two. The app flagged the dates. It missed a request to add a five-page website for the same fee after the client had excluded website work.</p>
              <p>The words “same fee” made the prototype classify the website request as a money question. It never compared the request with the earlier exclusion.</p>
              <p>The other missed conflict appeared in consecutive sentences.</p>
              <blockquote>“Limit revisions to two consolidated rounds. Provide unlimited revisions until everyone is happy.”</blockquote>
              <p>ProposalPilot skipped comparisons between sentences from the same source. The tester compared the original notes and left the revision limit open. That question survived the PDF export.</p>
              <figure>
                <a href={study + "revisions.png"} className="case-shot revisions" aria-label="Open full screenshot of Reopened draft">
                  <img src={study + "revisions.png"} alt="Two incompatible revision terms remain unconfirmed in the saved Harbor Studio proposal." width="2340" height="1440" loading="lazy" />
                </a>
                <figcaption><strong>Reopened draft.</strong> The reviewer added the question “Are revisions limited to two consolidated rounds or unlimited?” Both terms stayed open when the file was reopened.</figcaption>
              </figure>
              <p><strong>The way notes were pasted mattered.</strong> In a separate intake check, the operator pasted the same Studio Larch text once as a single source and again as four sources. The first attempt produced zero comparison cards. The second produced two, one for dates and one for money. A card asks the designer to compare terms. It cannot decide which one the client agreed to.</p>
            </section>
            <section id="results">
              <h2>How did the prototype perform on three client briefs?</h2>
              <p><strong>All three drafts preserved edits after reopening. All three showed an outdated fee review label.</strong> After the tester changed a fee, the screen still said “Fee: reviewed” even though the saved file required a new review. That defect alone ruled out a clean pass for every brief.</p>
              <p>A separate testing assignment supplied three new fictional briefs. An automated browser test entered each email, message and meeting note. It followed scripted designer choices, edited the draft, downloaded and reopened the saved file, then printed a PDF. The operator reopened the files independently and checked all 11 reprinted pages.</p>
              <Results study={study} />
              <p>ProposalPilot blocked invalid payment totals in all three tests. It kept every PDF in Draft while client questions remained open. Some payment terms split across pages. The amounts above are fictional design fees. No client selected an offer.</p>
              <figure>
                <a href={study + "test.png"} className="case-shot test" aria-label="Open full screenshot of Deliverables">
                  <img src={study + "test.png"} alt="The completed test assignment lists three simulated briefs, reopened proposals and three draft PDFs." width="2340" height="1440" loading="lazy" />
                </a>
                <figcaption><strong>Deliverables.</strong> Assignment 8 was complete because the tester delivered the findings. The report documented defects that still needed fixing.</figcaption>
              </figure>
            </section>
            <section id="decision">
              <h2>Did completing 10 of 11 assignments make ProposalPilot ready?</h2>
              <p><strong>We recommended fixing ProposalPilot before a pricing trial.</strong> The team still needed to catch conflicting terms within a single note, refresh review labels after edits and keep payment amounts with their due dates in PDFs.</p>
              <p>MAH ran seven completed assignments. The operator wrote two decision briefs and recorded one founder choice. In Cordantry, the remaining assignment appeared under <strong>Needs You</strong>. It asked the founder what to do before testing willingness to pay. That decision was still open when we stopped.</p>
              <figure>
                <a href={study + "outcomes.png"} className="case-shot outcomes" aria-label="Open full screenshot of Outcomes">
                  <img src={study + "outcomes.png"} alt="CEO Office shows completed results alongside one pricing decision under Needs You." width="2340" height="1440" loading="lazy" />
                </a>
                <figcaption><strong>Outcomes.</strong> In CEO Office → Outcomes, open the work behind a result. The Needs You panel on the right shows the remaining founder decision.</figcaption>
              </figure>
              <p><strong>Run conditions.</strong> We started on December 21, 2026 with Cordantry revision 380d4d3 and MAH 0.1.2285 in an isolated project. Cordantry rejected the first plan. MAH supplied a corrected plan. The operator recovered a stalled submission, restarted the experiment service and continued the run with workbench fixes.</p>
              <p>The final snapshot on December 22 came about 29 hours and 37 minutes after submission. That interval includes waits, retries and operator work. We did not measure hands-on labor separately. We tested with fictional clients. Whether designers would pay for ProposalPilot remains unknown.</p>
            </section>
            <section id="repeat">
              <h2>How can you test an AI team’s work against your own brief?</h2>
              <p><strong>Write down what would make you reject the result before you start.</strong> For ProposalPilot, a draft that silently promised unlimited revisions would fail even if the PDF looked perfect.</p>
              <p><a href={githubUrl + "/tree/main/docs/tutorials/proposalpilot"}>Follow the ProposalPilot tutorial on GitHub</a> to run the same tests. Use the scorecard to record what the prototype caught on its own and what you had to fix.</p>
              <p>Use the original Founder Vision below to start a separate project. Keep the test briefs out of the build instructions. Once you have a prototype, enter each brief’s three sources separately. Record what the app flags before making corrections.</p>
              <p>To repeat the separate Studio Larch check, paste all four paragraphs together. Start a fresh proposal and enter them separately. Compare the warnings before editing either draft.</p>
              <div className="case-kit">
                <h3>Original inputs</h3>
                <a href={study + "test-kit.txt"} download>Download all inputs and checks ↓</a>
              </div>
              {inputs.map(input => {
                const [name, ...text] = input.split("\n\n");
                return <details key={name}><summary>{name}</summary><pre>{text.join("\n\n")}</pre></details>;
              })}
              <h3>Acceptance checklist</h3>
              <ol>{checks.map(check => <li key={check}>{check}</li>)}</ol>
              <p>Try the built-in demo first. It uses fictional data and runs no tasks. <strong>Create Company starts real work.</strong> Use a separate MAH project with sample data. Check permissions and provider costs first. Agents may change files or send task content to external services.</p>
              <div className="case-kit">
                <a className="primary-button" href={guide}>Install Cordantry locally <ArrowRight size={17} /></a>
                <a href={faq + "#privacy"}>Read the privacy FAQ</a>
              </div>
            </section>
          </div>
        </div>
      </article>
    </main>
  );
}
