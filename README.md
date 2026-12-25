<div align="center">

<img src="./docs/assets/readme/ascent-light.png" alt="Cordantry" width="96" height="96" />

# Cordantry

**Cordantry is an open-source local workbench for solo founders managing AI agent teams.**

[Website](https://xiaolinggmm.github.io/cordantry-site/) · [**Installation guide**](https://xiaolinggmm.github.io/cordantry-site/getting-started/) · [FAQ](https://xiaolinggmm.github.io/cordantry-site/faq/) · [Try ProposalPilot](#try-proposalpilot) · [Explore the workbench](#explore-the-workbench) · [Contribute](#contribute)

![Cordantry demo showing how MAH delegates research, surfaces a decision, and verifies delivery](./docs/assets/readme/cordantry-demo.webp)

</div>

**Cordantry requires [MAH](https://mah.bot/download) to plan work, select agents and run tasks.** Describe what you want to build and how you’ll judge the result. Cordantry checks the plan, organizes work by department and shows who owns each assignment, what’s blocked and which decisions need you. [Get started locally](#get-started).

## Features

- **Plan around a concrete outcome.** Each assignment belongs to a department and a company goal. See what it should produce before work starts.
- **Follow work across departments.** Independent assignments can run in parallel. When one has to wait, see which earlier result it needs and what it will unlock.
- **Find decisions that need you.** Open an item in **Needs You** to see the assignment in its department and understand the next step.
- **Review the results.** Compare expected outputs with what the team delivered. Expand a result to read its key findings and limitations.

## Get started

Run Cordantry in your browser from a local checkout. MAH handles the work in the project you choose.

### 1. Set up MAH

[Download and install MAH](https://mah.bot/download). Complete setup, connect at least one supported agent such as Codex or Claude Code, and create or open a project in MAH. Keep the absolute path to that project’s root folder handy.

Make sure the `mah` command is available in your terminal. Choose a project where you’re comfortable letting agents change files.

### 2. Start Cordantry

You’ll need Git, Node.js 24 or later, and pnpm 11. The repository pins pnpm 11.9.0.

```sh
git clone https://github.com/xiaolinggmm/cordantry.git
cd cordantry
pnpm install
```

Replace the example path with the project folder you opened in MAH. Run this from the Cordantry checkout in a macOS or Linux terminal.

```sh
CORDANTRY_MAH_PROJECT_ROOT="/absolute/path/to/your/mah-project" pnpm preview:product
```

Keep the terminal open. The command starts the local API on port `8787` and opens the [dashboard](http://127.0.0.1:5173/). If the project path is missing, the command exits before opening the dashboard.

### 3. Create your first company

Watch the four-part demo or choose **Create directly**. The demo uses fictional data and runs no tasks. Enter a **Company name** and **Founder vision**, or start with the example below.

**Create Company starts real work through MAH.** Check the project and your instructions first. Once Cordantry validates the plan, it can submit ready assignments automatically.

## Try ProposalPilot

[Follow the full English ProposalPilot tutorial](docs/tutorials/proposalpilot/README.md) to track parallel work and a founder decision, then test the prototype with three fictional client briefs. The tutorial includes the original English input, a checklist and the results of our run.

Select **Use this example** to fill in both fields. The built-in brief is in Chinese and you can edit it before submitting. Here’s a shorter English version you can paste into **Founder vision**.

> Build ProposalPilot for freelance brand designers who receive scattered client notes. Turn those notes into an editable Chinese proposal with scope, deliverables, a timeline, two pricing options, payment milestones, and exclusions.
>
> Compare existing tools and prices. Build a local prototype and a landing page, then test the prototype with three different mock briefs. Report what worked, what failed, and what we still need to learn about willingness to pay.
>
> Ask me before publishing, contacting real customers, or spending money.

When the plan appears, look for the assignment that tests the prototype. Open it to see what it’s waiting for. Once the results arrive, check whether the three briefs produced usable proposals and which pricing assumptions still need customer interviews.

## Explore the workbench

| Where to go | What to look for |
| --- | --- |
| **CEO Office → Plan** | Company goals, departments, and their assignments |
| **CEO Office → Timeline** | The latest state of each assignment and a shortcut to its department |
| **Departments** | Each assignment’s place in the plan, current state, purpose, outputs, impact, and next step |
| **Needs You** | Work that requires your attention |
| **CEO Office → Outcomes** or **Deliverables** | Completed results across departments, including limitations |
| **Company Status** | Pause new assignments or resume work while keeping existing results |
| **Settings** | Switch between English and Chinese or stop the company |

### If planning stalls

Cordantry saves your vision. If prompted, finish installing or configuring MAH and select **Recheck**. For a temporary interruption, use **Try Again**. If the plan failed validation, **Start New Attempt** requests a fresh plan for the same company.

## Local data and privacy

**Upgrading from an earlier version?** Close the old runtime and back up the entire project, including the hidden `.cordantry` folder. Keep the original untouched. Start with a fresh checkout and a separate MAH project. Older company records may be cleared on first startup. There is no automatic import. To roll back, use your previous version with the untouched copy.

The source preview stores company state in `.cordantry/state.sqlite` under the Cordantry checkout. The folder you set with `CORDANTRY_MAH_PROJECT_ROOT` is the project MAH uses for work. Back up existing state and commit important project changes before experimenting.

The dashboard runs locally. MAH and the agents you configure may send task content to external services. Use sample data for your first run and keep credentials out of your vision.

## Contribute

Start with the [architecture](docs/architecture.md), [project glossary](GLOSSARY.md), and [MAH integration design](docs/mah-owned-company-operations.md). For separate API and dashboard commands or browser tests, see the [developer guide](docs/quickstart.md).

Run the checks from the repository root before opening a pull request.

```sh
pnpm test
pnpm typecheck
pnpm build
```

## License

Cordantry is available under the [MIT license](LICENSE). Check MAH and your agent or model provider separately for usage limits and charges.
