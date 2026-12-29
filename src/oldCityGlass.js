// The viewer supplies the sky environment. Estimate the darker street
// below it in each landmark's rigid local frame, without a second pane
// over the decals. The reflected elevation is an approximation.
export const glass = (g, tint, emission = 0) => g.set(tint, .075, .24, emission);

export const streetGlass = `
  varying vec3 vGlassEye;
  vec3 streetReflection(float setback, float roofline) {
    // A GLB bake has no moving eye. Keep the specular response in
    // its roughness and metalness map without freezing a street view.
    #ifndef USE_ENVMAP
    return vec3(0.);
    #else
    vec3 n = normalize(vOn);
    vec3 eye = normalize(vGlassEye);
    vec3 ray = reflect(-eye, n);
    float facing = abs(dot(n, eye));
    vec3 hit = vOb + ray * (setback / max(.21, facing));
    float u = dot(hit.xz, vec2(n.z, -n.x));
    float roof = roofline + 3.1 * vn(vec2(u * .19, 2.));
    float sky = smoothstep(roof - .23, roof + .23, hit.y);
    vec2 bay = abs(fract(vec2(u, hit.y) / vec2(2.83, 3.42)) - .5);
    float opening = (1. - smoothstep(.16, .24, bay.x)) * (1. - smoothstep(.24, .32, bay.y));
    float street = smoothstep(22., 24., hit.y);
    vec3 wall = mix(vec3(.04,.052,.067), vec3(.008,.016,.025), opening * street);
    vec3 light = mix(wall, vec3(.116,.155,.22), sky);
    float glancing = pow(1. - min(facing, 1.), 5.);
    return mix(light, vec3(.046,.027,.014) * opening * street * (1. - sky), uNight)
      * (.76 + 2.4 * glancing);
    #endif
  }
`;
export const glassEye = {
  vpars: 'varying vec3 vGlassEye;\n',
  begin: 'vGlassEye=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);\n'
};
