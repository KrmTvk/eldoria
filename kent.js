// ELDORIA 3.1.0: Taçkent. Valtheria'nın başkenti artık kendi haritası: kraliyet kalesi, Oyuncu Pazarı, zanaat mahallesi, lonca ve görev merkezi, depo, ışınlanma noktası.
//   Plan bolge_plan.js'te (gorsel/kent_plan.py); eski Asteron ana haritada Sınır Kalesi olarak durur. Güney kapısı Yeşilova'ya açılır.
import { yontem, sar, V, olay, Btn, oyun } from "./yenilikler.js";
import { DEFTER } from "./yasam.js";
import { KENT_UZAK, KENT_PLAN, kroki, krokiAna } from "./sehir.js";
import { KENTLER, KAPILAR, KANCA, diyar, adlariDiz } from "./diyar.js";
import { VALTHERIA } from "./valtheria.js";
import { Yer } from "./yer_motoru.js";
import { KRALLIK } from "./krallik.js";
import { bolumGorevleri } from "./gorev.js";
const { U, E, assets } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const UZAK = 2492; // eski köşesinden bu kadar metre dışarıda

/* ================================================================ Kişiler: [x, z, baktığı yön] krokide */
const KISI = {
  hukumdar_ice: [0, -50.5, 0], officer_ice: [8.2, 80, 270], trainer_ice: [-63.5, -39.5, 58], merchant_ice: [32.4, -7.4, 330], smith_ice: [-44, -9.2, 0], zirhci_ice: [-46.6, 12, 180],
  healer_ice: [-36.4, 41.4, 135.7], bilge_ice: [-61.4, 8.6, 70], depocu_ice: [37.2, 42.2, 224], bakici_ice: [-22, 60.6, 90],
  demirci_ice: [-57.8, 0.6, 90], simyaci_ice: [-63.6, 13, 110], loncaci_ice: [38.4, -42, 316], gorevci_ice: [-36.8, -41.4, 42], seyis_ice: [-28.4, 69, 40],
};
const YENI = {
  demirci: ["Haldor", "Demirci", "npc_smith", "smith", ["Örs susarsa krallık da susar.", "Artı bir kolay. Artı dokuzu herkese dövmem."]],
  simyaci: ["Selvar", "Simyacı", "mage", "simyaci", ["Kurşundan altın çıkmaz. Ottan can çıkar.", "Şişeyi çalkalama. Gerçekten çalkalama."]],
  loncaci: ["Aldwin", "Lonca Kâhyası", "npc_kral", "loncaci", ["Tek kılıç kırılır, demet kırılmaz.", "Salonun kapısı her sancağa açık."]],
  gorevci: ["Edwyn", "Görev Kâtibi", "npc_merchant", "gorevci", ["Pano dolu, zaman az. Hangisini alıyorsun?", "Taçkent'te iş hiç bitmez."]],
  seyis: ["Barnaby", "Seyis", "npc_trainer", "seyis", ["Ata bağırma, seni zaten duyuyor.", "Uzun yol, tok at ister."]],
};
/* Kentin içindeki yerler: adı haritanın altında yazar; dokununca oraya yürünür */
export const YERLER = [
  ["Kraliyet Kalesi", 0, -50, 15, "Kral Aldric"], ["Oyuncu Pazarı", 55, 2, 26, "Tezgâhlar"], ["Zanaat Mahallesi", -55, 2, 26, "Demirci, simyacı, ustalar"], ["Lonca Merkezi", 40, -44, 13, "Aldwin"], ["Görev Merkezi", -36, -41, 12, "Edwyn"],
  ["Depo", 37, 42, 11, "Tobin"], ["Şifahane", -36, 42, 11, "Elowen"], ["Işınlanma Noktası", 28, 68, 11, "Geçit"], ["Ahır", -28, 67, 10, "Barnaby"], ["Eğitim Alanı", -68, -41, 13, "Rowan"], ["Güney Kapısı", 0, 90, 12, "Yeşilova yolu"],
];
const IC = new Set(YERLER.map((y) => y[0]));

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const z = oku("zone"), koy = oku("npcs"), f = 1, k = "ice";
  /* ---- Eski köşe: Sınır Kalesi. Tezgâhlar ve başkentin insanları gider, sınır birliği kalır */
  const [ex, ez] = krokiAna(f, 0, 0), eski = z.safe.find((s) => s.f === f);
  z.props = z.props.filter((p) => Math.hypot(p.x - ex, p.z - ez) > 40 || !/^(tezgah_|dummy|saksi|bank|bayrak_ip)/.test(p.m));
  z.npcs = z.npcs.filter((n) => !/_ice$/.test(n.id));
  for (const [id, x, y, yaw] of [["merchant_yol", 11, 2, 270], ["smith_yol", -14, 8, 100], ["healer_yol", -13, -9, 55], ["sinirci_ice", 4.4, 14, 205]]) { const [X, Z] = krokiAna(f, x, y); z.npcs.push({ id, x: +X.toFixed(2), z: +Z.toFixed(2), yaw: (yaw + f * 120) % 360 }); }
  /* ---- Taçkent */
  KENT_UZAK[f] = UZAK;
  const [cx, cz] = kroki(f, 0, 0), acik = (a, b) => { const o = a * 0.8660254 - b * 0.5, yan = a * 0.5 + b * 0.8660254; return o > 0 && Math.abs(yan) < 4.6 ? 101 : 95; }; // güney kapısı krokide +z
  const b = new Yer("tackent", cx, cz, acik);
  KENT_PLAN[f] = b.plan;
  KENTLER.push({ f, id: "tackent", ad: "Taçkent", x: cx, z: cz, b, no: undefined, no_: true, gecit: kroki(f, 28, 70) });
  for (const [m, x, y, yaw, s, pal] of b.plan.esya) { const [X, Z] = kroki(f, x, y); z.props.push({ m, x: +X.toFixed(2), z: +Z.toFixed(2), r: (yaw + f * 120) % 360, s, f: pal }); }
  for (const [on, [name, title, model, role, lines]] of Object.entries(YENI)) koy.push({ ...koy.find((n) => n.id === "smith_" + k), ...(role === "smith" ? {} : { shop: undefined }), id: `${on}_${k}`, name, title, model, role, lines });
  koy.push({ ...koy.find((n) => n.id === "officer_" + k), id: "sinirci_ice", name: "Yüzbaşı Darran", title: "Sınır Kalesi", lines: ["Taçkent'te rahat uyuyorlarsa sebebi bu surlar.", "Üç taş da görüş mesafesinde. Onların da."] });
  for (const [id, [x, y, yaw]] of Object.entries(KISI)) { const [X, Z] = kroki(f, x, y); z.npcs.push({ id, x: +X.toFixed(2), z: +Z.toFixed(2), yaw: +((yaw + f * 120) % 360).toFixed(1) }); }
  /* Güvenli bölge: ilk kayıt başkenttir (Home), eski kale ikinci sırada durur */
  z.safe.push({ ...eski, r: 33 });
  const [sx, sz] = kroki(f, 0, 17);
  Object.assign(eski, { x: +cx.toFixed(2), z: +cz.toFixed(2), r: 103, sx: +sx.toFixed(2), sz: +sz.toFixed(2), yaw: 300 });
  z.regions.unshift(...YERLER.map(([name, x, y, r]) => { const [X, Z] = kroki(f, x, y); return { name, x: +X.toFixed(2), z: +Z.toFixed(2), r }; }));
  z.regions.push({ name: "Taçkent", x: +cx.toFixed(2), z: +cz.toFixed(2), r: 112 });
  /* Kraliyet Sarayı ile Eğitim Alanı'nın eski köşedeki adları kalkar */
  z.regions = z.regions.filter((r) => !(Math.hypot(r.x - ex, r.z - ez) < 36 && (r.name === KRALLIK.ice.saray || r.name === "Eğitim Alanı")));
  yaz("zone", z);
  yaz("npcs", koy);
  /* Güney kapısı <-> Yeşilova */
  const [gx, gz] = kroki(f, 0, 98.6);
  KAPILAR.push({ x: gx, z: gz, g: { d: VALTHERIA[0] } });
  /* Defter: yeni yaratıklar en sona, eski kayıtların sayıları kaymasın */
  for (const d of VALTHERIA) for (const m of [...d.canavar, d.dev]) if (!DEFTER.includes(m[0])) DEFTER.push(m[0]);
};

/* ================================================================ Gidiş geliş */
yontem(E.World, "EvineGonder", function (eski, p, nereden) {
  if (nereden !== "g" || !KENT_UZAK[p.Side]) return eski(p);
  const [x, z] = kroki(p.Side, 0, 90); // Yeşilova'dan gelen güney kapısından girer
  this.Isinla(p, x, z, (180 + p.Side * 120) % 360);
});
/* Eski kayıt: Asteron'da kalan kahraman Taçkent'te uyanır. Hikâye bölgelere göre yeniden yazıldı: seviyesinin altında kalan bölümler yaşanmış sayılır */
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
  const yeni = KENT_UZAK[c.Faction.Index] && !c.Ek.tk, once = yeni && (c.PlaySeconds > 60 || c.Level > 1);
  if (once) hikayeTasi(c);
  const p = eski(c);
  if (!yeni) return p;
  c.Ek.tk = 1;
  if (!once) return p;
  if (diyar(p.Pos) === null) { const ev = this.Zone.Home(p.Side); (p.Pos = ev.Spawn.$c()), (p.Yaw = ev.SpawnYaw); }
  p.$tackent = this.Time + 3;
  return p;
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.$tackent && this.Time > p.$tackent && !p.$tasiHaber) (p.$tackent = 0), this.Emit(olay({ T: "tkt", OnlyFor: p.Id }));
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
sar(E.Hud, "RegionNote", (eski, veri, ad) => (ad === "Taçkent" ? "Valtheria'nın başkenti · güvenli bölge" : ad === "Sınır Kalesi" ? "Kanlı Sınır'ın güvenli kapısı" : YERLER.find((y) => y[0] === ad)?.[4] ?? eski(veri, ad)));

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
  for (const [ad, x, z, , alt] of YERLER) nokta(x, z, "kamp", ad, alt);
  const a = (k.f * 120 * Math.PI) / 180, dx = s.SelfPos.X - k.x, dz = s.SelfPos.Z - k.z;
  nokta(dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a), "ben", "");
  this.body.el.append(h);
  adlariDiz(h);
  this.foot.Add(Btn("Işınlanma noktası", "btn primary", () => { const o = oyun(), [X, Z] = kroki(k.f, 28, 64); this.Close(); o.StopRoute(); o.WalkTo(V(X, Z), null); }));
};
