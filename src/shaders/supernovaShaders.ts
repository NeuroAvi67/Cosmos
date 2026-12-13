export const supernovaVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec3 displaced = position * (1.0 + 0.05 * sin(position.x * 3.0 + uTime) * cos(position.y * 3.0 - uTime));
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const supernovaFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;

  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n0 = mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x);
    float n1 = mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x);
    float n2 = mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x);
    float n3 = mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x);
    return mix(mix(n0, n1, f.y), mix(n2, n3, f.y), f.z);
  }

  void main() {
    vec3 p = normalize(vPosition) * 5.0 + vec3(uTime * 0.18);
    float fil = abs(noise3(p) - 0.5) * 2.0;
    float web = pow(max(1.0 - fil, 0.0), 3.0);

    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
    float shell = pow(clamp(rim, 0.0, 1.0), 1.6);

    vec3 col = mix(uColorInner, uColorOuter, shell);
    float alpha = clamp((web * 0.85 + shell * 0.45) * 0.85, 0.0, 0.95);
    if (alpha < 0.02) discard;

    gl_FragColor = vec4(col * 1.25, alpha);
  }
`;
