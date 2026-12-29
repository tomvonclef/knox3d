// Read the resolved depth from the exact render, including cutouts and clipping.
// Return top-down, little-endian float32 inverse axial meters. The background
// has no depth after the viewer clears its far pass.
import { ShaderMaterial, WebGLRenderTarget } from 'three';

export function cameraDepth(view) {
  const { width, height, depthTexture } = view.rt;
  const { near, far } = view.cam;
  const target = new WebGLRenderTarget(width, height, { depthBuffer: false });
  const shader = new ShaderMaterial({
    uniforms: { source: { value: depthTexture }, nearInv: { value: 1/near }, farInv: { value: 1/far } },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      uniform highp sampler2D source;
      uniform float nearInv, farInv;
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy);
        p.y = textureSize(source,0).y-1-p.y;
        float d = texelFetch(source,p,0).x;
        uint bits = floatBitsToUint(d < 1. ? mix(nearInv,farInv,d) : 0.);
        gl_FragColor = vec4((uvec4(bits) >> uvec4(0,8,16,24)) & 255u)/255.;
      }`
  });
  const pixels = new Uint8Array(width * height * 4);
  const previous = view.quad.material;
  try {
    view.pass(shader, target);
    view.r.readRenderTargetPixels(target, 0, 0, width, height, pixels);
  } finally {
    view.r.setRenderTarget(null);
    view.quad.material = previous;
    target.dispose();
    shader.dispose();
  }
  let bytes = '';
  for (let i=0; i<pixels.length; i+=32768) bytes += String.fromCharCode(...pixels.subarray(i,i+32768));
  return { width, height, base64: btoa(bytes) };
}
