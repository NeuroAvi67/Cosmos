export const starfieldVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBrightness;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTwinkleStrength;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float twinkle = 1.0 - uTwinkleStrength * 0.35 + uTwinkleStrength * 0.35 * sin(uTime * 1.4 + aPhase);
    vAlpha = clamp(aBrightness * twinkle, 0.15, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (240.0 / dist), 1.4, 28.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const starfieldFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.02, d);
    float halo = pow(max(1.0 - d * 2.0, 0.0), 2.4);
    float intensity = core * 0.55 + halo * 0.85;

    gl_FragColor = vec4(vColor * (0.85 + halo * 0.6), intensity * vAlpha);
  }
`;
