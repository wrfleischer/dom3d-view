// Freiwillige Versionsprüfung bei GitHub. Wird im Hintergrund und auf der Optionsseite benutzt.
// Standardmäßig aus: Ohne Einschalten gibt es keinen Netzwerkaufruf.
const REPO = "wrfleischer/dom3d-view";
const VERSION_URL = `https://raw.githubusercontent.com/${REPO}/main/manifest.json`;
const PROJECT_URL = `https://github.com/${REPO}`;
const DAY = 24 * 60 * 60 * 1000;
const MANIFEST = chrome.runtime.getManifest();
// Aus dem Web Store installiert: Chrome aktualisiert selbst, hier ist nichts zu tun.
const FROM_STORE = "update_url" in MANIFEST;

function isNewer(a, b) {
  const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  }
  return false;
}

async function showUpdateBadge() {
  const { updateCheck, updateLatest } = await chrome.storage.local.get({ updateCheck: false, updateLatest: "" });
  const found = !FROM_STORE && updateCheck && isNewer(updateLatest, MANIFEST.version);
  await chrome.action.setBadgeBackgroundColor({ color: "#c2410c" });
  await chrome.action.setBadgeText({ text: found ? "Neu" : "" });
  await chrome.action.setTitle({
    title: MANIFEST.action.default_title + (found ? `\nVersion ${updateLatest} verfügbar (Rechtsklick, dann „Optionen“)` : "")
  });
  return found ? updateLatest : "";
}

// Fragt höchstens einmal am Tag nach, mit force sofort. Rückgabe: neue Version, "" oder null bei Fehler.
async function checkForUpdate(force = false) {
  if (FROM_STORE) return "";
  const { updateCheck, updateLast } = await chrome.storage.local.get({ updateCheck: false, updateLast: 0 });
  if (!force && (!updateCheck || Date.now() - updateLast < DAY)) return showUpdateBadge();
  try {
    const response = await fetch(VERSION_URL, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { version } = await response.json();
    if (!/^\d+(\.\d+){0,3}$/.test(version)) throw new Error("Ungültige Versionsangabe");
    await chrome.storage.local.set({ updateLatest: version, updateLast: Date.now() });
    await showUpdateBadge();
    return isNewer(version, MANIFEST.version) ? version : "";
  } catch (err) {
    console.warn("DOM 3D View: Versionsprüfung nicht möglich.", err);
    return null;
  }
}

// Version der Dateien im Ordner. Nach einem Pull ist sie neuer als die laufende.
async function folderVersion() {
  try {
    return (await (await fetch(chrome.runtime.getURL("manifest.json"), { cache: "no-store" })).json()).version;
  } catch {
    return MANIFEST.version;
  }
}
