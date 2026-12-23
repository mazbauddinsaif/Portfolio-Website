export const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aTile;   // centre x, y and size, as fractions of the photo box
layout(location=1) in vec3 aColor;
layout(location=2) in vec4 aRand;
layout(location=3) in vec2 aKind;   // screenshot strength, loose tile
uniform vec2 uView;     // canvas size, CSS px
uniform vec4 uBox;      // photo box inside the canvas, CSS px
uniform float uDpr, uTime, uIntro, uScroll, uDark, uPush;
uniform vec2 uMouse;
out vec3 vColor;
out vec2 vUv;
out float vSettled, vAlpha, vStrength;

float easeOut(float t) { return 1.0 - pow(1.0 - t, 4.0); }

void main() {
  vec2 home = uBox.xy + aTile.xy * uBox.zw;
  float size = aTile.z * uBox.z;
  float angle = aRand.x * 6.2832;
  vec2 dir = vec2(cos(angle), sin(angle));

  // Fly in: the head settles first, the shoulders last.
  float wait = aRand.y * 0.9 + aTile.y * 0.7;
  float p = easeOut(clamp((uIntro - wait) / 1.5, 0.0, 1.0));
  vec2 start = home + dir * uBox.z * (0.45 + aRand.z * 0.8);
  vec2 side = vec2(-dir.y, dir.x) * sin(p * 3.1416) * uBox.z * 0.12 * (aRand.w - 0.3);
  vec2 pos = mix(start, home, p) + side;
  float big = max(size, 13.0 + aRand.w * 15.0);
  float drawn = mix(big, size, smoothstep(0.55, 1.0, p));

  // Loose tiles drift around the outline.
  vec2 outward = normalize(aTile.xy - vec2(0.5, 0.6) + (aRand.zw - 0.5) * 0.3);
  vec2 drift = outward * uBox.z * (0.05 + aRand.z * 0.17)
    + vec2(sin(uTime * 0.35 + angle), cos(uTime * 0.28 + aRand.y * 6.2832)) * 9.0;
  pos += drift * aKind.y * p;

  // Scrolling away lets go of the tiles again.
  float q = clamp(uScroll * 1.7 - aRand.y * 0.7, 0.0, 1.0);
  q *= q;
  pos += (dir * 0.55 + vec2(0.0, -0.35)) * uBox.z * q;

  // The pointer loosens the tiles under it. Some hold still, so the face never gets a hole.
  vec2 away = pos - uMouse;
  float near = 1.0 - smoothstep(0.0, 105.0, length(away));
  float loose = aRand.w * aRand.w * near * near * uPush;
  pos += (normalize(away + 0.001) * 0.6 + dir) * loose * 58.0;
  drawn += loose * 9.0;

  vSettled = p * (1.0 - q);
  vAlpha = smoothstep(0.0, 0.25, p) * (1.0 - q) * mix(1.0, 0.75, aKind.y);
  vStrength = aKind.x;
  // Slightly uneven shades keep the smooth skin reading as separate tiles.
  vColor = aColor * (0.92 + 0.16 * aRand.x);
  vUv = floor(aRand.zw * 17.0) / 18.0;

  vec2 clip = pos / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  // Rounded up so neighbouring tiles never leave a hairline between them.
  gl_PointSize = max(1.0, ceil(drawn * uDpr + 0.35));
}`;

export const FRAGMENT = `#version 300 es
precision mediump float;
uniform sampler2D uTiles;
uniform float uDark;
in vec3 vColor;
in vec2 vUv;
in float vSettled, vAlpha, vStrength;
out vec4 outColor;

void main() {
  vec3 shot = texture(uTiles, vUv + gl_PointCoord / 18.0).rgb;
  float light = dot(shot, vec3(0.299, 0.587, 0.114));
  // On the dark page the black suit is lifted just enough to stand off the background.
  vec3 photo = mix(vColor, vColor * 1.12 + vec3(0.035, 0.037, 0.045), uDark);
  vec3 placed = photo * mix(1.0, 0.7 + light * 0.75, 0.06 + vStrength * 0.8)
    + shot * 0.07 * vStrength;
  vec3 color = mix(shot, placed, smoothstep(0.35, 1.0, vSettled));
  outColor = vec4(color * vAlpha, vAlpha);
}`;
