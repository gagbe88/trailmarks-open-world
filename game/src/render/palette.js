// Colour helpers shared by every renderer. The important one is restored(): a district
// that no task has touched is drawn almost grey, and each stamp mixes its true palette
// back in, so the world visibly wakes up as the passport fills.

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const value = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

export function rgbToHex(r, g, b) {
  const to = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(lerp(ca.r, cb.r, t), lerp(ca.g, cb.g, t), lerp(ca.b, cb.b, t));
}

export function shadeHex(hex, amount) {
  const c = hexToRgb(hex);
  const factor = 1 + amount;
  return rgbToHex(c.r * factor, c.g * factor, c.b * factor);
}

export function withAlpha(hex, alpha) {
  const c = hexToRgb(hex);
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`;
}

export function greyHex(hex, strength = 0.78) {
  const c = hexToRgb(hex);
  const luminance = c.r * 0.299 + c.g * 0.587 + c.b * 0.114;
  const grey = rgbToHex(luminance * 0.82 + 26, luminance * 0.84 + 28, luminance * 0.86 + 30);
  return mixHex(hex, grey, strength);
}

export function restored(hex, restoration) {
  const t = clamp(restoration, 0, 1);
  if (t <= 0.001) return greyHex(hex, 0.8);
  const eased = t * t * (3 - 2 * t);
  return mixHex(greyHex(hex), hex, 0.16 + 0.84 * (0.42 + 0.58 * eased));
}

export function districtRestorationColour(hex, restoration) {
  return restored(hex, restoration);
}

export function readableTextOn(hex) {
  const c = hexToRgb(hex);
  const luminance = (c.r * 0.299 + c.g * 0.587 + c.b * 0.114) / 255;
  return luminance > 0.6 ? '#1b2530' : '#ffffff';
}
