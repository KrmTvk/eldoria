// ELDORIA 2.0.0: iki krallığın ve Kanlı Sınır'ın havası. Valtheria aydınlık, Drakonia mor gökyüzü altında, sınır kızıl ve tozlu.
import { yontem, oyun } from "./yenilikler.js";
import { MEVSIM, saat } from "./hava.js";
import { yerlestir } from "./sehir.js";
import { FX } from "./efekt.js";
const { U, E, R } = window.eldoria;
const T = R.THREE;
const C = (r, g, b) => new U.Color(r, g, b);

/* ---------- Bölgelerin ışığı ---------- */
const M = E.Atmosphere.moods;
Object.assign(M[0], { Fog: C(0.74, 0.5, 0.42), Sky: C(0.7, 0.58, 0.58), Ground: C(0.42, 0.29, 0.24), Sun: C(1, 0.76, 0.56), Near: 38, Far: 310 });
Object.assign(M[1], { Fog: C(0.72, 0.8, 0.88), Sky: C(0.8, 0.86, 0.94), Ground: C(0.5, 0.53, 0.42), Sun: C(1, 0.94, 0.82), Near: 48, Far: 360 });
Object.assign(M[2], { Fog: C(0.45, 0.31, 0.42), Sky: C(0.73, 0.67, 0.78), Ground: C(0.42, 0.37, 0.42), Sun: C(1.06, 0.92, 0.88), Near: 30, Far: 280 });
/** Noktanın üç toprağa yakınlığı: [Kanlı Sınır, Valtheria, Drakonia] */
const agirlik = (zone, p) => [0, 1, 2].map((i) => zone.Influence(i, p));
let W = [0, 0, 0];
MEVSIM.isik = (d, oyunda, yer, zone) => {
  if (d) return (W = [0, 0, 0]), d.gokRenk ? { gok: d.gokRenk, bulut: d.bulut, bulutR: d.bulutRenk } : null;
  if (!yer || !zone?.Influence) return (W = [0, 0, 0]), null;
  const [s, , k] = (W = agirlik(zone, yer)), t = s + k;
  if (t < 0.02) return null;
  const kar = (a, b, w) => 1 + (a - 1) * w + (b - 1) * 0;
  return {
    gece: 0.2 * k, lamba: 0.72 * k + 0.12 * s,
    sis: [(0.5 * k + 0.62 * s) / t, (0.26 * k + 0.33 * s) / t, (0.46 * k + 0.25 * s) / t], k: 0.5 * k + 0.28 * s,
    ortam: [kar(1.12, 0, k) * kar(1.02, 0, s), kar(1.0, 0, k) * kar(0.9, 0, s), kar(1.12, 0, k) * kar(0.84, 0, s)],
    gok: [kar(1.0, 0, k) * kar(1.04, 0, s), kar(0.36, 0, k) * kar(0.76, 0, s), kar(0.86, 0, k) * kar(0.66, 0, s)], bulut: 0.72 * k, bulutR: [0.86, 0.42, 0.66],
    gunes: 1 - 0.3 * k - 0.1 * s,
  };
};

/* ---------- Havada uçuşanlar ---------- */
const ara = (a, b) => a + Math.random() * (b - a);
yontem(E.Atmosphere, "Emit", function (eski, t, e) {
  const n = Math.random(), w = this.weight;
  if (n < w[0] || n >= w[0] + w[1]) return eski(t, e);
  /* Valtheria: güneşte parlayan polen, ara sıra süzülen yaprak (eskiden kar yağardı) */
  const s = new U.Vector3(e.x + ara(-13, 13), e.y + ara(0.2, 4), e.z + ara(-13, 13));
  if (Math.random() < 0.55) return void t.Drift(s, new U.Vector3(ara(0.1, 0.5), ara(-0.1, 0.25), ara(-0.2, 0.2)), new U.Color(1, 0.9, 0.58, 0.5), ara(0.03, 0.06), ara(3, 5.5), true);
  if (Math.random() < 0.12) FX.zerre(FX.S.yaprak, -s.x, s.y + 3, s.z, { ...FX.renkli([0.55, 0.8, 0.3], 0.7), vx: -ara(0.2, 0.7), vy: -ara(0.5, 0.8), vz: ara(-0.2, 0.2), om: 4, b0: 0.13, b1: 0.13, a: Math.random() * 6.28, da: ara(-2, 2), gi: 0.1, ci: 0.2, one: 0.2 });
});

/* ---------- Noxar'ın göğündeki mor ışıklar ---------- */
let isik = null;
const kur = () => {
  const [x, z] = yerlestir(2, 0, 0), g = new T.Group(), u = { uT: { value: 0 }, uG: { value: 0 } };
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: u,
    vertexShader: `varying vec2 v; uniform float uT; void main(){ v = uv; vec3 p = position; float a = uv.x * 9. + uT * .10; p.x += sin( a ) * 9. + sin( a * 2.3 + 1. ) * 4.; p.z += cos( a * .8 ) * 9.; gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1. ); }`,
    fragmentShader: `varying vec2 v; uniform float uT, uG; float h( float x ){ return fract( sin( x * 127.1 ) * 43758.5453 ); } float n( float x ){ float i = floor( x ), f = fract( x ); f = f * f * ( 3. - 2. * f ); return mix( h( i ), h( i + 1. ), f ); }
      void main(){ float x = v.x * 46.; float r = n( x + uT * .35 ) * .55 + n( x * 2.7 - uT * .5 ) * .3 + n( x * 7. + uT * .9 ) * .15; r = pow( r, 1.8 ) * 1.9; float y = clamp( v.y, 0., 1. ); float d = smoothstep( 0., .10, y ) * pow( 1. - y, 1.7 ) * ( 1. - smoothstep( .90, .99, y ) ); float k = smoothstep( 0., .14, v.x ) * ( 1. - smoothstep( .86, 1., v.x ) );
        vec3 c = mix( vec3( .95, .34, 1. ), vec3( .36, .18, .95 ), smoothstep( .0, .7, y ) ) + vec3( .25, .9, .75 ) * ( 1. - smoothstep( .02, .16, y ) ) * .22; gl_FragColor = vec4( c * r * d * k * uG, 1. ); }`,
  });
  for (const [r, y, b, a, w] of [[170, 58, 62, 0.2, 1.7], [205, 74, 76, 2.1, 1.5], [150, 70, 52, 3.9, 1.3], [230, 60, 84, 5.1, 1.2]]) {
    const q = new T.CylinderGeometry(r, r * 0.96, b, 90, 1, true, a, w), o = new T.Mesh(q, m);
    o.position.y = y + b / 2;
    o.frustumCulled = false;
    o.renderOrder = -1;
    g.add(o);
  }
  g.position.set(-x, 0, z);
  R.scene.add(g);
  return { g, u };
};
R.hooks.push((dt) => {
  const s = oyun()?.Session, k = s?.InWorld ? W[2] : (window.eldoria.$noxar ?? 0);
  if (!(k > 0.03) || E.GameSettings.Quality === 0) return void (isik && (isik.g.visible = false));
  isik ??= kur();
  isik.g.visible = true;
  isik.u.uT.value += dt ?? 0.016;
  isik.u.uG.value = k * (0.34 + 0.5 * saat().gece);
});
