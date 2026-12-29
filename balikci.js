// ELDORIA 2.5.0: balıkçılık mesleği. Yetmiş beş seviye, beş rütbe, takımlar, yemler, mutfak, koleksiyon ve günün siparişleri.
//   Olta oyunu olta.js'te, sayılar deniz_veri.js'te. Kayıt: Ek.dz (x tecrübe, o olta, tk takımlar, ku kurulum, kl koleksiyon, sp siparişler, ot kendiliğinden).
import { yontem, sar, olay, Text, Btn, Icon, KOMUT, TOZ, oyun, xpTaban, tam } from "./yenilikler.js";
import { PENCERE, KAYNAK, MENU_EK, simdi, sureYaz, GUVEC } from "./yasam.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { BASARIM } from "./unvan.js";
import { GEMILER, BALIK, BALIK_ID, OLTA, ESIK, TAKIM, YEM, AVLAK, RUTBE, rutbe, balikNadir, balikSeviye, boyYaz, kiloHesap, kiloYaz, denizHal, denizYaz, ustalik, ustaGerek } from "./deniz_veri.js";
import { yildizlar, yildizKat, bugunNo, yeniAcilan } from "./olta.js";
import { el, sayi } from "./cuzdan.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;

/* ================================================================ Üretim: yem, mutfak, malzeme
   her: ucuz balıklardan kaç tane, mal: belirli malzemeler, n: kaç tane çıkar */
export const URET = [
  { id: "yem_solucan", g: "yem", n: 10, usta: 1, altin: 80 },
  { id: "yem_karides", g: "yem", n: 10, usta: 8, altin: 350 },
  { id: "yem_parlak", g: "yem", n: 5, usta: 15, altin: 150, mal: { dark_ore: 1 } },
  { id: "yem_ruh", g: "yem", n: 3, usta: 28, altin: 400, mal: { ay_baligi: 2, [TOZ]: 1 } },
  { id: "yem_kor", g: "yem", n: 3, usta: 32, altin: 300, mal: { yangin_otu: 3, balik_yagi: 1 } },
  { id: "yem_ejder", g: "yem", n: 1, usta: 52, altin: 2500, mal: { ejderha_pulu: 1, ates_baligi: 1, [TOZ]: 3 } },
  { id: "balik_yagi", g: "malzeme", n: 1, usta: 3, her: 3 },
  { id: "yoldas_mamasi", g: "malzeme", n: 6, usta: 1, her: 3 },
  { id: "dark_ore", g: "malzeme", n: 8, usta: 28, mal: { mavi_ruh: 1 } },
  { id: "yoldas_ozu", g: "malzeme", n: 2, usta: 30, mal: { mavi_ruh: 1, balik_yagi: 2 } },
  { id: "efsane_parcasi", g: "malzeme", n: 4, usta: 52, mal: { kadim_ejder: 1 } },
  { id: GUVEC, g: "mutfak", n: 1, usta: 1, her: 3 },
  { id: "yemek_izgara", g: "mutfak", n: 1, usta: 5, her: 3, mal: { yangin_otu: 1 } },
  { id: "yemek_koi", g: "mutfak", n: 1, usta: 15, her: 2, mal: { altin_koi: 1 } },
  { id: "yemek_ruh", g: "mutfak", n: 1, usta: 28, mal: { mavi_ruh: 1, ay_baligi: 2 } },
  { id: "yemek_kor", g: "mutfak", n: 1, usta: 32, her: 2, mal: { ates_baligi: 1, yangin_otu: 3 } },
  { id: "yemek_ejder", g: "mutfak", n: 2, usta: 55, her: 5, mal: { kadim_ejder: 1 } },
  { id: "iksir_kor", g: "mutfak", n: 3, usta: 34, mal: { ates_baligi: 1, yangin_otu: 4 } },
];
/* Yemeklerin etkisi; aynı anda bir yemek ve bir iksir */
export const YEMEK = {
  yemek_izgara: { dk: 15, can: 0.04, sav: 0.06, yazi: "can +%4, savunma +%6" },
  yemek_koi: { dk: 20, altin: 0.15, yazi: "yaratıklardan altın +%15" },
  yemek_ruh: { dk: 20, xp: 0.1, yazi: "deneyim +%10" },
  yemek_kor: { dk: 20, sal: 0.07, yazi: "saldırı +%7" },
  yemek_ejder: { dk: 60, can: 0.06, sal: 0.06, sav: 0.06, xp: 0.06, yazi: "can, saldırı, savunma ve deneyim +%6" },
  iksir_kor: { dk: 10, krit: 0.05, sal: 0.03, iksir: true, yazi: "kritik +%5, saldırı +%3" },
};
const ESYA = [
  ["yem_solucan", "Solucan", "common", 8, "Tatlı su balığının sevdiği. Çabuk vurdurur."],
  ["yem_karides", "Karides", "common", 35, "Deniz balığının irisini çağırır."],
  ["yem_parlak", "Parlak Kaşık", "rare", 40, "Suda altın gibi parlar. Altın Koi bunu bırakmaz."],
  ["yem_ruh", "Ruh Yemi", "epic", 90, "İçindeki ışık suda sönmez. Mavi Ruh Balığı'nı çağırır."],
  ["yem_kor", "Kor Yemi", "epic", 90, "Lavda erimeyen tek yem."],
  ["yem_ejder", "Ejder Yemi", "legendary", 900, "Kadim Ejderha Balığı'nın yemi. Bir kez atılır."],
  ["balik_yagi", "Balık Yağı", "common", 60, "Kor yeminin ve gemi bakımının yağı."],
];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const l = JSON.parse(metin["Data/items"]), y = (id, name, rarity, price) => ({ id, name, type: "consumable", level: 1, rarity, price, icon: id, desc: `${YEMEK[id].dk} dakika: ${YEMEK[id].yazi}.`, stack: 20 });
  l.push(
    ...ESYA.map(([id, name, rarity, price, desc]) => ({ id, name, type: "material", level: 1, rarity, price, icon: id, desc, stack: 999 })),
    y("yemek_izgara", "Izgara Balık", "common", 90), y("yemek_koi", "Altın Koi Çorbası", "rare", 2250), y("yemek_ruh", "Ruh Buğulaması", "epic", 5700), y("yemek_kor", "Kor Izgara", "epic", 4200), y("yemek_ejder", "Ejder Ziyafeti", "legendary", 72000), y("iksir_kor", "Kor İksiri", "epic", 1500),
  );
  metin["Data/items"] = JSON.stringify(l);
};
KAYNAK.unshift([/^yem_/, "Balıkçılık penceresinde yapılır ya da alınır"], [/^(yemek_|iksir_kor|balik_yagi)/, "Balıkçılık, Mutfak"]);

/* ---------- Üretim komutu: S eşya, N kaç kez ---------- */
const ucuzlar = (c) => BALIK_ID.filter((id) => balikNadir(id) < 2 && id !== "altin_koi" && c.CountOf(id)).sort((a, b) => (BALIK[a].fiyat ?? 20) - (BALIK[b].fiyat ?? 20));
const ucuzSayi = (c) => ucuzlar(c).reduce((a, id) => a + c.CountOf(id), 0);
export const yapilabilir = (c, r) => ustalik(denizHal(c).x).n >= r.usta && c.Gold >= (r.altin ?? 0) && Object.entries(r.mal ?? {}).every(([id, n]) => c.CountOf(id) >= n) && ucuzSayi(c) - Object.keys(r.mal ?? {}).reduce((a, id) => a + (ucuzlar(c).includes(id) ? r.mal[id] : 0), 0) >= (r.her ?? 0);
KOMUT.urt = function (p, k) {
  const c = p.C, r = URET.find((x) => x.id === k.S), d = denizYaz(c), D = this.Data;
  if (!r) return;
  let yapilan = 0;
  for (let i = 0; i < tam(k.N, 1, 20); i++) {
    if (!yapilabilir(c, r)) break;
    if (!c.CanAdd(D.Item(r.id), r.n)) { if (!yapilan) return this.Fail(p, "Çantanda yer aç."); break; }
    c.Gold -= r.altin ?? 0;
    for (const [id, n] of Object.entries(r.mal ?? {})) c.RemoveItem(id, n);
    let n = r.her ?? 0;
    for (const id of ucuzlar(c)) { const a = Math.min(n, c.CountOf(id)); if (a) c.RemoveItem(id, a); n -= a; if (!n) break; }
    this.Ver(p, r.id, r.n);
    if (r.g !== "yem") d.x += 3 + Math.round(r.usta * 0.8);
    yapilan++;
  }
  if (!yapilan) return this.Fail(p, ustalik(d.x).n < r.usta ? `${r.usta}. balıkçılık seviyesi gerekiyor.` : c.Gold < (r.altin ?? 0) ? "Altının yetmiyor." : "Malzemen eksik.");
  p.Touch();
  this.Emit(olay({ T: "ure", S: r.id, N: yapilan * r.n, Flag: r.g === "mutfak" ? 1 : 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/* ---------- Takım ---------- */
KOMUT.tkm = function (p, k) {
  const c = p.C, d = denizYaz(c), t = TAKIM[k.N];
  if (!t || !k.N || d.tk & (1 << k.N)) return;
  if (ustalik(d.x).n < t.usta) return this.Fail(p, `${t.usta}. balıkçılık seviyesi gerekiyor.`);
  if (c.Gold < t.altin) return this.Fail(p, "Altının yetmiyor.");
  for (const [id, n] of Object.entries(t.mal ?? {})) if (c.CountOf(id) < n) return this.Fail(p, `${n} ${this.Data.Item(id).Name} gerekiyor.`);
  for (const [id, n] of Object.entries(t.mal ?? {})) c.RemoveItem(id, n);
  c.Gold -= t.altin;
  d.tk |= 1 << k.N;
  d.ku[0] = k.N;
  p.Touch();
  this.Emit(olay({ T: "ure", S: "takim", N: k.N, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/* ---------- Koleksiyon: her tür için üç kademe ---------- */
export const KOL = [[1, 10, 50], [1, 8, 30], [1, 4, 12], [1, 2, 5]];
const fiyatOf = (id) => BALIK[id].fiyat ?? { gumus_sazan: 5, kizil_alabalik: 14, ay_baligi: 40 }[id] ?? 10;
export const kolHazir = (h, id) => { const k = h.kl[id] ?? 0; return k < 3 && (h.f[id]?.[0] ?? 0) >= KOL[balikNadir(id)][k]; };
export const kolOdul = (id, k, L) => { const f = fiyatOf(id); return { altin: Math.round(Math.min(120000, f * [4, 10, 25][k] + [60, 250, 800][k])), esya: [[], [[TOZ, 2], ...(L >= 10 ? [["yoldas_ozu", 1]] : [])], [[TOZ, 5], ...(L >= 10 ? [["yoldas_ozu", 3]] : []), ["yem_parlak", 5]]][k] }; };
KOMUT.klk = function (p, k) {
  const d = denizYaz(p.C), l = k.S ? [k.S] : BALIK_ID;
  let n = 0;
  for (const id of l) while (BALIK[id] && kolHazir(d, id)) { const o = kolOdul(id, d.kl[id] ?? 0, p.C.Level); d.kl = { ...d.kl, [id]: (d.kl[id] ?? 0) + 1 }; this.Odullendir(p, { altin: o.altin, xp: 0, esya: o.esya }); n++; }
  if (!n) return;
  p.Touch();
  this.Emit(olay({ T: "ure", S: "yildiz", N: yildizlar(d), OnlyFor: p.Id }));
};
/* ---------- Günün siparişleri: üç müşteri, üç sepet ---------- */
const MUSTERI = { ice: ["Kale mutfağı", "Liman lokantası", "Tüccar Doran"], shadow: ["Saray aşçısı", "Gölge pazarı", "Simyacı Vesna"] };
const karma = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
export const siparisler = (c) => {
  const h = denizHal(c), u = ustalik(h.x).n, bant = Math.floor(u / 6), gun = bugunNo(), sinir = h.o, acik = (id) => Object.keys(BALIK[id].yer).some((b) => { const a = AVLAK[b]; return a && (a.gemi === undefined ? bant * 6 + 5 >= a.sv && b !== "lav" : a.gemi > 0 && h.g >= a.gemi); });
  const l = BALIK_ID.filter((id) => balikNadir(id) < 2 && id !== "altin_koi" && balikSeviye(BALIK[id].boy[0]) <= sinir && acik(id)), once = [];
  return [0, 1, 2].map((i) => {
    const k = karma(`${gun}|${c.Name}|${bant}|${i}`), havuz = l.filter((id) => !once.includes(id) && (i < 2 ? balikNadir(id) === 0 : true)), id = (havuz.length ? havuz : l)[k % (havuz.length || l.length)];
    once.push(id);
    const n = balikNadir(id) ? 2 + ((k >>> 5) % 2) : 4 + ((k >>> 5) % 4), L = c.Level;
    return { id, n, kim: MUSTERI[c.Faction.Id][i], altin: Math.round(fiyatOf(id) * n * 2.4 + 80 + L * 14 * (1 + i * 0.4)), usta: Math.round(ustaGerek(u) * 0.1 + 20), esya: [["yem_solucan", 5], [TOZ, 1], L >= 10 ? ["yoldas_ozu", 1] : [TOZ, 2]][i], tamam: h.sp[0] === gun && !!(h.sp[1] & (1 << i)) };
  });
};
KOMUT.spr = function (p, k) {
  const c = p.C, d = denizYaz(c), i = tam(k.N, 1, 3) - 1, s = siparisler(c)[i];
  if (!s || s.tamam) return;
  if (c.CountOf(s.id) < s.n) return this.Fail(p, `${s.n} ${this.Data.Item(s.id).Name} gerekiyor.`);
  c.RemoveItem(s.id, s.n);
  if (d.sp[0] !== bugunNo()) d.sp = [bugunNo(), 0];
  d.sp = [d.sp[0], d.sp[1] | (1 << i)];
  const once = ustalik(d.x).n;
  d.x += s.usta;
  this.Odullendir(p, { altin: s.altin, xp: Math.round(xpTaban(c.Level) * 0.012), esya: [s.esya] });
  if (ustalik(d.x).n > once) this.Emit(olay({ T: "bls", N: ustalik(d.x).n, OnlyFor: p.Id }));
  p.Touch();
  this.Emit(olay({ T: "ure", S: "siparis", N: i, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "ure");

/* ================================================================ Yemek etkileri */
const etki = (c, ad) => { const n = simdi(); let t = 0; for (const y of [c.$yemek, c.$iksir]) if (y && y.t > n) t += YEMEK[y.id][ad] ?? 0; return t; };
yontem(E.World, "UseItem", function (eski, p, i, ...a) {
  const s = i >= 0 ? p.C.Bag[i] : null, id = s?.Def.Id, y = YEMEK[id], once = s?.Count ?? 0;
  if (id === GUVEC || (i < 0 && !y)) { const g = p.C.$guvec; eski(p, i, ...a); if (p.C.$guvec !== g && p.C.$guvec > simdi()) p.C.$yemek = null; return; }
  eski(p, i, ...a);
  if (!y || (p.C.Bag[i]?.Count ?? 0) >= once) return;
  if (!y.iksir) p.C.$guvec = 0;
  p.C[y.iksir ? "$iksir" : "$yemek"] = { id, t: simdi() + y.dk * 60 };
  this.HealPlayer(p, Math.round(p.MaxHp * 0.4));
  p.Mp = Math.min(p.MaxMp, p.Mp + Math.round(p.MaxMp * 0.4));
  p.RefreshStats();
  p.Touch();
  this.Toast(p, `${y.dk} dakika: ${y.yazi}`, 1);
});
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski();
  if (!this.$yemek && !this.$iksir) return s;
  const can = etki(this, "can"), sal = etki(this, "sal"), sav = etki(this, "sav");
  if (can) s.Hp = Math.trunc(s.Hp * (1 + can));
  if (sal) s.Atk = Math.round(s.Atk * (1 + sal));
  if (sav) s.Def = Math.round(s.Def * (1 + sav));
  s.Crit += etki(this, "krit");
  return s;
});
yontem(E.World, "GainXp", function (eski, p, n) { const e = p?.C?.$yemek || p?.C?.$iksir ? etki(p.C, "xp") : 0; return eski(p, e ? Math.round(n * (1 + e)) : n); });
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  const e = (p?.C.$yemek || p?.C.$iksir) && !m.Sinama ? etki(p.C, "altin") : 0;
  if (e) for (let i = once; i < this.loot.Count; i++) { const l = this.loot.a[i]; if (l?.Owner === p.Id && l.Gold) l.Gold = Math.round(l.Gold * (1 + e)); }
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 40 !== 19) return;
  for (const k of ["$yemek", "$iksir"]) { const y = p.C[k]; if (y && y.t <= simdi()) (p.C[k] = null), p.RefreshStats(), p.Touch(), this.Toast(p, `${this.Data.Item(y.id).Name}: etkisi geçti`, 0); }
});

/* ================================================================ Pencere */
const RENK = ["#c9cdd2", "#5aa9ff", "#b983ff", "#ffb03a"];
const dugme = (yazi, is, ana, acik = true) => { const b = Btn(yazi, "btn small" + (ana && acik ? " primary" : ""), is); b.SetEnabled(acik); return b.el; };
const cubuk = (v, n) => { const b = el("i", "pt-cubuk bk-c", el("u")); b.firstChild.style.width = (n ? Math.min(1, v / n) : 1) * 100 + "%"; return b; };
const malYazi = (P, c, r) => {
  const l = [];
  if (r.her) { const v = ucuzSayi(c); l.push([v >= r.her, `herhangi ${r.her} balık`]); }
  for (const [id, n] of Object.entries(r.mal ?? {})) l.push([c.CountOf(id) >= n, `${n} ${P.s.Data.Item(id).Name}`]);
  if (r.altin) l.push([c.Gold >= r.altin, `${sayi(r.altin)} altın`]);
  return el("span", "bk-mal", ...l.flatMap(([ok, y], i) => [...(i ? [", "] : []), el("u", ok ? "" : "yok", y)]));
};
const uretSatir = (P, c, u, r) => {
  const D = P.s.Data, i = D.Item(r.id), ac = u >= r.usta, ok = ac && yapilabilir(c, r), y = YEM.find((x) => x.id === r.id), m = YEMEK[r.id], alinir = !r.mal && !r.her;
  return el("div", "bk-r" + (ac ? "" : " kapali"), Icon(i.Icon, "bk-ri").el, el("div", "", el("b", "", `${i.Name}${c.CountOf(r.id) ? " ×" + c.CountOf(r.id) : ""}`), el("span", "", y ? y.yazi : m ? `${m.dk} dk: ${m.yazi}` : r.id === GUVEC ? "10 dk: can +%6, saldırı +%4" : r.id === "balik_yagi" ? "Kor yemi ve gemi bakımı için" : r.id === "yoldas_mamasi" ? "Yoldaşının yemeği" : i.Desc ?? ""), ac ? malYazi(P, c, r) : el("span", "bk-mal", el("u", "yok", `${r.usta}. balıkçılık seviyesinde`))), ...(ac ? [dugme(`${r.n} ${alinir ? "al" : "yap"}`, () => P.s.Request("urt", 0, 1, r.id), true, ok)] : []));
};
const SEKME = {
  meslek(c, h, u) {
    const B = this.body.el, r = rutbe(u.n), o = OLTA[h.o], y = OLTA[h.o + 1], D = this.s.Data;
    B.append(el("div", "bk-bas r" + r, Icon("olta", "bk-olta").el, el("div", "", el("em", "", RUTBE[r][1]), el("b", "", `Balıkçılık ${u.n}`), cubuk(u.xp, u.gerek), el("span", "", u.gerek ? `${sayi(u.xp)} / ${sayi(u.gerek)}` : "En üst seviye"))));
    const sn = [...Array(75 - u.n).keys()].map((i) => u.n + 1 + i).find((n) => yeniAcilan(n) || RUTBE.some(([s]) => s === n));
    if (sn) B.append(el("p", "bk-not", `Sıradaki: ${sn}. seviyede ${RUTBE.find(([s]) => s === sn)?.[1] ?? yeniAcilan(sn) + " açılır"}`));
    this.body.Add(Text("Günün siparişleri", "section"));
    siparisler(c).forEach((s, i) => {
      const v = c.CountOf(s.id);
      B.append(el("div", "bk-r" + (s.tamam ? " tamam" : ""), Icon(s.id, "bk-ri").el, el("div", "", el("b", "", `${s.n} ${D.Item(s.id).Name}`), el("span", "", `${s.kim} · ${sayi(s.altin)} altın, ${s.esya[1]} ${D.Item(s.esya[0]).Name}`), el("span", "bk-mal", s.tamam ? "Teslim edildi" : el("u", v >= s.n ? "" : "yok", `${Math.min(v, s.n)}/${s.n}`))), ...(s.tamam ? [] : [dugme("Teslim et", () => this.s.Request("spr", 0, i + 1, ""), true, v >= s.n)])));
    });
    this.body.Add(Text("Oltan", "section"));
    B.append(el("div", "bk-r", Icon("olta", "bk-ri").el, el("div", "", el("b", "", `${o.ad}, Sv ${h.o}`), el("span", "", `Boyu ${ESIK[h.o] ? boyYaz(ESIK[h.o]) + " altındaki" : "ne olursa olsun bütün"} balıkları çeker`))));
    if (y) {
      const ok = u.n >= y.usta && c.Gold >= y.altin && Object.entries(y.mal).every(([id, n]) => c.CountOf(id) >= n);
      const m = el("span", "bk-mal", el("u", u.n >= y.usta ? "" : "yok", `Balıkçılık ${y.usta}`), ...Object.entries(y.mal).flatMap(([id, n]) => [", ", el("u", c.CountOf(id) >= n ? "" : "yok", `${n} ${D.Item(id).Name}`)]), ", ", el("u", c.Gold >= y.altin ? "" : "yok", `${sayi(y.altin)} altın`));
      B.append(el("div", "bk-r", Icon("ors", "bk-ri").el, el("div", "", el("b", "", `Sonraki: ${y.ad}, Sv ${h.o + 1}`), m), dugme("Yükselt", () => this.s.Request("olt", 0, 0, ""), true, ok)));
    }
    this.body.Add(Text("Takımların", "section"));
    TAKIM.forEach((t, i) => {
      const var_ = h.tk & (1 << i), on = h.ku[0] === i, ac = u.n >= (t.usta ?? 0), ok = ac && c.Gold >= (t.altin ?? 0) && Object.entries(t.mal ?? {}).every(([id, n]) => c.CountOf(id) >= n);
      const m = var_ ? el("span", "bk-mal", on ? "Oltanda takılı" : "Senin") : el("span", "bk-mal", el("u", ac ? "" : "yok", `Balıkçılık ${t.usta}`), ", ", el("u", c.Gold >= t.altin ? "" : "yok", `${sayi(t.altin)} altın`), ...Object.entries(t.mal ?? {}).flatMap(([id, n]) => [", ", el("u", c.CountOf(id) >= n ? "" : "yok", `${n} ${D.Item(id).Name}`)]));
      B.append(el("div", "bk-r" + (var_ || ac ? "" : " kapali"), el("em", "bk-no", String(i + 1)), el("div", "", el("b", "", t.ad + " takım"), el("span", "", t.yazi), m), ...(var_ ? (on ? [] : [dugme("Tak", () => this.s.Request("olk", 0, 0, [i, h.ku[1], h.ku[2]].join()), false)]) : [dugme("Al", () => this.s.Request("tkm", 0, i, ""), true, ok)])));
    });
    this.body.Add(Text("Avlanma yerleri", "section"));
    for (const [k, a] of Object.entries(AVLAK)) {
      const ac = a.gemi === undefined ? u.n >= a.sv : a.gemi === 0 ? c.Level >= 8 : h.g >= a.gemi, b = BALIK_ID.filter((id) => BALIK[id].yer[k]).sort((p, q) => balikNadir(q) - balikNadir(p)).slice(0, 5);
      B.append(el("div", "bk-r yer" + (ac ? "" : " kapali"), el("div", "", el("b", "", a.ad), el("span", "", ac ? a.yer : a.gemi === undefined ? `${a.sv}. balıkçılık seviyesinde` : a.gemi ? `${GEMILER[a.gemi].ad} ister` : "8. seviyede")), el("div", "bk-ler", ...b.map((id) => { const i = Icon(id, "bk-k" + (h.f[id] ? "" : " gor")).el; i.style.setProperty("--r", RENK[balikNadir(id)]); return i; }))));
    }
    this.body.Add(Text("Rütbeler", "section"));
    RUTBE.forEach(([s, ad, yazi], i) => B.append(el("div", "bk-r" + (i === r ? " on" : i > r ? " kapali" : ""), el("em", "bk-no", String(s)), el("div", "", el("b", "", ad), el("span", "", yazi)))));
    this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
    this.foot.Add(Btn("Suya git", "btn primary", () => { const o = oyun(), y = window.eldoria.suBul?.(this.s.Data.Zone, this.s.Self, this.s.SelfPos); this.Close(); y ? o.$yereGit(y.x, y.z) : o.Hud.Toast("Yakında olta atılacak su yok", false); }));
  },
  yem(c, h, u) {
    const B = this.body.el;
    this.body.Add(Text("Doğru yem doğru balığı çağırır. Balık vurunca yem gider.", "text muted"));
    for (const r of URET) if (r.g === "yem") B.append(uretSatir(this, c, u.n, r));
    this.body.Add(Text("Malzeme", "section"));
    for (const r of URET) if (r.g === "malzeme") B.append(uretSatir(this, c, u.n, r));
  },
  mutfak(c, h, u) {
    const B = this.body.el, n = simdi(), g = [[c.$yemek, 0], [c.$iksir, 0], [c.$guvec > n ? { id: GUVEC, t: c.$guvec } : null, 0]].map(([x]) => x).filter((x) => x && x.t > n);
    for (const x of g) B.append(el("div", "bk-r on", Icon(this.s.Data.Item(x.id).Icon, "bk-ri").el, el("div", "", el("b", "", this.s.Data.Item(x.id).Name), el("span", "", `${sureYaz(x.t - n)} daha: ${YEMEK[x.id]?.yazi ?? "can +%6, saldırı +%4"}`))));
    this.body.Add(Text("Aynı anda bir yemek ve bir iksir etki eder. Yemeği çantandan yersin.", "text muted"));
    for (const r of URET) if (r.g === "mutfak") B.append(uretSatir(this, c, u.n, r));
  },
  koleksiyon(c, h) {
    const B = this.body.el, D = this.s.Data, tur = BALIK_ID.filter((id) => h.f[id]).length, yl = yildizlar(h), l = el("div", "bk-izgara"), sirali = [...BALIK_ID].sort((a, b) => balikNadir(a) - balikNadir(b) || BALIK[a].boy[0] - BALIK[b].boy[0]), hazir = BALIK_ID.filter((id) => kolHazir(h, id));
    this.note.text = `${tur}/${BALIK_ID.length} tür`;
    B.append(el("p", "bk-not", `${yl}/${BALIK_ID.length * 3} yıldız · balık satışı ve balıkçılık deneyimi +%${Math.round((yildizKat(h) - 1) * 100)}. Her on yıldız %3 ekler.`));
    if (hazir.length) { const b = Btn(`Ödülleri al (${hazir.length})`, "btn primary dn-genis", () => this.s.Request("klk", 0, 0, "")); B.append(b.el); }
    const sec = (this.$bkBalik ??= hazir[0] ?? sirali.find((id) => h.f[id]) ?? sirali[0]), dt = el("div", "bk-dt");
    for (const id of sirali) {
      const f = h.f[id], k = h.kl[id] ?? 0, v = c.CountOf(id), b = el("button", "bk-b" + (f ? "" : " yok") + (id === sec ? " on" : "") + (kolHazir(h, id) ? " hazir" : ""), Icon(id, "bk-bi").el, el("span", "", f ? BALIK[id].ad : "?"), el("i", "", ...[0, 1, 2].map((i) => el("u", i < k ? "var" : ""))), ...(v ? [el("em", "", String(v))] : []));
      b.type = "button";
      b.style.setProperty("--r", RENK[balikNadir(id)]);
      b.addEventListener("click", () => ((this.$bkBalik = id), this.Rebuild()));
      l.append(b);
      if (id === sec) l.append(dt);
    }
    B.append(l);
    const b = BALIK[sec], f = h.f[sec], k = h.kl[sec] ?? 0, es = KOL[balikNadir(sec)], yer = Object.keys(b.yer).filter((x) => b.yer[x] > 0.02).map((x) => AVLAK[x]?.ad).filter(Boolean), oz = { altin_koi: 3, mavi_ruh: 4, ates_baligi: 5, kor_yilani: 5, kadim_ejder: 6 }[sec];
    const kart = el("div", "bk-kart", Icon(sec, "bk-bk" + (f ? "" : " gor")).el, el("div", "", el("b", "", f ? b.ad : "Tanımadığın bir balık"), el("span", "", f ? `Rekorun ${boyYaz(f[1])}, ${kiloYaz(kiloHesap(sec, f[1]))}` : `Sv ${balikSeviye(b.boy[0])}–${balikSeviye(b.boy[1])}`), el("span", "", yer.join(", ")), ...(oz ? [el("span", "", `Yemi: ${YEM[oz].ad}`)] : []), ...(f && b.yazi ? [el("small", "", b.yazi)] : [])));
    kart.style.setProperty("--r", RENK[balikNadir(sec)]);
    dt.append(kart);
    if (k < 3) { const o = kolOdul(sec, k, c.Level); dt.append(el("div", "bk-r", el("em", "bk-no", String(k + 1)), el("div", "", el("b", "", `${k + 1}. yıldız: ${es[k]} tane tut`), el("span", "", [`${sayi(o.altin)} altın`, ...o.esya.map(([id, n]) => `${n} ${D.Item(id).Name}`)].join(", ")), el("span", "bk-mal", el("u", (f?.[0] ?? 0) >= es[k] ? "" : "yok", `${Math.min(f?.[0] ?? 0, es[k])}/${es[k]}`))), dugme("Al", () => this.s.Request("klk", 0, 0, sec), true, kolHazir(h, sec)))); }
    if (c.CountOf(sec)) dt.append(el("div", "bk-r", Icon("coin", "bk-ri").el, el("div", "", el("b", "", `Çantanda ${c.CountOf(sec)} tane`), el("span", "", `Hepsi ${sayi(c.CountOf(sec) * D.Item(sec).SellPrice * yildizKat(h))} altın`)), dugme("Sat", () => this.s.Request("bls", 0, 1, sec), false)));
    const ucuz = BALIK_ID.filter((id) => balikNadir(id) < 2 && id !== "altin_koi"), tane = ucuz.reduce((a, id) => a + c.CountOf(id), 0), deger = ucuz.reduce((a, id) => a + Math.round(c.CountOf(id) * D.Item(id).SellPrice * yildizKat(h)), 0), sat = Btn(tane ? `Balıkları sat · ${sayi(deger)}` : "Balıkları sat", "btn primary", () => this.s.Request("bls", 0, 0, ""));
    sat.SetEnabled(tane > 0);
    this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
    this.foot.Add(sat);
  },
};
const AD = [["meslek", "Meslek"], ["yem", "Yemler"], ["mutfak", "Mutfak"], ["koleksiyon", "Koleksiyon"]];
PENCERE.balikcilik = function () {
  const c = this.s.Self, h = denizHal(c), u = ustalik(h.x), sk = AD.some(([k]) => k === this.$bkSekme) ? this.$bkSekme : "meslek", g = el("div", "seg pt-sekme");
  this.title.text = "Balıkçılık";
  this.note.text = "";
  for (const [k, ad] of AD) { const b = Btn(ad, "seg-btn" + (sk === k ? " on" : ""), () => ((this.$bkSekme = k), this.Clicked?.(), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())); if (k === "koleksiyon" && BALIK_ID.some((id) => kolHazir(h, id))) b.el.classList.add("uyari"); g.append(b.el); }
  this.body.el.append(g);
  SEKME[sk].call(this, c, h, u);
};
PENCERE.balik = function () { this.$bkSekme = "koleksiyon"; this.kind = "balikcilik"; PENCERE.balikcilik.call(this); };
export const balikciAc = (sekme) => { const P = oyun().Panels; P.$bkSekme = sekme; if (P.Open) P.Close(); P.Begin("balikcilik"); };
const uyari = (c) => { const h = denizHal(c); return BALIK_ID.some((id) => kolHazir(h, id)) || (h.x > 0 && siparisler(c).some((s) => !s.tamam && c.CountOf(s.id) >= s.n)); };
MENU_EK.push(["olta", "Balıkçılık", "balikcilik", uyari]);

/* ---------- Olaylar ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "ure") return eski(o);
  const h = this.hud;
  if (o.S === "takim") return void (h.Banner(TAKIM[o.N].ad + " takım", TAKIM[o.N].yazi, 3), this.sound.Play("levelup", 0.8, 0, 1.1));
  if (o.S === "yildiz") return void (h.Toast(`Koleksiyon: ${o.N} yıldız`, true), this.sound.Play("quest", 1, 0, 1.1));
  if (o.S === "siparis") return void (h.Toast("Sipariş teslim edildi", true), this.sound.Play("quest", 0.9, 0, 1));
  this.sound.Play(o.Flag ? "heal" : "loot", 0.7, 0, 1.05);
});

/* ---------- Başarımlar (sona eklenir) ---------- */
BASARIM.push(
  ["Denizin Dili", "Balıkçılıkta 21. seviyeye ulaş", "olta", (c) => ustalik(denizHal(c).x).n, 21, 4000, 8, "Usta Balıkçı"],
  ["Suların Efendisi", "Balıkçılıkta 51. seviyeye ulaş", "olta", (c) => ustalik(denizHal(c).x).n, 51, 60000, 25, "Suların Efendisi"],
  ["Balık Defteri", "On beş ayrı balık tut", "bl_levrek", (c) => Object.keys(denizHal(c).f).length, 15, 5000, 10, "Defterdar"],
  ["Efsaneyi Gören", "Kadim Ejderha Balığı'nı tut", "kadim_ejder", (c) => denizHal(c).f.kadim_ejder?.[0] ?? 0, 1, 80000, 30, "Efsaneyi Gören"],
);

/* ---------- Sohbet ---------- */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Kutsal Havuz'da Altın Koi tuttum, parlak kaşıkla", sec(["Ne ettin, sattın mı?", "Çorbasını yap, altın bereketi verir", "Ben üç saattir turna çekiyorum"])],
  () => ["Lavda balık varmış, gerçek mi bu?", sec(["Kor Yemi'yle tutuluyor, eldiven giy", "Kızıl Çoraklık'ta, seviyen yetiyorsa"])],
  () => ["Su kaynıyorsa oraya at, nadir balık orada", sec(["Beş dakikada bir yer değiştiriyor", "Dün oradan Mavi Ruh çıktı"])],
);
CEVAP.unshift([/yem|kaynayan|koi|ruh balığı|ateş balığı|sipariş|balıkçılık/, () => ["Balıkçılık penceresinde her balığın yeri ve yemi yazıyor", "Günün üç siparişini kaçırma, altını iyi", "Otuz ikinci seviyede lav gölleri açılıyor"]]);

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.seg-btn.uyari { position: relative; } .seg-btn.uyari::after { content: ""; position: absolute; right: 5px; top: 5px; width: 8px; height: 8px; border-radius: 50%; background: #e2472e; box-shadow: 0 0 5px #e2472e; }
.bk-bas { display: flex; align-items: center; gap: 13px; margin: 0 0 6px; padding: 11px 13px; border: 1px solid #6d5433; background: linear-gradient(110deg, #1a3a47, #151012 74%); }
.bk-bas > div:not([class]) { flex: 1; min-width: 0; } .bk-olta { width: 62px; height: 62px; flex: 0 0 62px; }
.bk-bas em { font-style: normal; font-size: 14.5px; color: #8fd0ea; } .bk-bas b { display: block; margin: 0 0 5px; font: 20px/1.15 'Cinzel-Bold', serif; color: #ffe7b4; } .bk-bas span { display: block; margin-top: 3px; font-size: 12.8px; color: #b8a88a; }
.bk-bas.r4 { border-color: #ffb03a; box-shadow: inset 0 0 22px #ffb03a2a; }
.bk-c u { background: linear-gradient(180deg, #8fd6ef, #2f7fa6); }
.bk-not { margin: 2px 0 7px; font-size: 13.8px; line-height: 1.35; color: #b9ac92; }
.bk-r { display: flex; align-items: center; gap: 10px; margin: 0 0 6px; padding: 7px 9px; background: #171115; box-shadow: inset 0 0 0 1px #3f3024; }
.bk-r > div:not([class]) { flex: 1; min-width: 0; white-space: normal; }
.bk-r b { display: block; font: 15.3px/1.25 'AlegreyaSans-ExtraBold', sans-serif; color: #f2e0bd; }
.bk-r span { display: block; font-size: 13.2px; line-height: 1.3; color: #ad9d82; }
.bk-r .btn { flex: none; margin: 0; }
.bk-mal { color: #9fcf84 !important; } .bk-mal u { text-decoration: none; color: #9fcf84; } .bk-mal u.yok { color: #d98a72; }
.bk-ri { width: 42px; height: 42px; flex: 0 0 42px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.bk-r.kapali { opacity: .62; } .bk-r.tamam { opacity: .6; } .bk-r.on { box-shadow: inset 0 0 0 1px #c79a55; background: linear-gradient(90deg, #2c2115, #171115); }
.bk-no { flex: 0 0 30px; height: 26px; display: grid; place-items: center; font: normal 14px 'AlegreyaSans-ExtraBold', sans-serif; color: #2a1a08; background: linear-gradient(180deg, #ffe09a, #c08a35); clip-path: polygon(18% 0, 82% 0, 100% 50%, 82% 100%, 18% 100%, 0 50%); }
.bk-ler { display: flex; gap: 2px; } .bk-k { width: 28px; height: 28px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; border-bottom: 2px solid var(--r); }
.gor { filter: brightness(0) opacity(.55); }
.bk-dt { grid-column: 1 / -1; margin: 2px 0; }
.bk-izgara { display: grid; grid-auto-flow: dense; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 6px; margin: 4px 0 8px; }
.bk-b { position: relative; display: flex; flex-direction: column; align-items: center; gap: 1px; min-width: 0; padding: 4px 2px 5px; border: 1px solid #3f3024; border-bottom: 2px solid var(--r); background: #151013; color: #e6d8ba; font: inherit; }
.bk-b .bk-bi { width: 54px; height: 46px; background-size: contain; background-position: center; background-repeat: no-repeat; position: static; }
.bk-b.yok .bk-bi { filter: brightness(0) opacity(.5); }
.bk-b span { width: 100%; font-size: 12px; line-height: 1.1; min-height: 26px; display: grid; place-items: center; text-align: center; white-space: normal; }
.bk-b i { display: flex; gap: 4px; } .bk-b i u { width: 8px; height: 8px; transform: rotate(45deg); border: 1px solid #6a5236; background: #0d0a0b; } .bk-b i u.var { background: linear-gradient(135deg, #ffe29a, #c08a35); border-color: #ffe29a; }
.bk-b em { position: absolute; right: 3px; top: 2px; font: normal 12.5px 'AlegreyaSans-ExtraBold', sans-serif; color: #ffe7b4; text-shadow: 0 1px 2px #000; }
.bk-b.on { background: linear-gradient(180deg, #3a2c1a, #1a1316); border-color: #ffd98a; border-bottom-color: var(--r); } .bk-b.hazir { box-shadow: 0 0 0 1px #e2472e, 0 0 9px #e2472e88; }
.bk-kart { display: flex; gap: 12px; align-items: center; margin: 0 0 6px; padding: 9px 11px; border: 1px solid #6d5433; border-left: 3px solid var(--r); background: linear-gradient(110deg, #14313c, #151012 70%); }
.bk-kart > div:not([class]) { flex: 1; min-width: 0; white-space: normal; } .bk-bk { width: 96px; height: 84px; flex: 0 0 96px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.bk-kart b { display: block; font: 17px/1.2 'AlegreyaSans-ExtraBold', sans-serif; color: #ffe9bd; } .bk-kart span { display: block; font-size: 13.4px; line-height: 1.32; color: #cdbfa4; } .bk-kart small { display: block; margin-top: 3px; font-size: 13px; line-height: 1.3; font-style: italic; color: #9fb8c0; }` }));
