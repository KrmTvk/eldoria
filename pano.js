// ELDORIA 3.5.0: pazarın ilan panosu. Arama ve süzme, serbest fiyat, üretim malzemesi ticareti, alım istekleri, satış komisyonu ve ticaret geçmişi.
//   Tezgâhlar ve satış zamanı pazar.js'te. Satıcılar ve alıcılar yapay zekâdır; pencere bunu açıkça söyler.
//   Kayıt: Ek.pz = { q: [devir, alınan ilanlar…], o: [istek devri, bitenler], g: geçmiş [[zaman, tür, ad, adet, altın, kim]], t: [toplam alış, toplam satış, ödenen komisyon] }
import { yontem, sar, olay, Text, Btn, Icon, KOMUT, TOZ, oyun, tam } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz, GUVEC, BALIKLAR } from "./yasam.js";
import { KISILER, VERGI, YER, deger, cantayaKoy, mallar, tezgahDefteri, satisSuresi } from "./pazar.js";
import { TEZGAHLAR } from "./sehir.js";
import { KESE } from "./gelisim.js";
import { OT, mesSv } from "./meslek.js";
import { nitelikli } from "./nitelik.js";
import { el, sayi } from "./cuzdan.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const DEVIR = 1800, IDEVIR = 7200;
const devir = () => Math.floor(simdi() / DEVIR) % 1e7, idevir = () => Math.floor(simdi() / IDEVIR) % 1e7;
const tohum = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return new E.Rng().$ctor(h >>> 0); };

/* ================================================================ İlanlar: yarım saatte bir yenilenir */
/** Kategoriler: [kimlik, ad, süzgeç] */
export const TUR = [
  ["hep", "Hepsi", () => true],
  ["silah", "Silah", (d) => d.Type === 0 || d.Type === 11],
  ["zirh", "Zırh", (d) => [1, 2, 6, 7, 10].includes(d.Type)],
  ["taki", "Takı", (d) => [3, 8, 9, 12].includes(d.Type)],
  ["ot", "Ot ve cevher", (d) => /^(ot_|cevher_)/.test(d.Id)],
  ["mal", "Malzeme", (d) => !d.IsEquipment && !/^(ot_|cevher_|ruh_|yemek_|iksir_)|_potion$|guvec/.test(d.Id) && !BALIKLAR.includes(d.Id)],
  ["tuket", "İksir, yemek", (d) => /^(yemek_|iksir_)|_potion$|guvec/.test(d.Id) || BALIKLAR.includes(d.Id)],
  ["ruh", "Ruh taşı", (d) => /^ruh_/.test(d.Id)],
];
const DUZEN = [["guc", "Sana göre"], ["ucuz", "Ucuzdan"], ["pahali", "Pahalıdan"], ["seviye", "Seviyeye göre"]];
/* [kimlik, en küçük adet, en büyük adet, en az seviye] */
const MALLAR = [
  ["yaban_postu", 5, 40, 1], ["yirtici_disi", 5, 40, 1], ["zehir_kesesi", 5, 30, 1], ["kitin_plaka", 5, 40, 1], ["kemik_tozu", 5, 40, 1], ["lanetli_bez", 5, 30, 1], ["golem_cekirdegi", 3, 20, 8], ["kadim_recine", 5, 30, 8], ["ruh_tozu", 5, 30, 8], ["pul_parcasi", 3, 20, 20], ["savas_hurdasi", 5, 40, 1], ["yaban_eti", 5, 30, 1],
  ["cevher_demir", 5, 40, 1], ["cevher_gumus", 5, 25, 8], ["cevher_altin", 3, 16, 25], ["cevher_ay", 2, 10, 40], ["cevher_kor", 2, 8, 65], ["cevher_ejder", 1, 6, 80],
  ["kor_ozu", 2, 12, 30], ["buz_ozu", 2, 12, 30], ["isik_ozu", 2, 12, 30], ["golge_kristali", 2, 12, 30], ["ay_tasi", 1, 5, 20], ["run_parcasi", 1, 4, 35], ["dark_ore", 5, 30, 5], [TOZ, 2, 12, 8], ["efsun_tasi", 1, 6, 8], ["beceri_kitabi", 1, 3, 10], ["yoldas_mamasi", 5, 20, 10], ["yoldas_ozu", 1, 4, 15],
  ["health_potion", 5, 20, 1], ["mana_potion", 5, 20, 1], [GUVEC, 1, 5, 1], ["yemek_corba", 1, 5, 1], ["yemek_sis", 1, 5, 5], ["yemek_yahni", 1, 5, 12], ["yemek_borek", 1, 4, 20], ["yemek_kral", 1, 2, 40], ["iksir_guc", 1, 5, 8], ["iksir_tas", 1, 5, 12], ["iksir_av", 1, 5, 18], ["iksir_ruzgar", 1, 4, 24], ["iksir_sans", 1, 4, 30], ["iksir_yasam", 1, 3, 36], ["iksir_ejder", 1, 2, 50],
  [BALIKLAR[0], 2, 10, 3], [BALIKLAR[1], 1, 5, 6], [BALIKLAR[2], 1, 3, 12],
];
const OTSV = [1, 5, 10, 16, 20, 30, 35, 48, 60, 70];
export function ilanlar(veri, c) {
  const dv = devir(), bant = Math.floor(c.Level / 5), an = `${dv}|${bant}|${c.Class.Id}|${c.Name}`;
  if (c.$ilan?.an === an) return c.$ilan.l;
  const r = tohum(an), L = c.Level, l = [], kim = () => KISILER[r.Int(0, KISILER.length - 1)];
  const ekle = (d, n, arti, ef, kat) => {
    const taban = d.IsEquipment ? d.Price * (1 + 0.35 * arti) * (1 + 0.16 * (ef?.length ?? 0)) : d.Price * n;
    l.push({ d, n, arti, ef, kat, kim: kim(), fiyat: Math.max(2, Math.round(taban * kat)) });
  };
  const havuz = [...veri.Items.Values].filter((d) => d.IsEquipment && !d.Honor && !d.Efsane && !d.Ozel && !d.Temel && !d.Kok && d.Level >= Math.min(L - 14, 76) && d.Level <= L + 6 && (!d.ClassId || d.ClassId === c.Class.Id));
  const turler = [0, 0, 11, 1, 2, 6, 7, 10, 3, 8, 9, 12];
  for (let i = 0; i < 52 && havuz.length; i++) {
    const t = turler[i % turler.length], h = havuz.filter((d) => d.Type === t);
    if (!h.length) continue;
    const z = r.Range(0, 100), no = z < 13 ? 2 : z < 58 ? 1 : 0, kok = h[r.Int(0, h.length - 1)], d = nitelikli(veri, kok, no);
    const ef = kok.Level >= 6 && no ? W.EfsunAt.call({ rng: r }, r.Int(1, no + 1), [], { C: c }) : null;
    ekle(d, 1, Math.min(7, r.Int(0, 3 + Math.floor(L / 25))), ef, r.Range(0.9, 1.55));
  }
  for (const [id, a, b, sv] of [...MALLAR, ...OT.map((o, i) => [o[0], 4, 24, OTSV[i]])]) {
    const d = veri.Item(id);
    if (!d || L < sv) continue;
    for (let q = r.Chance(0.62) ? 2 : 1; q > 0; q--) if (r.Chance(0.72)) ekle(d, r.Int(a, b), 0, null, r.Range(0.86, 1.5));
  }
  for (let i = 0; i < 9; i++) { const t = ["alp", "yirtici", "avci", "er", "can", "kaya", "cevik"][r.Int(0, 6)], k = L < 20 ? 1 : r.Chance(0.35) ? 2 : L >= 60 && r.Chance(0.12) ? 3 : 1; ekle(veri.Item(`ruh_${t}_${k}`), r.Int(1, k === 1 ? 5 : 2), 0, null, r.Range(0.9, 1.5)); }
  l.forEach((m, i) => (m.no = i));
  c.$ilan = { an, l };
  return l;
}
/** Bu yarım saatte alınmış ilanlar */
const pz = (c) => (c.Ek.pz ??= { q: [0], o: [0, 0], g: [], t: [0, 0, 0] });
const alinan = (c) => { const p = pz(c), d = devir(); if (p.q[0] !== d) p.q = [d]; return p.q; };
const gecmis = (c, tur, ad, n, altin, kim) => { const p = pz(c); p.g.unshift([simdi(), tur, String(ad).slice(0, 60), n, Math.round(altin), kim]); p.g.length = Math.min(40, p.g.length); if (tur < 2) p.t[tur] += Math.round(altin); else p.t[1] += Math.round(altin); };
window.eldoria.$pzYaz = gecmis; // pazar.js (tezgâh alışverişi) buradan yazar
/** Satış olunca: komisyon ve geçmiş */
window.eldoria.$pzSatis = (c, x, brut) => { gecmis(c, 1, x.ad, 1, x.altin, x.kim); pz(c).t[2] += Math.max(0, Math.round(brut - x.altin)); };
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).pz;
    if (o) c.Ek.pz = { q: (Array.isArray(o.q) ? o.q : [0]).slice(0, 260).map((x) => tam(x, 0, 1e7)), o: [tam(o.o?.[0], 0, 1e7), tam(o.o?.[1], 0, 255)], g: (Array.isArray(o.g) ? o.g : []).slice(0, 40).filter(Array.isArray).map((x) => [tam(x[0], 0, 4e9), tam(x[1], 0, 2), String(x[2] ?? "").slice(0, 60), tam(x[3], 1, 9999), tam(x[4], 0, 1e10), String(x[5] ?? "").slice(0, 20)]), t: [0, 1, 2].map((i) => tam(o.t?.[i], 0, 1e12)) };
  } catch {}
  return c;
});
/** N: ilan sırası, Id: devir (pencere açıkken yenilenmiş olabilir) */
KOMUT.pza = function (p, k) {
  const c = p.C, m = ilanlar(this.Data, c)[k.N], q = alinan(c);
  if (!m || k.Id !== devir()) return this.Fail(p, "İlanlar az önce yenilendi.");
  if (this.sinama) return this.Fail(p, "Mücadele sürerken pazara bakamazsın.");
  if (q.includes(k.N, 1)) return this.Fail(p, "Bu ilan satıldı.");
  if (c.Gold < m.fiyat) return this.Fail(p, "Altının yetmiyor.");
  if (m.d.IsEquipment ? !c.Bag.includes(null) : !c.CanAdd(m.d, m.n)) return this.Fail(p, "Çantan dolu.");
  c.Gold -= m.fiyat;
  q.push(k.N);
  const s = new E.ItemStack().$ctor(m.d, m.n, m.arti);
  if (m.ef) s.Ef = m.ef.map((e) => [...e]);
  cantayaKoy(this, p, s);
  gecmis(c, 0, (m.arti ? `+${m.arti} ` : "") + m.d.Name, m.n, m.fiyat, m.kim);
  p.Touch();
  this.Emit(olay({ T: "pza", S: m.d.Id, N: m.n, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "pza" || t === "pzi");

/* ================================================================ İstekler: iki saatte bir altı alıcı, pazarın üstünde fiyat verir */
const ISTEK = [
  ["yaban_postu", 12, 1], ["yirtici_disi", 12, 1], ["kemik_tozu", 12, 1], ["savas_hurdasi", 12, 1], ["kitin_plaka", 10, 1], ["zehir_kesesi", 10, 5], ["yaban_eti", 10, 1], ["lanetli_bez", 10, 10], ["ruh_tozu", 10, 14], ["golem_cekirdegi", 8, 14], ["pul_parcasi", 8, 30],
  ["cevher_demir", 14, 1], ["cevher_gumus", 10, 8], ["cevher_altin", 8, 25], ["cevher_ay", 5, 45], ["cevher_kor", 4, 70], ["cevher_ejder", 3, 85], ["kor_ozu", 5, 35], ["buz_ozu", 5, 35], ["isik_ozu", 5, 35], ["golge_kristali", 5, 35],
  [BALIKLAR[0], 6, 3], [BALIKLAR[1], 4, 8], ["yemek_corba", 3, 5], ["yemek_sis", 3, 12], ["yemek_yahni", 3, 25], ["iksir_guc", 3, 15], ["iksir_tas", 3, 22], ["iksir_av", 3, 30], ["iksir_ruzgar", 3, 40],
];
const SOZ = ["Atölyede bekleyen iş var.", "Loncama lazım, acele.", "Fiyatı ben söyledim, pazarlık yok.", "Akına çıkıyoruz, eksik kalmasın.", "Getirene hayır duası da benden.", "Depom boşaldı.", "Yarına kalırsa istemem.", "Çırağım yine yanlış saymış."];
export function istekler(veri, c) {
  const dv = idevir(), an = `i${dv}|${Math.floor(c.Level / 5)}|${c.Name}`;
  if (c.$istek?.an === an) return c.$istek.l;
  const r = tohum(an), L = c.Level, l = [], h = [...ISTEK, ...OT.map((o, i) => [o[0], 8, OTSV[i]])].filter(([id, , sv]) => L >= sv && L <= sv + 75 && veri.Item(id));
  while (l.length < 6 && h.length) {
    const [[id, n, sv]] = h.splice(r.Int(0, h.length - 1), 1), d = veri.Item(id), adet = Math.max(1, Math.round(n * r.Range(0.6, 1.6) * (1 + Math.min(1.5, (L - sv) / 40))));
    l.push({ id, n: adet, altin: Math.round(d.Price * adet * r.Range(1.15, 1.7)), kim: KISILER[r.Int(0, KISILER.length - 1)], soz: SOZ[r.Int(0, SOZ.length - 1)], no: l.length });
  }
  c.$istek = { an, l };
  return l;
}
const biten = (c) => { const p = pz(c), d = idevir(); if (p.o[0] !== d) p.o = [d, 0]; return p.o; };
KOMUT.pzi = function (p, k) {
  const c = p.C, i = istekler(this.Data, c)[k.N], b = biten(c);
  if (!i || k.Id !== idevir()) return this.Fail(p, "İstekler az önce yenilendi.");
  if (b[1] & (1 << k.N)) return;
  if (!c.RemoveItem(i.id, i.n)) return this.Fail(p, `${i.n} ${this.Data.Item(i.id).Name} gerekiyor.`);
  b[1] |= 1 << k.N;
  c.Gold = E.World.AddGold(c.Gold, i.altin);
  gecmis(c, 2, this.Data.Item(i.id).Name, i.n, i.altin, i.kim);
  p.Touch();
  this.Emit(olay({ T: "pzi", S: i.kim, N: i.altin, OnlyFor: p.Id }));
};
export const istekHazir = (veri, c) => istekler(veri, c).some((i) => !(biten(c)[1] & (1 << i.no)) && c.CountOf(i.id) >= i.n);
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "pza") { const d = this.session.Data.Item(o.S); this.sound.Play("gold", 0.8, 0, 1); return this.hud.Toast(`${d.Name}${o.N > 1 ? " ×" + o.N : ""} alındı`, true); }
  if (o.T === "pzi") { this.sound.Play("gold", 1, 0, 1.1); return this.hud.Toast(`${o.S} teşekkür etti: +${sayi(o.N)} altın`, true); }
  eski(o);
});

/* ================================================================ Kendi tezgâhına kesedeki malzemeyi koymak: S eşya, N adet, Id fiyat yüzdesi */
KOMUT.tzm = function (p, k) {
  const c = p.C, d = KESE.has(k.S) ? this.Data.Item(k.S) : null, n = tam(k.N, 1, 9999), z = tezgahDefteri(c), kat = tam(k.Id, 50, 250) / 100;
  if (!d) return;
  if (z.s.length >= YER(c)) return this.Fail(p, "Tezgâhında yer kalmadı.");
  if (!c.RemoveItem(d.Id, n)) return this.Fail(p, "O kadar yok.");
  const s = new E.ItemStack().$ctor(d, n, 0);
  z.s.push({ e: JSON.parse(E.Character.StackJson(s).ToString()), c: Math.max(2, Math.round(deger(s) * kat)), t: simdi() + satisSuresi(kat, this.rng) });
  p.Touch();
};

/* ================================================================ Pencere: beş sekme */
const SEKME = ["İlanlar", "Tezgâhlar", "Tezgâhım", "İstekler", "Geçmiş"];
const F = { tur: "hep", nad: -1, kus: false, sira: "guc", ara: "", son: 30 };
const kucuk = (s) => s.toLocaleLowerCase("tr-TR").replace(/[âîû]/g, (x) => ({ â: "a", î: "i", û: "u" })[x]);
const TUR_YAZI = { 0: "Silah", 1: "Başlık", 2: "Zırh", 3: "Bileklik", 6: "Eldiven", 7: "Ayakkabı", 8: "Kolye", 9: "Küpe", 10: "Pantolon", 11: "İkinci ekipman", 12: "Yüzük" };
const eskiTezgahlar = PENCERE.pazar, eskiBenim = PENCERE.benim;
const cip = (ad, on, f) => { const b = el("button", "pn-cip" + (on ? " on" : ""), ad); b.type = "button"; b.addEventListener("click", f); return b; };
const guclu = (c, m) => { if (!m.d.IsEquipment) return 0; const s = new E.ItemStack().$ctor(m.d, 1, m.arti); if (m.ef) s.Ef = m.ef; return s.Power - (c.Equip[m.d.Type]?.Power ?? 0); };
/** Kuşanabileceği ve elindekinden güçlü olan öne gelir */
const uyar = (c, m) => (m.d.IsEquipment && m.d.Level <= c.Level ? guclu(c, m) : 0);
const GOVDE = [
  function () { // ilanlar
    const c = this.s.Self, D = this.s.Data, B = this.body.el, hep = ilanlar(D, c);
    const ara = el("input", "pn-ara"); ara.type = "search"; ara.placeholder = "Eşya, takım ya da satıcı ara"; ara.value = F.ara; ara.autocomplete = "off"; ara.setAttribute("enterkeyhint", "search");
    const tur = el("div", "pn-serit"), suz = el("div", "pn-serit"), liste = el("div", "pn-liste");
    const ciz = () => {
      tur.replaceChildren(...TUR.map(([id, ad]) => cip(ad, F.tur === id, () => ((F.tur = id), (F.son = 30), ciz()))));
      suz.replaceChildren(
        cip(DUZEN.find((x) => x[0] === F.sira)[1] + " ▾", true, () => ((F.sira = DUZEN[(DUZEN.findIndex((x) => x[0] === F.sira) + 1) % DUZEN.length][0]), ciz())),
        cip("Kuşanabildiğim", F.kus, () => ((F.kus = !F.kus), ciz())),
        ...[["Sıradan", 0], ["Nadir", 1], ["Destansı", 2]].map(([ad, i]) => cip(ad, F.nad === i, () => ((F.nad = F.nad === i ? -1 : i), ciz()))),
      );
      const q = alinan(c), sz = TUR.find((x) => x[0] === F.tur)[2], k = kucuk(F.ara.trim());
      let l = hep.filter((m) => !q.includes(m.no, 1) && sz(m.d) && (F.nad < 0 || m.d.Rarity.Index === F.nad) && (!F.kus || (m.d.IsEquipment && m.d.Level <= c.Level)) && (!k || kucuk(m.d.Name).includes(k) || kucuk(m.kim).includes(k) || (m.d.IsEquipment && kucuk(TUR_YAZI[m.d.Type] ?? "").includes(k))));
      const s = { ucuz: (a, b) => a.fiyat - b.fiyat, pahali: (a, b) => b.fiyat - a.fiyat, seviye: (a, b) => b.d.Level - a.d.Level || a.fiyat - b.fiyat, guc: (a, b) => Math.max(0, uyar(c, b)) - Math.max(0, uyar(c, a)) || a.fiyat - b.fiyat }[F.sira];
      l = l.sort(s);
      liste.replaceChildren(el("div", "pn-say", l.length ? `${l.length} ilan · ${sureYaz(DEVIR - (simdi() % DEVIR))} sonra yenilenir` : "Bu süzgece uyan ilan yok."));
      for (const m of l.slice(0, F.son)) {
        const g = guclu(c, m), al = Btn(this.Num(m.fiyat), "btn small altinli" + (c.Gold >= m.fiyat ? " primary" : ""), () => this.s.Request("pza", devir(), m.no, ""));
        al.SetEnabled(c.Gold >= m.fiyat);
        const alt = [m.d.IsEquipment ? `Sv ${m.d.Level} ${TUR_YAZI[m.d.Type]}` : m.n > 1 ? `tanesi ${this.Num(Math.max(1, Math.round(m.fiyat / m.n)))}` : null, m.ef?.length ? `${m.ef.length} özellik` : null, m.kim].filter(Boolean).join(" · ");
        const r = this.Row(m.d, `${m.arti ? "+" + m.arti + " " : ""}${m.d.Name}${m.n > 1 ? " ×" + m.n : ""}`, alt, al).el, not = el("div", "pn-not");
        if (g > 0 && m.d.Level <= c.Level) not.append(el("i", "iyi", `seninkinden güçlü +${sayi(g)}`));
        if (m.kat < 0.98) not.append(el("i", "ucuz", "ucuz"));
        if (not.childNodes.length) r.querySelector(".item-row-body")?.append(not);
        if (m.d.IsEquipment) r.addEventListener("click", (e) => { if (e.target.closest(".btn")) return; const v = r.nextElementSibling; if (v?.classList.contains("pn-ayr")) return v.remove(); const st = new E.ItemStack().$ctor(m.d, 1, m.arti); if (m.ef) st.Ef = m.ef; const a = el("div", "pn-ayr", this.Detail(st, c.Equip[m.d.Type]).el); r.after(a); });
        liste.append(r);
      }
      if (l.length > F.son) { const b = Btn(`${l.length - F.son} ilan daha`, "btn", () => ((F.son += 30), ciz())); liste.append(b.el); }
    };
    ara.addEventListener("input", () => ((F.ara = ara.value), (F.son = 30), ciz()));
    ara.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") ara.blur(); });
    B.append(ara, tur, suz, liste);
    ciz();
  },
  function () { eskiTezgahlar.call(this); },
  function () { eskiBenim.call(this); },
  function () { // istekler
    const c = this.s.Self, D = this.s.Data, b = biten(c);
    this.body.Add(Text(`Alıcılar pazardan fazlasını verir. Yeni istekler ${sureYaz(IDEVIR - (simdi() % IDEVIR))} sonra gelir.`, "text muted"));
    for (const i of istekler(D, c)) {
      const d = D.Item(i.id), v = c.CountOf(i.id), bit = b[1] & (1 << i.no), dg = bit ? Text("Verildi", "text muted") : Btn(this.Num(i.altin), "btn small altinli" + (v >= i.n ? " primary" : ""), () => this.s.Request("pzi", idevir(), i.no, ""));
      if (!bit) dg.SetEnabled(v >= i.n);
      const r = this.Row(d, `${i.n} ${d.Name}`, `${i.kim}: ${i.soz}`, dg).el;
      r.querySelector(".item-row-body")?.append(el("div", "pn-not", el("i", v >= i.n ? "iyi" : "", bit ? "tamamlandı" : `sende ${sayi(v)}`)));
      if (bit) r.classList.add("yok");
      this.body.el.append(r);
    }
  },
  function () { // geçmiş
    const c = this.s.Self, p = pz(c), B = this.body.el;
    B.append(el("div", "pn-ozet", ...[["Aldıkların", p.t[0]], ["Sattıkların", p.t[1]], ["Komisyon", p.t[2]]].map(([a, n]) => el("div", "", el("b", "", sayi(n)), el("span", "", a)))));
    this.body.Add(Text(`Satış komisyonu %${Math.round(VERGI * 100)}: tezgâhında satılan malın altınından kesilir.`, "text muted"));
    if (!p.g.length) return void this.body.Add(Text("Henüz alışverişin yok.", "text"));
    for (const [t, tur, ad, n, altin, kim] of p.g) B.append(el("div", "pn-gec" + (tur ? " sat" : ""), el("div", "", el("b", "", `${ad}${n > 1 ? " ×" + n : ""}`), el("span", "", `${kim} · ${tur === 0 ? "aldın" : tur === 1 ? "tezgâhından aldı" : "istediğini verdin"} · ${sureYaz(Math.max(60, simdi() - t))} önce`)), el("em", "", `${tur ? "+" : "−"}${sayi(altin)}`)));
  },
];
const pazarAc = function (no) {
  const c = this.s.Self, D = this.s.Data;
  this.$pzS = no;
  const g = el("div", "seg pn-seg");
  SEKME.forEach((ad, i) => { const b = Btn(ad, "seg-btn" + (i === no ? " on" : "") + (i === 3 && istekHazir(D, c) ? " uyari" : ""), () => ((this.$sat = -1), (this.$satK = null), (this.$pzS = i), this.Clicked?.(), (this.body.scrollOffset = U.Vector2?.zero ?? this.body.scrollOffset), this.Go("pazar"))); g.append(b.el); });
  this.body.el.append(g);
  GOVDE[no].call(this);
  this.title.text = "Pazar";
  this.note.text = this.Num(c.Gold) + " altın";
  this.foot.el.replaceChildren();
  this.foot.Add(Btn("Takas", "btn", () => this.Go("takas")));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.body.Add(Text("Pazardaki satıcılar ve alıcılar yapay zekâdır.", "text muted"));
};
PENCERE.pazar = function () { pazarAc.call(this, this.$pzS ?? 0); };
PENCERE.benim = function () { this.$pzS = 2; pazarAc.call(this, 2); };
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.pn-seg { margin: 0 0 10px; } .pn-seg .seg-btn { flex: 1; min-width: 0; padding: 0 2px; font-size: 14px; }
.pn-ara { width: 100%; height: 42px; margin: 0 0 8px; padding: 0 13px; border: 1px solid #5c4327; border-radius: 0; background: #0f0b0d; color: #f4e6c9; font: 16px 'AlegreyaSans-Medium'; -webkit-appearance: none; appearance: none; -webkit-user-select: text; user-select: text; }
.pn-ara:focus { outline: 0; border-color: #e0ab52; } .pn-ara::placeholder { color: #85786a; }
.pn-serit { display: flex; gap: 6px; overflow-x: auto; margin: 0 -2px 8px; padding: 0 2px 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; } .pn-serit::-webkit-scrollbar { display: none; }
.pn-cip { flex: 0 0 auto; height: 34px; padding: 0 12px; border: 1px solid #4c3823; background: #171113; color: #cdbfa8; font: 15px 'AlegreyaSans-Medium'; }
.pn-cip.on { border-color: #e0ab52; background: linear-gradient(180deg, #5a3c1c, #2a1c12); color: #ffe2ab; }
.pn-say { margin: 2px 0 7px; font-size: 14px; color: #a89a86; }
.pn-liste { display: flex; flex-direction: column; } .pn-liste > .btn { align-self: center; margin-top: 6px; }
.pn-not { display: flex; gap: 10px; margin-top: 2px; } .pn-not i { font: normal 14px 'AlegreyaSans-ExtraBold'; color: #a89a86; } .pn-not .iyi { color: #9fdc7c; } .pn-not .ucuz { color: #ffcf6a; }
.pn-ayr { margin: -4px 0 8px; padding: 9px 12px; border: 1px solid #5a4226; border-top: 0; background: rgba(15,11,12,.9); }
.pn-ozet { display: flex; gap: 8px; margin: 0 0 8px; } .pn-ozet div { flex: 1; padding: 8px 6px; text-align: center; border: 1px solid #43321f; background: rgba(20,14,15,.8); } .pn-ozet b { display: block; font: 17px 'AlegreyaSans-ExtraBold'; color: #ffd98a; } .pn-ozet span { font-size: 14px; color: #a89a86; }
.pn-gec { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 2px; border-bottom: 1px solid #2c2118; } .pn-gec b { display: block; font: 16px/1.2 'AlegreyaSans-ExtraBold'; color: #f0e0c0; } .pn-gec span { font-size: 14px; color: #9c8f7c; } .pn-gec em { flex: 0 0 auto; font: normal 16px 'AlegreyaSans-ExtraBold'; color: #d9a08a; } .pn-gec.sat em { color: #a8dc84; }
.fy-sec { margin: 8px 0 4px; } .fy-sec input[type=range] { width: 100%; height: 34px; accent-color: #e0ab52; } .fy-ust { display: flex; justify-content: space-between; align-items: baseline; } .fy-ust b { font: 20px 'AlegreyaSans-ExtraBold'; color: #ffd98a; } .fy-ust span { font-size: 14.5px; color: #b7a88f; }
` }));
