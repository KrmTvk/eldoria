// ELDORIA 3.1.0 Taçkent, 3.2.0 Noxar: iki başkent de kendi haritası. Kale, Oyuncu Pazarı, ustalar, lonca ve görev merkezi, depo, ışınlanma noktası.
//   Planlar bolge_plan.js'te (gorsel/kent_plan.py, gorsel/noxar_plan.py); eski köşeler ana haritada sınır kalesi olarak durur. Güney kapıları krallığın ilk bölgesine açılır.
import { yontem, sar, V, olay, Btn, oyun } from "./yenilikler.js";
import { DEFTER } from "./yasam.js";
import { KENT_UZAK, KENT_PLAN, kroki, krokiAna } from "./sehir.js";
import { KENTLER, KAPILAR, KANCA, diyar, adlariDiz } from "./diyar.js";
import { VALTHERIA } from "./valtheria.js";
import { DRAKONIA } from "./drakonia.js";
import { Yer } from "./yer_motoru.js";
import { KRALLIK } from "./krallik.js";
import { bolumGorevleri } from "./gorev.js";
const { U, E, assets } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const UZAK = 2492; // eski köşesinden bu kadar metre dışarıda
const { R } = window.eldoria, T = R.THREE;

/* ================================================================ İki başkent. Kişiler ve yerler krokide: [x, z, baktığı yön] */
const KENT = {
  1: {
    k: "ice", id: "tackent", ad: "Taçkent", no: undefined, alt: "Valtheria'nın başkenti · güvenli bölge", gecit: [28, 70], bekle: [28, 64], ilk: VALTHERIA, isaret: "tk",
    kisi: {
      hukumdar: [0, -50.5, 0], officer: [8.2, 80, 270], trainer: [-63.5, -39.5, 58], merchant: [30.8, -8.8, 330], smith: [-44, -9.2, 0], zirhci: [-46.6, 12, 180],
      healer: [-36.4, 41.4, 135.7], bilge: [-67.2, 5.4, 80], depocu: [37.2, 42.2, 224], bakici: [-22, 60.6, 90],
      demirci: [-57.8, 0.6, 90], simyaci: [-63.6, 13, 110], loncaci: [38.4, -42, 316], gorevci: [-36.8, -41.4, 42], seyis: [-28.4, 69, 40],
    },
    yeni: {
      demirci: ["Haldor", "Demirci", "npc_smith", "smith", ["Örs susarsa krallık da susar.", "Artı bir kolay. Artı dokuzu herkese dövmem."]],
      simyaci: ["Selvar", "Simyacı", "mage", "simyaci", ["Kurşundan altın çıkmaz. Ottan can çıkar.", "Şişeyi çalkalama. Gerçekten çalkalama."]],
      loncaci: ["Aldwin", "Lonca Kâhyası", "npc_kral", "loncaci", ["Tek kılıç kırılır, demet kırılmaz.", "Salonun kapısı her sancağa açık."]],
      gorevci: ["Edwyn", "Görev Kâtibi", "npc_merchant", "gorevci", ["Pano dolu, zaman az. Hangisini alıyorsun?", "Taçkent'te iş hiç bitmez."]],
      seyis: ["Barnaby", "Seyis", "npc_trainer", "seyis", ["Ata bağırma, seni zaten duyuyor.", "Uzun yol, tok at ister."]],
    },
    kale: "Sınır Kalesi", sinirci: { name: "Yüzbaşı Darran", title: "Sınır Kalesi", lines: ["Taçkent'te rahat uyuyorlarsa sebebi bu surlar.", "Üç taş da görüş mesafesinde. Onların da."] },
    /* Kentin içindeki yerler: adı haritanın altında yazar; dokununca oraya yürünür */
    yer: [
      ["Kraliyet Kalesi", 0, -50, 15, "Kral Aldric"], ["Oyuncu Pazarı", 55, 2, 26, "Tezgâhlar"], ["Zanaat Mahallesi", -55, 2, 26, "Demirci, simyacı, ustalar"], ["Lonca Merkezi", 40, -44, 13, "Aldwin"], ["Görev Merkezi", -36, -41, 12, "Edwyn"],
      ["Depo", 37, 42, 11, "Tobin"], ["Şifahane", -36, 42, 11, "Elowen"], ["Işınlanma Noktası", 28, 68, 11, "Geçit"], ["Ahır", -28, 67, 10, "Barnaby"], ["Eğitim Alanı", -68, -41, 13, "Rowan"], ["Güney Kapısı", 0, 90, 12, "Yeşilova yolu"],
    ],
  },
  /* 3.2.0: Noxar. diyar() ikinci kentte 0 döner */
  2: {
    k: "shadow", id: "noxar", ad: "Noxar", no: 0, alt: "Drakonia'nın karanlık başkenti · güvenli bölge", gecit: [-28, 70], bekle: [-28, 64], ilk: DRAKONIA, isaret: "tn",
    kisi: {
      hukumdar: [0, -50.5, 0], officer: [-8.2, 80, 90], trainer: [63.5, -39.5, 302], merchant: [-30.8, -8.8, 30], smith: [44, -9.2, 0], zirhci: [46.6, 12, 180],
      healer: [37.8, 42.8, 224.3], bilge: [67.2, 5.4, 280], depocu: [-38.8, 43.8, 136], bakici: [22, 60.6, 270],
      demirci: [57.8, 0.6, 270], simyaci: [63.6, 13, 250], loncaci: [-40, -43.7, 44], gorevci: [38, -42.8, 318], seyis: [28.4, 69, 320],
    },
    yeni: {
      demirci: ["Vorgan", "Demirci", "npc_smith", "smith", ["Kızgın demir yalan söylemez. İnsan söyler.", "Artı dokuzu bir kez dövdüm. Elim hâlâ titriyor."]],
      simyaci: ["Morwen", "Simyacı", "shaman_k", "simyaci", ["Zehirle ilacın arasında bir damla fark var.", "Kokusunu alma. Önce ben alayım."]],
      loncaci: ["Kadmar", "Lonca Kâhyası", "npc_merchant", "loncaci", ["Yeminini bozanın adı duvardan silinir. Kendisi de.", "Salon herkese açık. Çıkışı herkese değil."]],
      gorevci: ["Sarn", "Görev Komutanı", "soldier", "gorevci", ["Emir yazılıysa sorma, yap.", "Panodaki her kâğıt bir borçtur."]],
      seyis: ["Korvin", "Seyis", "npc_trainer", "seyis", ["Gece koşan at, gündüz koşandan ucuzdur. Sebebini sorma.", "Isırırsa seni sevmiş demektir."]],
    },
    kale: "Gece Kalesi", sinirci: { name: "Yüzbaşı Selene", title: "Gece Kalesi", lines: ["Noxar'ın uykusu bu surların arkasında başlar.", "Karşıdaki ışığı görüyor musun? O da bizi görüyor."] },
    yer: [
      ["Karanlık Kale", 0, -50, 15, "Hükümdar Velmora"], ["Oyuncu Pazarı", -55, 2, 26, "Tezgâhlar"], ["Ustalar Meydanı", 55, 2, 26, "Demirci, simyacı, ustalar"], ["Lonca Merkezi", -41, -45, 13, "Kadmar"], ["Görev Komutanlığı", 37, -42, 12, "Sarn"],
      ["Depo", -38, 43, 11, "Grim"], ["Ruh Evi", 37, 42, 11, "Isra"], ["Işınlanma Noktası", -28, 68, 11, "Geçit"], ["Ahır", 28, 67, 10, "Korvin"], ["Eğitim Alanı", 68, -41, 13, "Kael"], ["Güney Kapısı", 0, 90, 12, "Karaçalık yolu"],
    ],
  },
};
export const YERLER = KENT[1].yer;
const IC = new Set([...KENT[1].yer, ...KENT[2].yer].map((y) => y[0]));

/* ================================================================ Noxar'ın yapıları: aynı ölçü, kara taş, mor kiremit, mor ve kor rengi camlar.
   Ayrı dosya inmez; model gelince renk hücreleri değiştirilmiş bir eşi kurulur (köşeler ortaktır). */
const KARA = "ev_a ev_b ev_c lonca_konagi gorev_evi depo_bina simyahane silahhane pazar_hali oyuncu_tezgahi ahir gorev_panosu well obelisk".split(" "), KORLU = ["obelisk"];
/* [sütun, satır] -> [sütun, satır]: kiremit, sıva, taş, ahşap, kumaş; ışıyan parçalar ayrı */
const HUCRE = { "0,6": [4, 5], "8,5": [3, 2], "14,1": [2, 2], "0,3": [8, 1], "14,5": [14, 0], "9,5": [6, 1], "10,5": [4, 5], "11,5": [14, 2], "4,5": [14, 2], "13,0": [10, 0] };
const ISIK = { "13,2": [11, 3], "13,3": [4, 5], "10,2": [10, 3], "2,5": [0, 4] }, KOR_ISIK = { "13,3": [9, 5] };
const KOR_CAM = /^(ev_b|depo|ahir|silahhane|lonca)/;
const esAd = (m, e) => (m.endsWith("_u") ? m.slice(0, -2) + e + "_u" : m + e);
const esKopya = (m, ek, taban, isik) => {
  const a = assets.models[m];
  if (!a) return;
  const parts = a.parts.map((p) => {
    const g = new T.BufferGeometry(), e = p.geometry;
    for (const k in e.attributes) g.setAttribute(k, e.attributes[k]);
    g.setIndex(e.index);
    for (const q of e.groups) g.addGroup(q.start, q.count, q.materialIndex);
    (g.boundingBox = e.boundingBox), (g.boundingSphere = e.boundingSphere);
    const uv = e.attributes.uv, n = new Float32Array(uv.count * 2), H = p.glow ? isik : taban;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i) * 16, v = uv.getY(i) * 8, c = Math.floor(u), r = Math.floor(v);
      let y = H[c + "," + r];
      if (p.glow && y && c === 13 && r === 2 && KOR_CAM.test(m)) y = [10, 3];
      (n[2 * i] = (y ? y[0] + u - c : u) / 16), (n[2 * i + 1] = (y ? y[1] + v - r : v) / 8);
    }
    g.setAttribute("uv", new T.BufferAttribute(n, 2));
    return { ...p, geometry: g };
  });
  assets.models[esAd(m, ek)] = Object.assign(assets.models[esAd(m, ek)] ?? {}, a, { parts });
};
const esler = (m) => { const s = m.replace(/_u$/, ""); if (KARA.includes(s)) esKopya(m, "_k", s === "obelisk" ? {} : HUCRE, ISIK); if (KORLU.includes(s)) esKopya(m, "_r", {}, KOR_ISIK); };
const karaKur = () => {
  for (const s of KARA) for (const m of [s, s + "_u"]) if (assets.models[m]) esler(m);
  const koy = window.eldoria.modelKoy;
  if (!koy || koy.$kara) return;
  window.eldoria.modelKoy = async (m, b) => { const y = await koy(m, b); esler(m); return y; };
  window.eldoria.modelKoy.$kara = true;
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  karaKur();
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const z = oku("zone"), koy = oku("npcs");
  for (const [l, e] of [[KARA, "_k"], [KORLU, "_r"]]) for (const m of l) {
    if (z.colliders[m]) z.colliders[m + e] = z.colliders[m];
    if (z.solid?.includes?.(m) && !z.solid.includes(m + e)) z.solid.push(m + e);
  }
  for (const f of [1, 2]) {
    const K = KENT[f], k = K.k;
    /* ---- Eski köşe: sınır kalesi. Tezgâhlar ve başkentin insanları gider, sınır birliği kalır */
    const [ex, ez] = krokiAna(f, 0, 0), eski = z.safe.find((s) => s.f === f), son = new RegExp("_" + k + "$"), eskiAd = z.regions.filter((r) => Math.hypot(r.x - ex, r.z - ez) < 1).map((r) => r.name);
    z.props = z.props.filter((p) => Math.hypot(p.x - ex, p.z - ez) > 40 || !/^(tezgah_|dummy|saksi|bank|bayrak_ip)/.test(p.m));
    z.npcs = z.npcs.filter((n) => !son.test(n.id));
    for (const [id, x, y, yaw] of [["merchant_yol", 11, 2, 270], ["smith_yol", -14, 8, 100], ["healer_yol", -13, -9, 55], ["sinirci_" + k, 4.4, 14, 205]]) { const [X, Z] = krokiAna(f, x, y); z.npcs.push({ id, x: +X.toFixed(2), z: +Z.toFixed(2), yaw: (yaw + f * 120) % 360 }); }
    /* ---- Yeni başkent */
    KENT_UZAK[f] = UZAK;
    const [cx, cz] = kroki(f, 0, 0), a = (f * 120 * Math.PI) / 180, A = Math.cos(a), B = Math.sin(a);
    const acik = (x, y) => { const X = x * A - y * B, Y = x * B + y * A; return Y > 0 && Math.abs(X) < 4.6 ? 101 : 95; }; // güney kapısı krokide +z
    const b = new Yer(K.id, cx, cz, acik);
    KENT_PLAN[f] = b.plan;
    KENTLER.push({ f, id: K.id, ad: K.ad, x: cx, z: cz, b, no: K.no, no_: true, gecit: kroki(f, ...K.gecit) });
    for (const [m, x, y, yaw, s, pal] of b.plan.esya) { const [X, Z] = kroki(f, x, y); z.props.push({ m, x: +X.toFixed(2), z: +Z.toFixed(2), r: (yaw + f * 120) % 360, s, f: pal }); }
    for (const [on, [name, title, model, role, lines]] of Object.entries(K.yeni)) koy.push({ ...koy.find((n) => n.id === "smith_" + k), ...(role === "smith" ? {} : { shop: undefined }), id: `${on}_${k}`, name, title, model, role, lines });
    koy.push({ ...koy.find((n) => n.id === "officer_" + k), id: "sinirci_" + k, ...K.sinirci });
    for (const [id, [x, y, yaw]] of Object.entries(K.kisi)) { const [X, Z] = kroki(f, x, y); z.npcs.push({ id: `${id}_${k}`, x: +X.toFixed(2), z: +Z.toFixed(2), yaw: +((yaw + f * 120) % 360).toFixed(1) }); }
    /* Güvenli bölge: ilk kayıt başkenttir (Home), eski kale ikinci sırada durur */
    z.safe.push({ ...eski, r: 33 });
    const [sx, sz] = kroki(f, 0, 17);
    Object.assign(eski, { x: +cx.toFixed(2), z: +cz.toFixed(2), r: 103, sx: +sx.toFixed(2), sz: +sz.toFixed(2), yaw: (180 + f * 120) % 360 });
    z.regions.unshift(...K.yer.map(([name, x, y, r]) => { const [X, Z] = kroki(f, x, y); return { name, x: +X.toFixed(2), z: +Z.toFixed(2), r }; }));
    z.regions.push({ name: K.ad, x: +cx.toFixed(2), z: +cz.toFixed(2), r: 112 });
    /* Sarayın ve Eğitim Alanı'nın eski köşedeki adları kalkar; köşenin adı artık kalenin adıdır */
    z.regions = z.regions.filter((r) => !(Math.hypot(r.x - ex, r.z - ez) < 36 && (r.name === KRALLIK[k].saray || r.name === "Eğitim Alanı")));
    for (const r of z.regions) if (r.name !== K.ad ? eskiAd.includes(r.name) && Math.hypot(r.x - ex, r.z - ez) < 1 : Math.hypot(r.x - ex, r.z - ez) < 1) r.name = K.kale;
    /* Güney kapısı <-> krallığın ilk bölgesi */
    const [gx, gz] = kroki(f, 0, 98.6);
    KAPILAR.push({ x: gx, z: gz, g: { d: K.ilk[0] } });
  }
  yaz("zone", z);
  yaz("npcs", koy);
  /* Defter: yeni yaratıklar en sona, eski kayıtların sayıları kaymasın */
  for (const l of [VALTHERIA, DRAKONIA]) for (const d of l) for (const m of [...d.canavar, d.dev]) if (!DEFTER.includes(m[0])) DEFTER.push(m[0]);
};

/* ================================================================ Gidiş geliş */
yontem(E.World, "EvineGonder", function (eski, p, nereden) {
  if (nereden !== "g" || !KENT_UZAK[p.Side]) return eski(p);
  const [x, z] = kroki(p.Side, 0, 90); // ilk bölgeden gelen güney kapısından girer
  this.Isinla(p, x, z, (180 + p.Side * 120) % 360);
});
/* Eski kayıt: eski köşede kalan kahraman yeni başkentte uyanır. Hikâye bölgelere göre yeniden yazıldı: seviyesinin altında kalan bölümler yaşanmış sayılır */
const BOLUM_SV = [1, 20, 35, 50, 65, 80, 101];
const hikayeTasi = (c) => {
  let hb = 0;
  for (let b = 1; b <= 6 && c.Level >= BOLUM_SV[b]; b++) {
    for (const id of bolumGorevleri(c.Faction.Id, b)) c.Completed.Add(id), c.Quests.Remove(id);
    hb |= 1 << (b - 1);
  }
  c.Ek.hb = hb | 1;
};
yontem(E.World, "AddPlayer", function (eski, c) {
  const K = KENT[c.Faction.Index], yeni = K && !c.Ek[K.isaret], once = yeni && (c.PlaySeconds > 60 || c.Level > 1);
  if (once) hikayeTasi(c);
  const p = eski(c);
  if (!yeni) return p;
  c.Ek[K.isaret] = 1;
  if (!once) return p;
  if (diyar(p.Pos) === null) { const ev = this.Zone.Home(p.Side); (p.Pos = ev.Spawn.$c()), (p.Yaw = ev.SpawnYaw); }
  p.$kentHaber = this.Time + 3;
  return p;
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.$kentHaber && this.Time > p.$kentHaber && !p.$tasiHaber) (p.$kentHaber = 0), this.Emit(olay({ T: "tkt", OnlyFor: p.Id }));
});
sar(E.RoomHost, "Must", (eski, t) => t === "tkt" || eski(t));

/* ================================================================ Yeni görevliler */
const ACAR = { simyaci: "simya", loncaci: "lonca", gorevci: "rehber", seyis: "binek" };
yontem(E.Panels, "OpenNpc", function (eski, n) {
  const p = ACAR[n?.Role];
  if (!p) return eski(n);
  this.npc = n;
  oyun().StopRoute();
  this.Begin(p);
});
yontem(E.Hud, "Banner", function (eski, ad, ...a) {
  if (!IC.has(ad)) eski(ad, ...a);
});
sar(E.Hud, "RegionNote", (eski, veri, ad) => {
  for (const f of [1, 2]) if (ad === KENT[f].ad) return KENT[f].alt; else if (ad === KENT[f].kale) return "Kanlı Sınır'ın güvenli kapısı";
  return KENT[oyun()?.Session?.Self?.Faction.Index ?? 1]?.yer.find((y) => y[0] === ad)?.[4] ?? eski(veri, ad);
});

/* ================================================================ Kent haritası: sarayın kuzeyde durduğu çizim */
KANCA.kent = function (k) {
  this.nextMap = U.Time.unscaledTime + 1;
  this.title.text = "Harita";
  this.note.text = k.ad;
  const h = el("div", "diyar-harita kent"), res = el("div", "kent-res"), Y = 112, s = this.s;
  res.style.backgroundImage = `url("${assets.urls["Textures/diyar_" + k.id]}")`;
  res.style.transform = `rotate(${180 - k.f * 120}deg)`;
  h.append(res);
  const nokta = (x, z, c, yazi, alt) => {
    const n = el("div", "diyar-nokta " + c);
    n.style.left = ((Y - x) / (2 * Y)) * 100 + "%";
    n.style.top = ((z + Y) / (2 * Y)) * 100 + "%";
    if (yazi) n.append(el("span", "", yazi, ...(alt ? [el("i", "", alt)] : [])));
    if (yazi) n.addEventListener("click", () => { const o = oyun(), [X, Z] = kroki(k.f, x, z); this.Close(); o.StopRoute(); o.WalkTo(V(X, Z), null); });
    h.append(n);
  };
  for (const [ad, x, z, , alt] of KENT[k.f].yer) nokta(x, z, "kamp", ad, alt);
  const a = (k.f * 120 * Math.PI) / 180, dx = s.SelfPos.X - k.x, dz = s.SelfPos.Z - k.z;
  nokta(dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a), "ben", "");
  this.body.el.append(h);
  adlariDiz(h);
  this.foot.Add(Btn("Işınlanma noktası", "btn primary", () => { const o = oyun(), [X, Z] = kroki(k.f, ...KENT[k.f].bekle); this.Close(); o.StopRoute(); o.WalkTo(V(X, Z), null); }));
};
