// Service worker for Odoo QuickDev Panel
// Handles extension toolbar icon click and Alt+Shift+Q command without colliding with Ctrl+, (OdooTerminal).

function toggleActiveTabPanel(tabId) {
  if (!tabId) return;
  chrome.tabs.sendMessage(tabId, { type: "ODOO_QD_TOGGLE_PANEL" }).catch(() => {
    // Ignore tabs where content script is not injected (chrome://, extensions gallery, etc.)
  });
}

chrome.action.onClicked.addListener((tab) => {
  if (tab && tab.id) {
    toggleActiveTabPanel(tab.id);
  }
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== "toggle-quickdev") return;
  if (tab && tab.id) {
    toggleActiveTabPanel(tab.id);
    return;
  }
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs && tabs[0] && tabs[0].id) {
      toggleActiveTabPanel(tabs[0].id);
    }
  });
});
