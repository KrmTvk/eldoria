// ELDORIA 2D: sabit üstten bakış, piksel çizim, sekiz yön, kare kare hareket
import "./game.js?v=e3e4595a";
const { E, R, U, assets } = window.eldoria, T = R.THREE, cam = R.kamera();
const V = U.Vector3, Q = U.Quaternion, RAD = Math.PI / 180;
export const G = globalThis.$iki = {
  yog: 24,          // bir metre kaç çizim pikseli
  egim: 45,         // bakış eğimi
  yat: 20,          // figürlerin arkaya yatması (önden görünsünler)
  boy: 1.2,         // figürler çevreye göre biraz iri
  kare: 11,         // figür hareketinin saniyedeki karesi
  olcek: 4,         // bir çizim pikseli kaç ekran pikseli
  on: true,         // giriş ve seçim ekranı: karşıdan bakış
  yogOn: 46,
  w: 1, h: 1
};
const sinE = Math.sin(G.egim * RAD), cosE = Math.cos(G.egim * RAD);

/* ---------- görüntü boyu: bir çizim pikseli hep tam sayıda ekran pikseli ---------- */
const dpr = () => Math.max(1, window.devicePixelRatio || 1), oku = (k, v) => { try { return localStorage.getItem(k) ?? v; } catch { return v; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
G.zoom = Math.max(-2, Math.min(3, +oku("eldoria2.zoom", 0) || 0));
G.oran = 1; G.sahne = 0;
globalThis.$sabit = true;
const taban = () => { const p = U.Screen.height >= U.Screen.width; return Math.max(1, Math.round(U.Screen.width * dpr() / (p ? 285 : 560))); };
const olcekSec = () => {
  if (G.on) return Math.max(1, Math.round(taban() * .75));
  const t = taban(), v = Math.max(1, Math.min(t + 4, (t + G.zoom) / G.oran + G.sahne * Math.max(1, t * .3)));
  if (Math.abs(v - G.olcek) > .62 || G.olcek > t + 4) G.olcek = Math.max(1, Math.round(v));
  return G.olcek;
};
globalThis.$kalite = () => ({ dpr: Math.max(.1, dpr() / G.olcek), shadow: 0, post: true, msaa: 0, grass: 0 });
const boyut = () => { const k = G.olcek = olcekSec(), d = dpr(); return [Math.ceil(U.Screen.width * d / k), Math.ceil(U.Screen.height * d / k)]; };
let uKare = -1;
const uygula = () => {
  if (uKare === U.Time.frameCount && G.rt) return; uKare = U.Time.frameCount;
  const r = R.cizer?.(); if (!r) return;
  const c = r.domElement, [w, h] = boyut();
  if (c.width !== w || c.height !== h) { r.setPixelRatio(1); r.setSize(w, h, false); }
  const a = w * G.olcek / dpr() + "px", b = h * G.olcek / dpr() + "px";
  if (c.style.width !== a || c.style.height !== b) { c.style.width = a; c.style.height = b; }
  if (G.rt && (G.rt.width !== w || G.rt.height !== h)) G.rt.setSize(w, h);
  G.w = w; G.h = h;
};
const KS = U.Camera.prototype, eskiSync = KS.$sync;
KS.$sync = function () { uygula(); return eskiSync.call(this); };
/* isim yazıları ve işaretler derinliği kahramana uzaklık sayar; düz bakışta kamera hep geride */
const eskiGor = KS.WorldToViewportPoint;
KS.WorldToViewportPoint = function (t) { const r = eskiGor.call(this, t); if (!G.on) r.z = Math.max(2, 12 + (r.z - 30) * .7); return r; };

/* ---------- kamera ---------- */
cam.isPerspectiveCamera = false;
cam.isOrthographicCamera = true;
cam.updateProjectionMatrix = function () {
  const y = G.on ? G.yogOn : G.yog, w = G.w / y / 2, h = G.h / y / 2 * (G.on ? 1 : sinE);
  this.near = -90; this.far = G.on ? 260 : 160;
  this.projectionMatrix.makeOrthographic(-w, w, h, -h, this.near, this.far, this.coordinateSystem, this.reversedDepth);
  this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
};
const px = 1 / G.yog;
const oturt = (x, y, z) => { // dünya noktasını çizim ızgarasına oturt
  const sx = Math.round(x / px) * px, sy = Math.round((y * cosE + z * sinE) / (px * sinE)) * px * sinE;
  return [sx, y, (sy - y * cosE) / sinE];
};
const C = E.CameraRig.prototype, eskiF = C.Follow;
C.Reach = function (t, e) { return e; };
C.Look = function () {};
const eskiB = E.GameRoot.prototype.IdleCamera;
E.GameRoot.prototype.IdleCamera = function (dt) {
  G.on = true; G.yogOn = Math.round((this.Front.Creating ? .128 : .083) * G.h);
  return eskiB.call(this, dt);
};
let kok = null;
const sahnede = () => { if (!kok?.isConnected) kok = document.querySelector(".sinema")?.parentElement ?? null; return !!kok?.classList.contains("sinemada"); };
let zb = 0;
G.zoomYaz = (v) => { G.zoom = Math.max(-2, Math.min(3, v | 0)); yaz("eldoria2.zoom", G.zoom); };
C.Zoom = function (t) {
  zb += Math.log(t);
  if (Math.abs(zb) > .16) { G.zoom = Math.max(-2, Math.min(3, G.zoom - Math.sign(zb))); zb = 0; yaz("eldoria2.zoom", G.zoom); }
};
C.Follow = function (t, zone, h, dt) {
  G.on = false; this.yaw = 0; this.pitch = 24; this.zoom = 1;
  if (this.$asil) this.focus = this.$asil;
  eskiF.call(this, t, zone, h, dt);
  this.yaw = 0; this.$asil = this.focus;
  const f0 = this.focus, s = sahnede(), dik = U.Screen.height >= U.Screen.width, uc = s ? null : window.eldoria.root?.world?.$benUcan;
  let x = t.x, y = (uc ? uc.y : t.y) + .9, z = t.z;
  if (s || Math.hypot(f0.x - t.x, f0.z - t.z) > 1.2) { x = f0.x; z = f0.z; if (!uc) y = Math.max(zone.Height(x, z), s ? -99 : t.y - 3) + .9; }
  this.$sf = { x: f0.x, z: f0.z };
  G.ben = s ? { x: -x, y, z } : { x: -t.x, y: (uc ? uc.y : t.y) + .9, z: t.z };
  /* konuşma penceresi açıkken iki figür de pencerenin üstünde kalsın */
  const pn = window.eldoria.root?.Panels, konus = !s && dik && pn?.Open && pn.kind === "npc";
  if (konus) z -= G.h / G.yog * .27;
  G.sahne = s ? 1 : 0;
  G.oran = s ? 1 : Math.max(1, Math.min(6, Math.pow((this.distance || 1) / (dik ? this.portraitDistance : this.landscapeDistance), .85)));
  if (s) { const v = window.eldoria.root.world?.Find(window.eldoria.root.Session.Latest.SelfId); if (v && !U.$dead(v) && !v.gameObject.activeSelf) v.gameObject.SetActive(true); }
  O.uIOran.value = Math.max(1, G.oran * .85);
  const u = G.odak ??= { x, y, z }, uz = Math.hypot(x - u.x, z - u.z), hal = s ? 2 : konus ? 1 : 0;
  if (hal !== G.$s) { G.$s = hal; G.gecis = .5; }
  if (G.gecis > 0 && uz < 30) { G.gecis -= dt; const e = 1 - Math.exp(-9 * dt); u.x += (x - u.x) * e; u.y += (y - u.y) * e; u.z += (z - u.z) * e; } else u.x = x, u.y = y, u.z = z;
  const sars = this.shake > .02 ? this.shake * .22 : 0;
  const f = this.focus = new V(u.x + (Math.random() - .5) * sars, u.y, u.z + (Math.random() - .5) * sars);
  const q = Q.Euler(G.egim, 0, 0), g = V.op_Multiply(Q.op_Multiply(q, V.back), 30), [a, b, c] = oturt(f.x + g.x, f.y + g.y, f.z + g.z);
  this.transform.SetPositionAndRotation(new V(a, b, c), q);
};

/* ---------- figürler: sekiz yön, kare kare, ızgaraya oturmuş ---------- */
const P = E.EntityVisual.prototype, eskiS = P.Sync;
const yatKac = (ad) => { const b = assets.models[ad.replace("(Clone)", "")]?.box; if (!b) return G.yat; const h = b.max.y - b.min.y, d = b.max.z - b.min.z, w = b.max.x - b.min.x; return Math.max(d, w) > h * 1.05 ? 0 : G.yat; };
const uzunMu = (ad) => { const b = assets.models[ad.replace("(Clone)", "")]?.box; if (!b) return 0; const h = b.max.y - b.min.y, d = b.max.z - b.min.z; return d > h * 1.05 ? .42 : 0; };
const sekiz = (y) => Math.round(y / 45) * 45;
P.Sync = function (t, zone, dt) {
  eskiS.call(this, t, zone, dt);
  if (G.on) return;
  const p = this.transform.position, [x, y, z] = oturt(p.x, p.y, p.z);
  this.transform.position = new V(x, y, z);
  if (t.Snap.Anim !== 7) this.$yon = sekiz(t.Yaw);
  if (this.$uzun === undefined) this.$uzun = uzunMu(this.name);
  if (this.$uzun) { const k = 1 - this.$uzun * Math.abs(Math.cos((this.$yon ?? 0) * RAD)), a = this.scale; this.transform.localScale = new V(a, a, a * k); }
  this.transform.rotation = Q.op_Multiply(Q.Euler(this.$yat ??= yatKac(this.name), 0, 0), Q.Euler(0, this.$yon ?? 0, 0));
};
/* uçan binek ve binicisi de ızgaraya otursun */
const WS = E.WorldRenderer.prototype, eskiWS = WS.Sync;
WS.Sync = function (dt) {
  const r = eskiWS.call(this, dt);
  for (const [id, k] of this.$ucanlar ?? []) {
    const p = k.kok.transform.position, [x, y, z] = oturt(p.x, p.y, p.z), v = this.Find(id);
    k.kok.transform.position = new V(x, y, z);
    if (v && !U.$dead(v) && v.$ucta) { const b = v.transform.position; v.transform.position = new V(b.x + x - p.x, b.y + y - p.y, b.z + z - p.z); }
  }
  return r;
};
const eskiKur = P.Setup;
P.Setup = function (t, e, n) { return eskiKur.call(this, t * G.boy, e, n); };
const BAS = 1.5, basBul = (r) => { let k = null; r.traverse((b) => { if (!k && b.isBone && b.name === "head") k = b; }); return k; };
/* ince silahlar her yönden en az bir piksel kalınlıkta dursun: silah noktaları ortak yönlerinde iki santim dışarı alınır */
const SM = T.SkinnedMesh.prototype, eskiBagla = SM.bind, kalin = new WeakSet();
const kalinlas = (g) => {
  const c = g?.attributes.color, p = g?.attributes.position, n = g?.attributes.normal;
  if (!c || c.itemSize !== 4 || !p || !n || kalin.has(g)) return;
  kalin.add(g);
  const m = new Map(), l = [];
  for (let i = 0; i < c.count; i++) {
    if (c.getZ(i) < .9) continue;
    const k = Math.round(p.getX(i) * 2e3) + "," + Math.round(p.getY(i) * 2e3) + "," + Math.round(p.getZ(i) * 2e3);
    let a = m.get(k); if (!a) m.set(k, a = [0, 0, 0]);
    a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); l.push(i, a);
  }
  for (let q = 0; q < l.length; q += 2) {
    const i = l[q], a = l[q + 1], u = Math.hypot(a[0], a[1], a[2]);
    if (u > .1) p.setXYZ(i, p.getX(i) + a[0] / u * .02, p.getY(i) + a[1] / u * .02, p.getZ(i) + a[2] / u * .02);
  }
  if (l.length) p.needsUpdate = true;
};
SM.bind = function (s, b) { try { kalinlas(this.geometry); } catch {} return eskiBagla.call(this, s, b); };
const K = U.ClipPlayer.prototype, eskiU = K.Update;
K.Update = function (dt) {
  this.$b = (this.$b ?? 0) + dt;
  if (this.$b < 1 / G.kare) return;
  eskiU.call(this, this.$b);
  this.$b = 0;
  if (this.$bas === undefined) this.$bas = basBul(this.root);
  this.$bas?.scale.setScalar(BAS);
};

/* bitki ve ağaç ayrıntısı kameraya göre değil, kahramana göre seçilsin */
const F = R.field, eskiG = F.update, kp = new T.Vector3();
F.update = function (c, t) {
  const f = R.look.focus; kp.copy(c.position); c.position.set(f.x, f.y + 26, f.z);
  try { return eskiG.call(this, c, t); } finally { c.position.copy(kp); }
};

/* ---------- yere düşen yuvarlak gölgeler ---------- */
const GN = 420, golge = new T.InstancedMesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0a0818, transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 }), GN);
golge.frustumCulled = false; golge.renderOrder = -5; golge.count = 0; R.scene.add(golge);
const gm = new T.Matrix4();
const GOLGELI = /^(oak|pine|kiraz|shadow_tree|dead_tree|bush|rock|statue|obelisk|monument|barrel|crate|cart|tent|stall|tezgah|well|torch|fener|brazier|column|war_stone|crystal|ice_spike|lava_rock|grave|stump|big_mushroom|dummy|saman|chest|cesme|spire|palmiye|kaktus|log|bank|saksi|forge|skull|ribs|dikit|kumtasi|bazalt|vinc|davul|yt_|house|tower|maden)/;
const gs = { x: 1e9, z: 1e9, n: 0, say: -1 };
const golgeler = () => {
  const o = window.eldoria.root, s = o?.Session;
  if (!s?.InWorld || !o.world || G.on) { golge.count = 0; gs.x = 1e9; return; }
  const f = R.look.focus;
  if (Math.hypot(f.x - gs.x, f.z - gs.z) > 2 || gs.say !== F.items.length) {
    let n = 0; const en = G.w / G.yog / 2 + 6, boy = G.h / G.yog / 2 + 8;
    for (const h of F.items) {
      if (n >= GN - 100) break;
      if (h.hidden || h.detail || h.r < .5 || h.r > 9 || Math.abs(h.x - f.x) > en || Math.abs(h.z - f.z) > boy || !GOLGELI.test(h.model)) continue;
      const m = assets.models[h.model], b = m?.box; if (!b || m.$yok) continue;
      const r = Math.min(((b.max.x - b.min.x + b.max.z - b.min.z) / 4) * (h.r / (m.radius || h.r)) * .82, 3.2); if (r < .16) continue;
      gm.makeScale(r * 1.12, 1, r * .8).setPosition(h.x - r * .1, h.y + .06, h.z - r * .1); golge.setMatrixAt(n++, gm);
    }
    gs.x = f.x; gs.z = f.z; gs.n = n; gs.say = F.items.length;
  }
  let n = gs.n; const zone = s.Data.Zone;
  for (const v of o.world.live.Values) {
    if (n >= GN) break;
    const p = v.transform.position, bin = v.$ucta || v.$binekte, r = v.$ucta ? 1.1 : (bin ? .62 : .36) * v.Width;
    gm.makeScale(r * 1.25, 1, r * .72).setPosition(-p.x, (bin ? zone.Height(p.x, p.z) : p.y) + .05, p.z - .02); golge.setMatrixAt(n++, gm);
  }
  golge.count = n; golge.instanceMatrix.needsUpdate = true;
};
R.hooks.push(golgeler);

/* ---------- gölgelendirme: üç dört düz ton ---------- */
const O = { uIGun: { value: new T.Vector3(1, 1, 1) }, uIBen: { value: new T.Vector4(0, 0, 0, 0) }, uIKes: { value: new T.Vector4(0, 0, 0, 0) }, uIOran: { value: 1 }, uIGece: { value: 0 } };
G.O = O;
T.ShaderChunk.fog_pars_fragment = T.ShaderChunk.fog_pars_fragment.replace(/vec3 applyFog\( vec3 c, float keep \) \{/, "vec3 applyFog( vec3 c, float keep ) { return c; }\nvec3 eskiFog( vec3 c, float keep ) {");
const ISIK = `
uniform vec3 uIGun; uniform float uIGece;
vec3 ikiIsik( vec3 a, vec3 n, vec3 e ){
  float d = dot( n, vec3( - .35, .45, .82 ) );
  float k = d > .86 ? 1.10 : d > .52 ? 1. : d > .12 ? .80 : .60;
  return a * k * ( k > .9 ? vec3( 1.03, 1., .95 ) : k > .7 ? vec3( .96, .97, 1.06 ) : vec3( .86, .88, 1.16 ) ) * uIGun + e * .8;
}
vec3 ikiTen( vec3 c ){ return mix( vec3( dot( c, vec3( .3, .59, .11 ) ) ), c, .66 ) * 1.14; }
vec3 ikiCelik( vec3 c ){ float u = max( c.r, max( c.g, c.b ) ), k = u - min( c.r, min( c.g, c.b ) ); return c * ( 1. + 1.1 * ( 1. - smoothstep( .22, .5, k / max( u, .01 ) ) ) ); }
`;
const TON = `vec3 ton( vec3 c, float poz ){ float mx = max( c.r, max( c.g, max( c.b, 1e-4 ) ) ) * poz; c *= poz * ( 1. - exp( - mx * 1.15 ) ) / mx;
  c = pow( max( c, 0. ), vec3( 1. / 2.2 ) ); float l = dot( c, vec3( .3, .59, .11 ) ); c = mix( vec3( l ), c, 1.30 ); c = mix( c, c * c * ( 3. - 2. * c ), .35 ); return floor( clamp( c, 0., 1. ) * 23. + .5 ) / 23.; }
`;
const LAMBAM = `#ifdef USE_FOG
if( uIGece > .02 && uLambaN > 0 ){ vec3 dL = vec3( 0. ), pL = vec3( 0. ); lambaIsik( inverseTransformDirection( normalize( nonPerturbedNormal ), viewMatrix ), 0., dL, pL ); outgoingLight += diffuseColor.rgb * floor( dL * 6. + .5 ) / 6. * uIGece; }
#endif
`;
const PENCERE = `{ vec3 kv = - vViewPosition; float kr = length( ( kv.xy - uIBen.xy ) * vec2( 1., .85 ) ); if( kv.z > uIBen.z + 1.2 && kr < uIBen.w && ( kr < uIBen.w * .8 || mod( floor( gl_FragCoord.x ) + floor( gl_FragCoord.y ), 2. ) < 1. ) ) discard;
#ifdef USE_FOG
if( uIKes.x > .5 && ( vWorldP.y > uIKes.y + 6. || ( vWorldP.y > uIKes.y + 2.6 && kv.z > uIBen.z + .4 ) ) ) discard;
#endif
}
`;
const ben = new T.Vector3();
R.hooks.push(() => {
  const o = window.eldoria.root, s = o?.Session, f = R.look.focus;
  if (globalThis.$oyn) globalThis.$oyn.value.w = -1;
  if (!s?.InWorld || G.on) return void (O.uIBen.value.w = 0);
  const b = G.ben ?? f; ben.set(b.x, b.y, b.z).applyMatrix4(cam.matrixWorldInverse); O.uIBen.value.set(ben.x, ben.y, ben.z, 1.7);
  O.uIKes.value.set(window.eldoria.$hal?.ic ? 1 : 0, b.y - .9, 0, 0);
});
const SU = `
uniform float uIOran;
float iH( vec2 p ){ return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float iHuc( vec2 p, float t ){ vec2 i = floor( p ), f = p - i; float a = 9., b = 9.; for( int y = - 1; y < 2; y ++ ) for( int x = - 1; x < 2; x ++ ){ vec2 g = vec2( x, y ), h = vec2( iH( i + g ), iH( i + g + 31. ) ); h = .5 + .36 * sin( t + 6.2832 * h ); float d = length( g + h - f ); if( d < a ){ b = a; a = d; } else if( d < b ) b = d; } return b - a; }
vec3 ikiSu( vec3 c, vec2 p, float t ){ p = floor( p * ${G.yog.toFixed(1)} ) / ${G.yog.toFixed(1)}; t = floor( t * 6. ) / 6.; p /= uIOran; float k = iHuc( p * vec2( .62, .86 ), t * .9 ), b = iHuc( p * vec2( .17, .23 ) + 40., t * .25 );
  c = max( c, vec3( .010, .050, .085 ) ); c *= b < .16 ? 1.16 : b > .5 ? .86 : 1.; return k < .055 ? c * 2.0 + vec3( .035, .07, .08 ) : k < .13 ? c * 1.36 : c; }
`;
globalThis.$ikiYama = (s, m) => {
  /* çanta, binek ve yoldaş önizlemesi: aynı piksel çizim */
  if (m.isShaderMaterial && s.uniforms.t && !s.uniforms.d && s.fragmentShader.includes(".59719, .076, .0284")) {
    s.fragmentShader = `varying vec2 v; uniform sampler2D t;
vec4 al( ivec2 p ){ ivec2 b = textureSize( t, 0 ); return p.x < 0 || p.y < 0 || p.x >= b.x || p.y >= b.y ? vec4( 0. ) : texelFetch( t, p, 0 ); }
${TON}void main(){ ivec2 p = ivec2( v * vec2( textureSize( t, 0 ) ) ); vec4 k = al( p );
  if( k.a > .24 ){ gl_FragColor = vec4( ton( k.rgb / max( k.a, .01 ) * ( k.a > .6 ? 1. : .5 ), 1.75 ), 1. ); return; }
  vec4 n = al( p + ivec2( 1, 0 ) ); if( n.a <= .24 ) n = al( p - ivec2( 1, 0 ) ); if( n.a <= .24 ) n = al( p + ivec2( 0, 1 ) ); if( n.a <= .24 ) n = al( p - ivec2( 0, 1 ) );
  gl_FragColor = n.a > .24 ? vec4( ton( n.rgb, 1.75 ) * .22, 1. ) : vec4( 0. ); }`;
    return;
  }
  if (m.isShaderMaterial && s.uniforms.uKop && s.fragmentShader.includes("gl_FragColor = vec4( renk, 1. );") && !s.fragmentShader.includes("ikiSu")) {
    s.uniforms.uIOran = O.uIOran;
    s.fragmentShader = s.fragmentShader.replace("void main(){", SU + "void main(){").replace("gl_FragColor = vec4( renk, 1. );", "renk = ikiSu( renk, vP, uT ); if( kopuk > .42 ) renk = uKop * .72; gl_FragColor = vec4( renk, 1. );");
    return;
  }
  if (m.isMeshBasicMaterial && s.fragmentShader.includes("varying vec4 vTur") && !s.fragmentShader.includes("ikiSu")) {
    s.uniforms.uIOran = O.uIOran;
    s.fragmentShader = s.fragmentShader.replace("void main() {", SU + "void main() {").replace("#include <opaque_fragment>", "if( vTur.x > 4.5 && vTur.x < 5.5 && tx.r < tx.b + .12 ) diffuseColor.rgb = ikiSu( diffuseColor.rgb, vYer.xz, uTime );\noutgoingLight = diffuseColor.rgb;\n#include <opaque_fragment>");
    return;
  }
  if (m.isShaderMaterial && /uGolgeU/.test(s.vertexShader + s.fragmentShader)) for (const k of ["vertexShader", "fragmentShader"]) s[k] = s[k].replaceAll("uGolgeP.x > .5", "false");
  if (!(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return;
  if (s.fragmentShader.includes("ikiIsik")) return;
  Object.assign(s.uniforms, O);
  /* kumaş dalgası piksel kenarlarını titretiyor; ten ve saç ışığının yerini düz tonlar tutuyor */
  s.vertexShader = s.vertexShader.replace("float ke = color.x * smoothstep( 1.02, .30, position.y );", "float ke = 0.;");
  let f = s.fragmentShader.replace(/#ifdef USE_FOG\s*\/\* 4\.4\.0: ten[\s\S]*?#endif\n?/, "");
  const a = f.indexOf("#include <lights_fragment_begin>"), b = f.indexOf("#include <aomap_fragment>");
  if (a > 0 && b > a) f = f.slice(0, a) + "vec3 dYan = vec3( 0. );\n" + f.slice(b);
  f = f.replace("#include <common>", "#include <common>" + ISIK);
  const i = f.lastIndexOf("#include <opaque_fragment>");
  f = f.slice(0, i) + "outgoingLight = ikiIsik( " + (f.includes("varying vec4 vMaske") ? "vMaske.w > .5 ? ikiTen( diffuseColor.rgb ) : vMaske.z > .9 ? ikiCelik( diffuseColor.rgb ) : " : "") + "diffuseColor.rgb, normalize( nonPerturbedNormal ), totalEmissiveRadiance );\n" + (f.includes("lambaIsik(") || s.uniforms.uLambaN ? LAMBAM : "") + f.slice(i);
  if (!s.skinning && !m.$doku) f = f.replace("void main() {", "uniform vec4 uIBen, uIKes;\nvoid main() {\n" + PENCERE);
  f = f.replace("if( ka > .001 ){", "if( false ){");
  if (m.$doku || s.skinning) { const u = f.lastIndexOf("}"); f = f.slice(0, u) + "gl_FragColor.a = .5;\n}"; }
  s.fragmentShader = f;
};

/* figür dokuları 256 piksele iner: çizim zaten elli piksel, telefon belleği rahatlar */
Object.defineProperty(T.MeshStandardMaterial.prototype, "envMap", { configurable: true, get: () => null, set() {} });
/* önizleme: bütün figür dokuları tek resimde küçük küçük durur; asıl resim gelene dek figür kendi rengindedir */
const ONZ = { r: null, yer: new Map(), bek: new Set() };
const onizCiz = (ad, g, n) => {
  const i = ONZ.yer.get(ad), b = ONZ.boy;
  if (!ONZ.r || i == null) return false;
  g.clearRect(0, 0, n, n); g.imageSmoothingQuality = "high";
  g.drawImage(ONZ.r, i % ONZ.en * b, Math.floor(i / ONZ.en) * b, b, b, 0, 0, n, n);
  return true;
};
const onizAc = async () => {
  const M = globalThis.$ikiMan?.oniz, u = assets.urls["Doku/onizleme"];
  if (ONZ.r || !M || !u) return;
  ONZ.boy = M.boy; ONZ.en = M.en; M.ad.forEach((a, i) => ONZ.yer.set(a, i));
  await new Promise((ok) => {
    const r = new Image(), z = setTimeout(ok, 9000);
    r.onload = () => { clearTimeout(z); ONZ.r = r; for (const f of ONZ.bek) f(); ONZ.bek.clear(); ok(); };
    r.onerror = () => { clearTimeout(z); ok(); };
    r.src = u;
  });
};
globalThis.$dokuYukle = (ad, o) => {
  if (!/^Insan\//.test(ad)) return null;
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n;
  const t = new T.CanvasTexture(c), g = c.getContext("2d", { willReadFrequently: false }), orta = globalThis.$ikiMan?.renk?.[ad];
  g.fillStyle = orta ? "#" + orta.toString(16).padStart(6, "0") : ad.endsWith("_o") ? "#808000" : "#777"; g.fillRect(0, 0, n, n);
  t.$hazir = false;
  if (!onizCiz(ad, g, n)) ONZ.bek.add(() => { if (!t.$hazir && onizCiz(ad, g, n)) t.needsUpdate = true; });
  const i = new Image(); let kez = 0, z = 0;
  const cek = () => { z = setTimeout(yeniden, 2e4 + kez * 1e4); i.src = assets.urls[ad]; };
  const yeniden = () => { clearTimeout(z); if (t.$hazir) return; kez++; i.removeAttribute("src"); setTimeout(cek, Math.min(2e4, 600 * 2 ** kez)); };
  i.onload = () => { clearTimeout(z); g.clearRect(0, 0, n, n); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, n, n); t.$hazir = true; t.needsUpdate = true; i.onload = i.onerror = null; i.removeAttribute("src"); };
  i.onerror = yeniden;
  cek();
  return t;
};
/* ---------- dokular: hepsi 64 piksellik tek şerit ---------- */
const KAT = ["cim", "toprak", "cakil", "kar", "kum", "tas", "kesme", "moloz", "kiremit", "kalas", "ahsap", "kabuk", "kaya", "metal", "kumas", "siva", "mermer"];
const no = Object.fromEntries(KAT.map((k, i) => [k, i]));
/* önizleme varken figürlerin asıl resmi uzun uzun beklenmez */
const girisB = window.eldoria.girisBekle;
if (girisB) window.eldoria.girisBekle = () => ONZ.r ? Promise.race([girisB(), new Promise((ok) => setTimeout(ok, 2500))]) : girisB();
const D = globalThis.$doku;
/* bağlantı takılırsa birkaç kez yeniden ister */
const resim = async (u) => {
  for (let k = 0; ; k++) try {
    return await new Promise((ok, red) => { const r = new Image(), z = setTimeout(() => red(new Error(u + " gecikti")), 2e4); r.onload = () => { clearTimeout(z); ok(r); }; r.onerror = () => { clearTimeout(z); red(new Error(u + " gelmedi")); }; r.src = u; });
  } catch (e) { if (k > 3) throw e; await new Promise((ok) => setTimeout(ok, 500 * 2 ** k)); }
};
D.yukle = async () => {
  const on = onizAc();
  const i = await resim("assets/iki/dokular.png?v=a535e1dd");
  const n = 64, c = document.createElement("canvas"); c.width = n * KAT.length; c.height = n;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0);
  const b = new Uint8Array(n * n * 4 * KAT.length);
  for (let k = 0, o = 0; k < KAT.length; k++) { const d = g.getImageData(k * n, 0, n, n).data; b.set(d, o); o += d.length; }
  const t = new T.DataArrayTexture(b, n, n, KAT.length);
  t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.NearestFilter; t.minFilter = T.NearestMipmapLinearFilter; t.generateMipmaps = true;
  t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true;
  D.renk.value = t;
  const si = await resim("assets/iki/susler.png?v=c72f24d1");
  c.width = 128; c.height = 88; g.clearRect(0, 0, 128, 88); g.drawImage(si, 0, 0);
  const sd = new T.DataTexture(new Uint8Array(g.getImageData(0, 0, 128, 88).data.buffer), 128, 88, T.RGBAFormat, T.UnsignedByteType);
  sd.colorSpace = T.SRGBColorSpace; sd.magFilter = sd.minFilter = T.NearestFilter; sd.needsUpdate = true; SUS.value = sd;
  await on;
};
const SUS = { value: new T.DataTexture(new Uint8Array(4), 1, 1) };

/* ---------- çiçek öbekleri: yere çizili 24 piksellik resim ---------- */
const CG = new T.PlaneGeometry(1, 1), BG = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
const CM = new T.ShaderMaterial({
  side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -30, uniforms: { sus: SUS, uIGun: O.uIGun },
  vertexShader: `varying vec2 vP; varying float vT; void main(){ vec3 o = instanceMatrix[ 3 ].xyz; o.xz = floor( o.xz * ${G.yog}. + .5 ) / ${G.yog}.; vP = ( uv ) * 24.;
  vT = floor( fract( sin( dot( floor( o.xz * 2. ), vec2( 12.98, 78.23 ) ) ) * 43758.5453 ) * 4.999 ); gl_Position = projectionMatrix * viewMatrix * vec4( o.x - ( vP.x - 12. ) / ${G.yog}., o.y + .05, o.z + ( vP.y - 8. ) / ${G.yog}., 1. ); }`,
  fragmentShader: "precision highp float; varying vec2 vP; varying float vT; uniform sampler2D sus; uniform vec3 uIGun; void main(){ ivec2 q = clamp( ivec2( vP ), ivec2( 0 ), ivec2( 23 ) ); vec4 d = texelFetch( sus, ivec2( int( vT + .5 ) * 24 + q.x, 87 - q.y ), 0 ); if( d.a < .5 ) discard; gl_FragColor = vec4( d.rgb * .62 * uIGun, 1. ); }"
});
const eskiKurF = F.build;
F.build = function () {
  const r = eskiKurF.call(this);
  for (const [k, o] of this.sets) if (k.startsWith("flowers|")) [...o.meshes, ...o.sade ?? []].forEach((m, i) => { m.geometry = i ? BG : CG; m.material = CM; m.castShadow = false; });
  return r;
};

/* ---------- zemin: 2D karo ---------- */
D.zemin = (ad) => {
  const id = ad.includes("diyar_") ? ad.split("diyar_")[1] : "", z = D.ZEMIN[id], mer = D.yer[id] ?? { x: 0, z: 0 };
  const yerel = z.d?.map(([x, y, r]) => {
    if (!z.kent) return [-(mer.x + x), mer.z + y, r, 0];
    const a = z.kent * 120 * RAD, c = Math.cos(a), s = Math.sin(a);
    return [-(mer.x + x * c + y * s), mer.z - x * s + y * c, r, z.kent * 2.0944];
  });
  const bos = [0, 0, -99, 0], mey = yerel ?? (z.mey ? [...z.mey] : [[-mer.x, mer.z - 56, 13.8, 0], [-mer.x, mer.z + 55, 14.8, 0]]);
  while (mey.length < 3) mey.push(bos);
  D.MEY[id] = { l: mey, ek: (z.kol ?? 0) * 9.2 };
  const uc = (q) => (Array.isArray(q[0]) ? q : [q, q, q]).map((x) => new T.Vector3(...x));
  const mask = R.texture(ad + "_mask", { srgb: false }), harita = R.texture(ad);
  const m = new T.ShaderMaterial({
    uniforms: {
      map: { value: harita }, mask: { value: mask }, doku: D.renk, sus: SUS, ...D.lamba, uIGece: O.uIGece, uTime: R.look.time, uIGun: O.uIGun, uIBen: O.uIBen, uIKes: O.uIKes,
      kat: { value: new T.Vector4(...z.kat.map((k) => no[k])) }, mey: { value: mey.slice(0, 3).map((q) => new T.Vector4(...q)) },
      uA: { value: uc(z.a) }, uB: { value: uc(z.b) }, uC: { value: uc(z.c ?? z.a.map((v) => v * 1.22)) }, uKol: { value: z.kol ?? 0 }, uLav: { value: z.lav ?? 0 }
    },
    vertexShader: "varying vec2 vU; varying vec3 vY, vN, vK; void main(){ vU = uv; vN = normalize( mat3( modelMatrix ) * normal ); vec4 w = modelMatrix * vec4( position, 1. ); vY = w.xyz; w = viewMatrix * w; vK = w.xyz; gl_Position = projectionMatrix * w; }",
    fragmentShader: `precision highp float; precision highp sampler2DArray;
varying vec2 vU; varying vec3 vY, vN, vK; uniform vec4 uIBen, uIKes; uniform sampler2D map, mask, sus; uniform sampler2DArray doku; uniform vec4 kat, mey[ 3 ]; uniform vec3 uA[ 3 ], uB[ 3 ], uC[ 3 ], uIGun; uniform float uKol, uLav, uTime, uIGece; uniform vec4 uLamba[ 8 ]; uniform vec3 uLambaR[ 8 ]; uniform int uLambaN;
const float YOG = ${G.yog.toFixed(1)};
float h1( vec2 p ){ return fract( sin( dot( floor( p ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
int sec( vec2 u, float g ){ vec4 k = texture2D( mask, u ); k.a = 1. - k.a; k.r += g; int a = 0; for( int i = 1; i < 4; i ++ ) if( k[ i ] > k[ a ] ) a = i; return a; }
float vn( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h1( i ), h1( i + vec2( 1, 0 ) ), f.x ), mix( h1( i + vec2( 0, 1 ) ), h1( i + vec2( 1, 1 ) ), f.x ), f.y ); }
vec3 karo( vec2 p, int i ){ if( kat[ i ] < 5. && kat[ i ] != 2. ){ vec2 h = floor( p / 64. ); p += floor( vec2( h1( h ), h1( h + 7. ) ) * 4. ) * 16.; } return texelFetch( doku, ivec3( ivec2( mod( p, 64. ) ), int( kat[ i ] ) ), 0 ).rgb / .214; }
void main(){
  if( uIKes.x > .5 && uIBen.w > 0. && vK.z > uIBen.z + 1.2 ){ float kr = length( ( vK.xy - uIBen.xy ) * vec2( 1., .85 ) ); if( kr < uIBen.w && ( kr < uIBen.w * .8 || mod( floor( gl_FragCoord.x ) + floor( gl_FragCoord.y ), 2. ) < 1. ) ) discard; }
  if( uIKes.x > .5 && ( vY.y > uIKes.y + 6. || ( vY.y > uIKes.y + 2.6 && vK.z > uIBen.z + .4 ) ) ) discard;
  vec2 q = vY.xz, p = floor( q * YOG ); vec2 dx = dFdx( vU ), dy = dFdy( vU );
  float g = ( h1( p / 2. ) - .5 ) * .34; int a = sec( vU, g ), ust = sec( vU + dy * 2., g ), alt = sec( vU - dy, g );
  vec3 z0 = texture2D( map, vU ).rgb, z = z0; { /* yumuşak geçiş yerine düz ton lekeleri */
    float L = sqrt( dot( z, vec3( .3, .59, .11 ) ) ), s7 = floor( L * 12. + ( vn( p / 9. ) - .5 ) * .8 + ( vn( p / 3. + 5. ) - .5 ) * .45 ) + .5; s7 /= 12.; z *= s7 * s7 / max( L * L, 1e-4 ); }
  vec3 c = z * karo( p, a ); if( kat[ a ] < 5. && kat[ a ] != 2. ){ float n = vn( p / 34. ) * .65 + vn( p / 11. + 9. ) * .35; c *= n < .36 ? .88 : n > .64 ? 1.12 : 1.; }
  if( a != ust && ust == 0 ) c *= .62; else if( a != alt && a == 0 ) c *= .78;
  { float t = kat[ a ]; int sr = t < .5 ? 0 : t < 1.5 ? 1 : t > 2.5 && t < 3.5 ? 2 : t > 3.5 && t < 4.5 ? 3 : - 1; /* küçük süsler: ot, çiçek, çakıl */
    if( sr >= 0 ){ vec2 h = floor( p / 26. ); float r = h1( h + 3.7 ), k2 = vn( h / 5. + 2. ); if( r < ( sr == 0 ? .13 + .34 * k2 * k2 : .15 ) ){ vec2 of = floor( vec2( h1( h + 11. ), h1( h + 23. ) ) * 11. ), l = p - h * 26. - of; if( l.x >= 0. && l.y >= 0. && l.x < 16. && l.y < 16. ){ float no = h1( h + 41. ); int s8 = sr == 0 && no < .55 ? int( no * 3.63 ) : int( no * 7.99 );
      vec4 d = texelFetch( sus, ivec2( s8 * 16 + int( l.x ), sr * 16 + 15 - int( l.y ) ), 0 ); if( d.a > .8 ) c = d.rgb * .62; else if( d.a > .3 ) c = z * d.rgb / .30; } } } }
  for( int i = 0; i < 3; i ++ ){ vec2 dd = ( p + .5 ) / YOG - mey[ i ].xy; float R0 = mey[ i ].z, e = length( dd ); if( e > R0 + uKol * 9.2 ) continue;
    float cy = cos( mey[ i ].w ), sy = sin( mey[ i ].w ), kr = 0., der = 1., bant = 0., al = 0., g3 = 0.; vec2 rr = vec2( dd.x * cy - dd.y * sy, dd.x * sy + dd.y * cy );
    if( e < R0 ){ float hh = e / .82, ks = floor( hh ), f = hh - ks, an = atan( rr.x, rr.y ), ad = max( 6., floor( ks * 4.6 + .5 ) ), tt = ( an / 6.2831853 + .5 ) * ad + ks * .37, ti = mod( floor( tt ), ad ), tf = fract( tt ), en = 6.2831853 * max( e, .6 ) / ad;
      al = 1.; kr = fract( sin( ks * 127.1 + ti * 311.7 ) * 43758.5453 ); der = min( min( f, 1. - f ) * .82, min( tf, 1. - tf ) * en ); if( e > R0 - .5 ){ der = min( abs( e - R0 + .5 ), R0 - e ); kr = .9; }
      bant = float( ks == 7. || ks == 8. || ks == floor( R0 / .82 ) - 3. || ( R0 > 20. && ks == 16. ) ); float kol = abs( fract( an / .7853982 ) - .5 ) * 2.; bant = max( bant, step( e / 5.6, .32 + .68 * pow( kol, 1.6 ) ) ); g3 = step( .8, kr ) * .55 + step( R0 - .5, e ); }
    else { bool yx = abs( rr.x ) > abs( rr.y ); float il = yx ? abs( rr.x ) : abs( rr.y ), yy = yx ? rr.y : rr.x, sr = floor( il / .82 ), qq = ( yy + mod( sr, 2. ) * .5 ) / .94, f1 = fract( il / .82 ), f2 = fract( qq );
      der = min( min( f1, 1. - f1 ) * .82, min( f2, 1. - f2 ) * .94 ); kr = fract( sin( sr * 91.7 + floor( qq ) * 37.3 ) * 43758.5 ); bant = step( abs( abs( yy ) - 3.75 ), .32 ); al = step( abs( yy ), 4. ) * step( e, 25. ); g3 = step( .8, kr ) * .5; }
    if( al > .5 ){ vec3 cc = mix( mix( uA[ i ], uC[ i ], min( g3, 1. ) ), uB[ i ], bant * .92 ) * ( .80 + .10 * floor( kr * 4. ) ); cc *= .8 + .2 * karo( p, 2 ); c = der < .035 ? cc * .52 : der < .08 ? cc * 1.14 : cc; }
    break; }
  float ey = 1. - vN.y; if( ey > .10 ){ float k = vN.z < - .12 ? .70 : vN.x * - 1. > .1 ? .84 : 1.05; c *= mix( 1., k, smoothstep( .10, .2, ey ) ); }
  if( uLav > .5 ){ float lv = smoothstep( .10, .42, uLav > 2.5 ? ( z0.g - z0.r ) * 1.4 - .1 : uLav > 1.5 ? min( z0.r * 1.5, z0.b ) - z0.g : z0.r - z0.b ); if( lv > .5 ) c = ( uLav > 2.5 ? vec3( .08, .9, .8 ) : uLav > 1.5 ? vec3( .52, .16, 1. ) : vec3( 1., .30, .055 ) ) * ( 1. + .25 * step( .5, fract( uTime * .7 + h1( p / 5. ) ) ) ); }
  vec3 il = vec3( 0. ); if( uIGece > .02 ) for( int i = 0; i < 8; i ++ ){ if( i >= uLambaN ) break; float u = length( uLamba[ i ].xyz - vY ), w = uLamba[ i ].w; if( u < w ){ float k = floor( ( 1. - u / w ) * 7. + .5 * mod( p.x + p.y, 2. ) ) / 7.; il += uLambaR[ i ] * k * k; } }
  gl_FragColor = vec4( c * uIGun + c * il * uIGece, 1. );
}`
  });
  m.$mask = mask;
  m.name = "Zemin2D|" + id;
  return m;
};

/* ---------- son geçiş: kontur, renk basamağı ---------- */
const SON = new T.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false,
  uniforms: { t: { value: null }, d: { value: null }, poz: { value: 1.75 }, por: { value: 0 } },
  vertexShader: "void main(){ gl_Position = vec4( position.xy, 0., 1. ); }",
  fragmentShader: `precision highp float; uniform highp sampler2D t, d; uniform float poz, por;
float der( ivec2 p ){ return texelFetch( d, clamp( p, ivec2( 0 ), textureSize( d, 0 ) - 1 ), 0 ).r * 250.; }
vec4 al( ivec2 p ){ return texelFetch( t, clamp( p, ivec2( 0 ), textureSize( t, 0 ) - 1 ), 0 ); }
${TON}void main(){
  ivec2 p = ivec2( gl_FragCoord.xy ); vec4 k = al( p ); float z = der( p ); vec3 c = k.rgb; float kon = 1.;
  for( int i = 0; i < 4; i ++ ){ ivec2 y = i == 0 ? ivec2( 1, 0 ) : i == 1 ? ivec2( - 1, 0 ) : i == 2 ? ivec2( 0, 1 ) : ivec2( 0, - 1 ); vec4 n = al( p + y ); float zn = der( p + y ); bool fig = n.a < .75 && n.a > .3, ben = k.a < .75 && k.a > .3;
    if( fig && ! ben && z - zn > .06 ){ c = n.rgb * .18; kon = 0.; break; }
    if( z - zn > ( fig && ben ? .22 : .60 ) ){ c = mix( c, n.rgb, .5 ) * .42; kon = 0.; } }
  if( por > .5 && kon > .5 && texelFetch( d, p, 0 ).r > .9999 ){ gl_FragColor = vec4( 0. ); return; }
  c = ton( c, poz );
  gl_FragColor = vec4( c, 1. );
}` });
const kare = new T.Mesh(new T.PlaneGeometry(2, 2), SON), sahne = new T.Scene(), kk = new T.Camera();
kare.frustumCulled = false; sahne.add(kare);
const GECE = new T.Vector3(.40, .48, .86), GUNDUZ = new T.Vector3(1, 1, 1);
globalThis.$son = (r, hedef) => {
  if (G.rt !== hedef || hedef.width !== G.w || hedef.height !== G.h) { G.rt = hedef; if (hedef.width !== G.w || hedef.height !== G.h) { hedef.setSize(G.w, G.h); r.setRenderTarget(hedef); r.render(R.scene, cam); } }
  const gun = Math.min(1, Math.max(0, (D.gun.value - .15) / .6)); const gy = gun * gun * (3 - 2 * gun); O.uIGun.value.copy(GECE).lerp(GUNDUZ, gy); O.uIGece.value = (1 - gy) * 1.15;
  SON.uniforms.t.value = hedef.texture; SON.uniforms.d.value = hedef.depthTexture;
  const o = r.autoClear; r.autoClear = false; r.setRenderTarget(null); r.render(sahne, kk); r.autoClear = o;
  return true;
};

/* ---------- konuşanın piksel portresi ---------- */
const PB = 84, pkam = new T.OrthographicCamera(-.4, .4, .4, -.4, .2, 2.6), ptampon = new Uint8Array(PB * PB * 4), pv = new T.Vector3(), pf = new T.Vector3(), pu = new T.Vector3();
let prt = null, prt2 = null;
const portre = (v, tuval) => {
  const r = R.cizer(); if (!r || !v || U.$dead(v)) return false;
  prt ??= new T.WebGLRenderTarget(PB, PB, { type: T.HalfFloatType, depthTexture: new T.DepthTexture(PB, PB, T.UnsignedIntType) });
  prt2 ??= new T.WebGLRenderTarget(PB, PB, { depthBuffer: false });
  const kokO = v.gameObject.$o; kokO.updateMatrixWorld(true);
  const e = kokO.matrixWorld.elements, bas = basBul(kokO), k = v.scale;
  pf.set(e[8], e[9], e[10]).normalize(); pu.set(e[4], e[5], e[6]).normalize();
  if (bas) bas.getWorldPosition(pv).addScaledVector(pu, .10 * k); else pv.set(e[12], e[13], e[14]).addScaledVector(pu, v.Height * .72);
  const y = (bas ? .37 : Math.max(.45, v.Height * .42)) * (bas ? k : 1);
  pkam.left = pkam.bottom = -y; pkam.right = pkam.top = y; pkam.near = .1; pkam.far = 3 + y * 2; pkam.updateProjectionMatrix();
  pf.applyAxisAngle(pu, -.38); pkam.up.copy(pu); pkam.position.copy(pv).addScaledVector(pf, 1.2 + y); pkam.lookAt(pv); pkam.updateMatrixWorld(true);
  const w = O.uIBen.value.w, c = O.uIKes.value.x, hedef = r.getRenderTarget(), renk = r.getClearColor(new T.Color()), al = r.getClearAlpha(), arka = R.scene.background, oto = r.autoClear;
  O.uIBen.value.w = 0; O.uIKes.value.x = 0; r.autoClear = true; r.setClearColor(0, 0); R.scene.background = null;
  const gizli = []; for (const x of R.scene.children) if (x.visible && (x === golge || x.isPoints || x.material?.isShaderMaterial)) { x.visible = false; gizli.push(x); }
  r.setRenderTarget(prt); r.clear(); r.render(R.scene, pkam);
  for (const x of gizli) x.visible = true;
  SON.uniforms.t.value = prt.texture; SON.uniforms.d.value = prt.depthTexture; SON.uniforms.por.value = 1;
  r.setRenderTarget(prt2); r.clear(); r.render(sahne, kk);
  r.readRenderTargetPixels(prt2, 0, 0, PB, PB, ptampon);
  SON.uniforms.por.value = 0; O.uIBen.value.w = w; O.uIKes.value.x = c; R.scene.background = arka; r.setClearColor(renk, al); r.autoClear = oto; r.setRenderTarget(hedef);
  tuval.width = tuval.height = PB;
  const g = tuval.getContext("2d"), im = g.createImageData(PB, PB);
  for (let s = 0; s < PB; s++) im.data.set(ptampon.subarray((PB - 1 - s) * PB * 4, (PB - s) * PB * 4), s * PB * 4);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 0 ? 255 : 0;
  g.putImageData(im, 0, 0);
  return true;
};
let pel = null, pson = "";
R.hooks.push(() => {
  const o = window.eldoria.root;
  if (!o?.Session?.InWorld || !sahnede()) { pson = ""; return; }
  const kutu = kok.querySelector(".sine-kutu"); if (!kutu) return;
  const ad = kutu.querySelector(".sine-ad")?.textContent ?? "", an = kutu.className + ad;
  if (an === pson) return;
  pson = an;
  if (!pel?.isConnected) { pel = Object.assign(document.createElement("canvas"), { className: "portre" }); kutu.prepend(pel); }
  const W = o.world, ben = W.Find(o.Session.Latest.SelfId), f = o.rig.$sf ?? o.rig.Focus; let v = null;
  if (/s-ben/.test(kutu.className)) v = ben;
  else if (/s-soz/.test(kutu.className)) { let en = 1.1; for (const x of W.live.Values) { if (x === ben) continue; const p = x.transform.position, d = Math.hypot(p.x - f.x, p.z - f.z); if (d < en) en = d, v = x; } }
  let tamam = false; try { tamam = !!v && portre(v, pel); } catch (h) { console.warn("portre", h); }
  pel.style.display = tamam ? "" : "none";
});
G.portre = portre;
/* köylüyle konuşurken de aynı portre, pencerenin üst köşesinde */
let nel = null, nkim = "";
R.hooks.push(() => {
  const o = window.eldoria.root, P2 = o?.Panels, ac = !!(o?.Session?.InWorld && P2?.Open && P2.kind === "npc" && !sahnede());
  if (!ac) { if (nkim) nkim = "", nel && (nel.style.display = "none"); return; }
  const cer = P2.body?.el?.parentElement, ev = cer?.parentElement; if (!ev) return;
  const ust = cer.getBoundingClientRect().top;
  if (ust < 150 || U.Screen.width > U.Screen.height) { if (nel) nel.style.display = "none"; nkim = ""; return; }
  const W = o.world, p = o.Session.SelfPos; let v = null, en = 7, no = "";
  for (const x of W.Views.a) if (x.Snap.Kind === 2) { const d = Math.hypot(x.Pos.X - p.X, x.Pos.Z - p.Z); if (d < en) en = d, v = W.Find(x.Snap.Id), no = "n" + x.Snap.Id; }
  if (!v) return;
  if (!nel?.isConnected) { nel = Object.assign(document.createElement("canvas"), { className: "portre portre-npc" }); document.body.append(nel); nkim = ""; }
  nel.style.top = ust - 100 + "px";
  if (nkim === no) return;
  nkim = no;
  let t = false; try { t = portre(v, nel); } catch (h) { console.warn("portre", h); }
  nel.style.display = t ? "" : "none";
});

/* ---------- öğretici: kamera artık dönmüyor ---------- */
E.Tips.order = E.Tips.order.filter((x) => x !== "look");

/* ---------- giriş ekranında sürüm yazısı ---------- */
const eskiYap = E.FrontScreens.prototype.Build;
E.FrontScreens.prototype.Build = function (...a) {
  const r = eskiYap.apply(this, a);
  for (const x of document.querySelectorAll(".front *")) if (!x.children.length && /^Sürüm \d/.test(x.textContent)) x.textContent = "2D " + x.textContent.toLowerCase().replace("sürüm", "sürüm");
  return r;
};
