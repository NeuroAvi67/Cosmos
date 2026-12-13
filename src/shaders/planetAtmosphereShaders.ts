export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uAtmosphereColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  void main() {
    float viewRim = 1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
    float fresnel = pow(viewRim, 3.2);
    float sunFactor = smoothstep(-0.25, 0.85, dot(normalize(vWorldNormal), normalize(uSunDirection)));
    float alpha = fresnel * uIntensity * (0.28 + 0.72 * sunFactor);
    gl_FragColor = vec4(uAtmosphereColor, clamp(alpha, 0.0, 0.9));
  }
`;
