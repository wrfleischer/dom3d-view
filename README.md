# DOM 3D View

Eine Nachbildung der früheren 3D-Ansicht der Firefox-Entwicklertools, erweitert um Inspektion und Live-Bearbeitung von CSS. Jedes Element der Seite wird als eigene Ebene dargestellt, die Ebenen liegen je nach Verschachtelungstiefe übereinander und lassen sich drehen.

![DOM 3D View: Webseite als drehbare 3D-Ebenen](store/screenshot-1-3d-ansicht.png)

## Installation

**[DOM 3D View im Chrome Web Store installieren](https://chromewebstore.google.com/detail/fbdpippcgkmaokekkccchafcdheejmfk)**

Das ist der einfachste Weg, neue Versionen installiert der Browser dann von selbst.

### Alternativ: direkt aus diesem Repository

0. Oben auf dieser Seite **Code → Download ZIP** wählen und das ZIP entpacken (oder `git clone https://github.com/wrfleischer/dom3d-view.git`).
1. In Chrome, Chromium, Edge, Brave oder einem anderen Chromium-Browser `chrome://extensions` öffnen (in Edge `edge://extensions`).
2. Oben rechts den **Entwicklermodus** aktivieren.
3. **Entpackte Erweiterung laden** wählen und den entpackten Ordner auswählen (den, in dem `manifest.json` liegt).
4. Nach Änderungen an den Dateien die Erweiterung über das Neuladen-Symbol aktualisieren.

## Neue Versionen

Bei der Installation aus dem Chrome Web Store musst du nichts tun. Alles Weitere in diesem Abschnitt gilt nur für die Installation aus dem Repository.

Auf der Optionsseite kannst du einschalten, dass die Erweiterung höchstens einmal am Tag bei GitHub nach einer neuen Version schaut. Gibt es eine, steht „Neu“ am Symbol, und auf der Optionsseite erscheint der Link. Installiert wird nichts von selbst:

- **Mit Git oder GitHub Desktop:** „Pull“ ausführen, dann auf der Optionsseite „Neue Dateien laden“ anklicken.
- **Mit ZIP:** neues ZIP herunterladen, die Dateien im bisherigen Ordner ersetzen, dann „Neue Dateien laden“ anklicken.

## Öffnen und Schließen

- Icon in der Browserleiste anklicken öffnet die 3D-Ansicht der aktuellen Seite.
- Erneutes Klicken auf das Icon oder **Esc** schließt sie.

## Bedienung

| Aktion | Wirkung |
| --- | --- |
| Leere Fläche ziehen | Ansicht drehen |
| **Leertaste halten** und ziehen | Ansicht in der Fläche verschieben |
| Mausrad | Zoomen |
| **R** oder Knopf „Zurücksetzen“ | Drehung, Zoom und Verschiebung zurücksetzen |
| Hover über eine Ebene | Tag, ID, Klassen, Größe und Ebenentiefe anzeigen |
| Klick auf eine Ebene | Panel mit CSS, Position und Pfad öffnen |
| Text markieren | Panel für das Element des markierten Textes öffnen |
| **Alt halten** | Alle Links werden rot markiert |
| **Alt+Klick** auf einen Link | Zielseite im selben Tab öffnen |
| Abstand-Regler | Abstand zwischen den Ebenen einstellen |
| „Änderungen verwerfen“ | Alle CSS-Änderungen rückgängig machen |

## Das Panel

- **Pfad und Box:** Position und Größe des Elements auf der Seite.
- **Abweichung:** Zeigt an, ob sich das Layout seit dem Aufbau der Ansicht verändert hat.
- **CSS-Werte:** Jeder Wert ist ein Eingabefeld. Eine Änderung wirkt sofort auf der echten Seite, geänderte Werte sind rot markiert.
- **Auf Seite markieren:** Hebt das Element auf der Seite hervor.
- **CSS kopieren:** Kopiert alle geänderten Werte als CSS-Block, oder alle Werte, wenn nichts geändert wurde.
- **Auf Seite zeigen:** Schließt die 3D-Ansicht und scrollt zum Element.

Änderungen gelten nur bis zum Neuladen der Seite. Sie werden nicht in die Stylesheets der Seite geschrieben.

## Optionen: automatische 3D-Ansicht nach Alt+Klick

Standardmäßig öffnet Alt+Klick die Zielseite, und du musst danach einmal auf das Icon klicken.

Auf der Optionsseite der Erweiterung (in `chrome://extensions` unter Details, Punkt „Optionen“) kannst du die Berechtigung „Auf allen Websites Daten lesen und ändern“ erteilen. Danach startet die 3D-Ansicht nach einem Alt+Klick automatisch auf der neuen Seite. Mit „Berechtigung entziehen“ schaltest du das wieder aus.

## Datenschutz

Ausführlich: [PRIVACY.md](PRIVACY.md)


- Standardmäßig keine Netzwerkaufrufe, keine Analytics, kein Remote-Code, keine Speicherung von Seiteninhalten.
- Nur wenn du die Versionsprüfung einschaltest, wird höchstens einmal am Tag die Versionsdatei von GitHub abgerufen.
- Berechtigungen: `activeTab` und `scripting` für Icon-Klick und Ansicht, `storage` für die Vormerkung einer automatischen Öffnung nach Alt+Klick und die Einstellung der Versionsprüfung.
- Die optionale Berechtigung „Auf allen Websites“ wird nur auf Wunsch erteilt und kann jederzeit entzogen werden.

## Einschränkungen

- Pseudo-Elemente (`::before`, `::after`), SVG, Canvas und Videos werden nur angenähert oder fehlen.
- Eingabefelder zeigen ihren Wert nicht als Text.
- Komplexe Flex- und Grid-Layouts können leicht abweichen. Die Abweichungsanzeige im Panel hilft beim Finden solcher Stellen.
- Bei sehr großen Seiten werden höchstens 1500 Elemente dargestellt.
- Auf internen Browserseiten (`chrome://`) und im Chrome Web Store funktioniert die Erweiterung nicht.
- Die Erweiterung wurde nicht in allen Browsern getestet.

## Mitmachen

Fehler gefunden oder eine Idee? Gern als [Issue](https://github.com/wrfleischer/dom3d-view/issues) melden. Pull Requests sind willkommen: Repository forken, Änderung in einem eigenen Branch machen, Pull Request öffnen. Bitte die Grundsätze aus „Datenschutz“ beibehalten: keine Netzwerkaufrufe außer der freiwilligen Versionsprüfung, kein Remote-Code, nur die nötigen Berechtigungen.

## Lizenz

MIT, siehe [LICENSE](LICENSE). © 2026 Ralf Fleischer
