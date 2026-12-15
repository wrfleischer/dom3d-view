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
