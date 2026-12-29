// Szenen-Editor im Spiel. Gespeichert wird nur in diesem Browser auf diesem Gerät.
{
  const SPEICHER = "rb-ki-buero-szene";
  const ARTEN = { mia: "Mia sagt", tom: "Tom sagt", lea: "Lea sagt", rene: "Rene sagt",
    karte: "Texttafel", meeting: "Alle zum Meeting", platz: "Alle an den Platz" };
  const BEISPIEL = [["karte", "Montagmorgen im KI-Büro"], ["tom", "Guten Morgen, Team!"],
    ["meeting", ""], ["rene", "Was steht heute an?"], ["mia", "Hier kommt dein Text rein."], ["platz", ""]];
  const OHNE_TEXT = ["meeting", "platz"];
  const el = id => document.getElementById(id);
  const editor = el("editor"), liste = el("zeilen"), status = el("status");

  const gueltig = d => Array.isArray(d) && d.every(z => Array.isArray(z) && ARTEN[z[0]] && typeof z[1] === "string");
  let zeilen = BEISPIEL.map(z => [...z]);
  try { const d = JSON.parse(localStorage.getItem(SPEICHER)); if (gueltig(d)) zeilen = d; } catch {}

  function sichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(zeilen)); status.textContent = "Auf diesem Gerät gespeichert."; }
    catch { status.textContent = "Speichern geht hier nicht. Nutze Kopieren als Sicherung."; }
    window.claude?.hot?.snapshot?.(() => ({ zeilen, offen: !editor.hidden }));
  }

  function knopf(text, name, tun) {
    const k = document.createElement("button");
    k.type = "button"; k.textContent = text; k.ariaLabel = name; k.onclick = tun;
    return k;
  }

  function aufbauen() {
    liste.replaceChildren(...zeilen.map((z, i) => {
      const li = document.createElement("li"), wahl = document.createElement("select"), text = document.createElement("input");
      for (const [wert, name] of Object.entries(ARTEN)) wahl.add(new Option(name, wert));
      wahl.id = "art" + i; wahl.value = z[0]; wahl.ariaLabel = `Zeile ${i + 1}: Aktion`;
      text.id = "text" + i; text.value = z[1]; text.maxLength = 90; text.placeholder = "Text eingeben";
      text.ariaLabel = `Zeile ${i + 1}: Text`; text.hidden = OHNE_TEXT.includes(z[0]);
      wahl.onchange = () => { z[0] = wahl.value; text.hidden = OHNE_TEXT.includes(z[0]); sichern(); };
      text.oninput = () => { z[1] = text.value; sichern(); };
      const hoch = knopf("↑", `Zeile ${i + 1} nach oben`, () => { zeilen.splice(i - 1, 0, zeilen.splice(i, 1)[0]); sichern(); aufbauen(); });
      hoch.disabled = i === 0;
      li.append(wahl, hoch, knopf("✕", `Zeile ${i + 1} löschen`, () => { zeilen.splice(i, 1); sichern(); aufbauen(); }), text);
      return li;
    }));
  }

  function alsSzene() {
    return { titel: "Meine Szene", schritte: zeilen
      .filter(([art, text]) => OHNE_TEXT.includes(art) || text.trim())
      .map(([art, text]) => OHNE_TEXT.includes(art) ? { alle: art }
        : art === "karte" ? { karte: text.trim() } : { wer: art, text: text.trim() }) };
  }

  const oeffnen = () => { aufbauen(); editor.hidden = false; };
  const eigene = document.createElement("button");
  eigene.textContent = "✎ Eigene Szene"; eigene.className = "breit"; eigene.onclick = oeffnen;
  menue.append(eigene);

  el("plus").onclick = () => {
    zeilen.push(["mia", ""]); sichern(); aufbauen();
    el("text" + (zeilen.length - 1)).focus();
  };
  el("zu").onclick = () => { editor.hidden = true; };
  el("los").onclick = () => {
    const s = alsSzene();
    if (!s.schritte.length) { status.textContent = "Füge zuerst eine Zeile mit Text hinzu."; return; }
    editor.hidden = true; start(s);
  };
  el("kopie").onclick = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(alsSzene(), null, 2)); status.textContent = "Kopiert. Du kannst die Szene jetzt im Chat einfügen."; }
    catch { status.textContent = "Kopieren wurde vom Browser blockiert."; }
  };
  window.claude?.hot?.ready?.(d => { if (gueltig(d?.zeilen)) { zeilen = d.zeilen; if (d.offen) oeffnen(); } });
}
