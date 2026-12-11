// @vitest-environment jsdom
import "../test/setup";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LanguageProvider } from "../ui/language";
import { Onboarding } from "./Onboarding";

const proposalPilotVision = `为通过邮件或聊天工具接收零散客户需求的自由品牌设计师，创建一个本地 Web 产品。设计师粘贴客户需求后，产品应生成一份可编辑的中文项目提案，至少包含项目目标、工作范围、交付物、时间表、两档报价、付款节点以及不包含事项。请判断这一人群最值得解决的提案问题，研究现有替代方案和定价，定义最小可用产品，完成可运行原型和用于测试需求的 Landing Page。使用至少三份不同类型的模拟客户需求验证核心流程，并提交产品完成情况、市场证据、定价建议、已知风险和下一步验证计划。

未经我确认，不要公开发布、联系真实用户、购买服务或产生费用。当公开资料不足以判断用户是否愿意付费时，请把是否启动真实用户访谈作为 Founder 决策提交给我，不要声称已经完成市场验证。`;

it("shows the four-scene explainer before the Founder Vision form", async () => {
  const user = userEvent.setup();
  render(<LanguageProvider><Onboarding onCreate={vi.fn()} /></LanguageProvider>);

  expect(screen.getByRole("heading", { name: "Turn a vision into a company plan." })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Plan/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Delegate/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Progress/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Decide/ })).toBeInTheDocument();
  expect(screen.queryByLabelText("Founder vision")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Create directly" }));
  expect(screen.getByLabelText("Founder vision")).toBeInTheDocument();
});

it("asks for the company name and Founder Vision but no execution settings", async () => {
  const submit = vi.fn();
  const user = userEvent.setup();
  render(<LanguageProvider><Onboarding onCreate={submit} /></LanguageProvider>);

  await user.click(screen.getByRole("button", { name: "Create directly" }));
  expect(screen.getByLabelText("Company name")).toHaveClass("placeholder:!text-gray-400");
  expect(screen.getByLabelText("Founder vision")).toHaveClass("placeholder:!text-gray-400");
  expect(screen.queryByLabelText("CEO agent")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("MAH project root")).not.toBeInTheDocument();
  expect(screen.queryByText("Execution mode")).not.toBeInTheDocument();

  await user.type(screen.getByLabelText("Company name"), "Creator Studio");
  await user.type(screen.getByLabelText("Founder vision"), "Help creators crop video faster.");
  await user.click(screen.getByRole("button", { name: "Create Company" }));
  expect(submit).toHaveBeenCalledWith({ companyName: "Creator Studio", founderVision: "Help creators crop video faster." });
});

it("fills, submits, and clears the ProposalPilot example as visible form values", async () => {
  const submit = vi.fn();
  const user = userEvent.setup();
  render(<LanguageProvider><Onboarding onCreate={submit} /></LanguageProvider>);

  await user.click(screen.getByRole("button", { name: "Create directly" }));

  const companyName = screen.getByLabelText("Company name");
  const founderVision = screen.getByLabelText("Founder vision");
  const create = screen.getByRole("button", { name: "Create Company" });
  expect(companyName).toHaveValue("");
  expect(founderVision).toHaveValue("");
  expect(companyName).toHaveAttribute("placeholder", "For example: ProposalPilot");
  expect(founderVision).toHaveAttribute("placeholder", "For example: Turn scattered client briefs into clear, editable project proposals.");
  expect(create).toBeDisabled();
  expect(screen.getByText("Try an example")).toBeInTheDocument();
  expect(screen.getByText("ProposalPilot")).toBeInTheDocument();
  expect(screen.getByText("Turn scattered client briefs into polished, priced project proposals.")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Use this example" }));
  expect(companyName).toHaveValue("ProposalPilot");
  expect(founderVision).toHaveValue(proposalPilotVision);
  expect(screen.getByText("Example template")).toBeInTheDocument();
  expect(create).toBeEnabled();

  await user.clear(founderVision);
  expect(founderVision).toHaveValue("");
  expect(founderVision).toHaveAttribute("placeholder", "For example: Turn scattered client briefs into clear, editable project proposals.");
  expect(screen.queryByText("Example template")).not.toBeInTheDocument();
  expect(create).toBeDisabled();

  await user.click(screen.getByRole("button", { name: "Use this example" }));
  await user.click(create);
  expect(submit).toHaveBeenCalledWith({ companyName: "ProposalPilot", founderVision: proposalPilotVision });

  await user.click(screen.getByRole("button", { name: "Clear example" }));
  expect(companyName).toHaveValue("");
  expect(founderVision).toHaveValue("");
  expect(screen.queryByText("Example template")).not.toBeInTheDocument();
  expect(create).toBeDisabled();
});

it("locks the Vision while company creation starts", () => {
  render(<LanguageProvider><Onboarding isCreating onCreate={vi.fn()} /></LanguageProvider>);
  expect(screen.getByLabelText("Founder vision")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Creating…" })).toBeDisabled();
});
