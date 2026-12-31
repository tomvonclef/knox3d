// How the night pictures of an export hold light. They keep a quarter of the real brightness, and the material's emissive strength puts it back.
export const GLOW = 4;

// How brightly red and amber traffic signals shine in an export: by day as in the viewer, which the color picture needs, and at night
// an eighth of the most that a night picture holds. A game adds the light of a street lamp on the same corner, and a red as bright as
// GLOW would turn cream there. Green keeps its strength.
export const SIGNAL_LIGHT = 'mix(5.,.5,uNight)';

// Small pieces of one color share a patch on the sheet if a lamp lights them alike. What they give off, red, green and blue from 0 to 255
// as in the night picture, may then be 2 levels apart. Lamplight on a pale wall is only about 50 there and drawn four times as bright, so
// larger steps would show as patches of pink, green and violet.
export const lightGroup = rgb => rgb.map(value => Math.round(value / 2)).join();
