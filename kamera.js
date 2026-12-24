// ELDORIA 1.19.0: kameranın önü açık kalır. Kamerayla kahraman arasına giren geçit, bayrak, tezgâh, iri yaratık
// ve oyuncular seyrelir; arkalarında kalan kahraman her zaman görünür.
const { E, R, assets } = window.eldoria;
const T = R.THREE;

/** Kahramanın kamera uzayındaki yeri; w: açılan boşluğun yarıçapı (0: kapalı) */
export const uBen = { value: new T.Vector4(0, 0, -8, 0) };
/** Kesmenin kapalı olması gereken anlar (sinema) ve yere özel yarıçap */
export const ayar = { kapali: null, genis: null };
const KES_V = (s) => s.replace("void main() {", "varying vec3 vKes;\nvoid main() {").replace("#include <project_vertex>", "#include <project_vertex>\nvKes = mvPosition.xyz;");
const KES_F = (s, uc) => s.replace("void main() {", `varying vec3 vKes; uniform vec4 uBen;
void main() {
{ float kt = dot( vKes, uBen.xyz ) / dot( uBen.xyz, uBen.xyz ), ku = length( vKes - uBen.xyz * clamp( kt, 0., 1. ) ), kw = uBen.w * mix( .55, 1., clamp( kt, 0., 1. ) );
if( kt < ${uc} && kw > 0. ){ float ka = ( 1. - smoothstep( kw * .7, kw, ku ) ) * smoothstep( ${uc}, ${uc} - .1, kt ); if( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) < ka * .93 ) discard; } }`);
const ekle = (s, uc) => {
  if (s.uniforms.uBen) return;
  s.uniforms.uBen = uBen;
  s.vertexShader = KES_V(s.vertexShader);
  s.fragmentShader = KES_F(s.fragmentShader, uc);
};
const kesikler = new Map();
/** Malzemenin, önü kapatınca seyrelen kopyası */
export const kesik = (m) => {
  if (kesikler.has(m)) return kesikler.get(m);
  const c = m.clone();
  c.onBeforeCompile = (s, r) => (m.onBeforeCompile(s, r), ekle(s, ".9"));
  c.customProgramCacheKey = () => m.customProgramCacheKey() + "|kesik";
  kesikler.set(m, c);
  return c;
};
/** Yalnız iskeletli (canlı) çizimlerde keser; aynı malzemeyi kullanan duvar ve zemin eski hızında kalır */
export const canliKes = (m) => {
  if (!m || m.$canli) return m;
  m.$canli = true;
  const eski = m.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    eski.call(this, s, r);
    if (s.skinning) ekle(s, ".8");
  };
  return m;
};
const malzemeAl = assets.material;
assets.material = (ad) => {
  const t = malzemeAl(ad);
  if (t?.$m && (t.kind === "Palette" || t.kind === "Glow")) canliKes(t.$m);
  return t;
};

/* Süs eşyası: içinden geçilebilen ya da kameranın girebildiği yüksek şeyler */
const ARA = /^(tapinak|ejder_taht|muhur_halka|lanetli_agac|kara_kule|degirmen|bayrak_ip|banner_|gecit|tezgah_|tent|kece_cadir|torch|fener|cart|column|arch|statue|obelisk|gok_sutun|kule_|big_mushroom|palmiye|kumtasi|bazalt|dikit|ag$|ag_|koza|ribs|skull|gate_post|sancak_diregi|vinc|davul|kitaplik|lava_rock|ice_spike|crystal|rock_|barricade|palisade|mancinik|pervaz|brazier|cesme|kiraz|kapi_|monument|el_duvari|hazine)/;
/* Seyrelen anıt, heykel ve sütunlar kamerayı da durdurmaz: yanından geçerken görüntü kahramanın ensesine yapışmaz */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const z = JSON.parse(metin["Data/zone"]);
  z.solid = z.solid.filter((m) => !/^(monument|statue|obelisk|column|arch)$/.test(m));
  metin["Data/zone"] = JSON.stringify(z);
};
const F = R.field, kur = F.build;
F.build = function () {
  kur.call(this);
  for (const [k, t] of this.sets) if (ARA.test(k)) for (const m of [...t.meshes, ...(t.sade ?? [])]) if (!m.material.$yaprak) m.material = kesik(m.material);
};

const v0 = new T.Vector3();
R.hooks.push(() => {
  const o = window.eldoria.root, s = o?.Session, cam = R.kamera?.() ?? R.camera;
  if (!s?.InWorld || !cam?.isCamera || !o.rig || ayar.kapali?.()) return void (uBen.value.w = 0);
  const f = o.rig.Focus; // oyun uzayı: üç boyutlu sahnede x aynalıdır
  v0.set(-f.x, f.y, f.z).applyMatrix4(cam.matrixWorldInverse);
  if (v0.z > -1.2) return void (uBen.value.w = 0);
  uBen.value.set(v0.x, v0.y, v0.z, ayar.genis?.() ?? 1.35);
});
