// Technik des Büros. Für neue Dialoge brauchst du nur dialoge.js.
// Gezeichnet wird auf einem Raster von 180 x 320 Pixeln, 6-fach vergrößert.
const bild = document.getElementById("bild");
const menue = document.getElementById("menue");
const g = bild.getContext("2d");
const B = 180, H = 320, TEMPO = 42;

// platz = Schreibtisch, tisch = Position im Meeting
const FIGUREN = {
  mia:  { name: "Mia",  rolle: "Marketing", farbe: "#e4664f", haar: "#6b2f1f", haut: "#f0bd94", hose: "#34405c", lang: true,  platz: [34, 124],  tisch: [60, 172] },
  tom:  { name: "Tom",  rolle: "Service",   farbe: "#4d86c6", haar: "#2b2420", haut: "#a86d47", hose: "#3d3a38", lang: false, platz: [146, 124], tisch: [120, 172] },
  lea:  { name: "Lea",  rolle: "Planung",   farbe: "#8a63b8", haar: "#e2b553", haut: "#f6cfae", hose: "#2f3b3a", lang: true,  platz: [34, 232],  tisch: [60, 206] },
  rene: { name: "Rene", rolle: "Chef",      farbe: "#22302d", haar: "#4a3324", haut: "#e9b48a", hose: "#55606b", lang: false, platz: [146, 232], tisch: [120, 206] }
};
for (const f of Object.values(FIGUREN)) { [f.x, f.y] = f.platz; f.weg = []; }

let szene = null, nr = 0, rest = 0, zeit = 0, spricht = null, karte = null;

function r(farbe, x, y, b, h) { g.fillStyle = farbe; g.fillRect(Math.round(x), Math.round(y), b, h); }

function schrift(groesse) { g.font = `400 ${groesse * 1.32}px Pixel, monospace`; }

function umbruch(text, breite) {
  const zeilen = []; let z = "";
  for (const wort of text.split(" ")) {
    const neu = z ? z + " " + wort : wort;
    if (z && g.measureText(neu).width > breite) { zeilen.push(z); z = wort; } else z = neu;
  }
  zeilen.push(z);
  return zeilen;
}

function raum() {
  r("#2f6b62", 0, 0, B, 92);
  r("#28594f", 0, 84, B, 8);
  r("#d9a871", 0, 92, B, H - 92);
  for (let y = 92, i = 0; y < H; y += 12, i++) {
    r("#c8935c", 0, y, B, 1);
    for (let x = (i % 2) * 22; x < B; x += 44) r("#c8935c", x, y, 1, 12);
  }
  // Fenster
  for (const x of [12, 130]) {
    r("#f5ead7", x, 46, 38, 30); r("#9ed8e6", x + 2, 48, 34, 26);
    r("#d8f1f4", x + 5 + (zeit * 1.5 % 20), 53, 9, 3);
    r("#79b36a", x + 2, 68, 34, 6); r("#f5ead7", x + 18, 46, 2, 30);
  }
  // Uhr
  r("#f5ead7", 84, 54, 12, 12); r("#22302d", 89, 56, 1, 5); r("#22302d", 89, 60, 4, 1);
  // Teppich
  r("#b9503f", 46, 150, 88, 68); r("#f3c65b", 49, 153, 82, 62); r("#b9503f", 50, 154, 80, 60);
  // Schild
  r("#22302d", 24, 20, 132, 20); r("#f3c65b", 24, 38, 132, 2);
  g.textAlign = "center"; g.fillStyle = "#fff6e4"; schrift(14); g.fillText("RB BODYSYSTEM", 90, 34);
}

function liege() {
  r("#8a5a33", 52, 284, 3, 14); r("#8a5a33", 125, 284, 3, 14);
  r("#f5ead7", 46, 274, 88, 10); r("#d8cbb3", 46, 282, 88, 3);
  r("#7fc4b6", 46, 272, 18, 6); r("#5fa798", 92, 274, 24, 11);
}

function pflanze(x, y) {
  r("#b9503f", x - 5, y - 8, 10, 8);
  r("#3f8a4e", x - 7, y - 20, 5, 9); r("#4fa35f", x - 2, y - 25, 5, 17); r("#3f8a4e", x + 3, y - 18, 5, 8);
}

function schreibtisch(f) {
  const [x, y] = f.platz, seite = x < 90 ? -1 : 1;
  r("#a06a3c", x - 22, y - 6, 44, 5); r("#7d4f2a", x - 22, y - 1, 44, 11);
  r("#5f3a1d", x - 20, y + 10, 4, 4); r("#5f3a1d", x + 16, y + 10, 4, 4);
  const mx = x + seite * 13;
  r("#22302d", mx - 7, y - 18, 14, 10); r("#3c4d49", mx - 6, y - 17, 12, 8); r("#22302d", mx - 2, y - 8, 4, 3);
  r("#fff6e4", x - seite * 15 - 2, y - 9, 4, 4);
  g.textAlign = "center"; g.fillStyle = "#fff6e4"; schrift(7.5); g.fillText(f.rolle, x, y + 7);
}

function meetingtisch() {
  r("#7d4f2a", 74, 186, 32, 20); r("#a06a3c", 72, 180, 36, 18); r("#b97f4c", 74, 182, 32, 2);
  r("#fff6e4", 80, 187, 8, 6); r("#fff6e4", 94, 185, 5, 5);
}

function person(id, f) {
  const geht = f.weg.length > 0, x = f.x, y = f.y;
  const sitzt = !geht && x === f.platz[0] && y === f.platz[1];
  const redet = spricht && spricht.wer === id;
  const takt = Math.floor(zeit * 8) % 2;
  const hoch = redet ? takt : geht ? takt : (Math.floor(zeit * 1.5 + f.platz[0]) % 2);
  const t = y - 24 - hoch;
  r("rgba(40,25,10,.25)", x - 6, y - 1, 12, 2);
  // Beine
  r(f.hose, x - 4, y - 7, 3, geht && takt ? 5 : 7); r(f.hose, x + 1, y - 7, 3, geht && !takt ? 5 : 7);
  // Haare hinten, Körper, Arme
  if (f.lang) r(f.haar, x - 6, t + 2, 12, 12);
  r(f.farbe, x - 5, t + 10, 10, 9);
  const arm = sitzt && !redet ? takt : 0;
  r(f.farbe, x - 7, t + 11, 2, 5); r(f.farbe, x + 5, t + 11, 2, 5);
  if (redet && takt) { r(f.farbe, x + 5, t + 8, 2, 5); r(f.haut, x + 5, t + 6, 2, 2); }
  else r(f.haut, x + 5, t + 16 - arm, 2, 2);
  r(f.haut, x - 7, t + 15 + arm, 2, 2);
  if (id === "rene") r("#f3c65b", x - 1, t + 12, 3, 2);
  // Kopf
  r(f.haut, x - 5, t, 10, 10);
  r(f.haar, x - 5, t - 2, 10, 4); r(f.haar, x - 6, t, 2, f.lang ? 9 : 4); r(f.haar, x + 4, t, 2, f.lang ? 9 : 4);
  const blinzelt = (zeit + f.platz[1] + f.platz[0] / 7) % 3.4 < 0.13;
  r("#22302d", x - 3, t + 5, 2, blinzelt ? 1 : 2); r("#22302d", x + 1, t + 5, 2, blinzelt ? 1 : 2);
  r("#8f3b32", x - 1, t + 8, 2, redet && takt ? 2 : 1);
}

function sprechblase() {
  const f = FIGUREN[spricht.wer];
  schrift(9.5);
  const zeilen = umbruch(spricht.text, 104);
  const b = Math.max(46, ...zeilen.map(z => g.measureText(z).width)) + 14, h = zeilen.length * 11 + 17;
  // Im Meeting sprechen die unteren Figuren nach unten, damit keine Gesichter verdeckt werden.
  const unten = f.y > 195 && f.y < 215;
  const x = Math.min(B - b - 5, Math.max(5, f.x - b / 2)), y = unten ? f.y + 7 : f.y - 32 - h;
  r("#22302d", x - 1, y - 1, Math.round(b) + 2, h + 2); r("#fffaf0", x, y, Math.round(b), h);
  if (unten) { r("#22302d", f.x - 4, y - 4, 8, 3); r("#fffaf0", f.x - 3, y - 3, 6, 4); }
  else { r("#22302d", f.x - 4, y + h + 1, 8, 3); r("#fffaf0", f.x - 3, y + h - 1, 6, 4); }
  g.textAlign = "left";
  g.fillStyle = f.farbe; schrift(8); g.fillText(f.name, x + 7, y + 10);
  g.fillStyle = "#22302d"; schrift(9.5); zeilen.forEach((z, i) => g.fillText(z, x + 7, y + 21 + i * 11));
}

function tafel() {
  r("rgba(20,33,31,.82)", 0, 0, B, H);
  schrift(16);
  const zeilen = umbruch(karte, 146), y = 160 - zeilen.length * 9.5;
  g.textAlign = "center"; g.fillStyle = "#fff6e4";
  zeilen.forEach((z, i) => g.fillText(z, 90, y + 14 + i * 19));
  r("#f3c65b", 76, y - 12, 28, 3);
}

function zeichnen() {
  g.setTransform(6, 0, 0, 6, 0, 0);
  raum();
  const dinge = [[208, meetingtisch], [100, () => pflanze(90, 104)], [262, () => pflanze(12, 268)], [298, liege]];
  dinge[0][0] = 190;
  for (const [id, f] of Object.entries(FIGUREN)) {
    dinge.push([f.platz[1] + 1, () => schreibtisch(f)]);
    dinge.push([f.y, () => person(id, f)]);
  }
  dinge.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
  if (spricht) sprechblase();
  if (karte) tafel();
  g.textAlign = "center"; g.fillStyle = "#cfe3dc"; schrift(7); g.fillText("Demo-Simulation", 90, 14);
}

function gehe(f, ziel) {
  if (f.x === ziel[0] && f.y === ziel[1]) return;
  f.weg = ziel === f.tisch ? [[ziel[0], f.y], ziel] : [[f.x, ziel[1]], ziel];
}

function weiter() {
  spricht = karte = null;
  const s = szene.schritte[nr++];
  if (!s) return ende();
  const text = s.text || s.karte || "";
  rest = s.dauer || s.pause || (s.alle ? 0 : 1.1 + text.length * 0.045);
  if (s.karte) karte = s.karte;
  else if (s.wer && FIGUREN[s.wer]) spricht = s;
  else if (s.alle) for (const f of Object.values(FIGUREN)) gehe(f, s.alle === "meeting" ? f.tisch : f.platz);
}

function start(s) { alleAnPlatz(); szene = s; nr = 0; menue.hidden = true; weiter(); }
function ende() { szene = spricht = karte = null; alleAnPlatz(); menue.hidden = false; }
function alleAnPlatz() { for (const f of Object.values(FIGUREN)) { [f.x, f.y] = f.platz; f.weg = []; } }

function bewegen(dt) {
  for (const f of Object.values(FIGUREN)) {
    let strecke = TEMPO * dt;
    while (f.weg.length && strecke > 0) {
      const [zx, zy] = f.weg[0], d = Math.hypot(zx - f.x, zy - f.y);
      if (d <= strecke) { f.x = zx; f.y = zy; f.weg.shift(); strecke -= d; }
      else { f.x += (zx - f.x) / d * strecke; f.y += (zy - f.y) / d * strecke; strecke = 0; }
    }
  }
}

function schritt(dt) {
  zeit += dt;
  bewegen(dt);
  if (szene) {
    rest -= dt;
    if (rest <= 0 && Object.values(FIGUREN).every(f => !f.weg.length)) weiter();
  }
}

for (const s of window.SZENEN) {
  const k = document.createElement("button");
  k.textContent = "▶ " + s.titel;
  k.onclick = () => start(s);
  menue.append(k);
}
bild.onclick = () => { if (szene) ende(); }; // Antippen bricht die Szene ab

let letzte = performance.now();
function schleife(jetzt) {
  schritt(Math.min(0.1, (jetzt - letzte) / 1000));
  letzte = jetzt;
  zeichnen();
  requestAnimationFrame(schleife);
}
document.fonts.load("400 10px Pixel").finally(() => requestAnimationFrame(schleife));
