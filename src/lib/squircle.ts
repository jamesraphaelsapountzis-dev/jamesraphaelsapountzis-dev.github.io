/**
 * Apple continuous ("squircle") corners as an SVG path.
 * Control points come from iOS's continuous-corner bezier: a corner of radius r
 * starts 1.52866·r before the corner along each edge and blends in gradually.
 */
const K: [number, number][] = [
  [1.52866, 0],
  [1.08849, 0],
  [0.86841, 0.02209],
  [0.66993, 0.0655],
  [0.36732, 0.18669],
  [0.18669, 0.36732],
  [0.0655, 0.66993],
  [0.02209, 0.86841],
  [0, 1.08849],
  [0, 1.52866],
];

export function squirclePath(w: number, h: number, radius: number, inset = 0) {
  const r = Math.min(radius, (Math.min(w, h) / 2 - inset) / 1.52866);
  const x0 = inset;
  const y0 = inset;
  const x1 = w - inset;
  const y1 = h - inset;
  const f = (n: number) => +n.toFixed(2);

  const corner = (map: (a: number, b: number) => [number, number]) => {
    const p = K.map(([a, b]) => map(a * r, b * r).map(f).join(","));
    return `L${p[0]} C${p[1]} ${p[2]} ${p[3]} C${p[4]} ${p[5]} ${p[6]} C${p[7]} ${p[8]} ${p[9]} `;
  };

  return (
    `M${f(x0 + 1.52866 * r)},${y0} ` +
    corner((a, b) => [x1 - a, y0 + b]) +
    corner((a, b) => [x1 - b, y1 - a]) +
    corner((a, b) => [x0 + a, y1 - b]) +
    corner((a, b) => [x0 + b, y0 + a]) +
    "Z"
  );
}

export function svgUrl(w: number, h: number, body: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
