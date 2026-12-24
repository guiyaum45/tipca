"use strict";
/* Profils : discipline + réponses enregistrées sous un nom (localStorage).
   Les réponses sont stockées par id d'étape / id d'option, donc stables si on réordonne le JSON. */

const readProfiles = () => {
  try { const p = JSON.parse(localStorage.getItem(PROFILES_KEY)); return p && typeof p === "object" && !Array.isArray(p) ? p : {}; }
  catch (e) { return {}; }
};
const writeProfiles = (p) => { try { localStorage.setItem(PROFILES_KEY, JSON.stringify(p)); return true; } catch (e) { return false; } };

function snapshot() {
  const steps = {}, rear = {}; // rear : taille arrière, seulement si « avant ≠ arrière » est activé
  disc.calculation_steps.forEach((s, si) => {
    const v = values[si];
    if (s.type === "ruler" && values["d" + si]) rear[s.id] = +values["r" + si];
    if (isSlider(s)) steps[s.id] = +v;
    else { const it = v === "" ? null : s.calculation_items[+v]; steps[s.id] = it ? it.id : null; }
  });
  return Object.keys(rear).length ? { discipline: disc.id, steps, rear } : { discipline: disc.id, steps };
}

function applyProfile(p) {
  const d = DATA.find((x) => x.id === p.discipline);
  if (!d) return false;
  disc = d; values = initValues(d);
  renderDisciplines(); // réaffiche la tuile si la discipline est masquée dans les réglages
  d.calculation_steps.forEach((s, si) => {
    const v = p.steps && p.steps[s.id];
    if (v === undefined) return;
    if (isSlider(s)) {
      const [lo, hi] = sliderRange(s);
      if (Number.isFinite(+v)) values[si] = Math.min(hi, Math.max(lo, Math.round(+v)));
      const r = p.rear && p.rear[s.id];
      if (s.type === "ruler") {
        values["d" + si] = Number.isFinite(+r) && r !== null && r !== undefined;
        values["r" + si] = values["d" + si] ? Math.min(hi, Math.max(lo, Math.round(+r))) : values[si];
      }
    } else {
      const k = v === null ? -1 : s.calculation_items.findIndex((it) => it.id === v);
      values[si] = k < 0 ? "" : String(k);
    }
  });
  buildForm(); update();
  return true;
}

/* Fenêtres : la fermeture rend le focus à l'élément qui l'avait ouverte. */
let opener = null;
const openDlg = (dlg, focus) => { if (dlg.hidden) opener = document.activeElement; dlg.hidden = false; focus.focus(); };
const closeDlg = (dlg) => { dlg.hidden = true; if (opener && opener.isConnected) opener.focus(); };
[$("save-dialog"), $("load-dialog"), $("pick-dialog")].forEach((dlg) => {
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.hasAttribute("data-close")) closeDlg(dlg); });
});

/* Enregistrer : le nom proposé est celui du profil en cours (même nom = écrase, autre nom = nouveau profil). */
const nameIn = $("profile-name");
function showSaveHint() {
  const n = nameIn.value.trim();
  $("save-hint").textContent = !n ? "" : Object.prototype.hasOwnProperty.call(readProfiles(), n) ? `Écrase le profil « ${n} ».` : "Crée un nouveau profil.";
}
function openSave() {
  if (!disc) return;
  nameIn.value = currentProfile; showSaveHint();
  openDlg($("save-dialog"), nameIn); nameIn.select();
}
nameIn.addEventListener("input", showSaveHint);
$("save-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const n = nameIn.value.trim();
  if (!n) { $("save-hint").textContent = "Saisissez un nom."; nameIn.focus(); return; }
  const all = readProfiles();
  all[n] = { ...snapshot(), saved: Date.now() };
  if (!writeProfiles(all)) { $("save-hint").textContent = "Enregistrement impossible (stockage indisponible)."; return; }
  currentProfile = n;
  closeDlg($("save-dialog")); update();
});

/* Charger */
const TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';
function openLoad() {
  const all = readProfiles();
  const names = Object.keys(all).filter((n) => DATA.some((d) => d.id === all[n].discipline)).sort((a, b) => a.localeCompare(b, "fr"));
  const ul = $("profile-list"); ul.replaceChildren();
  if (!names.length) ul.append(el("li", {}, el("p", { className: "hint", textContent: "Aucun profil enregistré." })));
  names.forEach((n) => {
    const pick = el("button", { type: "button", className: "profile-pick" }, n,
      el("small", { textContent: DATA.find((d) => d.id === all[n].discipline).name }));
    if (n === currentProfile) pick.setAttribute("aria-current", "true");
    pick.addEventListener("click", () => {
      applyProfile(all[n]);
      currentProfile = n; update(); closeDlg($("load-dialog"));
      if (matchMedia("(max-width: 820px)").matches) $("result").scrollIntoView({ behavior: "smooth", block: "start" }); // téléphone : résultat sous le formulaire
    });
    const del = el("button", { type: "button", className: "profile-del", title: "Supprimer" });
    del.innerHTML = TRASH;
    del.setAttribute("aria-label", "Supprimer le profil " + n);
    del.addEventListener("click", () => {
      const cur = readProfiles(); delete cur[n]; writeProfiles(cur);
      if (currentProfile === n) { currentProfile = ""; update(); }
      openLoad();
    });
    ul.append(el("li", {}, pick, del));
  });
  openDlg($("load-dialog"), ul.querySelector("button") || $("load-dialog").querySelector(".close"));
}
$("load").addEventListener("click", openLoad);
