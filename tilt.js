(() => {
  const HOST_ID = "__dom3d_view_host";

  // Erneutes Klicken auf das Icon schließt die Ansicht.
  const existing = document.getElementById(HOST_ID);
  if (existing) {
    existing.__close?.();
    return;
  }

  const MAX_LAYERS = 1500;
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "META", "LINK", "TEMPLATE", "BR", "HEAD", "TITLE"]);

  // Eigene Darstellung eines Elements: nur sein Hintergrund, Rahmen, Schatten
  const PAINT_PROPS = [
    "background-color", "background-image", "background-size", "background-position", "background-repeat",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
    "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
    "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
    "border-top-left-radius", "border-top-right-radius", "border-bottom-left-radius", "border-bottom-right-radius",
    "box-shadow", "opacity"
  ];
  // Schrift- und Textwerte für die eigenen Textknoten
  const TEXT_PROPS = [
    "color", "font-family", "font-size", "font-weight", "font-style", "line-height",
    "letter-spacing", "text-align", "text-transform", "white-space", "word-spacing"
  ];
  // Diese Werte werden im Panel angezeigt und sind bearbeitbar
  const INSPECT_PROPS = [
    "display", "position", "z-index", "top", "right", "bottom", "left",
    "width", "height", "margin", "padding", "border-width", "box-sizing",
    "overflow", "transform", "opacity", "color", "background-color",
    "font-family", "font-size", "font-weight", "line-height", "text-align"
  ];

  // 1. Overlay mit Shadow DOM, damit Seiten-CSS die Ansicht nicht beeinflusst
  const host = document.createElement("div");
  host.id = HOST_ID;
  host.style.cssText = "position:fixed;inset:0;z-index:2147483647;";
  const root = host.attachShadow({ mode: "open" });

  // Stylesheet über adoptedStyleSheets, damit strikte CSP-Regeln der Seite nicht greifen
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    .stage {
      position: fixed; inset: 0; overflow: hidden; cursor: grab;
      background: radial-gradient(circle at 50% 40%, #2a2f3a 0%, #0a0c10 100%);
      perspective: 1800px; user-select: text;
    }
    .stage.dragging { cursor: grabbing; }
    .stage.pan { cursor: move; }
    .stage.pan.dragging { cursor: grabbing; }
    .scene {
      position: absolute; left: 50%; top: 50%; width: 0; height: 0;
      transform-style: preserve-3d;
    }
    .layer {
      position: absolute; box-sizing: border-box; pointer-events: auto;
      outline: 1px dotted rgba(255,255,255,0.18); outline-offset: -1px;
    }
    .stage.alt .layer.link { outline: 2px solid #ff3b3b; background-color: rgba(255, 59, 59, 0.22) !important; }
    .layer.hot { outline: 2px solid #ff3b7f; }
    .layer img { display: block; }
    .txt { position: absolute; pointer-events: auto; cursor: text; user-select: text; margin: 0; }
    .bar {
      position: fixed; top: 12px; left: 12px; z-index: 2;
      display: flex; gap: 10px; align-items: center;
      background: rgba(20,22,30,0.88); color: #eee; padding: 8px 12px;
      border-radius: 8px; font: 13px system-ui, sans-serif;
    }
    .bar label { display: flex; gap: 6px; align-items: center; }
    .bar button, .panel button {
      background: #2b3242; color: #eee; border: 1px solid #465069;
      border-radius: 6px; padding: 4px 10px; font: 13px system-ui, sans-serif; cursor: pointer;
    }
    .bar button:hover, .panel button:hover { background: #3a4459; }
    .info {
      position: fixed; z-index: 3; display: none; pointer-events: none;
      background: rgba(0,0,0,0.88); color: #fff; font: 12px ui-monospace, monospace;
      padding: 6px 8px; border-radius: 6px; max-width: 420px; white-space: pre-wrap;
    }
    .panel {
      position: fixed; right: 12px; top: 64px; z-index: 4; display: none;
      width: 400px; max-height: calc(100vh - 90px); overflow: auto;
      background: rgba(18,20,27,0.96); color: #e6e9f0; border: 1px solid #3a4459;
      border-radius: 10px; padding: 12px; font: 12px ui-monospace, Consolas, monospace;
    }
    .panel h3 { margin: 0 0 8px; font: 600 13px system-ui, sans-serif; }
    .panel .sel { color: #8fb4ff; word-break: break-all; margin-bottom: 8px; }
    .panel .warn { color: #ffb050; margin: 6px 0; }
    .panel table { width: 100%; border-collapse: collapse; }
    .panel td { padding: 2px 4px; vertical-align: middle; border-bottom: 1px solid #242a38; }
    .panel td:first-child { color: #8fa3c7; white-space: nowrap; width: 1%; }
    .panel input {
      width: 100%; box-sizing: border-box; background: #1b2030; color: #e6e9f0;
      border: 1px solid #3a4459; border-radius: 4px; padding: 2px 4px;
      font: 12px ui-monospace, Consolas, monospace;
    }
    .panel tr.changed input { border-color: #ff3b7f; }
    .panel .txtbox { white-space: pre-wrap; background: #1b2030; padding: 6px; border-radius: 6px; margin: 8px 0; }
    .panel .actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
    .hint {
      position: fixed; bottom: 12px; left: 12px; z-index: 2; color: #aab;
      font: 12px system-ui, sans-serif;
    }
  `);
  root.adoptedStyleSheets = [sheet];

  root.innerHTML = `
    <div class="stage"><div class="scene"></div></div>
    <div class="bar">
      <strong>3D-DOM-Ansicht</strong>
      <label>Abstand <input type="range" min="2" max="40" value="14"></label>
      <button data-act="reset">Zurücksetzen</button>
      <button data-act="undo">Änderungen verwerfen</button>
      <button data-act="close">Schließen (Esc)</button>
    </div>
    <div class="info"></div>
    <div class="panel"></div>
    <div class="hint">Leere Fläche ziehen: drehen · Mausrad: zoomen · Ebene oder Text anklicken: CSS anzeigen und ändern · Alt halten: Links rot · Alt+Klick auf Link: Seite öffnen · Leertaste halten + ziehen: verschieben · R: zurücksetzen · Esc: schließen</div>
  `;

  const stage = root.querySelector(".stage");
  const scene = root.querySelector(".scene");
  const info = root.querySelector(".info");
  const panel = root.querySelector(".panel");
  const gapInput = root.querySelector("input[type=range]");

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Zustand
  let scale = 1, cx = 0, cy = 0;
  let items = [];
  const layers = [];
  const layerToItem = new WeakMap();
  let gap = Number(gapInput.value);
  let rx = -20;
  let ry = -30;
  let zoom = 0;
  let panX = 0;
  let panY = 0;
  let panMode = false;
  let inspected = null;
  const originals = new Map(); // Element -> ursprüngliches style-Attribut
  const changes = new Map();   // Element -> Map(Eigenschaft -> Wert)
  let rebuildTimer = null;

  // 2. Elemente einsammeln (Dokumentreihenfolge, Verschachtelungstiefe merken)
  function collectItems() {
    items = [];
    const addItem = (el, depth) => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      items.push({
        el,
        depth,
        x: r.left + window.scrollX,
        y: r.top + window.scrollY,
        w: r.width,
        h: r.height
      });
    };
    const walk = (parent, depth) => {
      for (const child of parent.children) {
        if (items.length >= MAX_LAYERS) return;
        if (SKIP_TAGS.has(child.tagName)) continue;
        addItem(child, depth);
        walk(child, depth + 1);
      }
    };
    addItem(document.body, 0);
    walk(document.body, 1);
  }

  // 3. Ebene für ein Element: eigener Hintergrund/Rahmen, eigener Text, Bilder
  function buildLayer(item) {
    const el = item.el;
    const cs = getComputedStyle(el);
    const div = document.createElement("div");
    div.className = "layer";
    div.style.left = `${item.x * scale - cx}px`;
    div.style.top = `${item.y * scale - cy}px`;
    div.style.width = `${item.w * scale}px`;
    div.style.height = `${item.h * scale}px`;
    div.style.transform = `translateZ(${item.depth * gap}px)`;

    for (const p of PAINT_PROPS) {
      div.style.setProperty(p, cs.getPropertyValue(p));
    }

    if (el.tagName === "IMG") {
      const img = document.createElement("img");
      img.src = el.currentSrc || el.src;
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = cs.objectFit;
      div.appendChild(img);
    }

    for (const node of el.childNodes) {
      if (node.nodeType !== 3) continue;
      const text = node.textContent;
      if (!text.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rr = range.getBoundingClientRect();
      if (rr.width < 1 || rr.height < 1) continue;

      const s = document.createElement("div");
      s.className = "txt";
      s.textContent = text;
      s.style.left = `${(rr.left + window.scrollX - item.x) * scale}px`;
      s.style.top = `${(rr.top + window.scrollY - item.y) * scale}px`;
      s.style.width = `${rr.width * scale}px`;
      for (const p of TEXT_PROPS) {
        let v = cs.getPropertyValue(p);
        if ((p === "font-size" || p === "line-height" || p === "letter-spacing" || p === "word-spacing") && v !== "normal") {
          const n = parseFloat(v);
          if (!isNaN(n)) v = `${n * scale}px`;
        }
        s.style.setProperty(p, v);
      }
      div.appendChild(s);
    }

    layerToItem.set(div, item);
    if (el.closest && el.closest("a[href]")) div.classList.add("link");
    return div;
  }

  // Alle Ebenen neu aufbauen (nach Start und nach Änderungen am CSS)
  function buildScene() {
    const docEl = document.documentElement;
    const docW = Math.max(docEl.scrollWidth, window.innerWidth);
    const docH = Math.max(docEl.scrollHeight, window.innerHeight);
    scale = Math.min(1, 1000 / Math.max(docW, docH));
    cx = (docW * scale) / 2;
    cy = (docH * scale) / 2;

    collectItems();
    layers.length = 0;
    scene.replaceChildren();
    const frag = document.createDocumentFragment();
    for (const item of items) {
      const div = buildLayer(item);
      layers.push({ div, item });
      frag.appendChild(div);
    }
    scene.appendChild(frag);
    applyScene();
  }

  const applyScene = () => {
    scene.style.transform = `translate(${panX}px, ${panY}px) translateZ(${zoom}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  const applyGap = () => {
    for (const { div, item } of layers) {
      div.style.transform = `translateZ(${item.depth * gap}px)`;
    }
  };

  const findLayer = (node) => {
    let n = node;
    while (n && n !== stage) {
      if (n.classList && n.classList.contains("layer")) return n;
      n = n.parentNode;
    }
    return null;
  };
  const getSelection = () => (root.getSelection ? root.getSelection() : window.getSelection());

  // 4. CSS-Änderungen direkt am echten Element
  function setStyle(el, prop, value) {
    if (!originals.has(el)) originals.set(el, el.getAttribute("style") || "");
    if (value === "") {
      el.style.removeProperty(prop);
    } else {
      el.style.setProperty(prop, value);
    }
    if (!changes.has(el)) changes.set(el, new Map());
    const current = el.style.getPropertyValue(prop);
    if (current === "") {
      changes.get(el).delete(prop);
    } else {
      changes.get(el).set(prop, current);
    }
    if (changes.get(el).size === 0) changes.delete(el);
  }

  function undoAll() {
    for (const [el, orig] of originals) {
      if (orig) el.setAttribute("style", orig);
      else el.removeAttribute("style");
    }
    originals.clear();
    changes.clear();
    buildScene();
    if (inspected) {
      const layer = layers.find((l) => l.item.el === inspected.el);
      if (layer) inspect(layer.div, inspected.selText);
    }
  }

  function scheduleRebuild() {
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(() => {
      buildScene();
    }, 250);
  }

  // 5. Inspektor-Panel
  function selectorOf(el) {
    const parts = [];
    let n = el;
    while (n && n.nodeType === 1 && n !== document.documentElement) {
      let s = n.tagName.toLowerCase();
      if (n.id) {
        s += "#" + n.id;
      } else if (n.classList.length) {
        s += "." + [...n.classList].slice(0, 3).join(".");
      }
      const sibs = n.parentElement ? [...n.parentElement.children].filter((c) => c.tagName === n.tagName) : [];
      if (sibs.length > 1) s += `:nth-of-type(${sibs.indexOf(n) + 1})`;
      parts.unshift(s);
      if (n.id) break;
      n = n.parentElement;
    }
    return parts.join(" > ");
  }

  function inspect(layer, selectedText) {
    const item = layerToItem.get(layer);
    if (!item) return;
    const el = item.el;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const dX = Math.round(r.left + window.scrollX - item.x);
    const dY = Math.round(r.top + window.scrollY - item.y);
    const dW = Math.round(r.width - item.w);
    const dH = Math.round(r.height - item.h);
    const moved = dX || dY || dW || dH;
    const elChanges = changes.get(el) || new Map();

    inspected = { el, selText: selectedText || "" };

    const rows = INSPECT_PROPS.map((p) => {
      const isChanged = elChanges.has(p);
      const value = isChanged ? elChanges.get(p) : cs.getPropertyValue(p);
      return `<tr class="${isChanged ? "changed" : ""}"><td>${esc(p)}</td><td><input data-prop="${esc(p)}" value="${esc(value)}"></td></tr>`;
    }).join("");

    const deltaText = moved
      ? `<div class="warn">Abweichung zur Seite: x ${dX} · y ${dY} · w ${dW} · h ${dH} px (Layout hat sich verändert, Ansicht wird aktualisiert)</div>`
      : `<div>Position stimmt mit der Seite überein.</div>`;

    panel.innerHTML = `
      <h3>${esc(el.tagName.toLowerCase())}${el.id ? " #" + esc(el.id) : ""} · Ebene ${item.depth}</h3>
      <div class="sel">${esc(selectorOf(el))}</div>
      <table>
        <tr><td>Box (Seite)</td><td>x ${Math.round(item.x)} · y ${Math.round(item.y)} · ${Math.round(item.w)} × ${Math.round(item.h)} px</td></tr>
      </table>
      ${deltaText}
      ${selectedText ? `<div class="txtbox">${esc(selectedText)}</div>` : ""}
      <div class="sel">Werte ändern: Eingabe mit Enter übernehmen. Geänderte Werte sind rot markiert.</div>
      <table>${rows}</table>
      <div class="actions">
        <button data-pact="mark">Auf Seite markieren</button>
        <button data-pact="copy">${elChanges.size ? "Änderungen kopieren" : "CSS kopieren"}</button>
        <button data-pact="show">Auf Seite zeigen</button>
        <button data-pact="closepanel">Panel schließen</button>
      </div>
    `;
    panel.style.display = "block";
  }

  // Änderung übernehmen, sobald ein Feld verlassen oder mit Enter bestätigt wird
  const applyFromInput = (e) => {
    const prop = e.target.dataset && e.target.dataset.prop;
    if (!prop || !inspected) return;
    setStyle(inspected.el, prop, e.target.value.trim());
    const row = e.target.closest("tr");
    const elChanges = changes.get(inspected.el);
    if (row) row.classList.toggle("changed", !!(elChanges && elChanges.has(prop)));
    scheduleRebuild();
  };
  panel.addEventListener("input", applyFromInput);
  panel.addEventListener("change", applyFromInput);

  panel.addEventListener("click", (e) => {
    const act = e.target.dataset && e.target.dataset.pact;
    if (!act || !inspected) return;
    const el = inspected.el;
    if (act === "closepanel") {
      panel.style.display = "none";
      inspected = null;
    } else if (act === "mark") {
      const prev = el.style.outline;
      el.style.outline = "3px solid #ff3b7f";
      setTimeout(() => { el.style.outline = prev; }, 2500);
    } else if (act === "copy") {
      const elChanges = changes.get(el);
      const cs = getComputedStyle(el);
      const lines = elChanges
        ? [...elChanges].map(([p, v]) => `  ${p}: ${v};`)
        : INSPECT_PROPS.map((p) => `  ${p}: ${cs.getPropertyValue(p)};`);
      const css = `${selectorOf(el)} {\n${lines.join("\n")}\n}`;
      navigator.clipboard.writeText(css).then(
        () => { e.target.textContent = "Kopiert"; },
        () => { e.target.textContent = "Kopieren fehlgeschlagen"; }
      );
    } else if (act === "show") {
      close();
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      const prev = el.style.outline;
      el.style.outline = "3px solid #ff3b7f";
      setTimeout(() => { el.style.outline = prev; }, 2000);
    }
  });

  // 6. Interaktion
  let drag = null;
  let dragMoved = false;

  stage.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    const target = e.composedPath()[0];
    // Auf Text nicht drehen, damit Markieren funktioniert
    if (target && target.classList && target.classList.contains("txt") && !panMode) return;
    drag = { x: e.clientX, y: e.clientY };
    dragMoved = false;
    stage.classList.add("dragging");
  });

  const onMouseMove = (e) => {
    if (drag) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      if (panMode) {
        // Leertaste gedrückt: Ansicht in der Fläche verschieben statt drehen
        panX += dx;
        panY += dy;
      } else {
        ry += dx * 0.4;
        rx = Math.max(-90, Math.min(90, rx - dy * 0.4));
      }
      drag.x = e.clientX;
      drag.y = e.clientY;
      applyScene();
      info.style.display = "none";
      return;
    }
    // Hover-Info
    const layer = findLayer(e.composedPath()[0]);
    for (const { div } of layers) div.classList.remove("hot");
    if (layer) {
      const item = layerToItem.get(layer);
      const el = item.el;
      const cls = typeof el.className === "string" && el.className.trim()
        ? "." + el.className.trim().split(/\s+/).join(".")
        : "";
      const link = el.closest ? el.closest("a[href]") : null;
      info.textContent =
        `<${el.tagName.toLowerCase()}${el.id ? " #" + el.id : ""}>${cls}\n` +
        `${Math.round(item.w)} × ${Math.round(item.h)} px · Ebene ${item.depth}` +
        (link ? `\nAlt+Klick öffnet: ${link.href}` : "");
      info.style.display = "block";
      info.style.left = e.clientX + 14 + "px";
      info.style.top = e.clientY + 14 + "px";
      layer.classList.add("hot");
    } else {
      info.style.display = "none";
    }
  };

  const onMouseUp = () => {
    drag = null;
    stage.classList.remove("dragging");
  };

  // Textmarkierung inspizieren
  stage.addEventListener("mouseup", () => {
    setTimeout(() => {
      const sel = getSelection();
      const text = sel ? sel.toString().trim() : "";
      if (!text || !sel.anchorNode) return;
      const anchor = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentNode : sel.anchorNode;
      const layer = findLayer(anchor);
      if (layer) inspect(layer, text);
    }, 0);
  });

  stage.addEventListener("click", (e) => {
    if (dragMoved) return;
    const sel = getSelection();
    if (sel && sel.toString().trim()) return; // Markierung wurde oben schon behandelt
    const layer = findLayer(e.composedPath()[0]);
    if (!layer) return;
    const item = layerToItem.get(layer);
    const link = item.el.closest ? item.el.closest("a[href]") : null;
    // Strg+Klick (Mac: Cmd+Klick) auf einen Link: Zielseite in neuem Tab öffnen
    if (e.altKey && link) {
      // Alt+Klick: Zielseite im selben Tab öffnen. Vorher wird vermerkt, dass die
      // neue Seite automatisch in der 3D-Ansicht starten soll (nur mit erteilter Berechtigung).
      const target = link.href;
      let done = false;
      const go = () => { if (!done) { done = true; window.location.href = target; } };
      chrome.runtime.sendMessage({ type: "dom3d:pending" }).then(go, go);
      setTimeout(go, 500);
      return;
    }
    inspect(layer, "");
  });

  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoom = Math.max(-3000, Math.min(1500, zoom - e.deltaY * 0.6));
    applyScene();
  }, { passive: false });

  const reset = () => {
    rx = -20; ry = -30; zoom = 0; panX = 0; panY = 0;
    applyScene();
  };

  root.querySelector(".bar").addEventListener("click", (e) => {
    const act = e.target.dataset && e.target.dataset.act;
    if (act === "close") close();
    if (act === "reset") reset();
    if (act === "undo") undoAll();
  });

  gapInput.addEventListener("input", () => {
    gap = Number(gapInput.value);
    applyGap();
  });

  const onKeyUp = (e) => {
    if (e.key === "Alt") {
      stage.classList.remove("alt");
    }
    if (e.code === "Space") {
      panMode = false;
      stage.classList.remove("pan");
    }
  };

  const onKeyDown = (e) => {
    // Tasten in Eingabefeldern nicht abfangen
    const t = e.composedPath()[0];
    if (t && t.tagName === "INPUT") return;
    if (e.key === "Alt") {
      e.preventDefault();
      stage.classList.add("alt");
      return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      panMode = true;
      stage.classList.add("pan");
      return;
    }
    if (e.key === "Escape") close();
    if (e.key === "r" || e.key === "R") reset();
  };

  stage.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseup", onMouseUp);
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);

  function close() {
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
    window.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("keyup", onKeyUp, true);
    clearTimeout(rebuildTimer);
    host.remove();
  }
  host.__close = close;

  document.documentElement.appendChild(host);
  buildScene();
})();
