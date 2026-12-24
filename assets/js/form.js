"use strict";
/* Formulaire : tuiles de discipline, puis un champ par question (slider, toggle ou fenêtre de choix). */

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
      const ruler = s.type === "ruler"; // taille de pneu : option avant ≠ arrière (values["r"+si], values["d"+si])
      const slider = makeSlider({
        id, min, max, value: values[si], format: ruler ? fmtMm : fmtKg,
        onChange: (v) => { values[si] = v; update(); },
        rear: ruler ? { value: values["r" + si], onChange: (v) => { values["r" + si] = v; update(); } } : null
      });
      slider.classList.add(ruler ? "no-fill" : "no-ticks"); // pneu : sans coloration ; poids : sans marques
      field.append(slider);
      if (ruler) {
        const sw = el("input", { type: "checkbox", checked: !!values["d" + si] });
        sw.setAttribute("role", "switch");
        sw.addEventListener("change", () => {
          values["d" + si] = sw.checked;
          if (sw.checked) values["r" + si] = values[si]; // les deux curseurs partent de la même taille
          slider.setDual(sw.checked, values["r" + si]); update();
        });
        field.append(el("label", { className: "switch-row" }, el("span", { className: "switch" }, sw, el("i")), el("span", { textContent: "Tailles différentes avant / arrière" })));
        if (values["d" + si]) slider.setDual(true, values["r" + si]);
      }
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
    } else { // toutes les autres questions : bouton + fenêtre de choix (picker.js)
      field.append(makePicker(s, si, id), el("p", { className: "hint", id: id + "s" })); // + sous-titre de l'option choisie
    }
    card.append(field);
  });
}

/* Tuiles de discipline : seulement celles cochées dans les réglages (+ la discipline en cours). */
const isShown = (d) => !settings.disciplines || settings.disciplines.includes(String(d.id));
function renderDisciplines() {
  const list = DATA.filter((d) => d === disc || isShown(d));
  disciplineBox.replaceChildren();
  disciplineBox.style.setProperty("--cols", Math.min(list.length, 4) || 1);
  list.forEach((d) => {
    const r = el("input", { type: "radio", name: "discipline", value: d.id, checked: d === disc });
    r.addEventListener("change", () => setDiscipline(r.value));
    const ico = el("i", { className: "ico" }); ico.style.setProperty("--img", `url("${d.image}")`);
    disciplineBox.append(el("label", {}, r, el("span", {}, ico, d.name)));
  });
}
/* À appeler au démarrage et quand la sélection change : masque, ou sélectionne d'office s'il n'en reste qu'une. */
function refreshDisciplines() {
  const list = DATA.filter(isShown);
  if (disc && !isShown(disc)) setDiscipline(list.length === 1 ? list[0].id : "");
  else if (!disc && list.length === 1) setDiscipline(list[0].id);
  renderDisciplines();
}
function setDiscipline(id) {
  currentProfile = ""; // changer de discipline : le profil chargé n'est plus utilisé
  disc = DATA.find((d) => String(d.id) === String(id)) || null;
  values = disc ? initValues(disc) : {};
  buildForm();
  update();
}
