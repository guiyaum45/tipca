"use strict";
/* Formulaire : tuiles de discipline, puis un champ par question (slider, toggle ou liste). */

const disciplineBox = $("discipline");
const fmtMm = (v) => v + " mm";
const fmtKg = (v) => v + " kg" + (v > 1 ? "s" : "");

function buildForm() {
  const box = $("fields"); box.replaceChildren();
  if (!disc) return;
  let group = null, card = null;
  disc.calculation_steps.forEach((s, si) => {
    if (s.heading_tag !== group) { // nouveau groupe : titre au-dessus d'une carte
      group = s.heading_tag;
      card = el("div", { className: "card" });
      box.append(el("fieldset", {}, el("legend", { textContent: group }), card));
    }
    const id = "f" + si, field = el("div", { className: "field" });
    field.append(el("label", { htmlFor: id, id: id + "l", textContent: s.heading }));
    if (s.subheading) field.append(el("p", { className: "hint", textContent: s.subheading }));

    if (isSlider(s)) {
      const [min, max] = sliderRange(s);
      field.append(makeSlider({
        id, min, max, value: values[si], format: s.type === "ruler" ? fmtMm : fmtKg,
        onChange: (v) => { values[si] = v; update(); }
      }));
    } else if (isToggle(s)) {
      const grp = el("div", { className: "seg stack" + (s.calculation_items.length > 4 ? " large" : ""), id, role: "radiogroup" });
      grp.setAttribute("aria-labelledby", id + "l");
      sortedItems(s).forEach((it) => {
        const r = el("input", { type: "radio", name: id, value: it.i, checked: String(values[si]) === String(it.i) });
        r.addEventListener("change", () => { values[si] = r.value; update(); });
        const ico = el("i", { className: "ico" }); ico.style.setProperty("--img", `url("${it.image}")`);
        grp.append(el("label", {}, r, el("span", {}, ico, it.heading.trim())));
      });
      field.append(grp, el("p", { className: "hint", id: id + "s" })); // sous-titre de l'option choisie
    } else if (s.calculation_items.some((it) => it.subheading)) { // options avec sous-titres : fenêtre de choix
      field.append(makePicker(s, si, id), el("p", { className: "hint", id: id + "s" }));
    } else {
      const sel = el("select", { id });
      sel.append(el("option", { value: "", textContent: "" }));
      sortedItems(s).forEach((it) => sel.append(el("option", { value: it.i, textContent: it.heading.trim() })));
      sel.value = values[si];
      sel.addEventListener("input", () => { values[si] = sel.value; update(); });
      field.append(sel, el("p", { className: "hint", id: id + "s" }));
    }
    card.append(field);
  });
}

function setDiscipline(id) {
  currentProfile = ""; // changer de discipline : le profil chargé n'est plus utilisé
  disc = DATA.find((d) => String(d.id) === String(id)) || null;
  values = disc ? initValues(disc) : {};
  buildForm();
  update();
}
