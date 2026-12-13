"use strict";
/* Réglages : poids, unité (bar / psi) et thème, mémorisés dans localStorage au clic sur Enregistrer. */

const DEFAULTS = { weight: 75, unit: "bar", theme: "system" };
function readSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    const w = Math.round(+s.weight);
    return {
      weight: w >= 30 && w <= 150 ? w : DEFAULTS.weight,
      unit: s.unit === "psi" ? "psi" : "bar",
      theme: s.theme === "light" || s.theme === "dark" ? s.theme : "system"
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
function showControls() {
  wIn.value = settings.weight; showWeight();
  document.querySelector(`input[name="unit"][value="${settings.unit}"]`).checked = true;
  document.querySelector(`input[name="theme"][value="${settings.theme}"]`).checked = true;
  applyTheme(settings.theme);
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
