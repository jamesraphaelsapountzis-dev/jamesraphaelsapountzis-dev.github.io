/**
 * Apple-style spring (response + bounce, as in SwiftUI / WWDC23 "Animate with springs")
 * sampled into a CSS `linear()` easing for the Web Animations API.
 * bounce 0 = critically damped, 0.3 = Apple's "large bounce".
 */
export function spring(response: number, bounce: number) {
  const w = (2 * Math.PI) / response;
  const z = 1 - bounce;
  const wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
  const f =
    z >= 1
      ? (t: number) => 1 - (1 + w * t) * Math.exp(-w * t)
      : (t: number) =>
          1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));

  let settle = 0;
  for (let t = 0; t < 3; t += 1 / 240) if (Math.abs(f(t) - 1) > 0.003) settle = t;
  settle += 0.02;

  const supportsLinear = CSS.supports("transition-timing-function", "linear(0, 1)");
  return {
    easing: supportsLinear
      ? `linear(${Array.from({ length: 48 }, (_, i) => f((settle * i) / 47).toFixed(4)).join(",")})`
      : "cubic-bezier(.22,1.2,.36,1)",
    duration: supportsLinear ? settle * 1000 : Math.min(900, settle * 1000),
  };
}
