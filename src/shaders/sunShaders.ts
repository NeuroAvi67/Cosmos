export const sunSurfaceVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  void main() {
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const sunSurfaceFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uDarkColor;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);

    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);

    return mix(nxy0, nxy1, f.z);
  }

  float fbm3D(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3D(p);
      p = p * 2.15 + vec3(1.3, 2.7, 0.9);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vPosition);
    float n1 = fbm3D(dir * 3.4 + vec3(uTime * 0.14, -uTime * 0.09, uTime * 0.11));
    float n2 = fbm3D(dir * 7.2 - vec3(uTime * 0.22, uTime * 0.12, -uTime * 0.16));
    float plasma = clamp(n1 * 0.65 + n2 * 0.45, 0.0, 1.0);

    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float limb = pow(1.0 - ndotv, 2.2);

    vec3 col = mix(uDarkColor, uMidColor, smoothstep(0.22, 0.68, plasma));
    col = mix(col, uCoreColor, smoothstep(0.62, 0.95, plasma));
    col += vec3(1.0, 0.48, 0.12) * limb * 0.85;

    gl_FragColor = vec4(col * 1.28, 1.0);
  }
`;

export const sunCoronaVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const sunCoronaFragmentShader = /* glsl */ `
  uniform vec3 uGlowColor;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // BackSide sphere: normal points away from camera at center (-1) and perpendicular at edge (0)
    float facing = clamp(-dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float glow = pow(facing, 3.4);
    gl_FragColor = vec4(uGlowColor, glow * uIntensity * 0.72);
  }
`;
