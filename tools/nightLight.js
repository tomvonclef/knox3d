// How the night pictures of an export hold light. They keep a quarter of the real brightness, and the material's emissive strength puts it back.
export const GLOW = 4;

// Small pieces of one color share a patch on the sheet if a lamp lights them alike. What they give off, red, green and blue from 0 to 255
// as in the night picture, may then be 2 levels apart. Lamplight on a pale wall is only about 50 there and drawn four times as bright, so
// larger steps would show as patches of pink, green and violet.
export const lightGroup = rgb => rgb.map(value => Math.round(value / 2)).join();
