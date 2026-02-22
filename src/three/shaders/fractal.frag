uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uFrequency;
uniform float uAmplitude;
uniform int uOctaves;
uniform float uSeed;
uniform float uDisplacementScale;
uniform vec3 uTint;
uniform float uBrightness;
uniform float uBlur;
uniform float uPanelIndex;
uniform float uTotalPanels;
uniform float uPanelOffsetX;
uniform float uPanelWidth;
uniform float uViewportWidth;
uniform vec2 uBackgroundOffset;

varying vec2 vUv;

vec2 random2(vec2 st) {
  float a = fract(sin(dot(st, vec2(127.1, 311.7)) + uSeed) * 43758.5453123);
  float b = fract(sin(dot(st, vec2(269.5, 183.3)) + uSeed) * 43758.5453123);
  return vec2(a, b) * 2.0 - 1.0;
}

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  vec2 u = f * f * (3.0 - 2.0 * f);
  
  float a = dot(random2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
  float b = dot(random2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(random2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(random2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 st) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  
  for (int i = 0; i < 8; i++) {
    if (i >= uOctaves) break;
    value += amplitude * noise(st * frequency);
    frequency *= 2.0;
    amplitude *= 0.5;
  }
  
  return value;
}

void main() {
  float panelStartX = (uPanelOffsetX + uViewportWidth * 0.5) / uViewportWidth;
  float panelWidthNormalized = uPanelWidth / uViewportWidth;
  
  vec2 globalUv = vec2(
    panelStartX + vUv.x * panelWidthNormalized,
    vUv.y
  );
  
  globalUv += uBackgroundOffset * 0.05;
  
  float panelOffset = (uPanelIndex / uTotalPanels) * uSeed * 0.01;
  
  vec2 st = (vUv + vec2(panelOffset, 0.0)) * uFrequency * 10.0;
  st += uTime * uAmplitude;
  
  vec2 noiseOffset1 = vec2(1.7 + uSeed * 0.01, 9.2);
  vec2 noiseOffset2 = vec2(8.3, 2.8 + uSeed * 0.01);
  
  vec2 displacement = vec2(
    fbm(st + noiseOffset1),
    fbm(st + noiseOffset2)
  ) * uDisplacementScale * 0.1;
  
  vec2 distortedUv = clamp(globalUv + displacement, 0.0, 1.0);
  
  vec3 color = vec3(0.0);
  float blurSize = uBlur * 0.003;
  int samples = int(clamp(uBlur + 1.0, 1.0, 5.0));
  float sampleCount = 0.0;
  
  for (int i = 0; i < 25; i++) {
    if (i >= samples * samples) break;
    
    int gridX = i - (i / samples) * samples;
    int gridY = i / samples;
    float x = float(gridX) - float(samples) * 0.5;
    float y = float(gridY) - float(samples) * 0.5;
    vec2 offset = vec2(x, y) * blurSize;
    vec2 sampleUv = clamp(distortedUv + offset, 0.0, 1.0);
    
    vec4 sampledColor = texture2D(tDiffuse, sampleUv);
    color += sampledColor.rgb;
    sampleCount += 1.0;
  }
  
  color /= sampleCount;
  
  vec3 tintedColor = color * uTint * uBrightness;
  
  float edgeFadeLeft = smoothstep(0.0, 1.0, vUv.x / 0.02);
  float edgeFadeRight = smoothstep(0.0, 1.0, (1.0 - vUv.x) / 0.02);
  float edgeFade = edgeFadeLeft * edgeFadeRight;
  
  vec3 finalColor = tintedColor + vec3(0.05) * edgeFade;
  
  gl_FragColor = vec4(finalColor, 1.0);
}

