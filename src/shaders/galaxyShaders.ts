export const galaxyVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aRandom;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSpinSpeed;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    float radius = length(position.xz);
    float angle = uTime * uSpinSpeed / (1.0 + radius * 0.16);
    float c = cos(angle);
    float s = sin(angle);

    vec3 rotated = vec3(
      position.x * c - position.z * s,
      position.y + sin(uTime * 0.6 + aRandom * 6.2831) * 0.04,
      position.x * s + position.z * c
    );

    vec4 mvPos = modelViewMatrix * vec4(rotated, 1.0);
    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (110.0 / dist), 1.2, 18.0);
    vAlpha = clamp(0.65 + 0.35 * sin(uTime * 1.2 + aRandom * 10.0), 0.35, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const galaxyFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    float glow = pow(max(1.0 - d * 2.0, 0.0), 2.1);
    gl_FragColor = vec4(vColor * (0.9 + glow * 0.65), glow * vAlpha);
  }
`;
