import { downloadUrl, githubUrl, pages, site } from "./pages";

// Public stream identifier. Analytics is gated by the exact production URL and opt-in.
const measurementId = "G-DN7ZWEMFHE";
const preference = "cordantry.site.analytics.v1";
const cookiePrefix = "cordantrysite";
const assistants = new Map([
  ["chatgpt.com", "chatgpt"], ["chat.openai.com", "chatgpt"],
  ["claude.ai", "claude"], ["perplexity.ai", "perplexity"],
  ["gemini.google.com", "gemini"], ["copilot.microsoft.com", "copilot"],
  ["grok.com", "grok"], ["chat.deepseek.com", "deepseek"],
  ["chat.mistral.ai", "mistral"], ["chat.qwen.ai", "qwen"],
  ["kimi.com", "kimi"], ["kimi.moonshot.cn", "kimi"], ["doubao.com", "doubao"],
]);

function referralOrigin(referrer: string) {
  try {
    const url = new URL(referrer);
    if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
  } catch { /* Direct visits have no referrer. */ }
  return "";
}

export function acquisition(url: URL, referrer: string) {
  const origin = referralOrigin(referrer);
  const external = origin && origin !== url.origin ? origin : "";
  const tag = url.searchParams.get("utm_source")?.trim().toLowerCase();
  const host = (tag || (external && new URL(external).hostname)).replace(/^www\./, "");
  const assistant = assistants.get(host) ?? (tag && [...assistants.values()].find(name => name === tag));
  const ref = { page_referrer: external ? external + "/" : "" };
  if (assistant) return { ...ref, campaign_source: assistant, campaign_medium: "ai_referral" };
  // Only known campaign labels are forwarded. URLs and user-provided strings stay local.
  if (tag === "cordantry_qa" && url.searchParams.get("utm_medium") === "qa") {
    return { ...ref, campaign_source: tag, campaign_medium: "qa" };
  }
  if (tag && ["github", "youtube", "reddit", "hackernews", "alternativeto", "newsletter"].includes(tag)) {
    const medium = url.searchParams.get("utm_medium");
    return { ...ref, campaign_source: tag,
      campaign_medium: medium && ["social", "email", "video", "referral"].includes(medium) ? medium : "referral" };
  }
  return ref;
}

export function outbound(href: string) {
  const url = new URL(href);
  if (url.origin + url.pathname === downloadUrl) return "mah_download_click";
  if (url.origin + url.pathname === githubUrl || url.href.startsWith(githubUrl + "/")) return "github_click";
}

declare global {
  interface Window {
    dataLayer?: IArguments[];
    gtag?: typeof gtag;
  }
}
function gtag(..._args: unknown[]) {
  (window.dataLayer ??= []).push(arguments);
}

function start(url: URL) {
  window.gtag = gtag;
  gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  const config = {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: "none", cookie_path: site.pathname, cookie_prefix: cookiePrefix,
    page_location: url.origin + url.pathname,
    ...acquisition(url, document.referrer),
  };
  // The Google tag may initialize its linked destination on the js command.
  gtag("set", config);
  gtag("js", new Date());
  gtag("config", measurementId, config);
  gtag("event", "page_view");
  if (url.pathname === site.pathname + pages.guide.path) gtag("event", "view_install_guide");
  if (document.getElementById("cordantry-analytics")) return;
  const tag = document.createElement("script");
  tag.id = "cordantry-analytics";
  tag.async = true;
  tag.referrerPolicy = "origin";
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  document.head.append(tag);
}

function revoke() {
  Reflect.set(window, "ga-disable-" + measurementId, true);
  gtag("consent", "update", { analytics_storage: "denied" });
  for (const part of document.cookie.split("; ")) {
    const name = part.split("=")[0];
    if (name.startsWith(cookiePrefix + "_")) {
      document.cookie = name + "=; Max-Age=0; Path=" + site.pathname + "; Secure; SameSite=Lax";
    }
  }
}

export function setupAnalytics(url: URL) {
  let enabled = false;
  const send = (name: string) => { if (enabled) gtag("event", name); };
  if (url.origin !== site.origin || !Object.values(pages).some(p => site.pathname + p.path === url.pathname)) {
    return send;
  }
  const panel = document.querySelector<HTMLElement>("#analytics-choice")!;
  const settings = document.querySelector<HTMLButtonElement>("#analytics-settings")!;
  const allow = document.querySelector<HTMLButtonElement>("#allow-analytics")!;
  const decline = document.querySelector<HTMLButtonElement>("#decline-analytics")!;
  let openedFromFooter = false;
  function choose(yes: boolean) {
    panel.hidden = true;
    if (yes === enabled) return;
    enabled = yes;
    if (yes) {
      Reflect.set(window, "ga-disable-" + measurementId, false);
      start(url);
    } else {
      revoke();
    }
  }
  function remember(yes: boolean) {
    try { localStorage.setItem(preference, yes ? "allow" : "decline"); } catch { /* Storage unavailable. */ }
    choose(yes);
    if (openedFromFooter) settings.focus({ preventScroll: true });
  }
  settings.hidden = false;
  settings.onclick = () => {
    openedFromFooter = true;
    panel.hidden = false;
    (enabled ? decline : allow).focus();
  };
  allow.onclick = () => remember(true);
  decline.onclick = () => remember(false);
  function syncPreference() {
    let saved: string | null = null;
    try { saved = localStorage.getItem(preference); } catch { /* Ask on this page only. */ }
    choose(saved === "allow");
    panel.hidden = saved !== null;
  }
  syncPreference();
  window.addEventListener("storage", event => {
    if (event.key === preference || event.key === null) syncPreference();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) syncPreference(); });
  const follow = (event: MouseEvent) => {
    if (!enabled || event.defaultPrevented || event.button > 1) return;
    const anchor = event.target instanceof Element && event.target.closest("a");
    const name = anchor && outbound(anchor.href);
    if (name) send(name);
  };
  document.addEventListener("click", follow);
  document.addEventListener("auxclick", follow);
  return send;
}
