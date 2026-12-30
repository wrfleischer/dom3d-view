# Datenschutzerklärung – DOM 3D View

Stand: 30.12.2026

DOM 3D View erhebt, speichert und überträgt **keine personenbezogenen Daten**.

- Die Erweiterung macht von sich aus keine Netzwerkaufrufe, nutzt keine Analyse- oder Tracking-Dienste und lädt keinen Code aus dem Internet nach.
- **Versionsprüfung (freiwillig, standardmäßig aus):** Schaltest du sie auf der Optionsseite ein, ruft die Erweiterung höchstens einmal am Tag oder auf Knopfdruck die Datei `manifest.json` dieses Projekts von GitHub (`raw.githubusercontent.com`) ab. Es werden keine Angaben über dich oder besuchte Seiten mitgeschickt; GitHub erhält dabei technisch bedingt deine IP-Adresse. Bei einer Installation aus dem Chrome Web Store ist diese Funktion nicht aktiv.
- Inhalte der besuchten Seiten werden nur im Browser dargestellt, solange die 3D-Ansicht geöffnet ist. Sie werden weder gespeichert noch weitergegeben.
- CSS-Änderungen im Panel gelten nur für die geöffnete Seite und verschwinden beim Neuladen.
- Gespeichert werden die Einstellung und das letzte Ergebnis der Versionsprüfung sowie ein kurzer Vermerk im Sitzungsspeicher des Browsers (`chrome.storage.session`), wenn ein Link per Alt+Klick geöffnet wurde, damit die nächste Seite automatisch in der 3D-Ansicht starten kann. Der Vermerk wird beim nächsten Seitenaufruf gelöscht und spätestens beim Schließen des Browsers verworfen.

## Berechtigungen

| Berechtigung | Wozu |
| --- | --- |
| `activeTab` | Zugriff auf den aktuellen Tab, nur nach Klick auf das Symbol |
| `scripting` | Die 3D-Ansicht in die Seite einfügen |
| `storage` | Den Vermerk für den automatischen Start nach Alt+Klick und die Einstellung der Versionsprüfung |
| „Auf allen Websites“ (optional) | Nur wenn du sie auf der Optionsseite erteilst: automatischer Start der 3D-Ansicht nach Alt+Klick. Jederzeit widerrufbar. |

## Kontakt

Ralf Fleischer · Fragen und Hinweise über die [Issues auf GitHub](https://github.com/wrfleischer/dom3d-view/issues). Die vollständigen Kontaktdaten stehen im Impressum unter https://ralf-fleischer.de.

---

# Privacy policy – DOM 3D View (English)

DOM 3D View does **not collect, store or transmit any personal data**. By default it makes no network requests; it uses no analytics and loads no remote code. Page content is only rendered locally while the 3D view is open and is never stored or shared. If you enable the optional update check (off by default), it fetches this project's `manifest.json` from GitHub (`raw.githubusercontent.com`) at most once a day or on demand; no information about you or visited pages is sent, but GitHub technically receives your IP address. The update check is inactive when installed from the Chrome Web Store. Apart from that setting and its last result, the only stored item is a short flag in the browser's session storage after an Alt+click on a link, so the next page can open in 3D view; it is removed on the next page load. The optional "all sites" permission is only used for that automatic start and can be revoked at any time on the options page.
