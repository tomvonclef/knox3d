// Runs fn in Node with stub DOM canvas globals so code that paints textures or signs can build geometry without a browser.
// Supports both synchronous and async callbacks, restoring document, OffscreenCanvas and Path2D when fn finishes or throws.
export function withoutBrowser(fn) {
  const blank = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) });
  const plain = {
    measureText: () => ({ width: 100 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    getImageData: (x, y, w, h) => blank(w, h),
    createImageData: blank,
  };
  const canvas = () => ({
    width: 1,
    height: 1,
    getContext: () => new Proxy({}, {
      get: (o, k) => (k in o ? o[k] : plain[k] ?? (() => {})),
      set: (o, k, v) => { o[k] = v; return true; },
    }),
  });
  const saved = [
    ['document', Object.getOwnPropertyDescriptor(globalThis, 'document')],
    ['OffscreenCanvas', Object.getOwnPropertyDescriptor(globalThis, 'OffscreenCanvas')],
    ['Path2D', Object.getOwnPropertyDescriptor(globalThis, 'Path2D')],
  ];
  const restore = () => {
    for (const [k, desc] of saved) {
      if (desc === undefined) delete globalThis[k];
      else Object.defineProperty(globalThis, k, desc);
    }
  };
  globalThis.document = { createElement: canvas };
  globalThis.OffscreenCanvas = class { constructor() { return canvas(); } };
  globalThis.Path2D = class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
  let result;
  try {
    result = fn();
  } catch (error) {
    restore();
    throw error;
  }
  if (result && typeof result.then === 'function') return result.finally(restore);
  restore();
  return result;
}
