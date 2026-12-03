export const particleVertex = /* glsl */ `
  uniform float uTime, uMorph, uPixelRatio;
  attribute vec3 scatter;
  attribute float seed;
  varying float vLight, vDepth, vSeed;

  void main() {
    float morph = smoothstep(seed * 0.19, 0.81 + seed * 0.19, uMorph);
    vec3 p = mix(position, scatter, morph);
    float time = uTime * 0.24;
    p.z += sin(p.x * 1.8 + time + seed * 2.0) * (0.12 + morph * 0.18);
    p.y += cos(p.z * 1.3 + time) * 0.11;
    p.xy *= 1.0 + 0.033 * sin(time + p.z);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((1.2 + seed * seed * 2.7) * 10.5 / -view.z * uPixelRatio, 1.0, 7.0);
    vLight = 0.5 + 0.5 * sin(p.x + p.y * 1.2 + p.z * 1.1);
    vDepth = 1.0 - smoothstep(7.5, 17.0, -view.z);
    vSeed = seed;
  }
`;

export const particleFragment = /* glsl */ `
  varying float vLight, vDepth, vSeed;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    float alpha = 1.0 - smoothstep(0.16, 0.5, r);
    if (alpha < 0.01) discard;
    vec3 color = mix(vec3(0.12, 0.36, 0.38), vec3(0.40, 0.85, 0.81), vLight);
    color = mix(color, vec3(0.87, 0.98, 0.96), smoothstep(0.96, 1.0, vSeed) * 0.84);
    gl_FragColor = vec4(color, alpha * (0.22 + vDepth * 0.62));
  }
`;

export const sculptureVertex = /* glsl */ `
  uniform float uTime;
  attribute float layerIndex;
  varying vec3 vWorld, vNormal;
  varying vec2 vSurface;

  vec3 ribbon(float t, float s, float layer) {
    float phase = 6.2831853 * t;
    float clock = uTime * 0.28;
    float offset = layer * 2.094395;
    float fold = sin(3.0 * phase + offset + clock);
    float angle = phase + offset + 0.29 * sin(2.0 * phase - clock);
    float width = (0.36 + 0.34 * pow(0.5 + 0.5 * fold, 2.0)) * s;
    float twist = 1.12 * sin(2.0 * phase + offset - clock * 0.6) + 0.38;
    float radius = 1.58 + 0.38 * fold + 0.15 * sin(2.0 * phase);
    float flute = cos(s * 16.0 + phase * 4.0) * 0.024;
    float r = radius + width * cos(twist) + flute;
    return vec3(
      r * cos(angle) * 1.26,
      r * sin(angle) + 0.26 * cos(phase * 2.0 - offset),
      0.68 * cos(2.0 * phase + offset) + width * sin(twist) + flute
    );
  }

  void main() {
    float t = uv.x;
    float layer = layerIndex;
    float s = uv.y * 2.0 - 1.0;
    vec3 p = ribbon(t, s, layer);
    vec3 tangent = ribbon(t + 0.001, s, layer) - ribbon(t - 0.001, s, layer);
    vec3 bitangent = ribbon(t, s + 0.01, layer) - ribbon(t, s - 0.01, layer);
    vNormal = normalize(cross(tangent, bitangent));
    vWorld = p;
    vSurface = vec2(t, s);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const sculptureFragment = /* glsl */ `
  varying vec3 vWorld, vNormal;
  varying vec2 vSurface;

  void main() {
    vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 R = reflect(-V, N);
    vec3 key = normalize(vec3(-0.55, 0.82, 0.65));
    vec3 rim = normalize(vec3(0.7, -0.32, 0.2));
    float broad = pow(max(dot(R, key), 0.0), 4.0);
    float strip = pow(max(dot(R, key), 0.0), 34.0);
    float edge = pow(1.0 - max(dot(V, N), 0.0), 3.1);
    float teal = pow(max(dot(R, rim), 0.0), 6.0);
    float brushed = 0.94 + 0.06 * sin(vSurface.y * 155.0 + vSurface.x * 31.0);
    vec3 color = vec3(0.095, 0.145, 0.159);
    color += broad * vec3(0.55, 0.62, 0.65) + strip * vec3(0.29, 0.25, 0.21);
    color += (teal * 0.60 + edge * 0.23) * vec3(0.20, 0.66, 0.62);
    color += max(dot(N, key), 0.0) * vec3(0.13, 0.14, 0.15);
    gl_FragColor = vec4(color * brushed, 1.0);
  }
`;

export const terrainVertex = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld, vNormal;
  varying vec2 vGrid;
  varying float vDepth;

  float heightAt(vec2 p) {
    float t = uTime * 0.31;
    float ridge = sin(p.y * 0.88 + sin(p.x * 0.29) * 1.55 + t);
    float flank = 0.36 + 0.68 * smoothstep(0.5, 6.5, abs(p.x));
    return pow(0.5 + 0.5 * ridge, 2.5) * flank * 2.5
      + sin(p.x * 1.24 - p.y * 0.7 + t * 0.62) * 0.23
      + cos(p.y * 2.1 + p.x * 0.83) * 0.13 - 1.8;
  }

  void main() {
    vec2 p = (uv - vec2(0.5, 0.69)) * vec2(36.0, 36.0);
    vGrid = p;
    vWorld = vec3(p.x, heightAt(p), p.y);
    float dx = heightAt(p + vec2(0.04, 0.0)) - vWorld.y;
    float dz = heightAt(p + vec2(0.0, 0.04)) - vWorld.y;
    vNormal = normalize(vec3(-dx, 0.04, -dz));
    vec4 view = modelViewMatrix * vec4(vWorld, 1.0);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

export const terrainFragment = /* glsl */ `
  varying vec3 vWorld, vNormal;
  varying vec2 vGrid;
  varying float vDepth;

  float line(float phase) {
    float width = max(fwidth(phase), 0.001);
    float d = abs(fract(phase - 0.5) - 0.5);
    return (1.0 - smoothstep(width * 0.4, width * 1.25, d)) * (1.0 - smoothstep(0.19, 0.60, width));
  }

  void main() {
    float contours = line(vWorld.y * 4.2);
    float tracks = line(vGrid.x * 0.77) * 0.19;
    float light = max(dot(normalize(vNormal), normalize(vec3(-0.48, 0.72, -0.54))), 0.0);
    vec3 ground = mix(vec3(0.018, 0.051, 0.056), vec3(0.075, 0.20, 0.20), light);
    vec3 color = ground + (contours * 0.58 + tracks) * vec3(0.25, 0.66, 0.59) * (light * 0.74 + 0.26);
    float fog = 1.0 - exp(-pow(vDepth * 0.054, 1.55));
    gl_FragColor = vec4(mix(color, vec3(0.043, 0.098, 0.106), fog), 1.0);
  }
`;
