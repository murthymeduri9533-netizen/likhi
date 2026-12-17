export const TAU = Math.PI * 2;
export const cl = (v: number) => Math.min(1, Math.max(0, v));
export const L = (a: number, b: number, k: number) => a + (b - a) * k;
export const sm = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const eio = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
