# Chrome Web Store: Texte und Angaben zum Einreichen

Alles zum Kopieren in das Developer Dashboard (https://chrome.google.com/webstore/devconsole). Paket: `dom3d-view-1.7.2.zip`.

## Eintrag im Store (Reiter „Store listing“)

**Name** (aus manifest.json): DOM 3D View

**Kurzbeschreibung** (aus manifest.json, max. 132 Zeichen):
Zeigt Seiten als drehbare 3D-Ebenen. Text markieren, CSS ansehen und ändern, Links per Alt+Klick öffnen.

**Kategorie:** Entwicklertools (Developer Tools)

**Sprache:** Deutsch

**Ausführliche Beschreibung (Deutsch):**

```
DOM 3D View zeigt den Aufbau einer Webseite als drehbaren Stapel aus 3D-Ebenen, ähnlich der früheren 3D-Ansicht der Firefox-Entwicklertools.

Jedes Element der Seite wird zu einer eigenen Ebene. Je tiefer ein Element verschachtelt ist, desto weiter liegt es vorn. So siehst du auf einen Blick, wie eine Seite aufgebaut ist, wo Elemente übereinanderliegen und warum ein Layout anders aussieht als gedacht.

Was du damit tun kannst:
• Ansicht drehen, zoomen und verschieben, Abstand der Ebenen einstellen
• Mit der Maus über eine Ebene fahren: Tag, ID, Klassen, Größe und Tiefe
• Ebene anklicken oder Text markieren: CSS-Werte, Position und Pfad im Panel
• CSS-Werte direkt ändern, die Änderung wirkt sofort auf der echten Seite
• Geänderte Werte als CSS-Block kopieren oder alle Änderungen verwerfen
• Alt halten: alle Links werden rot markiert; Alt+Klick öffnet den Link

Bedienung: Symbol in der Browserleiste anklicken öffnet die Ansicht, erneutes Klicken oder Esc schließt sie.

Datenschutz: keine Netzwerkaufrufe, kein Tracking, kein nachgeladener Code, keine Speicherung von Seiteninhalten. Änderungen gelten nur bis zum Neuladen der Seite.

Quellcode (MIT-Lizenz): https://github.com/wrfleischer/dom3d-view
```

**Ausführliche Beschreibung (Englisch, optional als zweite Sprache):**

```
DOM 3D View shows the structure of a web page as a rotatable stack of 3D layers, similar to the former 3D view in Firefox DevTools.

Every element becomes its own layer; the deeper it is nested, the further forward it sits. See at a glance how a page is built, where elements overlap and why a layout looks different than expected.

• Rotate, zoom and pan the view, adjust layer spacing
• Hover a layer: tag, ID, classes, size and depth
• Click a layer or select text: CSS values, position and path in a panel
• Edit CSS values live on the real page; copy changes as CSS or discard them
• Hold Alt to highlight all links; Alt+click opens a link

Privacy: no network requests, no tracking, no remote code, no storage of page content.

Source code (MIT license): https://github.com/wrfleischer/dom3d-view
```

**Symbol:** `icons/icon128.png`

**Screenshots** (1280 × 800): `store/screenshot-1-3d-ansicht.png`, `store/screenshot-2-css-panel.png`

**Website:** https://github.com/wrfleischer/dom3d-view
**Support-URL:** https://github.com/wrfleischer/dom3d-view/issues

## Reiter „Privacy practices“

**Single purpose (Einziger Zweck):**
```
Displays the current web page as rotatable 3D layers so developers can inspect its structure and view and edit CSS values of individual elements.
```

**Begründung der Berechtigungen:**

| Berechtigung | Text zum Einfügen |
| --- | --- |
| activeTab | `Needed to access the current tab only after the user clicks the toolbar icon, in order to build the 3D view of that page.` |
| scripting | `Needed to inject the 3D view script (tilt.js, bundled with the extension) into the current tab when the user clicks the icon.` |
| storage | `Stores a short-lived flag in session storage after an Alt+click on a link, so the next page can open in 3D view automatically. No page content or personal data is stored.` |
| Host permission (optional, <all_urls>) | `Optional and only requested when the user enables it on the options page. Allows the 3D view to start automatically on the page opened via Alt+click. Can be revoked at any time.` |

**Remote code:** „No, I am not using remote code.“

**Data usage:** bei keiner Kategorie einen Haken setzen (es werden keine Nutzerdaten erhoben). Danach die drei Bestätigungen anhaken (kein Verkauf an Dritte, keine Nutzung für fremde Zwecke, keine Nutzung zur Kreditwürdigkeit).

**Privacy policy URL:** https://github.com/wrfleischer/dom3d-view/blob/main/PRIVACY.md

## Reiter „Distribution“

- Sichtbarkeit: Public
- Regionen: alle
- Kostenlos

## Microsoft Edge Add-ons (optional, kostenlos)

Dasselbe ZIP unter https://partner.microsoft.com/dashboard/microsoftedge hochladen, dieselben Texte verwenden.
