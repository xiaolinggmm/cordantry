import { ArrowRight, BookOpen, CircleHelp, Terminal } from "lucide-react";
import { downloadUrl, githubUrl } from "./pages";

export function Faq({ guide }: { guide: string }) {
  const questions = [
    {
      id: "about",
      title: "What is Cordantry and who is it for?",
      answer: <>Cordantry is an open-source local workbench for solo founders managing AI agent teams. Set a business goal, see who owns each task, follow dependencies and review deliverables. The official repository is <a href={githubUrl}>xiaolinggmm/cordantry on GitHub</a>.</>,
    },
    {
      id: "mah",
      title: "Can I run Cordantry without MAH?",
      answer: <>No. Cordantry requires <a href={downloadUrl}>MAH</a> to plan work, select agents and run tasks. Cordantry checks the plan, organizes assignments by department and shows you the results. Downloading MAH alone does not install Cordantry.</>,
    },
    {
      id: "agents",
      title: "Do I need more than one AI model?",
      answer: <>No. Connect at least one supported agent, such as Codex or Claude Code, in MAH. Open a project there, then follow the <a href={guide}>local installation guide</a> to start Cordantry.</>,
    },
    {
      id: "privacy",
      title: "Does all task data stay on my computer?",
      answer: <>Not necessarily. The Cordantry dashboard runs locally and stores company state in the checkout. MAH and your configured agents may send task content to external services. Start with sample data and keep credentials out of your founder vision.</>,
    },
    {
      id: "demo",
      title: "Does the demo run real tasks?",
      answer: <>No. The demo uses fictional data. Choosing <strong>Create Company</strong> starts real work through MAH. Once Cordantry validates the plan, it can submit ready assignments automatically. Agents may change files in your selected project.</>,
    },
    {
      id: "costs",
      title: "Is Cordantry open source? What might I pay for?",
      answer: <>Cordantry is published under the <a href={githubUrl + "/blob/main/LICENSE"}>MIT license</a>. Check MAH and your agent or model provider separately for subscription terms, usage limits and API charges before starting real work.</>,
    },
    {
      id: "review",
      title: "How do I know when a task needs me?",
      answer: <>Open <strong>Needs You</strong> to find decisions and the affected assignments. In <strong>Departments</strong>, check what a blocked task is waiting for. Review completed work and its limitations in <strong>CEO Office → Outcomes</strong> or <strong>Deliverables</strong>.</>,
    },
  ];

  return (
    <main className="docs">
      <p className="eyebrow"><CircleHelp size={17} /> Cordantry FAQ</p>
      <h1>Frequently asked questions</h1>
      <p className="docs-lead">What you need to know before starting your first AI team.</p>
      <div className="faq-list">
        {questions.map(({ id, title, answer }, index) => (
          <details id={id} key={id} open={index === 0}>
            <summary>{title}<span aria-hidden="true">+</span></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <a className="primary-button" href={guide}>Install Cordantry locally <ArrowRight size={17} /></a>
    </main>
  );
}

export function GettingStarted({ faq, study }: { faq: string; study: string }) {
  return (
    <main className="docs">
      <p className="eyebrow"><BookOpen size={17} /> Getting started</p>
      <h1>Install Cordantry locally</h1>
      <p className="docs-lead">Run the workbench in your browser from the official GitHub repository. Cordantry requires MAH to plan work, select agents and run tasks.</p>
      <article>
        <h2>Set up MAH</h2>
        <p><a href={downloadUrl}>Download and install MAH</a>. Connect at least one supported agent such as Codex or Claude Code. One is enough. Create or open a separate test project in MAH and note its absolute folder path.</p>
        <p>Use a macOS or Linux terminal with Git, Node.js 24 or later and pnpm 11. The repository pins pnpm 11.9.0. Check that the tools are on your path.</p>
        <pre><code>{`mah --help
git --version
node --version
pnpm --version`}</code></pre>
        <p>Upgrading an existing installation? <a href={githubUrl + "#local-data-and-privacy"}>Read the backup instructions</a> before you start. Older company records may be cleared.</p>
      </article>
      <article>
        <h2>Get the source</h2>
        <p>Clone <a href={githubUrl}>xiaolinggmm/cordantry</a> outside the project you opened in MAH. Install the dependencies from the Cordantry directory.</p>
        <pre><code data-command="install">{`git clone ${githubUrl}.git
cd cordantry
pnpm install`}</code></pre>
      </article>
      <article>
        <h2>Start the dashboard</h2>
        <p>Replace the example path with the absolute path of your MAH test project. Run this command from the Cordantry checkout.</p>
        <pre><code data-command="start">{`CORDANTRY_MAH_PROJECT_ROOT="/absolute/path/to/your/mah-project" pnpm preview:product`}</code></pre>
        <p>Keep the terminal open. The local API starts on port 8787 and the dashboard opens at <code>http://127.0.0.1:5173/</code>. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> in the terminal to stop the preview.</p>
      </article>
      <article>
        <h2>Try the demo first</h2>
        <p>The demo uses fictional data and runs no tasks. To try a real project, choose <strong>Create directly</strong>, enter a company name and describe your goal or use the <a href={githubUrl + "#try-proposalpilot"}>ProposalPilot example</a>.</p>
        <aside><Terminal size={20} /><p><strong>Create Company starts real work.</strong> MAH can run agents that change project files or send task content to external services. Check your folder and instructions first. Use sample data without credentials.</p></aside>
        <p><a href={study}>Watch the ProposalPilot walkthrough and read the case study</a> to see how the team reviewed three draft proposals and caught a missed conflict.</p>
        <p>Check <strong>CEO Office → Plan</strong> for assignments and <strong>Needs You</strong> for decisions. If planning stalls, verify your MAH setup and choose <strong>Recheck</strong> when prompted.</p>
      </article>
      <a className="primary-button" href={faq}>Read the FAQ <ArrowRight size={17} /></a>
    </main>
  );
}
