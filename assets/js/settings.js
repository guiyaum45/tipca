"use strict";
/* Réglages : poids, unité (bar / psi) et thème, mémorisés dans localStorage au clic sur Enregistrer. */

const DEFAULTS = { weight: 75, unit: "bar", theme: "system", disciplines: null }; // disciplines : null = toutes, sinon liste d'id
function readSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    const w = Math.round(+s.weight);
    return {
      weight: w >= 30 && w <= 150 ? w : DEFAULTS.weight,
      unit: s.unit === "psi" ? "psi" : "bar",
      theme: s.theme === "light" || s.theme === "dark" ? s.theme : "system",
      disciplines: Array.isArray(s.disciplines) && s.disciplines.length ? s.disciplines.map(String) : null
    };
  } catch (e) { return { ...DEFAULTS }; }
}
let saved = readSaved();
const settings = { ...saved }; // réglages en cours (saved = ceux enregistrés)

const panel = $("settings"), wOut = $("s-weight-out"), wIn = $("s-weight");
const showWeight = () => { wOut.textContent = fmtKg(+wIn.value); };
const applyTheme = (t) => {
  if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
  else document.documentElement.removeAttribute("data-theme");
};

/* Le poids des réglages alimente le slider de poids du formulaire. */
function setWeight(kg) {
  settings.weight = kg; wIn.value = kg; showWeight();
  if (!disc) return;
  disc.calculation_steps.forEach((s, si) => {
    if (s.type !== "gauge") return;
    const input = $("f" + si);
    input.value = kg;
    input.dispatchEvent(new Event("input")); // met à jour le slider, values et le résultat
  });
}
/* Disciplines : une case par discipline (icône seule), au moins une reste cochée. */
const dOut = $("s-disc-out"), dBox = $("s-disciplines");
function showDisciplines() {
  const on = settings.disciplines;
  dBox.querySelectorAll("input").forEach((c) => { c.checked = !on || on.includes(c.value); });
  dOut.textContent = (on ? on.length : dBox.children.length) + " sur " + dBox.children.length;
}
function buildDisciplineSettings() {
  DATA.forEach((d) => {
    const c = el("input", { type: "checkbox", value: String(d.id) });
    c.setAttribute("aria-label", d.name);
    c.addEventListener("change", () => {
      const ids = [...dBox.querySelectorAll("input:checked")].map((x) => x.value);
      if (!ids.length) { c.checked = true; return; } // la dernière ne se décoche pas
      settings.disciplines = ids.length === DATA.length ? null : ids;
      showDisciplines(); refreshDisciplines();
    });
    const ico = el("i", { className: "ico" }); ico.style.setProperty("--img", `url("${d.image}")`);
    const lab = el("label", {}, c, el("span", {}, ico));
    lab.dataset.tip = d.name;
    dBox.append(lab);
  });
  showDisciplines();
}
function showControls() {
  wIn.value = settings.weight; showWeight();
  document.querySelector(`input[name="unit"][value="${settings.unit}"]`).checked = true;
  document.querySelector(`input[name="theme"][value="${settings.theme}"]`).checked = true;
  applyTheme(settings.theme);
  showDisciplines();
}
function closeSettings({ save = false } = {}) {
  if (save) {
    saved = { ...settings };
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(saved)); } catch (e) { /* stockage indisponible */ }
  } else { // fermé sans enregistrer : retour aux réglages enregistrés
    const weightChanged = settings.weight !== saved.weight;
    Object.assign(settings, saved);
    showControls();
    if (weightChanged) setWeight(saved.weight);
    if (DATA.length) refreshDisciplines();
    update();
  }
  panel.hidden = true; $("open-settings").focus();
}

$("open-settings").addEventListener("click", () => { panel.hidden = false; wIn.focus(); });
$("close-settings").addEventListener("click", () => closeSettings());
$("save-settings").addEventListener("click", () => closeSettings({ save: true }));
panel.addEventListener("click", (e) => { if (e.target === panel) closeSettings(); });
wIn.addEventListener("input", () => setWeight(+wIn.value));
document.querySelectorAll('input[name="unit"]').forEach((r) => r.addEventListener("change", () => { settings.unit = r.value; update(); }));
document.querySelectorAll('input[name="theme"]').forEach((r) => r.addEventListener("change", () => { settings.theme = r.value; applyTheme(r.value); }));
showControls();
