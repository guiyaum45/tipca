"use strict";
/* Logique de calcul, sans accès au DOM.
   Pression de départ = max de la discipline ; chaque réponse la multiplie par son coefficient
   (ou l'ajoute pour la température, operation "add"). Arrière = résultat ; avant = résultat × (1 − pressure_drop). */

const isSlider = (s) => s.type === "ruler" || s.type === "gauge";
const isToggle = (s) => !isSlider(s) && s.calculation_items.every((it) => it.image);
const coef = (it) => parseFloat(it.coefficient);
const fmtCoef = (step, c) => (step.operation === "add" ? (c >= 0 ? "+" : "−") + Math.abs(c).toFixed(2) : "× " + c.toFixed(2));
const sortedItems = (step) => step.calculation_items.map((it, i) => ({ ...it, i })).sort((a, b) => bySort(a, b) || a.i - b.i);

/* Bornes d'un slider : largeur de pneu = plus petite et plus grande option ; poids = 30 à 150 kg. */
function sliderRange(step) {
  if (step.type === "gauge") return [30, 150];
  const w = step.calculation_items.map((it) => parseFloat(it.heading));
  return [Math.min(...w), Math.max(...w)];
}

/* Option qui s'applique à la valeur du slider :
   - largeur (mm) : l'option la plus proche ; à égalité, la dernière de la liste d'origine (comme le site Vittoria) ;
   - poids (kg) : la tranche qui le contient (ou la plus proche). */
function matchItem(step, v) {
  const items = step.calculation_items;
  let best = 0, bd = Infinity;
  items.forEach((it, i) => {
    let d;
    if (step.type === "ruler") d = Math.abs(parseFloat(it.heading) - v);
    else {
      const n = it.heading.match(/\d+/g);
      if (!n) return;
      const a = +n[0], b = n.length > 1 ? +n[1] : a;
      d = Math.abs(Math.max(Math.min(v, b), a) - v);
    }
    if (step.type === "ruler" ? d <= bd : d < bd) { best = i; bd = d; }
  });
  const item = items[best];
  return { item, label: step.type === "ruler" ? `${parseFloat(item.heading)} mm` : item.heading };
}

/* Valeurs de départ : poids des réglages, taille de pneu is_default (sinon la plus petite),
   toggle is_default (sinon aucun choix), listes sans choix. */
function initValues(d) {
  const v = {};
  d.calculation_steps.forEach((s, si) => {
    const k = s.calculation_items.findIndex((it) => Number(it.is_default) === 1);
    if (s.type === "gauge") v[si] = settings.weight;
    else if (s.type === "ruler") v[si] = k < 0 ? sliderRange(s)[0] : parseFloat(s.calculation_items[k].heading);
    else if (isToggle(s)) v[si] = k < 0 ? "" : String(k);
    else v[si] = "";
  });
  return v;
}

/* Applique chaque réponse dans l'ordre. complete = toutes les questions ont une réponse. */
function compute() {
  const rows = [];
  let x = parseFloat(disc.max_pressure), complete = true;
  disc.calculation_steps.forEach((s, si) => {
    const v = values[si];
    let item = null, shown = "";
    if (isSlider(s)) {
      const m = matchItem(s, +v);
      item = m.item;
      shown = `${v} ${s.type === "ruler" ? "mm" : "kg"} → ${m.label}`;
    } else if (v === "") complete = false;
    else { item = s.calculation_items[+v]; shown = item.heading.trim(); }
    if (item) x = s.operation === "add" ? x + coef(item) : x * coef(item);
    rows.push({ step: s, item, shown, after: x });
  });
  return { rows, x, complete };
}
