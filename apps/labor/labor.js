// Das Labor – begehbare Übersicht der Kunststücke (Wissenschaft und Zauberkunst)
// Draufsicht im Stil von Kachel-Räumen. Inhalte: Kartentexte aus /K/, Video-IDs aus
// /assets/js/trickvideos.js (window.WUZ_TRICK_VIDEOS).
// Türen: Welche Räume offen sind, hängt vom Herkunftslink ab (?G, ?X, ?K, ?von=G …
// oder Referrer /G/, /X/, /K/, /C/ …). Einmal geöffnete Türen merkt sich der Browser.
(function () {
  "use strict";

  var T = 32;            // Weltpixel je Kachel
  var RES = 2;           // Auflösung der vorgerenderten Karte
  var COLS = 42, ROWS = 31;
  var DOOR_ROW = 15;

  // ------------------------------------------------------------------ Inhalte
  var ROOMS = {
    kab: { name: "Das Staunkabinett", kit: "Grundausstattung", x0: 1, x1: 12, door: 6,
      floor: "wood", glow: [232, 183, 58],
      teaser: "Vier kleine Experimente aus der Dose der Grundausstattung: drei Kästchen, ein Pendel, Symbolchips und eine gefaltete Karte.",
      key: "Den Schlüssel trägt die Dose der Grundausstattung. Scanne ihren QR-Code." },
    werk: { name: "Die Werkstatt", kit: "Zauberkoffer", x0: 14, x1: 27, door: 20,
      floor: "slate", glow: [120, 210, 255],
      teaser: "Ein Motor aus der Hand, eine Rollbahn, die der Formel widerspricht, ein Rohr vor dem Spiegel und ein Faden, der wieder ganz wird.",
      key: "Diese Tür öffnet nur der Schlüssel des ganzen Zauberkoffers: der QR-Code der Kompaktbox." },
    wun: { name: "Die Wunderkammer", kit: "Ergänzungsbox", x0: 29, x1: 40, door: 34,
      floor: "carpet", glow: [200, 140, 255],
      teaser: "Das Brett der Wunder, die Wendedose und eine KI, die aus Streichhölzern lernt.",
      key: "Der Schlüssel steckt im Boden der Ergänzungsbox. Scanne den QR-Code dort." }
  };
  var ROOM_ORDER = ["kab", "werk", "wun"];

  var STATIONS = [
    { id: "C", room: "kab", tx: 2, ty: 4, title: "Die wundersamen Schachteln", sub: "Charpentier-Kästchen",
      text: "Drei gleiche Kästchen im Stapel, und das oberste allein fühlt sich schwerer an als alle drei zusammen." },
    { id: "P", room: "kab", tx: 8, ty: 4, title: "Das Pendel, das deinen Gedanken folgt", sub: "Pendel",
      text: "Dein Zuschauer denkt nur „links, rechts“, und das Pendel schwingt. Mit den Kontrollen nach Chevreul." },
    { id: "Z", room: "kab", tx: 2, ty: 10, title: "Der Herr über den Zufall", sub: "Symbolchips",
      text: "Sieben Chips, ein Zufallsexperiment, das dein Zuschauer selbst schüttelt, und du weißt vorher, welcher übrig bleibt." },
    { id: "T", room: "kab", tx: 8, ty: 10, title: "Die Falltür", sub: "Gefaltete Karte",
      text: "Eine Karte mit einer kleinen Tür. Ein paar Faltungen, und zum Schluss ist sie umgedreht." },
    { id: "H", room: "werk", tx: 16, ty: 4, title: "Der Motor aus der Hand", sub: "Homopolarmotor",
      text: "Der einfachste Elektromotor der Welt: Batterie, Schraube, Magnet und ein Stück Draht, und es dreht sich." },
    { id: "E", room: "werk", tx: 22, ty: 4, title: "Erst messen, dann rechnen", sub: "Ellipsen-Rollbahn",
      text: "Sechs Scheiben, eine Rollbahn: erst den Umfang messen, dann mit einer einleuchtenden Formel nachrechnen, die nicht passt." },
    { id: "M", room: "werk", tx: 16, ty: 10, title: "Kreis oder Quadrat?", sub: "Mehrdeutiger Zylinder",
      text: "Ein Rohr vor dem Spiegel: Von vorn ist sein Rand ein Kreis, im Spiegel ein Quadrat." },
    { id: "F", room: "werk", tx: 22, ty: 10, title: "Der Hindufaden", sub: "Fadenkarte aus dem 3D-Drucker",
      text: "Ein Faden wird in Stücke gerissen und ist am Ende wieder ganz. Mit einer Geschichte nach Nick Lewin." },
    { id: "B", room: "wun", tx: 30, ty: 4, title: "Nur die Frage bleibt", sub: "Brett der Wunder",
      text: "Dein Zuschauer zieht frei über neun Felder, nach jedem Zug kommt etwas fort, und am Ende steht seine Münze auf dem Fragezeichen. Mit Geschichte zum Anhören." },
    { id: "I", room: "wun", tx: 36, ty: 4, title: "Die Wendedose", sub: "Inverter mit Kugelbox",
      text: "Eine Kugel allein läuft auf die Dose zu, zwei zusammen bleiben auf Abstand. Gewendet klappt es nicht mehr." },
    { id: "N", room: "wun", tx: 33, ty: 10, title: "Die KI aus Stiften und Perlen", sub: "NIM-KI-Lernbrett",
      text: "Steckbrett, Ziehbox und bunte Perlen spielen NIM gegen dein Publikum und lernen aus jeder Niederlage, ganz ohne Strom." },
    { id: "start", room: null, tx: 20, ty: 21, noOrb: true }
  ];

  var INTRO_LEFT =
    "<h2>Worum es hier geht</h2>" +
    "<p>Noch nie war Wissen so leicht zu haben wie heute, und trotzdem wächst das Misstrauen gegenüber der Wissenschaft. Mehr Fakten allein helfen dabei wenig. Der Rechtswissenschaftler Dan Kahan hat gezeigt, dass Menschen mit mehr naturwissenschaftlichem Wissen bei Streitthemen oft noch weiter auseinanderliegen: Sie nutzen ihr Wissen, um die Meinung der eigenen Gruppe zu verteidigen.</p>" +
    "<p>Was fehlt, ist das Staunen. Wir staunen, wenn die Welt anders ist als erwartet. Das Gehirn hat etwas vorhergesagt, und es kam anders. In diesem Moment verteidigt es sich nicht, es lernt. Die Philosophin Helen De Cruz beschreibt Staunen deshalb als ein Gefühl, das uns meldet: Dein Bild von der Welt muss überarbeitet werden.</p>";
  var INTRO_RIGHT =
    "<p>Die Zauberkunst erzeugt diesen Moment zuverlässig und mit wenig Aufwand. Wer ein Kunststück sieht, fragt sofort: Wie kann das sein? Mit derselben Frage beginnt jede Wissenschaft. Darum ist jedes Kunststück in diesem Labor auch ein kleines Experiment nach dem Dreiklang Spielen, Staunen, Erkennen. Mehr dazu unter <a href=\"/hintergrund/\" target=\"_blank\" rel=\"noopener\">Hintergrund</a> und im Buch „Wissenschaft und Zauberkunst“.</p>" +
    "<p><strong>So funktioniert das Labor.</strong> Hinter jeder Tür wartet ein Abenteuer. Welche Türen offen sind, hängt davon ab, mit welchem Schlüssel du gekommen bist. Geh nah an eine Tür, dann verrät dir das Schild, was dahinter liegt.</p>";


  // ------------------------------------------------------------------ Englisch
  var LANG = (typeof document !== "undefined" && document.documentElement &&
              document.documentElement.lang === "en") ? "en" : "de";
  var UI = {
    de: { base: "/", guest: "Gast", mat: "WILLKOMMEN", open: "Die Tür ist offen", locked: "Verschlossen", enter: "Tritt ein!",
      mist: "In dieser Kugel zieht noch Nebel. Das Video ist in Arbeit.", watch: "Video ansehen", big: "⛶ Groß ansehen",
      videoNote: 'Erst beim Klick wird das Video von YouTube geladen. <a href="/datenschutz/#labor" target="_blank" rel="noopener">Datenschutz</a>',
      read: "Ganze Anleitung lesen", newTab: "Öffnet in einem neuen Tab, du bleibst im Labor.", video: "Video: ",
      keyOpens: "Dein Schlüssel öffnet: ", allLocked: "Alle Türen sind noch verschlossen. Geh nah heran: Die Schilder verraten, was dahinter wartet.",
      back: "Willkommen zurück. Das Buch auf dem Pult erklärt, wie das Labor funktioniert.", article: /^(Die|Das) / },
    en: { base: "/en/", guest: "Guest", mat: "WELCOME", open: "The door is open", locked: "Locked", enter: "Step inside!",
      mist: "Mist still swirls in this globe. The video is in the making.", watch: "Watch the video", big: "⛶ Full screen",
      videoNote: 'The video is loaded from YouTube only when you click. <a href="/en/privacy/#lab" target="_blank" rel="noopener">Privacy</a>',
      read: "Read the full instructions", newTab: "Opens in a new tab, so you stay in the lab.", video: "Video: ",
      keyOpens: "Your key opens: ", allLocked: "All doors are still locked. Walk up to one: the signs tell you what is waiting behind it.",
      back: "Welcome back. The book on the lectern explains how the lab works.", article: /^The / }
  }[LANG];

  if (LANG === "en") {
    var EN_ROOMS = {
      kab: ["The Wonder Cabinet", "basic kit",
        "Four small experiments from the basic kit box: three boxes, a pendulum, symbol chips and a folded card.",
        "The key is on the basic kit box. Scan its QR code."],
      werk: ["The Workshop", "magic case",
        "A motor in your hand, a rolling track that contradicts the formula, a tube in front of a mirror and a thread that becomes whole again.",
        "Only the key of the whole magic case opens this door: the QR code of the compact box."],
      wun: ["The Cabinet of Curiosities", "add-on box",
        "The board of wonders, the reversible box and an AI that learns with matches.",
        "The key sits in the bottom of the add-on box. Scan the QR code there."]
    };
    Object.keys(EN_ROOMS).forEach(function (id) {
      var e = EN_ROOMS[id], r = ROOMS[id];
      r.name = e[0]; r.kit = e[1]; r.teaser = e[2]; r.key = e[3];
    });
    var EN_ST = {
      C: ["The Baffling Boxes", "Charpentier boxes", "Three identical boxes in a stack, and the top one alone feels heavier than all three together."],
      P: ["The pendulum that follows your thoughts", "Pendulum", "Your spectator only thinks “left, right”, and the pendulum swings. With Chevreul’s checks."],
      Z: ["Master of Chance", "Symbol chips", "Seven chips, a chance experiment your spectator shakes themselves, and you know in advance which one will be left."],
      T: ["The trapdoor", "Folded card", "A card with a small door. A few folds, and in the end it is turned over."],
      H: ["The Motor in Your Hand", "Homopolar motor", "The simplest electric motor in the world: battery, screw, magnet and a piece of wire, and it spins."],
      E: ["Measure first, then calculate", "Ellipse rolling track", "Six discs, one rolling track: measure the circumference first, then check it with a convincing formula that does not fit."],
      M: ["Circle or square?", "Ambiguous cylinder", "A tube in front of a mirror: from the front its rim is a circle, in the mirror a square."],
      F: ["The Hindu thread", "3D-printed thread card", "A thread is broken into pieces and is whole again at the end. With a story after Nick Lewin."],
      B: ["Only the question remains", "Board of wonders", "Your spectator moves freely across nine squares, something is taken away after every move, and in the end their coin stands on the question mark. With the story as audio."],
      I: ["The reversible box", "Inverter with ball box", "One ball alone runs to the box, two together keep their distance. Turned over, it stops working."],
      N: ["The AI made of pins and beads", "NIM learning board", "A pegboard, a draw box and coloured beads play NIM against your audience and learn from every defeat, without electricity."]
    };
    STATIONS.forEach(function (st) {
      var e = EN_ST[st.id];
      if (e) { st.title = e[0]; st.sub = e[1]; st.text = e[2]; }
    });
    INTRO_LEFT =
      "<h2>What this is about</h2>" +
      "<p>Knowledge has never been as easy to get as it is today, and yet distrust of science keeps growing. More facts alone do little about it. The legal scholar Dan Kahan showed that people with more scientific knowledge are often even further apart on contested issues: they use what they know to defend the views of their own group.</p>" +
      "<p>What is missing is wonder. We feel wonder when the world turns out differently from what we expected. The brain predicted something, and something else happened. In that moment it does not defend itself, it learns. The philosopher Helen De Cruz therefore describes wonder as a feeling that tells us: your picture of the world needs revising.</p>";
    INTRO_RIGHT =
      "<p>Magic creates this moment reliably and with little effort. Anyone who sees a trick immediately asks: how can that be? Every science begins with the same question. That is why each trick in this lab is also a small experiment along the triad of playing, wondering, understanding. More under <a href=\"/en/background/\" target=\"_blank\" rel=\"noopener\">Background</a> and in the book “Wissenschaft und Zauberkunst” (Science and Magic).</p>" +
      "<p><strong>How the lab works.</strong> Behind every door an adventure is waiting. Which doors are open depends on the key you came with. Walk up to a door and its sign tells you what lies behind it.</p>";
  }

  // Herkunftscode → Räume
  var CODE_ROOMS = {
    K: ["kab", "werk", "wun"],
    G: ["kab"], PZ: ["kab"], C: ["kab"], P: ["kab"], Z: ["kab"], T: ["kab"],
    X: ["wun"], B: ["wun"], W: ["wun"], I: ["wun"], N: ["wun"],
    H: ["werk"], E: ["werk"], M: ["werk"], F: ["werk"], A: ["werk"]
  };

  function codesFrom(search, hash, referrer, host) {
    var codes = [];
    function add(v) {
      if (!v) return;
      String(v).split(/[,;+ ]+/).forEach(function (c) {
        c = c.trim().toUpperCase();
        if (CODE_ROOMS[c] && codes.indexOf(c) < 0) codes.push(c);
      });
    }
    (search || "").replace(/^\?/, "").split("&").forEach(function (part) {
      if (!part) return;
      var i = part.indexOf("=");
      var raw = i < 0 ? part : part.slice(i + 1);
      try { raw = decodeURIComponent(raw.replace(/\+/g, " ")); } catch (e) { /* roh lassen */ }
      add(raw);
    });
    add((hash || "").replace(/^#/, ""));
    if (referrer) {
      var m = /^https?:\/\/([^\/]+)(\/[^?#]*)/.exec(referrer);
      if (m && (!host || m[1] === host)) {
        var p = /^\/(?:en\/)?([A-Za-z]{1,2})\/?$/.exec(m[2]);
        if (p) add(p[1]);
      }
    }
    return codes;
  }

  function roomsFor(codes) {
    var out = {};
    codes.forEach(function (c) { (CODE_ROOMS[c] || []).forEach(function (r) { out[r] = true; }); });
    return out;
  }

  // ------------------------------------------------------------------ Karte
  var FLOOR = 0, WALL = 1, DOOR = 2, PROP = 3;
  var grid, floorKind, props, open = {};

  function idx(x, y) { return y * COLS + x; }
  function inMap(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS; }

  function roomAt(x, y) {
    if (y >= 0 && y < DOOR_ROW) {
      for (var i = 0; i < ROOM_ORDER.length; i++) {
        var r = ROOMS[ROOM_ORDER[i]];
        if (x >= r.x0 && x <= r.x1) return ROOM_ORDER[i];
      }
    }
    return null;
  }

  function buildGrid() {
    grid = new Uint8Array(COLS * ROWS);
    floorKind = new Array(COLS * ROWS);
    props = [];
    var x, y;
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) grid[idx(x, y)] = WALL;
    ROOM_ORDER.forEach(function (id) {
      var r = ROOMS[id];
      for (y = 1; y < DOOR_ROW; y++) for (x = r.x0; x <= r.x1; x++) {
        grid[idx(x, y)] = FLOOR; floorKind[idx(x, y)] = r.floor;
      }
      for (x = r.door; x <= r.door + 1; x++) {
        grid[idx(x, DOOR_ROW)] = DOOR; floorKind[idx(x, DOOR_ROW)] = "foyer";
      }
    });
    for (y = DOOR_ROW + 1; y < ROWS - 1; y++) for (x = 1; x < COLS - 1; x++) {
      grid[idx(x, y)] = FLOOR; floorKind[idx(x, y)] = "foyer";
    }
    function prop(kind, px, py, extra) {
      grid[idx(px, py)] = PROP;
      var o = { kind: kind, x: px, y: py };
      for (var k in extra || {}) o[k] = extra[k];
      props.push(o);
    }
    STATIONS.forEach(function (s) {
      prop("table", s.tx, s.ty, { part: 0, st: s });
      prop("table", s.tx + 1, s.ty, { part: 1, st: s });
      if (!s.noOrb) prop("stand", s.tx + 2, s.ty, { st: s });
    });
    // Regale an der Rückwand
    [[1, 2, 3], [10, 11, 12], [14, 15, 16], [25, 26, 27], [29, 30, 31], [38, 39, 40]].forEach(function (row) {
      row.forEach(function (sx, i) { prop("shelf", sx, 1, { seed: sx * 7 + i }); });
    });
    // Pflanzen
    [[1, 14], [12, 14], [14, 14], [27, 14], [29, 14], [40, 14],
     [1, 16], [40, 16], [1, 29], [40, 29], [10, 22], [31, 22]].forEach(function (p) {
      prop("plant", p[0], p[1], { seed: p[0] * 3 + p[1] });
    });
  }

  function isDoorOpen(x, y) {
    var r = roomAt(x, y - 1);
    return !!(r && open[r]);
  }

  function walkable(x, y) {
    if (!inMap(x, y)) return false;
    var g = grid[idx(x, y)];
    if (g === FLOOR) return true;
    if (g === DOOR) return isDoorOpen(x, y);
    return false;
  }

  // Breitensuche: Weg zur Zielkachel, sonst zur erreichbaren Kachel, die dem Ziel am nächsten liegt
  function findPath(sx, sy, tx, ty) {
    var prev = new Int32Array(COLS * ROWS).fill(-2);
    var q = [idx(sx, sy)];
    prev[q[0]] = -1;
    var best = q[0], bestD = Infinity;
    for (var h = 0; h < q.length; h++) {
      var cur = q[h], cx = cur % COLS, cy = (cur - cx) / COLS;
      var d = (cx - tx) * (cx - tx) + (cy - ty) * (cy - ty);
      if (d < bestD) { bestD = d; best = cur; }
      if (d === 0) break;
      var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var k = 0; k < 4; k++) {
        var nx = cx + nb[k][0], ny = cy + nb[k][1];
        if (!walkable(nx, ny)) continue;
        var ni = idx(nx, ny);
        if (prev[ni] !== -2) continue;
        prev[ni] = cur;
        q.push(ni);
      }
    }
    var path = [];
    for (var c = best; c !== -1; c = prev[c]) path.unshift([c % COLS, Math.floor(c / COLS)]);
    return path;
  }

  function rectDist(px, py, rx, ry, rw, rh) {
    var dx = Math.max(rx - px, 0, px - (rx + rw));
    var dy = Math.max(ry - py, 0, py - (ry + rh));
    return Math.sqrt(dx * dx + dy * dy);
  }

  // ------------------------------------------------------------------ Avatare
  var AV_EN = { zauberer: "Wizard", forscherin: "Scientist", kaninchen: "Rabbit", eule: "Owl", roboter: "Robot", katze: "Cat" };
  var AVATARS = [
    { id: "zauberer", name: "Zauberer" },
    { id: "forscherin", name: "Forscherin" },
    { id: "kaninchen", name: "Kaninchen" },
    { id: "eule", name: "Eule" },
    { id: "roboter", name: "Roboter" },
    { id: "katze", name: "Katze" }
  ];

  function ell(c, x, y, rx, ry, fill, stroke) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); }
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }

  // (x, y) = Fußpunkt in Weltpixeln
  function drawAvatar(c, kind, x, y, dir, t, moving) {
    var OL = "rgba(0,0,0,.4)";
    var bob = moving ? Math.abs(Math.sin(t * 11)) * 2 : Math.sin(t * 2) * 0.6;
    var step = moving ? Math.sin(t * 11) * 2.2 : 0;
    var fx = dir === "left" ? -2.5 : dir === "right" ? 2.5 : 0;   // Blickversatz
    var showFace = dir !== "up";
    ell(c, x, y, 10, 3.5, "rgba(0,0,0,.25)");
    c.save();
    c.translate(0, -bob);
    var by = y - 4, hy = y - 27;

    function feet(col) {
      ell(c, x - 4, y - 2 + step * 0.5 + bob, 3.2, 2.2, col);
      ell(c, x + 4, y - 2 - step * 0.5 + bob, 3.2, 2.2, col);
    }
    function eyes(col, r, dy) {
      if (!showFace) return;
      var ox = fx, w = dir === "left" || dir === "right" ? 3 : 3.6;
      ell(c, x + ox - w, hy + (dy || 0), r, r * 1.15, col);
      ell(c, x + ox + w, hy + (dy || 0), r, r * 1.15, col);
    }

    if (kind === "zauberer") {
      feet("#1a1a2a");
      c.beginPath(); c.moveTo(x - 6, by - 16); c.lineTo(x + 6, by - 16); c.lineTo(x + 10, by); c.lineTo(x - 10, by); c.closePath();
      c.fillStyle = "#2b3f8c"; c.fill(); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = "#E8B73A"; c.fillRect(x - 10, by - 2, 20, 2);
      ell(c, x, hy, 8, 8, "#f1c9a0", OL);
      eyes("#2a2620", 1.2, 1);
      ell(c, x, hy - 6, 11, 3, "#3b2466", OL);
      c.beginPath(); c.moveTo(x - 7, hy - 7); c.lineTo(x + 2, hy - 26); c.lineTo(x + 7, hy - 7); c.closePath();
      c.fillStyle = "#3b2466"; c.fill(); c.strokeStyle = OL; c.stroke();
      star(c, x + 1, hy - 14, 3.2, "#E8B73A");
    } else if (kind === "forscherin") {
      feet("#333");
      rrect(c, x - 8, by - 16, 16, 17, 5); c.fillStyle = "#f6f6f2"; c.fill(); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = "#bbb"; c.beginPath(); c.moveTo(x, by - 15); c.lineTo(x, by); c.stroke();
      ell(c, x, hy, 8, 8, "#e0b089", OL);
      eyes("#2a2620", 1.2, 1);
      c.beginPath(); c.arc(x, hy - 1, 8.4, Math.PI * 1.02, Math.PI * 1.98); c.fillStyle = "#5a3a22"; c.fill();
      if (!showFace) ell(c, x, hy + 1, 8, 7, "#5a3a22");
      ell(c, x, hy - 10, 4, 3.5, "#5a3a22");
      c.fillStyle = "#222"; c.fillRect(x - 8, hy - 5, 16, 1.6);
      if (showFace) { ell(c, x - 3.5 + fx, hy - 4.2, 2.6, 2, "#8fd3ff", OL); ell(c, x + 3.5 + fx, hy - 4.2, 2.6, 2, "#8fd3ff", OL); }
    } else if (kind === "kaninchen") {
      feet("#e9e4da");
      ell(c, x, by - 8, 9, 10, "#f7f5f0", OL);
      ell(c, x - 4, hy - 13, 2.8, 9, "#f7f5f0", OL); ell(c, x + 4, hy - 13, 2.8, 9, "#f7f5f0", OL);
      ell(c, x - 4, hy - 13, 1.3, 6.5, "#f4b6c2"); ell(c, x + 4, hy - 13, 1.3, 6.5, "#f4b6c2");
      ell(c, x, hy, 8, 7.5, "#f7f5f0", OL);
      eyes("#7a2234", 1.3, 0);
      if (showFace) ell(c, x + fx, hy + 3, 1.6, 1.1, "#f08aa0");
      if (!showFace) ell(c, x, by - 2, 3, 3, "#ffffff", OL);
    } else if (kind === "eule") {
      feet("#d08a2a");
      ell(c, x, by - 12, 11, 15, "#8a5a2b", OL);
      if (showFace) ell(c, x, by - 6, 6.5, 8, "#d9b98a");
      c.fillStyle = "#6b4220";
      c.beginPath(); c.moveTo(x - 10, by - 22); c.lineTo(x - 7, by - 31); c.lineTo(x - 4, by - 24); c.fill();
      c.beginPath(); c.moveTo(x + 10, by - 22); c.lineTo(x + 7, by - 31); c.lineTo(x + 4, by - 24); c.fill();
      if (showFace) {
        ell(c, x - 4.5 + fx * 0.6, by - 19, 4.4, 4.4, "#fffbea", OL); ell(c, x + 4.5 + fx * 0.6, by - 19, 4.4, 4.4, "#fffbea", OL);
        ell(c, x - 4.5 + fx, by - 19, 2, 2, "#1a1a1a"); ell(c, x + 4.5 + fx, by - 19, 2, 2, "#1a1a1a");
        c.fillStyle = "#e39a2a"; c.beginPath(); c.moveTo(x - 1.6 + fx, by - 15); c.lineTo(x + 1.6 + fx, by - 15); c.lineTo(x + fx, by - 11.5); c.fill();
      } else {
        c.strokeStyle = "#6b4220"; c.lineWidth = 1.4;
        c.beginPath(); c.arc(x, by - 4, 7, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      }
    } else if (kind === "roboter") {
      feet("#555c66");
      rrect(c, x - 8, by - 15, 16, 15, 3); c.fillStyle = "#9aa7b4"; c.fill(); c.strokeStyle = OL; c.lineWidth = 1.2; c.stroke();
      if (showFace) { c.fillStyle = "#E8B73A"; c.fillRect(x - 4, by - 11, 3, 3); c.fillStyle = "#4fc3f7"; c.fillRect(x + 1, by - 11, 3, 3); }
      c.strokeStyle = "#555"; c.beginPath(); c.moveTo(x, hy - 7); c.lineTo(x, hy - 13); c.stroke();
      var blink = (Math.sin(t * 4) > 0) ? "#ff5a4a" : "#E8B73A";
      ell(c, x, hy - 14, 2.2, 2.2, blink);
      rrect(c, x - 9, hy - 7, 18, 14, 4); c.fillStyle = "#c3ccd6"; c.fill(); c.strokeStyle = OL; c.stroke();
      if (showFace) { c.fillStyle = "#2ad4ff"; c.fillRect(x - 5.5 + fx, hy - 2, 3.5, 3); c.fillRect(x + 2 + fx, hy - 2, 3.5, 3); }
    } else { // katze
      c.strokeStyle = "#2a2a33"; c.lineWidth = 3; c.lineCap = "round";
      var sw = Math.sin(t * 3) * 4;
      c.beginPath(); c.moveTo(x + 6, by - 4); c.quadraticCurveTo(x + 14, by - 8, x + 12 + sw, by - 18); c.stroke();
      c.lineCap = "butt";
      feet("#1c1c22");
      ell(c, x, by - 8, 8, 9.5, "#2a2a33", OL);
      c.fillStyle = "#2a2a33";
      c.beginPath(); c.moveTo(x - 8, hy - 2); c.lineTo(x - 6, hy - 11); c.lineTo(x - 1, hy - 6); c.fill();
      c.beginPath(); c.moveTo(x + 8, hy - 2); c.lineTo(x + 6, hy - 11); c.lineTo(x + 1, hy - 6); c.fill();
      ell(c, x, hy, 8, 7.5, "#2a2a33", OL);
      eyes("#7ddc5a", 1.5, 0);
      if (showFace) ell(c, x + fx, hy + 3, 1.2, 0.9, "#f08aa0");
    }
    c.restore();
  }

  function star(c, x, y, r, col) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fillStyle = col; c.fill();
  }

  // ------------------------------------------------------------------ Karte zeichnen
  function rng(seed) {
    var s = seed * 9301 + 49297;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }

  function drawFloorTile(c, x, y, kind) {
    var px = x * T, py = y * T;
    if (kind === "foyer") {
      c.fillStyle = (x + y) % 2 ? "#efe6d0" : "#e3d7bb"; c.fillRect(px, py, T, T);
    } else if (kind === "wood") {
      c.fillStyle = "#b98a55"; c.fillRect(px, py, T, T);
      c.fillStyle = "#a97a48"; c.fillRect(px, py + T / 2, T, T / 2);
      c.fillStyle = "#8f6538";
      c.fillRect(px, py + T / 2 - 1, T, 1); c.fillRect(px, py + T - 1, T, 1);
      c.fillRect(px + ((y * 13) % T), py, 1, T / 2); c.fillRect(px + ((y * 13 + 16) % T), py + T / 2, 1, T / 2);
    } else if (kind === "slate") {
      c.fillStyle = (x + y) % 2 ? "#8d9aa5" : "#86939f"; c.fillRect(px, py, T, T);
      c.fillStyle = "#74818c"; c.fillRect(px, py, T, 1); c.fillRect(px, py, 1, T);
      c.fillStyle = "#a7b2bb"; c.fillRect(px + 3, py + 3, 2, 2); c.fillRect(px + T - 5, py + T - 5, 2, 2);
    } else { // carpet
      c.fillStyle = "#6e2f3a"; c.fillRect(px, py, T, T);
      c.fillStyle = "#7d3b46";
      c.beginPath(); c.moveTo(px + T / 2, py + 4); c.lineTo(px + T - 4, py + T / 2); c.lineTo(px + T / 2, py + T - 4); c.lineTo(px + 4, py + T / 2); c.fill();
      c.fillStyle = "rgba(232,183,58,.55)"; c.fillRect(px + T / 2 - 1, py + T / 2 - 1, 2, 2);
    }
  }

  function drawWallTile(c, x, y) {
    var px = x * T, py = y * T;
    var below = inMap(x, y + 1) ? grid[idx(x, y + 1)] : WALL;
    if (below !== WALL) {
      c.fillStyle = "#0e2244"; c.fillRect(px, py, T, T * 0.45);
      c.fillStyle = "#1E3C6E"; c.fillRect(px, py + T * 0.45, T, T * 0.55);
      c.fillStyle = "#C89B14"; c.fillRect(px, py + T * 0.45, T, 1.5);
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(px, py + T - 3, T, 3);
      c.fillStyle = "rgba(255,255,255,.05)"; c.fillRect(px + (x % 2 ? 0 : T / 2), py + T * 0.5, 1, T * 0.5);
    } else {
      c.fillStyle = "#0e2244"; c.fillRect(px, py, T, T);
      c.fillStyle = "#13295a"; c.fillRect(px, py, T, 1);
    }
  }

  function drawDoor(c, x, open) {
    var px = x * T, py = DOOR_ROW * T;
    if (open) {
      drawFloorTile(c, x, DOOR_ROW, "foyer");
      c.fillStyle = "#C89B14"; c.fillRect(px, py + T - 3, T, 2); c.fillRect(px, py + 1, T, 2);
    } else {
      c.fillStyle = "#0e2244"; c.fillRect(px, py, T, T);
      c.fillStyle = "#7a4a24"; c.fillRect(px, py + 3, T, T - 3);
      c.fillStyle = "#5e3818";
      for (var i = 6; i < T; i += 8) c.fillRect(px + i, py + 3, 1.5, T - 3);
      c.fillStyle = "#3b3b3b"; c.fillRect(px, py + 8, T, 2.5); c.fillRect(px, py + T - 9, T, 2.5);
    }
  }

  function drawDoorFrames(c) {
    ROOM_ORDER.forEach(function (id) {
      var r = ROOMS[id], px = r.door * T, py = DOOR_ROW * T;
      c.fillStyle = "#C89B14";
      c.fillRect(px - 4, py - 2, 4, T + 2); c.fillRect(px + 2 * T, py - 2, 4, T + 2);
      if (!open[id]) {   // Schloss mittig
        ell(c, px + T, py + T / 2 + 1, 5.5, 5.5, "#E8B73A", "#7a5a08");
        c.fillStyle = "#3b2a08"; ell(c, px + T, py + T / 2 - 0.5, 1.5, 1.5, "#3b2a08"); c.fillRect(px + T - 0.8, py + T / 2, 1.6, 3.5);
      }
    });
  }

  function drawShelf(c, p) {
    var px = p.x * T, py = p.y * T, r = rng(p.seed);
    c.fillStyle = "#5b3a1e"; c.fillRect(px + 1, py, T - 2, T - 6);
    c.fillStyle = "#3f2812"; c.fillRect(px + 1, py + T - 8, T - 2, 3); c.fillRect(px + 1, py + 11, T - 2, 2);
    var cols = ["#c0392b", "#2e86c1", "#27ae60", "#E8B73A", "#8e44ad", "#d35400", "#ecf0f1"];
    for (var row = 0; row < 2; row++) {
      var bx = px + 3, base = row === 0 ? py + 11 : py + T - 8;
      while (bx < px + T - 5) {
        var w = 2 + Math.floor(r() * 3), h = 5 + Math.floor(r() * 4);
        if (r() < 0.25) { ell(c, bx + 2.5, base - 3, 2.5, 3, cols[Math.floor(r() * cols.length)]); bx += 6; continue; }
        c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(bx, base - h, w, h); bx += w + 0.5;
      }
    }
    c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(px + 1, py + T - 6, T - 2, 4);
  }

  function drawPlant(c, p) {
    var cx = p.x * T + T / 2, cy = p.y * T + T / 2, r = rng(p.seed);
    ell(c, cx, cy + 9, 9, 3, "rgba(0,0,0,.25)");
    c.fillStyle = "#b5653a"; rrect(c, cx - 7, cy, 14, 10, 3); c.fill();
    var greens = ["#2f7d4a", "#3f9a5b", "#57b06e"];
    for (var i = 0; i < 7; i++) {
      var a = r() * Math.PI * 2, d = 3 + r() * 6;
      ell(c, cx + Math.cos(a) * d, cy - 4 + Math.sin(a) * d * 0.7, 5, 4, greens[i % 3]);
    }
  }

  function drawTable(c, s) {
    var px = s.tx * T, py = s.ty * T;
    ell(c, px + T, py + T - 1, T - 2, 5, "rgba(0,0,0,.22)");
    c.fillStyle = "#6b4321"; rrect(c, px + 2, py + 4, 2 * T - 4, T - 6, 4); c.fill();
    c.fillStyle = "#9a6534"; rrect(c, px + 2, py + 2, 2 * T - 4, T - 10, 4); c.fill();
    // offenes Buch, Draufsicht
    var bx = px + T, by = py + 13;
    c.fillStyle = "#5b2a22"; rrect(c, bx - 17, by - 10, 34, 20, 2); c.fill();
    c.fillStyle = "#f6f1e4"; c.fillRect(bx - 15.5, by - 8.5, 15, 17); c.fillRect(bx + 0.5, by - 8.5, 15, 17);
    c.fillStyle = "rgba(60,40,20,.35)"; c.fillRect(bx - 1, by - 8.5, 2, 17);
    c.fillStyle = "rgba(42,38,32,.4)";
    for (var i = 0; i < 5; i++) {
      c.fillRect(bx - 13, by - 6 + i * 3, 10 + (i % 2) * 1, 0.9);
      c.fillRect(bx + 3, by - 6 + i * 3, 9 + ((i + 1) % 2) * 2, 0.9);
    }
    if (s.id !== "start") {
      c.fillStyle = "#C89B14"; c.font = "bold 7px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(s.id, bx - 8, by - 4);
    }
    if (!s.noOrb) {
      var sx = px + 2.5 * T, sy = py + T / 2;
      ell(c, sx, sy + 9, 9, 3, "rgba(0,0,0,.25)");
      c.fillStyle = "#3a2a1a"; rrect(c, sx - 8, sy + 2, 16, 8, 2); c.fill();
      c.fillStyle = "#C89B14"; c.fillRect(sx - 8, sy + 2, 16, 2);
    }
  }

  function drawStaticMap() {
    var cv = document.createElement("canvas");
    cv.width = COLS * T * RES; cv.height = ROWS * T * RES;
    var c = cv.getContext("2d");
    c.scale(RES, RES);
    var x, y;
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
      var g = grid[idx(x, y)];
      if (g === WALL) drawWallTile(c, x, y);
      else if (g === DOOR) drawDoor(c, x, isDoorOpen(x, y));
      else drawFloorTile(c, x, y, floorKind[idx(x, y)] || "foyer");
    }
    // Teppich im Foyer + Fußmatte
    c.fillStyle = "#7c3b32"; c.fillRect(16 * T, 18 * T, 10 * T, 7 * T);
    c.strokeStyle = "#C89B14"; c.lineWidth = 2; c.strokeRect(16 * T + 5, 18 * T + 5, 10 * T - 10, 7 * T - 10);
    c.strokeStyle = "rgba(232,183,58,.4)"; c.lineWidth = 1; c.strokeRect(16 * T + 10, 18 * T + 10, 10 * T - 20, 7 * T - 20);
    c.fillStyle = "#3a3026"; rrect(c, 19.5 * T, 28 * T + 4, 3 * T, T - 6, 4); c.fill();
    c.fillStyle = "#C89B14"; c.font = "bold 11px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(UI.mat, 21 * T, 28.5 * T + 1);
    // Tafeln an der Rückwand
    chalkboard(c, 5, 0, 4, "?");
    chalkboard(c, 19, 0, 4, "U = πd ?");
    chalkboard(c, 32, 0, 4, "!?");
    drawDoorFrames(c);
    props.forEach(function (p) {
      if (p.kind === "shelf") drawShelf(c, p);
      else if (p.kind === "plant") drawPlant(c, p);
      else if (p.kind === "table" && p.part === 0) drawTable(c, p.st);
    });
    return cv;
  }

  function chalkboard(c, x, y, w, txt) {
    var px = x * T + 2, py = y * T + T * 0.5;
    c.fillStyle = "#5b3a1e"; c.fillRect(px - 2, py - 2, w * T, T * 0.5 + 2);
    c.fillStyle = "#24473a"; c.fillRect(px, py, w * T - 4, T * 0.5 - 2);
    c.fillStyle = "rgba(255,255,255,.75)"; c.font = "10px 'Comic Sans MS', 'Segoe Print', cursive";
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, px + (w * T - 4) / 2, py + T * 0.25);
  }

  // ------------------------------------------------------------------ Nebel
  var fogCanvas, fogCtx, fogImg, explored, fogDirty = true;

  function initFog() {
    fogCanvas = document.createElement("canvas");
    fogCanvas.width = COLS; fogCanvas.height = ROWS;
    fogCtx = fogCanvas.getContext("2d");
    fogImg = fogCtx.createImageData(COLS, ROWS);
    explored = new Float32Array(COLS * ROWS);
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var r = roomAt(x, y), a = 0;
      if (r && x >= ROOMS[r].x0 && x <= ROOMS[r].x1) a = open[r] ? 0.72 : 0.9;
      explored[idx(x, y)] = a;
    }
  }

  function revealAround(px, py) {
    var R0 = 3.2, R1 = 5.5;
    for (var y = Math.floor(py - R1); y <= py + R1; y++) for (var x = Math.floor(px - R1); x <= px + R1; x++) {
      if (!inMap(x, y)) continue;
      var r = roomAt(x, y);
      if (!r || !open[r]) continue;
      var d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
      var a = d <= R0 ? 0 : Math.min(1, (d - R0) / (R1 - R0)) * 0.72;
      var i = idx(x, y);
      if (a < explored[i]) { explored[i] = a; fogDirty = true; }
    }
  }

  function updateFogImage() {
    var d = fogImg.data;
    for (var i = 0; i < COLS * ROWS; i++) {
      d[i * 4] = 10; d[i * 4 + 1] = 18; d[i * 4 + 2] = 38; d[i * 4 + 3] = Math.round(explored[i] * 255);
    }
    fogCtx.putImageData(fogImg, 0, 0);
    fogDirty = false;
  }

  // ------------------------------------------------------------------ Zustand
  var canvas, ctx, mapImg, dpr = 1, vw = 0, vh = 0, zoom = 1;
  var cam = { x: 0, y: 0 };
  var player = { x: 21, y: 27.5, dir: "up", moving: false, kind: "zauberer", name: UI.guest };
  var keys = {}, path = [], stuck = 0;
  var started = false, time = 0;
  var activeStation = null, dismissed = null, activeDoor = null;
  var VIDEOS = {}, welcome = null, holdBlocked = false;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* egal */ } }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    zoom = Math.max(0.9, Math.min(2, Math.min(vw / (13 * T), vh / (10 * T))));
  }

  function solidAt(px, py) {
    return !walkable(Math.floor(px), Math.floor(py));
  }
  function blocked(px, py) {
    var r = 0.28;
    return solidAt(px - r, py - r) || solidAt(px + r, py - r) || solidAt(px - r, py + r) || solidAt(px + r, py + r);
  }

  function moveBy(dx, dy) {
    var moved = false;
    if (dx && !blocked(player.x + dx, player.y)) { player.x += dx; moved = true; }
    if (dy && !blocked(player.x, player.y + dy)) { player.y += dy; moved = true; }
    return moved;
  }

  function update(dt) {
    var speed = 4.6 * dt, dx = 0, dy = 0;
    if (keys.left) dx -= 1; if (keys.right) dx += 1;
    if (keys.up) dy -= 1; if (keys.down) dy += 1;
    if (dx || dy) {
      path = [];
      var n = Math.hypot(dx, dy); dx = dx / n * speed; dy = dy / n * speed;
    } else if (path.length) {
      var wp = path[0], tx = wp[0] + 0.5, ty = wp[1] + 0.5;
      var ddx = tx - player.x, ddy = ty - player.y, dist = Math.hypot(ddx, ddy);
      if (dist <= speed) { dx = ddx; dy = ddy; path.shift(); }
      else { dx = ddx / dist * speed; dy = ddy / dist * speed; }
    }
    player.moving = !!(dx || dy);
    var walked = false;
    if (player.moving) {
      if (Math.abs(dx) > Math.abs(dy)) player.dir = dx < 0 ? "left" : "right";
      else player.dir = dy < 0 ? "up" : "down";
      if (!moveBy(dx, dy)) {
        stuck += dt;
        if (stuck > 0.4) { path = []; stuck = 0; }
      } else { stuck = 0; walked = true; }
      revealAround(player.x, player.y);
    }
    checkProximity(walked);
  }

  function nearestStation() {
    var best = null, bd = 1.15;
    STATIONS.forEach(function (s) {
      if (s.room && !open[s.room]) return;
      var d = rectDist(player.x, player.y, s.tx, s.ty, s.noOrb ? 2 : 3, 1);
      if (d < bd) { bd = d; best = s; }
    });
    return best;
  }

  function nearestDoor() {
    if (player.y < DOOR_ROW) return null;   // nur von der Foyer-Seite
    var best = null, bd = 1.7;
    ROOM_ORDER.forEach(function (id) {
      var d = rectDist(player.x, player.y, ROOMS[id].door, DOOR_ROW, 2, 1);
      if (d < bd) { bd = d; best = id; }
    });
    return best;
  }

  // Buch und Kugel gehen erst auf, wenn man am Tisch stehen bleibt (oder gegen ihn läuft)
  function checkProximity(walked) {
    var s = nearestStation();
    if (s !== activeStation) {
      closePanel();
      activeStation = s;
      dismissed = null;
    }
    if (s && !walked && s !== dismissed && $("panel").hidden) openPanel(s);
    var d = nearestDoor();
    if (d !== activeDoor) { activeDoor = d; showSign(d); }
  }

  // ------------------------------------------------------------------ Zeichnen
  function render() {
    var worldW = COLS * T, worldH = ROWS * T;
    var viewW = vw / zoom, viewH = vh / zoom;
    var px = player.x * T, py = player.y * T;
    cam.x = worldW <= viewW ? (worldW - viewW) / 2 : Math.max(0, Math.min(worldW - viewW, px - viewW / 2));
    cam.y = worldH <= viewH ? (worldH - viewH) / 2 : Math.max(0, Math.min(worldH - viewH, py - viewH / 2));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#0a1226"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    var s = dpr * zoom;
    ctx.setTransform(s, 0, 0, s, -cam.x * s, -cam.y * s);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(mapImg, 0, 0, worldW, worldH);

    // Glaskugeln
    STATIONS.forEach(function (st) {
      if (st.noOrb) return;
      var g = ROOMS[st.room].glow, cx = (st.tx + 2.5) * T, cy = (st.ty + 0.5) * T - 2;
      var pulse = 0.55 + 0.25 * Math.sin(time * 2 + st.tx);
      var halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);
      halo.addColorStop(0, "rgba(" + g.join(",") + "," + (0.45 * pulse) + ")");
      halo.addColorStop(1, "rgba(" + g.join(",") + ",0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
      var ball = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 10);
      ball.addColorStop(0, "rgba(255,255,255,.95)");
      ball.addColorStop(0.35, "rgba(" + g.join(",") + ",.75)");
      ball.addColorStop(1, "rgba(20,40,80,.95)");
      ctx.fillStyle = ball; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, 6, time * 1.5 + st.ty, time * 1.5 + st.ty + 1.6); ctx.stroke();
    });

    drawAvatar(ctx, player.kind, px, py + 0.35 * T, player.dir, time, player.moving);

    // Nebel
    if (fogDirty) updateFogImage();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(fogCanvas, 0, 0, worldW, worldH);
    ROOM_ORDER.forEach(function (id) { if (!open[id]) drawMist(id); });

    // Türbeschriftungen
    ROOM_ORDER.forEach(function (id) {
      var r = ROOMS[id];
      label((r.door + 1) * T, (DOOR_ROW + 1) * T + 7, (open[id] ? "" : "🔒 ") + r.name, open[id] ? "#E8B73A" : "#d9d2c0");
    });
    // Namensschild
    label(px, py - 1.15 * T, player.name, "#fffdf8");

    // Zielmarke
    if (path.length) {
      var last = path[path.length - 1];
      ctx.strokeStyle = "rgba(232,183,58,.8)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc((last[0] + 0.5) * T, (last[1] + 0.5) * T, 5 + Math.sin(time * 6), 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawMist(id) {
    var r = ROOMS[id];
    var x0 = r.x0 * T, x1 = (r.x1 + 1) * T, y0 = 0, y1 = DOOR_ROW * T;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    for (var k = 0; k < 7; k++) {
      var mx = x0 + (x1 - x0) * (0.5 + 0.42 * Math.sin(time * 0.13 * (1 + k * 0.3) + k * 1.7));
      var my = y0 + (y1 - y0) * (0.5 + 0.4 * Math.cos(time * 0.11 * (1 + k * 0.25) + k * 2.3));
      var rad = T * (3 + (k % 3));
      var g = ctx.createRadialGradient(mx, my, 0, mx, my, rad);
      g.addColorStop(0, "rgba(70,90,130,.28)");
      g.addColorStop(1, "rgba(70,90,130,0)");
      ctx.fillStyle = g; ctx.fillRect(mx - rad, my - rad, rad * 2, rad * 2);
    }
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - T;
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(time * 1.4 + r.x0);
    ctx.fillStyle = "#E8B73A"; ctx.font = "bold 64px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("?", cx, cy);
    ctx.restore();
  }

  function label(x, y, txt, col) {
    ctx.font = "600 10px 'Avenir Next', 'Segoe UI', Helvetica, Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var w = ctx.measureText(txt).width + 10;
    ctx.fillStyle = "rgba(14,34,68,.82)";
    rrect(ctx, x - w / 2, y - 7, w, 14, 7); ctx.fill();
    ctx.fillStyle = col; ctx.fillText(txt, x, y + 0.5);
  }

  // ------------------------------------------------------------------ Panel, Schild, HUD
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }

  function openPanel(s) {
    // am Tisch stehen bleiben; eine noch gedrückte Taste zählt erst nach dem Loslassen wieder
    path = [];
    if (keys.left || keys.right || keys.up || keys.down) holdBlocked = true;
    keys = {};
    var left = $("page-left"), right = $("page-right"), orbWrap = $("orb-wrap");
    if (s.id === "start") {
      left.innerHTML = INTRO_LEFT;
      right.innerHTML = INTRO_RIGHT;
      orbWrap.hidden = true;
    } else {
      left.innerHTML = '<span class="initial">' + esc(s.id) + "</span>" +
        "<h2>" + esc(s.title) + "</h2><p class=\"sub\">" + esc(s.sub) + "</p>" +
        '<p class="room">' + esc(ROOMS[s.room].name) + " · " + esc(ROOMS[s.room].kit) + "</p>";
      right.innerHTML = "<p>" + esc(s.text) + "</p>" +
        '<a class="go-link" href="' + UI.base + encodeURIComponent(s.id) + '/" target="_blank" rel="noopener">' + UI.read + ' &#8599;</a>' +
        '<p class="sub" style="margin-top:8px">' + UI.newTab + '</p>';
      orbWrap.hidden = false;
      setupOrb(s);
    }
    left.scrollTop = 0; right.scrollTop = 0;
    var panel = $("panel"), inner = $("panel-inner");
    inner.classList.add("zoom");
    panel.hidden = false;
    panel.style.display = "";
    // Aufzoomen vom Buch auf dem Tisch aus
    var bx = ((s.tx + 1) * T - cam.x) * zoom, by = ((s.ty + 0.4) * T - cam.y) * zoom;
    var rect = inner.getBoundingClientRect();
    inner.style.transformOrigin = (bx - rect.left) + "px " + (by - rect.top) + "px";
    void inner.offsetWidth;
    inner.classList.remove("zoom");
  }

  // vom Spieler geschlossen: bleibt zu, bis man sich vom Tisch entfernt hat
  function dismissPanel() {
    if ($("panel").hidden) return;
    dismissed = activeStation;
    closePanel();
  }

  function closePanel() {
    var panel = $("panel");
    if (panel.hidden) return;
    panel.hidden = true;
    panel.style.display = "none";
    $("orb").innerHTML = "";
    $("orb").classList.remove("playing");
  }

  function setupOrb(s) {
    var orb = $("orb"), cap = $("orb-caption"), id = VIDEOS[s.id];
    orb.classList.remove("playing");
    orb.innerHTML = "";
    cap.innerHTML = "";
    if (!id) {
      orb.innerHTML = '<div class="orb-empty">' + UI.mist + '</div>';
      return;
    }
    var btn = document.createElement("button");
    btn.className = "orb-play"; btn.type = "button";
    btn.innerHTML = '<span class="tri">&#9654;</span><span>' + UI.watch + '</span>';
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      f.title = UI.video + s.title;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      orb.innerHTML = ""; orb.appendChild(f); orb.classList.add("playing");
      cap.innerHTML = "";
      var big = document.createElement("button");
      big.type = "button"; big.textContent = UI.big;
      big.addEventListener("click", function () {
        var fn = f.requestFullscreen || f.webkitRequestFullscreen;
        if (fn) fn.call(f);
      });
      cap.appendChild(big);
    });
    orb.appendChild(btn);
    cap.innerHTML = UI.videoNote;
  }

  function showSign(id) {
    var sign = $("sign");
    if (!id) { sign.hidden = true; return; }
    var r = ROOMS[id];
    $("sign-kicker").textContent = open[id] ? UI.open : UI.locked;
    $("sign-title").textContent = r.name;
    $("sign-text").textContent = r.teaser;
    $("sign-key").textContent = open[id] ? UI.enter : r.key;
    sign.hidden = false;
    sign.style.animation = "none"; void sign.offsetWidth; sign.style.animation = "";
  }

  function renderHud() {
    var box = $("hud-keys");
    box.innerHTML = "";
    ROOM_ORDER.forEach(function (id) {
      var el = document.createElement("span");
      el.className = "hud-key" + (open[id] ? " open" : "");
      el.textContent = (open[id] ? "🔑 " : "🔒 ") + ROOMS[id].name.replace(UI.article, "");
      box.appendChild(el);
    });
  }

  var toastTimer;
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 6500);
  }

  // ------------------------------------------------------------------ Start
  function buildAvatarPicker() {
    var box = $("avatars"), saved = load("wuz-labor-avatar") || "zauberer";
    player.kind = saved;
    AVATARS.forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "av"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", a.id === saved ? "true" : "false");
      var cv = document.createElement("canvas");
      cv.width = 144; cv.height = 168;
      b.appendChild(cv);
      b.appendChild(document.createTextNode(LANG === "en" ? AV_EN[a.id] : a.name));
      b.addEventListener("click", function () {
        player.kind = a.id;
        Array.prototype.forEach.call(box.children, function (el) { el.setAttribute("aria-checked", "false"); });
        b.setAttribute("aria-checked", "true");
      });
      a.canvas = cv;
      box.appendChild(b);
    });
    var nm = load("wuz-labor-name");
    if (nm) $("name").value = nm;
  }

  function animatePicker() {
    if (started) return;
    AVATARS.forEach(function (a) {
      var c = a.canvas.getContext("2d");
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, 144, 168);
      c.setTransform(2.4, 0, 0, 2.4, 0, 0);
      drawAvatar(c, a.id, 30, 64, "down", time, player.kind === a.id);
    });
  }

  function enter() {
    var nm = $("name").value.trim().slice(0, 16);
    player.name = nm || UI.guest;
    store("wuz-labor-avatar", player.kind);
    if (nm) store("wuz-labor-name", nm);
    $("start").hidden = true;
    started = true;
    if (welcome) welcome();
    canvas.focus && canvas.focus();
  }

  function walkTo(tx, ty) {
    var p = findPath(Math.floor(player.x), Math.floor(player.y), tx, ty);
    p.shift();
    path = p;
  }

  function setupInput() {
    var map = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
                ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" };
    window.addEventListener("keydown", function (e) {
      if (!started) { if (e.key === "Enter") enter(); return; }
      if (e.target && e.target.tagName === "INPUT") return;
      if (map[e.code]) {
        e.preventDefault();
        if (e.repeat && holdBlocked) return;   // Taste noch vom Hinlaufen gedrückt
        holdBlocked = false;
        dismissPanel();                        // neuer Schritt: Buch und Kugel weg
        keys[map[e.code]] = true;
      }
      if (e.key === "Escape") dismissPanel();
      if ((e.key === "Enter" || e.key === "e" || e.key === "E") && activeStation && $("panel").hidden) {
        dismissed = null; openPanel(activeStation);
      }
    });
    window.addEventListener("keyup", function (e) { if (map[e.code]) { keys[map[e.code]] = false; holdBlocked = false; } });
    window.addEventListener("blur", function () { keys = {}; });

    canvas.addEventListener("pointerdown", function (e) {
      if (!started) return;
      var wx = e.clientX / zoom + cam.x, wy = e.clientY / zoom + cam.y;
      var tx = Math.floor(wx / T), ty = Math.floor(wy / T);
      // Tippen auf den Tisch, an dem man steht, öffnet ihn wieder; sonst losgehen
      var s = activeStation;
      if (s && tx >= s.tx && tx <= s.tx + (s.noOrb ? 1 : 2) && ty === s.ty) {
        if ($("panel").hidden) { dismissed = null; openPanel(s); }
        return;
      }
      dismissPanel();
      walkTo(tx, ty);
    });

    $("panel-close").addEventListener("click", function (e) { e.stopPropagation(); dismissPanel(); });
    $("go").addEventListener("click", enter);
    window.addEventListener("resize", resize);
  }

  function init() {
    canvas = $("world"); ctx = canvas.getContext("2d");
    var langLink = $("hud-lang");
    if (langLink && location.search) langLink.href += location.search;
    VIDEOS = window.WUZ_TRICK_VIDEOS || {};

    // Türen: gespeicherte + neue Schlüssel
    var codes = codesFrom(location.search, location.hash, document.referrer, location.host);
    var fresh = roomsFor(codes), saved = {};
    try { saved = JSON.parse(load("wuz-labor-tueren") || "{}") || {}; } catch (e) { saved = {}; }
    var newly = [];
    ROOM_ORDER.forEach(function (id) {
      if (fresh[id] && !saved[id]) newly.push(ROOMS[id].name);
      open[id] = !!(fresh[id] || saved[id]);
    });
    store("wuz-labor-tueren", JSON.stringify(open));

    buildGrid();
    mapImg = drawStaticMap();
    initFog();
    revealAround(player.x, player.y);
    buildAvatarPicker();
    renderHud();
    resize();
    setupInput();

    var anyOpen = ROOM_ORDER.some(function (id) { return open[id]; });
    welcome = function () {
      if (newly.length) toast(UI.keyOpens + newly.join(", ") + ".");
      else if (!anyOpen) toast(UI.allLocked);
      else toast(UI.back);
    };

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      time += dt;
      if (started) update(dt);
      else animatePicker();
      render();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Für Tests ohne Browser
  var api = { codesFrom: codesFrom, roomsFor: roomsFor, buildGrid: buildGrid, findPath: findPath,
    walkable: walkable, open: open, walkTo: walkTo, player: player, STATIONS: STATIONS, ROOMS: ROOMS, COLS: COLS, ROWS: ROWS };
  if (typeof window !== "undefined") window.WuzLabor = api;
  if (typeof document !== "undefined" && document.getElementById) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})();
