"use strict";
/* Démarrage : charge les données, le texte de copyright, gère Échap et enregistre le service worker. */

fetch(DATA_URL)
  .then((r) => r.json())
  .then((root) => {
    $("discipline-label").textContent = root.heading;
    $("disclaimer").textContent = root.disclaimer || "";
    if (!(root.calculation === true || String(root.calculation).toLowerCase() === "true")) $("calc").remove(); // bloc non généré
    DATA = root.calculations.sort(bySort);
    DATA.forEach((d) => {
      d.calculation_steps.sort(bySort);
      const r = el("input", { type: "radio", name: "discipline", value: d.id });
      r.addEventListener("change", () => setDiscipline(r.value));
      const ico = el("i", { className: "ico" }); ico.style.setProperty("--img", `url("${d.image}")`);
      disciplineBox.append(el("label", {}, r, el("span", {}, ico, d.name)));
    });
    setDiscipline("");
  })
  .catch((e) => {
    console.error(e);
    $("result").textContent = "Impossible de charger tyre_pressure.json: " + e.message;
  });

/* Texte en bas des réglages (copyright.md), affiché tel quel, sauts de ligne conservés. */
fetch(COPYRIGHT_URL)
  .then((r) => (r.ok ? r.text() : ""))
  .then((t) => { t = t.trim(); if (t) { $("copyright").textContent = t; $("copyright").hidden = false; } })
  .catch(() => {});

/* Échap ferme la fenêtre ouverte (les réglages reviennent à l'état enregistré). */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!panel.hidden) closeSettings();
  else [$("save-dialog"), $("load-dialog"), $("pick-dialog")].forEach((dlg) => { if (!dlg.hidden) closeDlg(dlg); });
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
}
