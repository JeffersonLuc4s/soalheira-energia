// A luz da cena: dois tons chapados por face, sombra de borda dura, hachura só na sombra, lâmpada em degraus.
const COMUM = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uLuz, uSombra, uPagina, uCampo, uCeu, uFio, uL, uAcao, uSol; uniform float uForca, uEscuro, uPx, uHora, uQueda, uCarga, uGera;`;
export const VERT = /* glsl */ `
in vec3 cor; in vec2 desenho; in vec3 aceso;
uniform mat4 uMS; uniform float uHora, uQueda; uniform vec4 uLamp[3];
out vec3 vP, vN, vC; out vec2 vU; out vec4 vS; flat out int vD, vZ; flat out float vA;
void main() {
  vP = (modelMatrix * vec4(position, 1.)).xyz; vN = normal; vC = cor; vU = uv; vD = int(desenho.x + .5); vZ = int(desenho.y + .5);
  float h = uHora < 6. ? uHora + 24. : uHora;
  vA = step(aceso.x, h) * step(h, aceso.y) * step(uQueda, aceso.z);
  if ((vD == 11 || vD == 7) && vZ > 0) vA = uLamp[vZ - 1].w;
  vS = uMS * vec4(vP + normal * .035, 1.);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;
export const FRAG = /* glsl */ `${COMUM}
uniform vec3 uOlho; uniform vec4 uLamp[3]; uniform vec2 uComodo[3]; uniform vec4 uPoste; uniform sampler2DShadow uMapa; uniform vec3 uArandela; uniform float uTexel, uCalmo; uniform vec3 uDir;
in vec3 vP, vN, vC; in vec2 vU; in vec4 vS; flat in int vD, vZ; flat in float vA; out vec4 cor;
// fio fino de espessura constante na tela; some quando a trama fica menor que o pixel
float fio(float c, float w) { float f = fwidth(c) + 1e-6; float d = abs(fract(c + .5) - .5) / f; return (1. - smoothstep(w * uPx * .5 - .5, w * uPx * .5 + .5, d)) * (1. - smoothstep(.16, .4, f)); }
float corte(float d) { float f = fwidth(d) + 1e-5; return smoothstep(-f, f, d); }
float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float projetada() {
  vec3 s = vS.xyz * .5 + .5; if (any(lessThan(s, vec3(.002))) || any(greaterThan(s, vec3(.998)))) return 1.;
  float t = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) t += texture(uMapa, vec3(s.xy + vec2(i, j) * uTexel, s.z - .0006));
  return smoothstep(.34, .66, t / 9.);
}
vec3 morna(float n) { return n > .8 ? vec3(1., .91, .66) : n > .5 ? vec3(.98, .74, .42) : vec3(.74, .46, .36); }
void main() {
  vec3 n = normalize(vN), m = vC; if (vD == 15 && dot(n, uOlho) < 0.) n = -n;
  float nl = dot(n, uL), risco = 0., chao = 0., semHach = 0.;
  float lim = .04;
  // ---- superfícies
  if (vD == 1) { // telha: a fiada é curva na conta, e a meia-lua de sombra muda com a hora
    float w = vU.x / .27 * 6.2832; vec3 t = abs(n.z) > abs(n.x) ? vec3(1., 0., 0.) : vec3(0., 0., 1.); vec3 nc = normalize(n + t * cos(w) * .95);
    float f = fwidth(vU.x / .27); float perto = (1. - smoothstep(.16, .3, f)) * step(.2, dot(n, uOlho));
    nl = mix(nl, dot(nc, uL), perto); lim = mix(.04, .5, perto * step(.12, dot(n, uL)));
    risco = fio(vU.y / .46 + .11 * cos(w), .9) * .7 * step(.2, dot(n, uOlho));
    if (dot(n, uOlho) > .2) m *= .94 + .1 * acaso(floor(vec2(vU.x / .27, vU.y / .46 + .11 * cos(w)))); semHach = 1.;
  } else if (vD == 2) { risco = fio(vU.x / .14, .8) * .7; }
  else if (vD == 16) { risco = fio(vU.y / .3, .7) * .22; }
  else if (vD == 17) { risco = max(fio(vU.x / .2, .7), fio(vU.y / .2, .7)) * .5; }
  else if (vD == 5) { // terreiro: curvas de nível, na família da duna
    chao = 1.; m = uCampo; vec2 p = vP.xz; float c = p.y * .9 + p.x * .22 + .7 * sin(p.x * .34 + .6) + .45 * sin(p.x * .13 + p.y * .4);
    risco = fio(c / .62, .8) * .5;
  } else if (vD == 6) { chao = 1.; m = mix(uCampo, uLuz, .5); risco = max(fio(vU.x / 1.5, .8), fio(vU.y / 1.05 + .1, .8)) * .55; }
  else if (vD == 14) { // calçamento de pedra tosca: fiadas que acompanham a rua
    chao = 1.; m = uPagina; vec2 q = vec2(vU.x / .62, vU.y / .42); q.y += .16 * sin(vU.x * .5) + .06 * sin(vU.x * 2.3); float l = floor(q.y); q.x += acaso(vec2(l, 3.)) * 7. + .2 * sin(vU.x * 1.7 + l);
    float cx = floor(q.x), jx = acaso(vec2(cx, l)) * .5; float f = fwidth(q.x) + 1e-5, dx = abs(fract(q.x) - .25 - jx) / f;
    float tem = step(.42, acaso(vec2(cx + 9., l)));
    risco = max(fio(q.y, .9) * .5, (1. - smoothstep(uPx * .5 - .5, uPx * .5 + .5, dx)) * .5 * tem * (1. - smoothstep(.12, .3, f)));
  } else if (vD == 8) { if (vA < .5) discard; chao = 1.; m = vC.r > .5 ? uPagina : uCampo;
  } else if (vD == 10) { risco = fio(vU.y / .1 + .1 * sin(vU.x * .8), .7) * .5; semHach = 1.; }
  else if (vD == 13) { float k = abs(vU.x - .5); m = k > .3 && k < .4 ? vec3(.86, .34, .26) : k < .09 ? vec3(.2, .42, .66) : m; semHach = 1.; }
  float quieto = chao * uCalmo * (1. - smoothstep(-9.5, -6.2, dot(vP, uDir))); risco *= 1. - quieto; // embaixo do texto o chão se cala
  float borda = chao * uCalmo * (1. - corte(dot(vP, uDir) + 7. + .55 * sin(vP.z * .17 + .8))); // e a sombra termina antes dele, numa curva só
  // ---- dois tons
  float f = fwidth(nl) + .004, dir = smoothstep(lim - f, lim + f, nl); if (vD != 15) dir *= projetada(); else dir *= mix(1., projetada(), .75);
  float s = mix(.42, max(dir, borda), uForca), k = abs(n.y) > .7 ? 1. : abs(n.z) > .6 ? .95 : .84;
  vec3 claro = chao > .5 ? m : m * mix(vec3(1.), uLuz, .94);
  vec3 escuro = chao > .5 ? mix(m, uSombra, mix(.4, .6, uEscuro)) : mix(m * mix(vec3(1.), mix(uLuz, uSombra, .62), mix(.74, 1., uEscuro)), uSombra, mix(.2, .4, uEscuro)) * k;
  if (vZ > 0) escuro = mix(escuro, m * mix(vec3(1.), uLuz, .8) * k, .62 * (1. - uEscuro)); // de dia a casa aberta devolve luz
  if (vD == 3) { // vidro do painel: reflexo chapado que atravessa as placas com o sol
    vec2 c = fract(vU), g = abs(c - .5); float bx = max(g.x * 1.1, g.y * 2.1);
    float r = vP.z * .9 + vP.x * .55 - uL.x * 5.2; float faixa = corte(.62 - abs(r - .3)) + corte(.16 - abs(r - 1.35));
    vec3 vid = mix(vec3(.09, .15, .36), uSombra, .28); claro = mix(vid, mix(uCeu, uLuz, .35), clamp(faixa, 0., 1.) * .62 * uForca * (1. - uEscuro * .72)); escuro = mix(vid, uSombra, .45);
    float cel = max(fio(vU.x * 6., .6), fio(vU.y * 12., .6)) * .35; claro = mix(claro, mix(claro, uLuz, .5), cel); escuro = mix(escuro, uFio, cel * .6);
    float mold = step(.475, g.x) + step(.488, g.y); claro = mix(claro, vec3(.86, .9, .94) * uLuz, min(1., mold)); escuro = mix(escuro, mix(vec3(.7), uSombra, .55), min(1., mold)); semHach = 1.;
  }
  if (vD == 10) { claro = mix(mix(uCeu, uSombra, .42), uLuz, .06); escuro = claro; }
  if (vD == 12) { claro = escuro = vC * mix(vec3(1.), uLuz, mix(.25, .8, uEscuro)); s = 1.; semHach = 1.; }
  if (vD == 18) { claro = mix(claro, uLuz, .25); escuro = mix(claro, mix(uCeu, uSombra, .5 + .3 * uEscuro), .5 + .3 * uEscuro); semHach = 1.; }
  vec3 c = mix(escuro, claro, s);
  if (vZ == 0 && semHach < .5 && chao < .5) { // hachura fina, só dentro da sombra
    float h = fio((vP.x * .62 + vP.y + vP.z * .5) / .2, .7); c = mix(c, uFio, h * (1. - s) * .2 * uForca);
  }
  c = mix(c, mix(uFio, c, .25), risco * (chao > .5 ? .62 : .6));
  // ---- luz de lâmpada: três campos chapados por distância
  float nivel = 0.; bool rec = false;
  if (vZ > 0 && vZ < 4) { vec4 L = uLamp[vZ - 1]; if (L.w > .5) { vec3 d = L.xyz - vP; float r = length(d * vec3(1., .85, 1.)), q = dot(n, normalize(d));
      nivel = r < 1.15 ? .9 : r < 2.25 ? .7 : .4; if (q < .06) nivel = min(nivel, .4); rec = true; } }
  else if (vZ == 4) { for (int i = 0; i < 3; i++) if (uLamp[i].w > .5) { float r = length((uLamp[i].xyz - vP)); nivel = max(nivel, r < 1.6 ? .7 : r < 2.9 ? .4 : 0.); } rec = nivel > 0.; }
  else if (vZ == 5) { if (uLamp[0].w > .5) { float r = length(uArandela - vP); nivel = r < 1.25 ? .85 : r < 2.3 ? .6 : .4; rec = true; } }
  else { // luz que sai pelo corte e cai no quintal, em leque; e o poste
    if (vP.z > 3.001) for (int i = 0; i < 3; i++) if (uLamp[i].w > .5) { vec3 d = uLamp[i].xyz - vP; float q = (3. - vP.z) / d.z; vec3 h = vP + d * q; float r = length(d);
      if (h.x > uComodo[i].x && h.x < uComodo[i].y && h.y > .2 && h.y < 3.4 && dot(n, d) > 0. && r < 5.6) nivel = max(nivel, r < 3.5 ? .7 : .4); }
    if (uPoste.w > .5) { vec3 d = uPoste.xyz - vP; float r = length(d.xz) / max(.5, d.y); if (d.y > .1 && r < .62 && dot(n, d) > 0.) nivel = max(nivel, r < .4 ? .7 : .4); }
  }
  if (vD == 8) nivel = max(nivel, .4);
  if (nivel > 0. && vD != 12) { vec3 q = m * morna(nivel); if (!rec) q = mix(c, (chao > .5 ? mix(m, vec3(1., .8, .5), .72) : m) * morna(nivel), nivel > .5 ? .8 : .5); q = mix(q, q * vec3(.5, .34, .4), risco * .55); c = q; }
  if (vD == 7) c = vA > .5 ? vC * vec3(1., .97, .9) : mix(mix(vec3(.2, .27, .42), uCeu, .3 * (1. - uEscuro)), uSombra, mix(.25, .62, uEscuro));
  if (vD == 9) { float v = vU.y; bool cheio = v < uCarga; float seg = abs(fract(v * 5.) - .5); c = seg > .43 ? vec3(.13, .16, .28) : cheio ? mix(uSol, uAcao, uEscuro) : vec3(.2, .24, .4); }
  if (vD == 18 && abs(n.y) < .5) { vec2 cel = floor(vU / vec2(.2, .23)), d = fract(vU / vec2(.2, .23)); float q = acaso(cel + 3.), z = acaso(cel + 11.), h = uHora < 6. ? uHora + 24. : uHora;
    float jan = step(.24, d.x) * step(d.x, .76) * step(.22, d.y) * step(d.y, .74); bool on = q > .42 && h > 17.7 + z * .8 && h < 21.5 + z * z * 9. && uQueda < .1 + z * .75;
    c = mix(c, on ? vec3(1., .8, .45) : mix(c, uSombra, .4), jan * (on ? 1. : .3)); }
  if (vD == 11) c = vA > .5 ? vec3(1., .96, .8) : mix(vec3(.9), uSombra, .35);
  cor = vec4(c, 1.);
}`;
export const PROF_VERT = /* glsl */ `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const PROF_FRAG = /* glsl */ `precision highp float; out vec4 c; void main() { c = vec4(1.); }`;
export const FIO_VERT = /* glsl */ `
in vec3 pa, pb; in vec2 et; uniform vec2 uTela; uniform float uPx; out float vL; flat out float vE, vT;
void main() {
  vec4 a = projectionMatrix * modelViewMatrix * vec4(pa, 1.), b = projectionMatrix * modelViewMatrix * vec4(pb, 1.);
  vec2 d = (b.xy - a.xy) * uTela * .5; float n = length(d); d = n > 1e-4 ? d / n : vec2(1., 0.); vec2 q = vec2(-d.y, d.x);
  float e = max(1., et.x * uPx); vE = e; vT = et.y; vL = position.y * (e * .5 + .75);
  vec4 p = mix(a, b, position.x); p.xy += (q * vL + d * (position.x - .5) * e * .6) / (uTela * .5); p.z -= .00035; gl_Position = p;
}`;
export const FIO_FRAG = /* glsl */ `precision highp float; uniform vec3 uFio, uForte; in float vL; flat in float vE, vT; out vec4 cor;
void main() { float a = clamp(vE * .5 + .5 - abs(vL), 0., 1.); vec3 c = vT > 1.5 ? uForte : uFio; a *= min(vT, 1.); cor = vec4(c * a, a); }`;
export const DISCO_VERT = /* glsl */ `uniform vec3 uCentro; uniform float uRaio; out vec2 q; void main() { q = position.xy * 1.04; gl_Position = projectionMatrix * vec4(uCentro.xy + position.xy * uRaio * 1.04, -390., 1.); }`;
export const DISCO_FRAG = /* glsl */ `precision highp float; uniform vec3 uSol; uniform float uLua; in vec2 q; out vec4 cor;
void main() { float d = length(q), f = fwidth(d); float a = 1. - smoothstep(1. - f, 1., d); if (uLua > .5) { float e = length(q - vec2(-.62, .34)); a *= smoothstep(1. - f, 1., e); } cor = vec4(uSol * a, a); }`;
export const ESTRELA_VERT = /* glsl */ `in vec4 onde; uniform vec2 uTela; uniform float uPx, uQuantas; out float vA; void main() { float on = step(onde.w, uQuantas); vA = on * (.45 + .55 * fract(onde.w * 17.)); vec4 p = projectionMatrix * vec4(onde.xy, -395., 1.); p.xy += position.xy * onde.z * uPx / uTela; gl_Position = on > .5 ? p : vec4(2., 2., 2., 1.); }`;
export const ESTRELA_FRAG = /* glsl */ `precision highp float; uniform vec3 uSol; in float vA; out vec4 cor; void main() { cor = vec4(uSol * vA, vA); }`;
// nuvem: base reta, cinco bossas, dois tons e linhas finas só na barriga
export const NUVEM_VERT = /* glsl */ `in float qual; uniform vec4 uNuvem[3]; out vec2 q; void main() { vec4 n = uNuvem[int(qual + .5)]; q = vec2(position.x * 2.1, position.y * .7 + .62); gl_Position = projectionMatrix * vec4(n.xy + q * n.z, -388., 1.); q.x *= n.w; }`;
export const NUVEM_FRAG = /* glsl */ `precision highp float; uniform vec3 uCeu, uLuz, uSombra, uFio, uL; uniform float uEscuro, uPx; in vec2 q; out vec4 cor;
float forma(vec2 p) { float d = length(p - vec2(-1.42, .2)) - .3; d = min(d, length(p - vec2(-.82, .42)) - .46); d = min(d, length(p - vec2(.02, .62)) - .62); d = min(d, length(p - vec2(.86, .4)) - .44); d = min(d, length(p - vec2(1.45, .19)) - .27); vec2 b = abs(p - vec2(0., .2)) - vec2(1.42, .2); d = min(d, max(b.x, b.y)); return max(d, -p.y); }
void main() { float d = forma(q), f = fwidth(q.y); float a = 1. - smoothstep(-f, f, d); if (a < .004) discard;
  float s = smoothstep(-f, f, forma(q - vec2(.1, .3))); vec3 claro = mix(uCeu, uLuz, mix(.8, .2, uEscuro)), escuro = mix(claro, uSombra, mix(.3, .45, uEscuro)), c = mix(claro, escuro, s);
  float l = abs(fract(q.y / .11 + .16 * sin(q.x * 2.4)) - .5) * .11 / f; c = mix(c, uFio, (1. - smoothstep(uPx * .5 - .5, uPx * .5 + .5, l)) * s * .22);
  c = mix(c, uFio, (1. - smoothstep(uPx * .5, uPx * .5 + 1., abs(d + f * uPx * .5) / f)) * .4); cor = vec4(c * a, a); }`;
