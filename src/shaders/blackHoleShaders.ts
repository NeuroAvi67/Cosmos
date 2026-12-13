export const accretionDiskVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const accretionDiskFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uHotColor;
  uniform vec3 uMidColor;
  uniform vec3 uCoolColor;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    float r = length(vLocalPos.xy);
    float t = clamp((r - uInnerRadius) / max(uOuterRadius - uInnerRadius, 0.001), 0.0, 1.0);

    float angle = atan(vLocalPos.y, vLocalPos.x);
    // Differential Keplerian shear: inner rings spin faster
    float omega = 1.65 / (0.35 + t * 1.8);
    float spiralAngle = angle + uTime * omega - t * 6.5;

    float bands = noise(vec2(t * 14.0, spiralAngle * 2.5));
    float fineStreaks = noise(vec2(t * 28.0 - uTime * 0.4, spiralAngle * 5.0));
    float plasma = clamp(bands * 0.65 + fineStreaks * 0.45, 0.0, 1.0);

    // Relativistic Doppler beaming approximation: approaching side brighter
    float doppler = 0.72 + 0.58 * clamp(-vLocalPos.x / max(uOuterRadius, 1.0), -1.0, 1.0);

    float edgeFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.25, t);
    float photonRing = smoothstep(0.14, 0.0, t) * 1.4;

    vec3 col = mix(uHotColor, uMidColor, smoothstep(0.05, 0.5, t));
    col = mix(col, uCoolColor, smoothstep(0.45, 0.95, t));
    col *= (0.55 + plasma * 1.1) * doppler + photonRing;

    float alpha = clamp((edgeFade * (0.45 + 0.55 * plasma) + photonRing * 0.55), 0.0, 1.0);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

export const gravitationalLensVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const gravitationalLensFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uRingColor;
  uniform vec3 uHaloColor;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    // Sharp Einstein ring near silhouette + outer lensing glow
    float rim = 1.0 - ndotv;
    float einsteinRing = exp(-pow((rim - 0.66) * 7.5, 2.0));
    float outerHalo = pow(rim, 3.6) * 0.65;
    float shimmer = 0.92 + 0.08 * sin(uTime * 1.8 + rim * 12.0);

    vec3 col = mix(uHaloColor, uRingColor, clamp(einsteinRing * 1.4, 0.0, 1.0));
    float alpha = clamp((einsteinRing * 0.95 + outerHalo) * shimmer, 0.0, 0.95);

    gl_FragColor = vec4(col, alpha);
  }
`;
