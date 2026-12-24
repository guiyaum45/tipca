"use strict";
/* Démarrage : charge les données, le texte de copyright, gère Échap et enregistre le service worker. */

fetch(DATA_URL)
  .then((r) => r.json())
  .then((root) => {
    $("discipline-label").textContent = root.heading;
    $("disclaimer").textContent = root.disclaimer || "";
    DATA = root.calculations.sort(bySort);
    DATA.forEach((d) => d.calculation_steps.sort(bySort));
    buildDisciplineSettings();
    setDiscipline("");
    refreshDisciplines();
  })
  .catch((e) => {
    console.error(e); // données introuvables : l'icône de l'application au centre de la page
    document.body.append(el("div", { className: "fallback" }, el("img", { src: ICON_URL, alt: "" })));
  });

/* Texte en bas des réglages (copyright.md), affiché tel quel, sauts de ligne conservés. */
fetch(COPYRIGHT_URL)
  .then((r) => (r.ok ? r.text() : ""))
  .then(async (t) => {
    t = t.trim();
    if (!t) return;
    if (t.includes("[version]")) { // numéro de version lu dans sw.js (const VERSION = "1.03")
      const v = await fetch("./sw.js").then((r) => r.text()).then((js) => (js.match(/VERSION\s*=\s*["']([^"']+)["']/) || [])[1]).catch(() => "");
      t = t.replaceAll("[version]", v || "");
    }
    $("copyright").textContent = t; $("copyright").hidden = false;
  })
  .catch(() => {});

/* 7 appuis rapides sur le résultat : affiche « Détails » (jusqu'au prochain rechargement de la page). */
let taps = 0, tapTimer;
$("result").addEventListener("click", (e) => {
    if (!$("calc").hidden || e.target.closest("button")) return; // déjà affiché, ou clic sur un bouton du bloc
    clearTimeout(tapTimer); tapTimer = setTimeout(() => { taps = 0; }, 800); // 0,8 s max entre deux appuis
    if (++taps < 7) return;
    $("calc").hidden = false;
    update(); // le tableau n'est construit que lorsque le bloc est visible
});

/* Échap ferme la fenêtre ouverte (les réglages reviennent à l'état enregistré). */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!panel.hidden) closeSettings();
  else [$("save-dialog"), $("load-dialog"), $("pick-dialog")].forEach((dlg) => { if (!dlg.hidden) closeDlg(dlg); });
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
}
