import { setupAnalytics } from "./analytics";

const send = setupAnalytics(new URL(location.href));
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
