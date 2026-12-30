const ORIGINS = { origins: ["<all_urls>"] };
const status = document.getElementById("status");

async function refresh() {
  const has = await chrome.permissions.contains(ORIGINS);
  status.textContent = has
    ? "Aktiv: Links mit Alt+Klick öffnen sich automatisch in der 3D-Ansicht."
    : "Inaktiv: Nach einem Alt+Klick musst du das Icon auf der neuen Seite erneut anklicken.";
}

document.getElementById("enable").addEventListener("click", async () => {
  try { await chrome.permissions.request(ORIGINS); } catch (e) { console.warn(e); }
  refresh();
});

document.getElementById("disable").addEventListener("click", async () => {
  try { await chrome.permissions.remove(ORIGINS); } catch (e) { console.warn(e); }
  refresh();
});

refresh();

// Versionsprüfung
const updateBox = document.getElementById("updateCheck");
const updateStatus = document.getElementById("updateStatus");
const reloadButton = document.getElementById("reload");

async function refreshUpdate(result) {
  const { updateLatest } = await chrome.storage.local.get({ updateLatest: "" });
  const inFolder = await folderVersion();
  const waiting = inFolder !== MANIFEST.version;
  reloadButton.hidden = !waiting;
  updateStatus.textContent = `Installiert: Version ${MANIFEST.version}. `;
  if (waiting) {
    updateStatus.append(`Im Ordner liegt Version ${inFolder}. Mit „Neue Dateien laden“ wird sie aktiv.`);
  } else if (result === null) {
    updateStatus.append("GitHub ist gerade nicht erreichbar.");
  } else if (isNewer(updateLatest, MANIFEST.version) && (updateBox.checked || result)) {
    const link = Object.assign(document.createElement("a"), { href: PROJECT_URL, target: "_blank", rel: "noreferrer", textContent: "Auf GitHub ansehen" });
    updateStatus.append(`Version ${updateLatest} ist verfügbar. `, link);
  } else if (result === "") {
    updateStatus.append("Das ist die neueste Version.");
  }
}

if (!FROM_STORE) {
  document.getElementById("updates").hidden = false;
  chrome.storage.local.get({ updateCheck: false }).then(({ updateCheck }) => {
    updateBox.checked = updateCheck;
    refreshUpdate();
  });
  updateBox.addEventListener("change", async () => {
    await chrome.storage.local.set({ updateCheck: updateBox.checked });
    if (updateBox.checked) await refreshUpdate(await checkForUpdate(true));
    else { await showUpdateBadge(); await refreshUpdate(); }
  });
  document.getElementById("checkNow").addEventListener("click", async () => refreshUpdate(await checkForUpdate(true)));
  reloadButton.addEventListener("click", () => chrome.runtime.reload());
}
