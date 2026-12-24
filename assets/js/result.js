"use strict";
/* Bloc résultat (pneu avant / arrière), bouton Enregistrer et tableau « Calculation ». */

/* bar = null : pas encore calculable, on affiche des tirets. */
function tireCard(cls, label, bar, max) {
  const psi = settings.unit === "psi", none = bar === null;
  const txt = none ? (psi ? "--.-" : "-.--") : psi ? (bar * BAR_TO_PSI).toFixed(1) : bar.toFixed(2);
  const big = el("div", { className: "big", textContent: txt }, el("small", { textContent: psi ? "psi" : "bar" }));
  const meter = el("div", { className: "meter", title: "Part de la pression maximale de la discipline" }, el("i"));
  meter.firstChild.style.setProperty("--w", none ? "0%" : Math.max(0, Math.min(100, bar / max * 100)).toFixed(1) + "%");
  return el("div", { className: "tire " + cls }, el("div", { className: "name" }, el("span", { className: "dot" }), label), big, meter);
}
const tiresBlock = (front, rear, max) =>
  el("div", { className: "tires" }, tireCard("front", "Pneu avant", front, max), tireCard("rear", "Pneu arrière", rear, max));

function saveButton() {
  const b = el("button", { type: "button", className: "save-btn", id: "save-profile", onclick: openSave });
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/></svg>Enregistrer le profil';
  return b;
}

function calcTable(c, rear, front, max, drop) {
  const { rows, split, frontRows } = c;
  const table = el("table");
  const HEAD = "<th>Etape</th><th>Valeur</th><th class=num>Coef.</th><th class=num>Résultat</th>";
  table.innerHTML = "<thead><tr>" + HEAD + "</tr></thead>";
  const tb = el("tbody");
  const add = (a, b, c, d, cls = "") => {
    const tr = el("tr", { className: cls });
    tr.append(el("td", { textContent: a }), el("td", { textContent: b }), el("td", { className: "num", textContent: c }), el("td", { className: "num", textContent: d }));
    tb.append(tr);
  };
  add("Pression max.", disc.name, "", max.toFixed(4));
  const list = (rs) => rs.forEach((r) => add(r.step.heading.replace(/\?$/, ""), r.shown, fmtCoef(r.step, coef(r.item)), r.after.toFixed(4)));
  list(rows);
  add("Pneu arrière", "", "", rear.toFixed(2) + " bar", "total");
  if (split) { // taille avant ≠ arrière : second calcul pour l'avant
    const h = el("tr");
    h.innerHTML = HEAD;
    tb.append(h); // second tableau : lignes d'en-tête répétées
    add("Pression max.", disc.name, "", max.toFixed(4));
    list(frontRows.filter((r) => r.step.type === "ruler"));
  }
  add("Pneu avant", `× (1 − ${drop.toFixed(2)})`, "", front.toFixed(2) + " bar", "total");
  table.append(tb);
  return el("div", { className: "table-scroll" }, table);
}

function update() {
  $("profile-label").textContent = currentProfile || "—";
  const res = $("result"); res.replaceChildren();
  const calc = $("calc").hidden ? null : $("calc-body"); // tableau construit seulement si le bloc est affiché
  if (calc) calc.replaceChildren();
  if (!disc) { res.append(tiresBlock(null, null, 1)); return; }

  const comp = compute(), { rows, x, complete } = comp;
  const max = parseFloat(disc.max_pressure), drop = parseFloat(disc.pressure_drop);
  rows.forEach((r, si) => { // sous-titre de l'option choisie
    const sub = $("f" + si + "s");
    if (sub) { sub.textContent = (r.item && r.item.subheading) || ""; sub.hidden = !sub.textContent; }
  });
  if (!complete) { res.append(tiresBlock(null, null, max)); return; }

  const rear = x, front = comp.xFront * (1 - drop);
  res.append(tiresBlock(front, rear, max));
  if (Math.max(rear, front) * BAR_TO_PSI > 72)
    res.append(el("p", { className: "note", textContent: "Au dessus de 72 psi / 5.0 bar: ne pas utiliser des jantes hookless." }));
  res.append(saveButton());
  if (!calc) return;
  calc.append(
    el("p", { className: "formula", textContent: `Démarrage au maximum de pression, puis application de chaque réponse dans l'ordre. 1 bar = ${BAR_TO_PSI} psi.` }),
    calcTable(comp, rear, front, max, drop)
  );
}
