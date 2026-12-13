"use strict";
/* Slider à un point par pas ; la valeur s'affiche au-dessus de la pastille. */

function makeSlider({ id, min, max, value, format, onChange }) {
  const n = max - min;
  const box = el("div", { className: "slider" });
  const out = el("output", { className: "slider-value", htmlFor: id });
  const input = el("input", { id, type: "range", min, max, step: 1, value });
  const tOff = el("div", { className: "ticks" }), tOn = el("div", { className: "ticks on" });
  const rail = el("div", { className: "rail" }, el("div", { className: "fill" }), tOff, tOn);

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
  };
  const sync = () => {
    box.style.setProperty("--p", (input.value - min) / n);
    out.textContent = format(+input.value);
  };

  box.append(
    el("div", { className: "slider-body" }, out, rail, input),
    el("div", { className: "scale" }, el("span", { textContent: min }), el("span", { textContent: max }))
  );
  input.addEventListener("input", () => { sync(); onChange(+input.value); });
  sync();
  new ResizeObserver(drawTicks).observe(rail);
  return box;
}
