// Standard IEC 61966-2-1 sRGB <-> linear transfer helpers for tools and checks.
export function linearToSrgb(c) {
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  return c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
}

export function srgbToLinear(c) {
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
}

export const linearToByte = c => 255 * linearToSrgb(c);
export const byteToLinear = b => srgbToLinear(b / 255);
