// How the night pictures of an export hold light. They keep a quarter of the real brightness, and the material's emissive strength puts it back.
export const GLOW = 4;

// How brightly traffic signals shine in an export: by day red and amber as in the viewer, and all far less at night. A game
// adds the light of a street lamp on the same corner, and a signal as bright as GLOW would turn white there. Green (id 12 in
// src/street.js) is the palest lens and takes on the most lamplight, so it gets half as much as red and amber.
// By day it gets only what the color picture can hold. More would cut off the lens's green but not its blue, and leave it cyan.
export const SIGNAL_LIGHT = 'mix(id>11.5?.9:5.,id>11.5?.25:.5,uNight)';

// Signals modeled by hand each have a strength and paint of their own. At night their lit lenses, which Geo.lens() marks, get the same light as
// the others, and so do green ones that shine by day.
export const lightLenses = shader => (!shader.includes('varying vec4 vM;') ? shader : shader.replace('#include <lights_physical_fragment>',
  `if(vM.z!=0.&&abs(vM.w-.25)<.1){ float id=diffuseColor.g>diffuseColor.r?12.:10.; if(uNight>.5||id>11.5&&vM.z>0.){ totalEmissiveRadiance=diffuseColor.rgb/max(diffuseColor.r,diffuseColor.g)*${SIGNAL_LIGHT}; diffuseColor.rgb*=.12; } }\n$&`));

// Small pieces of one color share a patch on the sheet if a lamp lights them alike. What they give off, red, green and blue from 0 to 255
// as in the night picture, may then be 2 levels apart. Lamplight on a pale wall is only about 50 there and drawn four times as bright, so
// larger steps would show as patches of pink, green and violet.
export const lightGroup = rgb => rgb.map(value => Math.round(value / 2)).join();
