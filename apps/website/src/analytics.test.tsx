import "./test/setup";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import App from "./App";
import { acquisition, outbound, setupAnalytics } from "./analytics";
import { downloadUrl, githubUrl, site } from "./pages";

it.each([
  ["", "chat.openai.com", "chatgpt"],
  ["", "www.perplexity.ai", "perplexity"],
  ["", "gemini.google.com", "gemini"],
  ["", "copilot.microsoft.com", "copilot"],
  ["", "claude.ai", "claude"],
  ["", "grok.com", "grok"],
  ["?utm_source=ChatGPT.com", "www.google.com", "chatgpt"],
  ["?utm_source=Claude", "chatgpt.com", "claude"],
])("attributes %s from %s to %s without sending paths", (query, host, source) => {
  expect(acquisition(new URL(query, site), "https://" + host + "/chat/private?q=secret")).toEqual({
    campaign_source: source, campaign_medium: "ai_referral", page_referrer: "https://" + host + "/",
  });
});

it("keeps search, direct, unverifiable, tagged and internal visits distinct", () => {
  for (const ref of ["https://www.google.com/search?q=foo", "", "https://claude.ai.example.com", "https://random.ai", site.href]) {
    expect(acquisition(site, ref)).not.toHaveProperty("campaign_medium");
  }
  expect(acquisition(new URL("?utm_source=github", site), "https://claude.ai/")).toMatchObject({
    campaign_source: "github", campaign_medium: "referral",
  });
  expect(acquisition(new URL("?utm_source=user%40example.com", site), "")).toEqual({ page_referrer: "" });
});

it("only measures outbound visits to approved targets", () => {
  expect(outbound(githubUrl + "#try-proposalpilot")).toBe("github_click");
  expect(outbound(githubUrl + "/blob/main/LICENSE")).toBe("github_click");
  expect(outbound(downloadUrl)).toBe("mah_download_click");
  expect(outbound(githubUrl + "-fork")).toBeUndefined();
  expect(outbound(site.href)).toBeUndefined();
});

it("keeps local previews, initial visits and declines silent, then honors opt-in and revocation", () => {
  render(<App page="guide" />);
  const allow = screen.getByText("Allow analytics");
  const change = screen.getByText("Cookie settings");
  const decline = screen.getByText("Decline");
  const localSend = setupAnalytics(new URL("http://localhost:5173/cordantry-site/"));
  expect(change).not.toBeVisible();
  const send = setupAnalytics(new URL("getting-started/?utm_source=chatgpt.com&private=data#secret", site));
  expect(allow).toBeVisible();
  send("github_click");
  decline.click();
  expect(document.scripts).toHaveLength(0);
  expect(window.dataLayer).toBeUndefined();
  change.click();
  allow.click();
  localSend("github_click");
  expect(document.scripts).toHaveLength(1);
  expect(document.scripts[0].src).toMatch(/^https:\/\/www.googletagmanager.com\/gtag\/js\?id=G-/);
  const commands = () => window.dataLayer!.map(c => Array.from(c));
  const events = () => commands().filter(([op]) => op === "event").map(c => c[1]);
  const config = commands().find(c => c[0] === "config")?.[2];
  expect(config).toMatchObject({
    page_location: site.href + "getting-started/", campaign_medium: "ai_referral", send_page_view: false,
  });
  // Set before js to cover destinations initialized automatically by the loader.
  expect(commands()[1]).toEqual(["set", config]);
  expect(commands()[2][0]).toBe("js");
  expect(JSON.stringify(commands())).not.toContain("secret");
  expect(events()).toEqual(["page_view", "view_install_guide"]);
  send("install_command_copy");
  change.click();
  decline.click();
  send("mah_download_click");
  expect(events()).toEqual(["page_view", "view_install_guide", "install_command_copy"]);
});
