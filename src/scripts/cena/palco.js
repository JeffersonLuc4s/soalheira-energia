// O palco: um quadro de WebGL quando a hora muda, e só. Quem anima os pulsos é fios.js.
import { WebGLRenderer, Scene, OrthographicCamera, Mesh, ShaderMaterial, GLSL3, DoubleSide, Vector2, Vector3, Vector4, Matrix4, Color, PlaneGeometry, InstancedBufferGeometry, InstancedBufferAttribute, WebGLRenderTarget, DepthTexture, UnsignedIntType, LessEqualCompare, LinearFilter, LinearSRGBColorSpace } from 'three';
import * as S from './luz.js';
import { Malha, sorteio } from './malha.js';
import { casa, bateria } from './casa.js';
import { chao, terreno, bairro, fundo, longe, palmeira } from './rua.js';
import { OLHO, DIREITA, LAMPADAS, COMODOS, LUMINARIA, HORIZONTE, SUBIDA, PALMEIRA, ARANDELA, doOlho } from './medidas.js?cena';

const v3 = (h) => new Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
const mix = (a, b, t) => a.clone().lerp(b, t);

// `?cena` nas medidas e astro/comodosAcesos por parâmetro deixam este pedaço sem vizinhos: com assetsPrefix '.', o
// pré-carregamento do Vite pediria _astro/_astro/... (404) para cada pedaço dividido com a página.
/** opt: { astro, comodosAcesos, sombra: lado do mapa em px, guardar } */
export function montar(canvas, opt) {
  const { astro, comodosAcesos } = opt;
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opt.guardar });
  r.outputColorSpace = LinearSRGBColorSpace; r.setClearColor(new Color(0, 0, 0), 0); r.autoClear = false;
  const u = Object.fromEntries(Object.entries({
    uLuz: new Vector3(), uSombra: new Vector3(), uPagina: new Vector3(), uCampo: new Vector3(), uCeu: new Vector3(), uFio: new Vector3(), uForte: new Vector3(), uSol: new Vector3(), uAcao: new Vector3(),
    uL: new Vector3(0, 1, 0), uOlho: new Vector3(...OLHO), uForca: 1, uEscuro: 0, uPx: 1, uHora: 12, uQueda: 0, uCarga: 0, uGera: 0, uTexel: 1 / 2048, uMapa: null, uMS: new Matrix4(),
    uLamp: LAMPADAS.map((l) => new Vector4(...l, 0)), uComodo: COMODOS.map((c) => new Vector2(...c)), uPoste: new Vector4(...LUMINARIA, 0),
    uTela: new Vector2(1, 1), uCentro: new Vector3(), uArandela: new Vector3(...ARANDELA), uRaio: 1, uLua: 0, uCalmo: 0, uDir: new Vector3(...DIREITA), uQuantas: 0, uNuvem: [0, 1, 2].map(() => new Vector4()),
  }).map(([k, value]) => [k, { value }]));
  const mat = (vertexShader, fragmentShader, o = {}) => new ShaderMaterial({ glslVersion: GLSL3, uniforms: u, vertexShader, fragmentShader, side: DoubleSide, ...o });
  const claro = { transparent: true, premultipliedAlpha: true }, solto = { ...claro, depthWrite: false };
  const mCena = mat(S.VERT, S.FRAG), mFio = mat(S.FIO_VERT, S.FIO_FRAG, { ...claro, depthWrite: false }), mProf = mat(S.PROF_VERT, S.PROF_FRAG, { polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
  const cena = new Scene(), sombra = new Scene();
  const por = (faz, projeta) => {
    const m = new Malha(); faz(m); const g = m.geometria(), a = new Mesh(g, mCena); a.frustumCulled = false; a.renderOrder = 2; cena.add(a); const o = [a];
    if (m.e.length) { const l = new Mesh(m.linhas(), mFio); l.frustumCulled = false; l.renderOrder = 3; cena.add(l); o.push(l); }
    if (projeta) { const p = new Mesh(g, mProf); p.frustumCulled = false; sombra.add(p); o.push(p); }
    return o;
  };
  por(chao); const oFundo = [...por(longe), ...por(fundo)]; por((m) => { casa(m); terreno(m); bairro(m); }, true); const oBateria = por(bateria, true), oCoqueiro = por(palmeira, true);
  const disco = new Mesh(new PlaneGeometry(2, 2), mat(S.DISCO_VERT, S.DISCO_FRAG, solto)); disco.renderOrder = 1; disco.frustumCulled = false; cena.add(disco);
  // três nuvens chapadas, só no céu nublado: uma acompanha o sol e cobre a metade de baixo dele
  const gn = new InstancedBufferGeometry(), pl = new PlaneGeometry(2, 2); gn.setAttribute('position', pl.getAttribute('position')); gn.setIndex(pl.getIndex()); gn.setAttribute('qual', new InstancedBufferAttribute(new Float32Array([0, 1, 2]), 1)); gn.instanceCount = 3;
  const nuvens = new Mesh(gn, mat(S.NUVEM_VERT, S.NUVEM_FRAG, solto)); nuvens.renderOrder = 1.5; nuvens.frustumCulled = false; cena.add(nuvens);
  const ge = new InstancedBufferGeometry(); ge.setAttribute('position', new PlaneGeometry(2, 2).getAttribute('position')); ge.setIndex(new PlaneGeometry(2, 2).getIndex());
  const sr = sorteio(7), on = []; for (let i = 0; i < 260; i++) on.push(-24 + sr() * 48, HORIZONTE * SUBIDA + 1 + sr() * 14, .7 + sr() * .9, sr()); ge.setAttribute('onde', new InstancedBufferAttribute(new Float32Array(on), 4)); ge.instanceCount = 260;
  const est = new Mesh(ge, mat(S.ESTRELA_VERT, S.ESTRELA_FRAG, solto)); est.renderOrder = 0; est.frustumCulled = false; cena.add(est);

  const cam = new OrthographicCamera(); cam.position.set(OLHO[0] * 120, OLHO[1] * 120, OLHO[2] * 120); cam.lookAt(0, 0, 0); cam.near = 1; cam.far = 400;
  const luz = new OrthographicCamera(); let alvo, q, ultimaSombra = '';
  const TAM = Math.min(opt.sombra || 2048, r.capabilities.maxTextureSize);
  alvo = new WebGLRenderTarget(TAM, TAM, { depthBuffer: true }); alvo.depthTexture = new DepthTexture(TAM, TAM, UnsignedIntType); Object.assign(alvo.depthTexture, { compareFunction: LessEqualCompare, minFilter: LinearFilter, magFilter: LinearFilter });
  u.uMapa.value = alvo.depthTexture; u.uTexel.value = 1.15 / TAM;

  function medir(quadro, dpr) {
    q = quadro; const { w, h } = q; oFundo.forEach((o) => { o.position.set(...doOlho(0, q.horizonte - HORIZONTE)); o.updateMatrixWorld(); }); oCoqueiro.forEach((o) => { o.position.set(...PALMEIRA); o.scale.setScalar(q.palma); o.updateMatrixWorld(); }); u.uCalmo.value = q.modo === 'paisagem' ? 1 : 0; r.setPixelRatio(dpr); r.setSize(w, h, false);
    cam.left = -q.ox / q.s; cam.right = (w - q.ox) / q.s; cam.bottom = -(h - q.oy) / q.s; cam.top = q.oy / q.s; cam.updateProjectionMatrix();
    u.uTela.value.set(w * dpr, h * dpr); u.uPx.value = Math.max(1, dpr * Math.min(1.15, .8 + q.s / 170)); ultimaSombra = ''; return q;
  }
  function pintar(e, queda = 0) {
    const c = e.cores, L = v3(c.luz), So = v3(c.sombra), esc = c.escuro ? 1 : 0, a = astro(e.hora, q);
    if (esc) L.multiplyScalar(1 - (q.modo === 'retrato' ? .5 : .3) * queda); u.uLuz.value.copy(L); u.uSombra.value.copy(So); u.uPagina.value.copy(v3(c.pagina)); u.uCampo.value.copy(v3(c.campo)); u.uCeu.value.copy(v3(c.ceuAlto)); u.uSol.value.copy(v3(c.sol)); u.uAcao.value.copy(v3(c.acao));
    u.uFio.value.copy(esc ? mix(L, So, .4) : So.clone().multiplyScalar(.52)); u.uForte.value.copy(v3(c.texto));
    u.uL.value.set(...a.dir); u.uForca.value = a.forca * (e.opcoes.tempo === 'nublado' ? .45 : 1); u.uEscuro.value = esc; u.uHora.value = e.hora; u.uQueda.value = queda; u.uCarga.value = e.energia.carga; u.uGera.value = e.energia.geracao;
    u.uCentro.value.set(a.x, a.y, 0); u.uRaio.value = q.raio * (a.lua ? .8 : 1); u.uLua.value = a.lua ? 1 : 0;
    nuvens.visible = e.opcoes.tempo === 'nublado'; const N = u.uNuvem.value, alto = q.modo === 'retrato' ? Math.min(q.teto - 1.2, 6.2) : 6.4;
    N[0].set(a.x + .3, a.y - q.raio * 1.04, 1.16, 1); N[1].set(a.x * .3 - 4.3, alto - 1.5, .82, -1); N[2].set(a.x * .3 + 4.7, alto - .3, .95, -1);
    const ac = e.opcoes.queda && queda > .1 && queda < .42 ? [0, 0, 0] : comodosAcesos(e); ac.forEach((v, i) => { u.uLamp.value[i].w = v; });
    u.uPoste.value.w = esc && queda < .5 && (e.hora > 17.7 || e.hora < 5.6) ? 1 : 0;
    u.uQuantas.value = esc ? (queda > .9 ? 1 : .22) : 0;
    const tem = e.opcoes.sistema === 'bateria'; oBateria.forEach((o) => { o.visible = tem; });
    const chave = a.dir.map((v) => v.toFixed(4)).join() + tem;
    if (chave !== ultimaSombra) { // o mapa de sombra só é refeito quando a luz gira
      ultimaSombra = chave; const R = q.modo === 'retrato' ? 12.5 : 15.5, cx = q.modo === 'retrato' ? .5 : -1.5;
      luz.left = luz.bottom = -R; luz.right = luz.top = R; luz.near = 1; luz.far = 140; luz.position.set(a.dir[0] * 70 + cx, a.dir[1] * 70, a.dir[2] * 70); luz.up.set(0, 1, .01); luz.lookAt(cx, 0, 0); luz.updateProjectionMatrix(); luz.updateMatrixWorld();
      u.uMS.value.multiplyMatrices(luz.projectionMatrix, luz.matrixWorldInverse); r.setRenderTarget(alvo); r.clear(); r.render(sombra, luz); r.setRenderTarget(null);
    }
    r.clear(); r.render(cena, cam);
  }
  return { medir, pintar, renderer: r, get quadro() { return q; } };
}
