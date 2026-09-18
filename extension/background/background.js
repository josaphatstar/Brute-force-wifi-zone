// Permet d'ouvrir automatiquement le Side Panel au clic sur l'icône de l'extension
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error("Erreur configuration SidePanel:", error));

// Écouteur pour d'éventuels messages système ou logs
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "PING") {
    sendResponse({ status: "PONG" });
  }
  return true;
});
