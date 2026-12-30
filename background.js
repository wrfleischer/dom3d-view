importScripts("update.js");

// Klick auf das Icon: 3D-Ansicht in den aktiven Tab injizieren.
// Es werden keine Screenshots gemacht und keine Daten übertragen.
const injectTilt = (tabId) =>
  chrome.scripting.executeScript({ target: { tabId }, files: ["tilt.js"] });

chrome.action.onClicked.addListener(async (tab) => {
  checkForUpdate();
  if (!tab.id) return;
  try {
    await injectTilt(tab.id);
  } catch (err) {
    console.warn("DOM 3D View: Diese Seite kann nicht injiziert werden (z. B. chrome:// oder Web Store).", err);
  }
});

// Alt+Klick auf einen Link: für diesen Tab merken, dass die nächste Seite
// automatisch in der 3D-Ansicht starten soll.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "dom3d:pending" || !sender.tab) return false;
  chrome.storage.session
    .set({ [`pending_${sender.tab.id}`]: true })
    .then(() => sendResponse({ ok: true }));
  return true;
});

// Nach dem Laden der Seite: nur wenn vorgemerkt UND die Berechtigung erteilt ist, 3D-Ansicht starten.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.status !== "complete") return;
  const key = `pending_${tabId}`;
  const data = await chrome.storage.session.get(key);
  if (!data[key]) return;
  await chrome.storage.session.remove(key);
  const allowed = await chrome.permissions.contains({ origins: ["<all_urls>"] });
  if (!allowed) return;
  try {
    await injectTilt(tabId);
  } catch (err) {
    console.warn("DOM 3D View: Automatischer Start auf dieser Seite nicht möglich.", err);
  }
});

// Versionsprüfung (nur wenn auf der Optionsseite eingeschaltet) und Hinweis am Symbol
chrome.runtime.onStartup.addListener(() => checkForUpdate());
chrome.runtime.onInstalled.addListener(() => showUpdateBadge());
