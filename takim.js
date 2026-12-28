// ELDORIA 1.19.0: kuşanılan silah, başlık ve kostüm karakterin üstünde kendi biçimiyle görünür.
// Parçalar assets/takim içindedir ve ilk gerektiğinde indirilir; o ana kadar karakter kendi silahıyla durur.
const { R, assets, gun } = window.eldoria;
const T = R.THREE;
/* Kademe (nitelik.js, MADEN sırası) → biçim; 0: modelin kendi silahı ve başlığı */
const BICIM = [0, 1, 1, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5, 5, 4, 5, 5];
const SINIF = /^(warrior|zihin|ninja|archer|rune|mage|ejder|shaman)(_k)?$/;
/* Saçı örten başlıklar */
const ORTER = { warrior: "12345", zihin: "12345", ninja: "12345", archer: "12345", rune: "12345", mage: "12345", shaman: "34", ejder: "345" };
const kutu = new Map();
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const coz = (ad, j) => {
  const h = atob(j.b), d = new Uint8Array(h.length);
  for (let i = 0; i < d.length; i++) d[i] = h.charCodeAt(i);
  const b = gun(d), B = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), parca = new Map();
  let o = 0;
  const al = (Tur, n) => {
    const a = new Tur(B, o, n);
    o = (o + n * Tur.BYTES_PER_ELEMENT + 3) & ~3; // her dizi dörde hizalı
    return a;
  };
  for (const [n, v, i] of j.l) {
    const p = al(Int16Array, v * 3), P = new Float32Array(v * 3), g = new T.BufferGeometry();
    for (let q = 0; q < P.length; q++) P[q] = p[q] / 11000;
    g.setAttribute("position", new T.BufferAttribute(P, 3));
    g.setAttribute("uv", new T.BufferAttribute(al(Uint16Array, v * 2), 2, true));
    const ix = al(Uint16Array, i);
    g.setAttribute("normal", new T.BufferAttribute(al(Int8Array, v * 4), 4, true));
    g.setAttribute("color", new T.BufferAttribute(al(Uint8Array, v * 4), 4, true));
    g.setAttribute("skinIndex", new T.BufferAttribute(al(Uint8Array, v * 4), 4));
    g.setAttribute("skinWeight", new T.BufferAttribute(al(Uint8Array, v * 4), 4, true));
    g.setIndex(new T.BufferAttribute(ix, 1));
    parca.set(n, g);
  }
  return { ad, parca, kemik: j.k };
};
/** Bir takım kutusunu indirir; hazırsa kendisini, değilse null verir. */
const kutuAl = (ad, son) => {
  let k = kutu.get(ad);
  if (!k) {
    kutu.set(ad, (k = { hazir: null, son: new Set() }));
    (async () => {
      const u = (x) => window.eldoria.yol("takim/" + ad + x);
      for (let d = 0; ; d++)
        try {
          const r = await fetch(u(".json"));
          if (!r.ok) throw new Error(r.status);
          k.hazir = coz(ad, await r.json());
          break;
        } catch (e) {
          if (d > 3) return void kutu.delete(ad); // internet gelince yeniden denenir
          await bekle(1500 * (d + 1));
        }
      const h = k.hazir;
      k.hazir = null;
      assets.urls[`Insan/takim_${ad}_r`] = u("_r.webp");
      assets.urls[`Insan/takim_${ad}_o`] = u("_o.webp");
      const t = [R.texture(`Insan/takim_${ad}_r`, { flip: false }), R.texture(`Insan/takim_${ad}_o`, { flip: false, srgb: false })];
      for (let i = 0; i < 400 && !t.every((x) => x.image?.complete && x.image.naturalWidth); i++) await bekle(50);
      k.hazir = h;
      for (const f of k.son) f();
      k.son.clear();
    })();
  }
  if (!k.hazir && son) k.son.add(son);
  return k.hazir;
};
export const takimYukle = (ad) => void kutuAl(ad);

/* Aynı sınıfın öteki silahı (nitelik.js, Alt): balta ve çift bıçak kendi kutularında */
const OTEKI = { warrior: "balta", ninja: "cift" };
/** Görünüş yazısından ("z:kumaş:zırh:silah:başlık"; silahın sonundaki b öteki silahtır) takılacak parçaları bulur */
const parcalar = (sinif, gor) => {
  if (!gor?.startsWith("z:")) return [];
  const [, k, , w, m] = gor.split(":"), l = [], b = w?.endsWith("b") && OTEKI[sinif], sb = BICIM[parseInt(w)] || (b ? 1 : 0), mb = m === undefined || m === "" ? 0 : +m === 0 ? -1 : BICIM[+m] ?? 0;
  if (sb) l.push([b || sinif, "s" + sb, "s"]);
  if (mb > 0) l.push([sinif, "m" + mb, "m"]);
  if (/^k\d$/.test(k)) l.push(["kostum", k, "k"]);
  return l;
};
export const giyer = (ad) => SINIF.test(ad);

/**
 * Karakterin üstüne parçaları takar. govde: SkinnedMesh; malzeme(ad): parçanın malzemesi; yeniden: kutu inince çağrılır.
 * Dönen yazı gövdede gizlenecekleri söyler: s silah, m başlık, k pelerin, c saç.
 */
export function giydir(ad, gor, govde, ekler, malzeme, yeniden) {
  const [, sinif, kadin] = SINIF.exec(ad);
  let gizle = "";
  const ist = new Map();
  for (const [kt, p, tur] of parcalar(sinif, gor)) {
    const h = kutuAl(kt, yeniden), g = h?.parca.get(p);
    if (!g) continue;
    gizle += tur;
    if (tur === "m" && ORTER[sinif].includes(p[1])) gizle += "c";
    ist.set(tur, [kt, p, g]);
  }
  for (const [tur, m] of ekler) { const i = ist.get(tur); if (!i || i[0] + i[1] !== m.userData.parca) m.removeFromParent(), ekler.delete(tur); }
  for (const [tur, [kt, p, g]] of ist) {
    let m = ekler.get(tur);
    if (!m) {
      m = new T.SkinnedMesh(tur === "m" && kadin ? kadinBas(g) : g, malzeme("takim_" + kt));
      m.bind(govde.skeleton, govde.bindMatrix);
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.castShadow = tur === "k";
      m.userData.parca = kt + p;
      m.name = "takim";
      govde.parent.add(m);
      ekler.set(tur, m);
    } else m.material = malzeme("takim_" + kt);
  }
  return gizle;
}
/* Kadın başlarında saç daha dolgun: başlık bir parmak geniş oturur */
const kadinBas = (g) => {
  if (g.$kadin) return g.$kadin;
  const k = g.clone(), p = k.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.05, 1.72 + (p.getY(i) - 1.72) * 1.03, 0.012 + (p.getZ(i) - 0.012) * 1.05);
  return (g.$kadin = k);
};
