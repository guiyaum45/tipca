"use strict";
/* Slider à un point par pas ; la valeur s'affiche au-dessus de la pastille.
   Option rear = { value, onChange } : ajoute un second curseur (pneu arrière) activable avec setDual(on).
   Les deux valeurs restent au-dessus de leur curseur ; trop proches, elles fusionnent en « 28 · 29 mm ». */

function makeSlider({ id, min, max, value, format, onChange, rear }) {
  const n = max - min, unit = format(0).replace(/^0\s*/, "");
  const box = el("div", { className: "slider" });
  const out = el("output", { className: "slider-value", htmlFor: id });
  const input = el("input", { id, type: "range", min, max, step: 1, value });
  const tOff = el("div", { className: "ticks" }), tOn = el("div", { className: "ticks on" });
  const rail = el("div", { className: "rail" }, el("div", { className: "fill" }), tOff, tOn);
  let dual = false, input2 = null, out2 = null, legend = null;

  if (rear) {
    input.classList.add("a");
    input2 = el("input", { id: id + "r", type: "range", min, max, step: 1, value: rear.value, hidden: true, className: "b" });
    out2 = el("output", { className: "slider-value b", htmlFor: id + "r", hidden: true });
    legend = el("div", { className: "dual-legend", hidden: true });
    legend.innerHTML = '<span class="lf">AVANT</span> / <span class="lr">ARRIÈRE</span>';
    // le dernier curseur touché passe au-dessus (utile quand les deux sont superposés)
    input.addEventListener("pointerdown", () => { input.style.zIndex = 2; input2.style.zIndex = 1; });
    input2.addEventListener("pointerdown", () => { input2.style.zIndex = 2; input.style.zIndex = 1; });
  }

  /* Un point par pas s'il y a la place, sinon un tous les 2, 5 ou 10 pas (au moins 9 px d'écart). */
  const drawTicks = () => {
    const spacing = (rail.clientWidth - 28) / n;
    const stride = [1, 2, 5, 10].find((s) => spacing * s >= 9) || 10;
    [tOff, tOn].forEach((t) => {
      t.replaceChildren();
      for (let i = 0; i <= n; i += stride) {
        const d = el("i"); d.style.setProperty("--x", (i / n * 100) + "%"); t.append(d);
      }
    });
    sync();
  };
  const sync = () => {
    const pf = (input.value - min) / n;
    box.style.setProperty("--p", pf);
    out.classList.remove("merged");
    if (!dual) { out.style.removeProperty("--p"); out.textContent = format(+input.value); return; }
    const pr = (input2.value - min) / n;
    if (Math.abs(pf - pr) * (rail.clientWidth - 28) < 84) { // trop proches : une seule valeur au milieu
      out.classList.add("merged"); out.style.setProperty("--p", (pf + pr) / 2); out2.hidden = true;
      const f = `<b class="lf">${input.value}</b>`, r = `<b class="lr">${input2.value}</b>`;
      out.innerHTML = `${pr < pf ? r + " · " + f : f + " · " + r} ${unit}`; // dans l'ordre des curseurs
    } else {
      out.style.setProperty("--p", pf); out2.style.setProperty("--p", pr); out2.hidden = false;
      out.textContent = format(+input.value); out2.textContent = format(+input2.value);
    }
  };
  /* Active ou coupe le second curseur (v = sa valeur à l'activation). */
  box.setDual = (on, v) => {
    dual = on; box.classList.toggle("dual", on);
    input2.hidden = !on; legend.hidden = !on; out2.hidden = !on;
    input.setAttribute("aria-label", on ? "Taille du pneu avant" : "");
    if (!on) input.removeAttribute("aria-label");
    if (on && v !== undefined) input2.value = v;
    sync();
  };

  box.append(
    el("div", { className: "slider-body" }, out, ...(rear ? [out2] : []), rail, input, ...(rear ? [input2] : [])),
    el("div", { className: "scale" }, el("span", { textContent: min }), el("span", { textContent: max }))
  );
  if (rear) box.append(legend);
  input.addEventListener("input", () => { sync(); onChange(+input.value); });
  if (rear) {
    input2.setAttribute("aria-label", "Taille du pneu arrière");
    input2.addEventListener("input", () => { sync(); rear.onChange(+input2.value); });
  }
  sync();
  new ResizeObserver(drawTicks).observe(rail);
  return box;
}
