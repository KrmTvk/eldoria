// ELDORIA 3.5.0: takım güçleri, nadir eşya birleşimleri ve Kadim eşya.
//   Takım: aynı kademenin 3, 6 ve 9 parçası birer güç açar; efsaneviler kendi takımıdır.
//   Birleşim: birlikte kuşanılınca güç veren özel eşya çiftleri.
//   Kadim: +9 Efsanevi eşya demircide uyandırılır; daha güçlü olur, dördüncü özelliğini açar ve her Kadim parça bütün güçlere biraz ekler.
//   Güçlerin toplamı simya.js'teki toplama katılır ($sm), böylece vuruş, savunma, yetenek hızı ve ganimet kendiliğinden uyar.
import { sar, yontem, olay, Text, Btn, Icon, KOMUT, AYAR, oyun } from "./yenilikler.js";
import { PENCERE } from "./yasam.js";
import { PARCA, KADEME, kadimli, SINIF_EF } from "./nitelik.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };

/* ================================================================ Takımlar */
const YAZI = { Atk: "saldırı", Hp: "can", Def: "savunma", Mp: "mana", Crit: "kritik", CritPower: "kritik gücü", Dodge: "kaçınma", Leech: "can çalma", Cool: "yetenek hızı", Yar: "yaratıklara güç", Pat: "bosslara güç", Altin: "altın", Xp: "deneyim", Zirh: "alınan hasar" };
export const gucYaz = (g) => Object.entries(g).map(([k, v]) => `${YAZI[k]} ${k === "Zirh" ? "−" : "+"}%${v.toLocaleString("tr-TR")}`).join(", ");
const ILK3 = { Hp: 4 }, ILK6 = { Atk: 4, Def: 4 };
/** kademe → [takımın adı, dokuz parçanın gücü] */
export const TAKIM = {
  k04: ["Deri", { Xp: 6 }], k09: ["Şövalye", { Def: 8 }], k14: ["Ejder", { Crit: 3 }], k19: ["Gök", { Cool: 6 }],
  k30: ["Kızılçelik", { Leech: 2 }], k40: ["Zehirdamar", { Yar: 8 }], k50: ["Tuzkıran", { Altin: 15 }], k60: ["Ayaz", { Zirh: 6 }],
  k70: ["Tutulma", { CritPower: 14 }], k80: ["Hükümdar", { Pat: 10 }], k90: ["Mühür", { Atk: 5, Hp: 5, Cool: 4 }],
};
export const ESIK = [3, 6, 9];
export const takimGuc = (k, i) => (i === 0 ? ILK3 : i === 1 ? ILK6 : TAKIM[k][1]);
const SV = [90, 80, 70, 60, 50, 40, 30, 19, 14, 9, 4], SILAH = { 1: "", 3: "k04", 6: "k04", 10: "k09", 15: "k14", 19: "k19" };
/** Eşyanın takımı; özel, şeref ve efsanevi eşyanın takımı yoktur */
export const takimi = (d) => {
  if (!d?.IsEquipment || d.Efsane || d.Ozel || d.Honor) return "";
  if (d.Type === 0 && d.Level < 30) return SILAH[d.Level] ?? "";
  const s = SV.find((x) => d.Level >= x);
  return s ? "k" + String(s).padStart(2, "0") : "";
};
export const takimSay = (c) => { const m = new Map(); for (const s of c.Equip) { const k = takimi(s?.Def); if (k) m.set(k, (m.get(k) ?? 0) + 1); } return m; };

/* ================================================================ Birleşimler: [ad, parçalar, güç, söz] · "@": sınıfın silahı, "#": sınıfın ikinci ekipmanı */
export const BIRLESIM = [
  ["Sürünün Laneti", ["oz_kurtbasi", "oz_golge"], { Crit: 3, Dodge: 2 }, "Kürk ile pençe aynı kurttan değil. Yine de birbirini tanıyor."],
  ["Taş ve Kök", ["oz_tasdev", "oz_golem"], { Hp: 5, Def: 4 }, "Biri yeri tutar, öteki yerden içer."],
  ["Taçsız Nöbet", ["oz_sovalye", "oz_muhafiz"], { Def: 6, Zirh: 3 }, "İkisi de aynı kapıda öldü."],
  ["Kan İzi", ["oz_avci", "oz_sovalye"], { Yar: 7 }, "Siperlik iniktir, av onu görmez."],
  ["Kırkların Andı", ["ef_zirh", "ef_migfer", "#"], { Zirh: 6 }, "Kırk kişi birbirine bir söz verdi. Sözü sen giydin."],
  ["Fırtınanın Eli", ["ef_eldiven", "ef_kupe"], { CritPower: 15 }, "Kartal çığlığını duyan el, şimşeği kaçırmaz."],
  ["Son Fersah", ["ef_cizme", "ef_pantolon"], { Dodge: 4, Cool: 3 }, "Diz çökmeyen, yolun sonunu görür."],
  ["Güneşin Sözü", ["ef_kolye", "ef_halka"], { Cool: 6 }, "Gözyaşı halkaya değince ısındı."],
  ["Kağanın Mührü", ["ef_yuzuk", "ef_halka"], { Atk: 5 }, "Bilek kaldırılır, söz verilir. Gerisi savaştır."],
  ["Sahibini Bulan", ["@", "#"], { Pat: 8 }, "Silah ile yoldaşı bin yıl sonra aynı elde."],
];
const kok = (d) => d?.Kok ?? d?.Id;
const parcasi = (c, x) => (x === "#" ? ["ef_ikinci_" + c.Class.Id] : x === "@" ? SINIF_EF(c).filter((id) => /^ef_[a-z]+(_b)?$/.test(id) && id.startsWith("ef_" + c.Class.Id)) : [x]);
const kusandi = (c, x) => { const l = parcasi(c, x); return c.Equip.some((s) => s && l.includes(kok(s.Def))); };
export const birlesimVar = (c, b) => b[1].every((x) => kusandi(c, x));
export const kadimSay = (c) => c.Equip.reduce((n, s) => n + (s?.Def.Kadim ? 1 : 0), 0);
const KADIM_GUC = 1.5;

/* ================================================================ Toplam güç */
const topla = (t, g, k = 1) => { for (const x in g) t[x] = (t[x] ?? 0) + g[x] * k; return t; };
window.eldoria.$setGuc = (c) => {
  const t = {};
  let var_ = false;
  for (const [k, n] of takimSay(c)) ESIK.forEach((e, i) => n >= e && ((var_ = true), topla(t, takimGuc(k, i))));
  for (const b of BIRLESIM) if (birlesimVar(c, b)) (var_ = true), topla(t, b[2]);
  const kd = kadimSay(c);
  if (kd) (var_ = true), topla(t, { Atk: KADIM_GUC, Hp: KADIM_GUC, Def: KADIM_GUC }, kd);
  const ik = window.eldoria.$iksirGuc?.(c);
  if (ik) (var_ = true), topla(t, ik);
  return var_ ? t : null;
};
yontem(E.World, "HurtPlayer", function (eski, p, n, ...a) { const z = p.C?.$sm?.Zirh; return eski(p, z ? Math.max(1, Math.round(n * (1 - z / 100))) : n, ...a); });
yontem(E.World, "GainXp", function (eski, p, n) { const x = p.C?.$sm?.Xp; return eski(p, x ? Math.round(n * (1 + x / 100)) : n); });

/* ================================================================ Kadim uyanış */
export const UYANIS = { parca: 60, kristal: 10, nisan: 12, altin: 1000000 };
const uyanir = (s) => s?.Def.Efsane && !s.Def.Kadim && s.Plus >= 9;
/** N: kuşanılan yuva */
KOMUT.kdm = function (p, k) {
  const c = p.C, s = c.Equip[k.N];
  if (this.NearNpc(p, "smith") == null) return this.Fail(p, "Kadim uyanış demircide yapılır.");
  if (!uyanir(s)) return this.Fail(p, "Uyanış için kuşandığın +9 Efsanevi bir eşya gerekir.");
  for (const [id, n] of [[PARCA, UYANIS.parca], ["kalp_kristali", UYANIS.kristal], ["meclis_nisani", UYANIS.nisan]]) if (c.CountOf(id) < n) return this.Fail(p, `${n} ${this.Data.Item(id).Name} gerekiyor.`);
  if (c.Gold < UYANIS.altin) return this.Fail(p, "Altının yetmiyor.");
  c.RemoveItem(PARCA, UYANIS.parca);
  c.RemoveItem("kalp_kristali", UYANIS.kristal);
  c.RemoveItem("meclis_nisani", UYANIS.nisan);
  c.Gold -= UYANIS.altin;
  this.KadimYap(s, p);
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "kdm", S: s.Def.Name, N: k.N, X: p.Pos.X, Z: p.Pos.Z }));
};
/** Efsanevi eşyayı Kadim yapar: değerleri artar, bir özellik daha açılır */
W.KadimYap = function (s, p) {
  s.Def = kadimli(this.Data, s.Def);
  const once = s.Ef ?? [];
  if (once.length < 4) s.Ef = [...once, ...this.EfsunAt(4 - once.length, once.map((e) => e[0]), p)];
  return s;
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "kdm");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "kdm") return eski(o);
  const y = this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z));
  this.fx.Column(y, new U.Color(1, 0.36, 0.2));
  this.fx.Burst(new E.Vec2().$ctor(o.X, o.Z), 4.5, new U.Color(1, 0.5, 0.24), true);
  this.hud.Banner(o.S, "Bin yıllık uykusundan uyandı", 4);
  this.sound.Play("levelup", 1, 0, 0.7);
});
yontem(E.Panels, "Smith", function (eski) {
  eski();
  const c = this.s.Self, l = c.Equip.map((s, i) => [s, i]).filter(([s]) => s?.Def.Efsane && !s.Def.Kadim);
  if (!l.length) return;
  const D = this.s.Data, var_ = [[PARCA, UYANIS.parca], ["kalp_kristali", UYANIS.kristal], ["meclis_nisani", UYANIS.nisan]], tam = var_.every(([id, n]) => c.CountOf(id) >= n) && c.Gold >= UYANIS.altin;
  this.body.Add(Text("Kadim uyanış", "section"));
  for (const [s, i] of l) {
    const b = Btn(s.Plus >= 9 ? "Uyandır" : `+${s.Plus}`, "btn small" + (tam && s.Plus >= 9 ? " primary" : ""), () => this.s.Request("kdm", 0, i, ""));
    b.SetEnabled(tam && s.Plus >= 9);
    this.body.Add(this.Row(s.Def, s.Def.Name, s.Plus >= 9 ? "Değerleri %22 artar, dördüncü özelliği açılır" : "Uyanmak için +9 olmalı", b));
  }
  this.body.Add(Text(var_.map(([id, n]) => `${c.CountOf(id)}/${n} ${D.Item(id).Name}`).join(" · ") + ` · ${UYANIS.altin.toLocaleString("tr-TR")} altın`, "text muted"));
});

/* ================================================================ Pencere */
const TK_AD = (k) => `${TAKIM[k][0]} takımı`;
PENCERE.set = function () {
  const c = this.s.Self, D = this.s.Data, B = this.body.el, say = takimSay(c), kd = kadimSay(c), efs = c.$efs ?? 0;
  this.title.text = "Takım güçleri";
  this.note.text = `${c.Equip.filter((s, i) => s && i !== 4 && i !== 5).length}/11 parça`;
  const guc = window.eldoria.$setGuc(c);
  B.append(el("div", "st-toplam", el("b", "", guc ? "Açık güçlerin" : "Henüz açık gücün yok"), el("span", "", guc ? gucYaz(guc) : "Aynı takımdan üç parça kuşan.")));
  this.body.Add(Text("Takımların", "section"));
  const l = [...say].sort((a, b) => b[1] - a[1]), kendi = SV.map((s) => "k" + String(s).padStart(2, "0")).find((k) => +k.slice(1) <= c.Level);
  if (kendi && !say.has(kendi)) l.push([kendi, 0]);
  for (const [k, n] of l) {
    const d = el("div", "st-takim" + (n >= 3 ? " acik" : ""), Icon(k === "k04" ? "k04_eldiven" : `${k}_kolye`, "st-ikon").el, el("div", "st-ust", el("b", "", TK_AD(k)), el("em", "", `${n}/11 parça`))), g = el("div", "st-guc");
    ESIK.forEach((e, i) => g.append(el("span", n >= e ? "on" : "", el("i", "", e), gucYaz(takimGuc(k, i)))));
    d.append(g);
    B.append(d);
  }
  if (c.Level >= 70 || efs || kd) {
    const d = el("div", "st-takim efsane" + (efs >= 2 ? " acik" : ""), Icon("ef_kolye", "st-ikon").el, el("div", "st-ust", el("b", "", "Efsaneler"), el("em", "", `${efs}/11 parça`))), g = el("div", "st-guc");
    for (const [e, y] of [[2, "can +%8"], [3, "saldırı +%8"], [4, "vuruşların yıldırım düşürür"]]) g.append(el("span", efs >= e ? "on" : "", el("i", "", e), y));
    g.append(el("span", kd ? "on kadim" : "", el("i", "", "K"), `Her Kadim parça: saldırı, can ve savunma +%${KADIM_GUC.toLocaleString("tr-TR")}${kd ? ` (${kd} parça)` : ""}`));
    d.append(g);
    B.append(d);
  }
  this.body.Add(Text("Nadir birleşimler", "section"));
  for (const b of BIRLESIM) {
    if (b[1].some((x) => /^ef_|@|#/.test(x)) && c.Level < 60 && !b[1].some((x) => kusandi(c, x))) continue;
    const ac = birlesimVar(c, b), s = el("div", "st-parca");
    for (const x of b[1]) { const d = D.Item(parcasi(c, x)[0]); if (!d) continue; const e = el("i", kusandi(c, x) ? "on" : "", Icon(d.Icon, "slot-icon").el, el("small", "", d.Name)); s.append(e); }
    B.append(el("div", "st-bir" + (ac ? " acik" : ""), el("div", "st-ust", el("b", "", b[0]), el("em", "", gucYaz(b[2]))), s, el("p", "", b[3])));
  }
  if (c.Level < 60) this.body.Add(Text("Efsanevi eşyaların birleşimleri 60. seviyede burada görünür.", "text muted"));
  this.foot.Add(Btn("Çanta", "btn", () => this.Go("bag")));
};
/* Eşya ayrıntısında takımı */
yontem(E.Panels, "Detail", function (eski, s, e) {
  const d = eski(s, e), k = takimi(s?.Def), c = this.s.Self;
  const yaz = (html) => { const y = el("div", "text st-satir"); y.innerHTML = html; (d.el.querySelector(".ekip-grup") ?? d.el.querySelector(".detail-sub"))?.after(y); };
  if (s?.Def.Kadim) yaz("Kadim eşya: bütün güçler +%1,5");
  if (k) { const n = takimSay(c).get(k) ?? 0, i = ESIK.findIndex((x) => n < x); yaz(`<b>${TK_AD(k)}</b> ${n}/11 · ${i < 0 ? "bütün güçleri açık" : `${ESIK[i]} parçada ${gucYaz(takimGuc(k, i))}`}`); }
  return d;
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.st-toplam { padding: 9px 12px; margin: 0 0 6px; background: linear-gradient(90deg, #3a2413, #171115); box-shadow: inset 0 0 0 1px #8a6334; }
.st-toplam b { display: block; font: 16px/20px 'Cinzel-Bold', serif; color: #ffe3ab; }
.st-toplam span { font-size: 14px; line-height: 18px; color: #e6d6bb; }
.st-takim, .st-bir { display: grid; grid-template-columns: 44px 1fr; column-gap: 10px; padding: 8px 10px; margin: 0 0 6px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; }
.st-takim.acik, .st-bir.acik { box-shadow: inset 0 0 0 1px #a4773a; background: linear-gradient(90deg, #2a1b10, #171115 70%); }
.st-takim.efsane.acik { box-shadow: inset 0 0 0 1px #ffb03a; }
.st-ikon { width: 44px; height: 44px; grid-row: 1 / 3; }
.st-ust { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.st-ust b { font: 15.5px/19px 'Cinzel-Bold', serif; color: #f4dfb6; }
.st-ust em { font-style: normal; font-size: 13px; color: #ffcf7a; text-align: right; }
.st-guc { grid-column: 2; display: flex; flex-direction: column; gap: 2px; margin-top: 3px; }
.st-guc span { font-size: 13.5px; line-height: 17px; color: #8d7d69; }
.st-guc span i { display: inline-block; width: 19px; margin-right: 6px; text-align: center; font-style: normal; font-size: 12px; color: #8d7d69; box-shadow: inset 0 0 0 1px #4a3a2c; }
.st-guc span.on { color: #a6e8ae; }
.st-guc span.on i { color: #ffe3ab; box-shadow: inset 0 0 0 1px #c99a4c; }
.st-guc span.on.kadim { color: #ff9a80; }
.st-bir { display: block; }
.st-parca { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 2px; }
.st-parca i { display: flex; align-items: center; gap: 5px; padding: 2px 8px 2px 2px; font-style: normal; opacity: .5; box-shadow: inset 0 0 0 1px #3a2a20; }
.st-parca i.on { opacity: 1; box-shadow: inset 0 0 0 1px #c99a4c; }
.st-parca .slot-icon { width: 30px; height: 30px; position: static; }
.st-parca small { font-size: 12.5px; color: #dccbb0; }
.st-bir p { margin: 4px 0 0; font-size: 13px; line-height: 16px; color: #a8957a; }
.st-satir { font-size: 13.5px; color: #cbb792; }
.st-satir b { color: #ffd98a; font-weight: 400; }
.kusam-yan .st-dugme { display: grid; place-items: center; width: 46px; height: 46px; padding: 0; border: 0; background: linear-gradient(180deg, #4a2f16, #241509); box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px #a4773a; color: #ffe3ab; font: 12px/13px 'AlegreyaSans-ExtraBold', sans-serif; cursor: pointer; }
.kusam-yan .st-dugme u { text-decoration: none; display: block; font: 15px/16px 'Cinzel-Bold', serif; color: #ffcf5a; }` }));
