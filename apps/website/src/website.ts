import { setupAnalytics } from "./analytics";

const send = setupAnalytics(new URL(location.href));
// Keep the direct watch link usable without JS. Contact YouTube only on activation.
const poster = document.querySelector<HTMLAnchorElement>("[data-youtube]");
poster?.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  const player = document.createElement("iframe");
  player.title = "ProposalPilot walkthrough with Cordantry and MAH";
  player.src = `https://www.youtube-nocookie.com/embed/${poster.dataset.youtube}?autoplay=1`;
  player.referrerPolicy = "strict-origin-when-cross-origin";
  player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  player.allowFullscreen = true;
  poster.replaceWith(player);
  player.focus();
});

for (const code of document.querySelectorAll<HTMLElement>("pre code[data-command]")) {
  // Native keyboard / context-menu copy. Never read the clipboard or send selected text.
  code.addEventListener("copy", () => {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && code.contains(selection.anchorNode) && code.contains(selection.focusNode)) {
      send("install_command_copy");
    }
  });
  if (!navigator.clipboard?.writeText) continue;
  const button = document.createElement("button");
  button.className = "copy-command";
  button.textContent = "Copy";
  button.setAttribute("aria-label", code.dataset.command === "install" ? "Copy installation commands" : "Copy startup command");
  button.setAttribute("aria-live", "polite");
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      button.textContent = "Copied";
      send("install_command_copy");
    } catch {
      button.textContent = "Select and copy manually";
    }
    window.setTimeout(() => { button.textContent = "Copy"; }, 2400);
  };
  code.before(button);
}
