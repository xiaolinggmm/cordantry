# How to manage an AI agent team with Cordantry and test the prototype

Use one founder brief to take **ProposalPilot** from market research to an editable proposal and a draft PDF. Along the way, you’ll learn when to let agents work, when to make a decision and how to check what they delivered.

[Watch the 3½-minute demo on YouTube](https://www.youtube.com/watch?v=N9xZOEFDvpw) · [Read the full case study and test results](https://xiaolinggmm.github.io/cordantry-site/case-studies/proposalpilot/?utm_source=github&utm_medium=referral&utm_campaign=proposalpilot)

Cordantry is an open-source local workbench for solo founders. It requires MAH to plan the work, select agents and run tasks. You can start with one supported agent. In our run, two research tasks ran concurrently through Codex.

**Want to inspect a result first?** Read the [Harbor Studio brief](sample-briefs.md#harbor-studio), then [inspect the saved proposal](screenshots/revisions.png). Can you spot the two incompatible revision limits? The tester caught them. The prototype missed them.

[Start a local run](#1-start-cordantry) · [Test a prototype](#5-test-three-fictional-briefs) · [Compare results](#6-compare-your-results) · [Open the checklist](acceptance-checklist.md)

## 1. Start Cordantry

Use a fresh Cordantry checkout and a separate, disposable project in MAH. Keep these test briefs in the Cordantry checkout, outside the MAH project the agents can edit. Give the builders only the founder brief so you can test the result with fresh inputs later.

1. [Set up MAH and Cordantry](https://xiaolinggmm.github.io/cordantry-site/getting-started/). Connect an agent in MAH and open your test project.
2. From the Cordantry checkout, use the absolute path of the **MAH test project** in the command below. Skip this command if the installation guide already started the dashboard.

```sh
CORDANTRY_MAH_PROJECT_ROOT="/absolute/path/to/your/mah-project" pnpm preview:product
```

3. Keep the terminal open. Open [the local dashboard](http://127.0.0.1:5173/). The built-in demo uses fictional data and runs no tasks.

**Before starting real work**, check the selected folder, agent permissions and provider costs. MAH and your configured agents may change files or send task content to external services. Use fictional data only. The instructions in the brief express your intent. Check permissions separately.

## 2. Give the team a measurable goal

Choose **Create directly**. Enter `ProposalPilot` as the company name. Paste the full [English Founder Vision](founder-vision.txt) into **Founder vision**. The built-in example uses a different language and scope.

The test is simple. Can a freelance designer turn scattered messages into an editable English proposal, keep disputed terms open and export a PDF without promising anything the client hasn’t approved?

Open a copy of the [acceptance checklist](acceptance-checklist.md) and note your software versions and start time. Choose **Create Company** when ready. This starts real work. Cordantry can send ready assignments to MAH as soon as it validates the plan.

## 3. Find out why a task is waiting

Open **CEO Office → Plan** to find the department responsible for the next deliverable. Use **Timeline** to see which tasks are running together. Open the waiting assignment in **Departments** and read its prerequisites.

![Two Market Research tasks are running while Product Design waits for prerequisite work](screenshots/timeline.png)

| What you see | What to check | What to do |
| --- | --- | --- |
| Research is running and design is waiting | Does design need both reports? | Wait for the named inputs. Avoid starting a duplicate task. |
| The reports arrived but design is still waiting | Read the next step and check **Needs You**. | Look for an unresolved product choice. If none appears, inspect the assignment before assuming the founder is blocking it. |
| Planning stopped before a plan appeared | Check MAH setup and the selected project. | Use **Recheck** if prompted. Read the failure before retrying. |

Our plan had four objectives, six departments and eleven assignments. Your plan may differ. We checked the audience report and a comparison of six alternatives in **CEO Office → Outcomes**. The comparison drew on public documentation. We did not try the paid features.

## 4. Make one product decision explicit

In our run, the founder had to choose between drafting immediately and reviewing terms first. The founder chose **guided review** in conversation. The experiment operator recorded the choice in Cordantry.

![The recorded decision limits approval to guided review in a private prototype](screenshots/approval.png)

To try the same approach, review the available options and their scope. If your plan calls for this decision, you can use the following direction.

> Show the designer each proposed term alongside its source before drafting. Let the designer leave a disputed item open. Carry unresolved questions into the draft PDF. Keep the prototype private.

Check that the decision reached the design and engineering assignments. In **Deliverables**, locate the application, its run instructions and the test report. Open the actual app according to its instructions. If the team delivered only a description, record that gap before asking it to finish the application.

## 5. Test three fictional briefs

Start a fresh proposal for each [sample brief](sample-briefs.md). Enter the email, message and meeting notes as three separate sources. Before changing anything, record which conflicts the app raised. Then play the designer and record each correction.

| Brief | What to test first |
| --- | --- |
| Juniper Soap | Can you keep the $2,200 base offer separate from the optional $3,000 package? |
| Harbor Studio | Does the app surface all three disputes about timing, website scope and revisions? |
| Meadow Workshop | Can you leave the budget and date unknown while proposing terms for review? |

For Harbor Studio, the client asks for two rounds and unlimited revisions in the same note. If the app misses that conflict, mark the detection check as failed. Leave both terms open and add a question asking which limit applies.

![Reopened Harbor Studio draft with both revision limits left open by the tester](screenshots/revisions.png)

Use the [test inputs and payment examples](sample-briefs.md) to complete the draft. Change a fee after review. Save, reopen and export. Verify the edited terms, totals, draft labels and questions in the PDF itself. Record each outcome in the [scorecard](scorecard.csv).

**Optional diagnostic.** Run the [Studio Larch intake check](sample-briefs.md#studio-larch) twice with identical text. Change only the source boundaries. Compare warnings before making edits. Keep this check separate from the three full proposal tests.

## 6. Compare your results

**Our December 21–22, 2026 run produced three draft PDFs after manual review. Zero of the three briefs passed every check.** In all three, the visible fee label still said “reviewed” after an edit even though the saved data correctly required another review.

| Check | Result in our run |
| --- | --- |
| Juniper Soap | The base fee split into two $1,100 payments. The fee label failed after an edit. |
| Harbor Studio | The app flagged timing. The tester caught the website and revision conflicts. |
| Meadow Workshop | The proposed $650.01 fee split into $325.00 and $325.01. A heading and its terms landed on different pages. |
| Studio Larch, intake only | One paste produced zero comparison cards. Four sources produced two cards, covering dates and money. |

[Results by brief (CSV)](test-results.csv) · [Reopened PDF checks (JSON)](reprint-checks.json) · [Test assignment](screenshots/test.png) · [Outcomes and remaining decision](screenshots/outcomes.png)

We started with Cordantry revision `380d4d3` and MAH `0.1.2285`. A separate testing assignment used scripted designer choices in a browser. The operator reopened the saved proposals and inspected 11 reprinted pages. The run involved recovery work and workbench fixes. Your plan, interface and outputs can differ.

Ten of eleven assignments were complete. MAH ran seven. The operator wrote two decision briefs and recorded one founder choice. The final decision about pricing research remained open. We recommended fixing the missed conflicts and stale labels before testing willingness to pay.

**Finish your run** by recording which original requirements passed, which needed intervention and which still fail. Keep the files private. Save the evidence you need, then press `Ctrl+C` in the preview terminal to stop the dashboard. Check MAH separately for any active tasks.

[Installation guide](https://xiaolinggmm.github.io/cordantry-site/getting-started/) · [Privacy and costs](https://xiaolinggmm.github.io/cordantry-site/faq/) · [Cordantry repository](https://github.com/xiaolinggmm/cordantry)
