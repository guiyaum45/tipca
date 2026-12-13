"use strict";
/* Liste à fenêtre de choix, pour les questions dont les options ont un sous-titre (subheading).
   Les autres questions gardent le <select> natif (liste d'Android). */

const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';
const pickDialog = $("pick-dialog");

function makePicker(step, si, id) {
  const label = el("span", { textContent: values[si] === "" ? "" : step.calculation_items[+values[si]].heading.trim() });
  const btn = el("button", { type: "button", className: "pickbtn", id }, label);
  btn.insertAdjacentHTML("beforeend", CHEVRON);
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-labelledby", id + "l " + id);
  btn.addEventListener("click", () => {
    $("pick-title").textContent = step.heading;
    const ul = $("pick-list"); ul.replaceChildren();
    sortedItems(step).forEach((it) => {
      const b = el("button", { type: "button", className: "opt" }, el("span", { className: "t" }, it.heading.trim(),
        ...(it.subheading ? [el("small", { textContent: it.subheading })] : [])));
      if (String(values[si]) === String(it.i)) { b.setAttribute("aria-current", "true"); b.insertAdjacentHTML("beforeend", CHECK); }
      b.addEventListener("click", () => {
        values[si] = String(it.i); label.textContent = it.heading.trim();
        update(); closeDlg(pickDialog);
      });
      ul.append(el("li", {}, b));
    });
    openDlg(pickDialog, ul.querySelector('[aria-current="true"]') || ul.querySelector("button"));
  });
  return btn;
}
