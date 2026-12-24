// ELDORIA 2.3.0: Kara Hisar kale savaşı. Haftada dört kez, saatinde açılır; yedi aşama.
//   1 savaş öncesi hazırlık  2 savaş alanına giriş  3 kale kapıları  4 iç avlu  5 kale muhafızları  6 taht odası  7 hâkimiyetin ilanı
//   Kazanan lonca bir sonraki savaşa kadar kalenin sahibidir; kale seninse aynı yedi aşamada savunursun. Savaş dışında talim yapılır.
//   Kayıt: Ek.kb = { s: kazandığın son savaşın numarası, v: vergi günü, f: fetih, d: savunma, g: [gün, bugünkü talim], b: baktığın son savaş }
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, ETKINLIK, TOZ, tam, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, MENU_SAAT, simdi, sureYaz } from "./yasam.js";
import { kadro, hal, LONCA } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { asamaKur, odayaYol } from "./yerler.js";
import { PLAN } from "./ekplan.js";
import { yzLonca, amblem } from "./lonca.js";
import { el, sayi, kar, gunNo } from "./cuzdan.js";
import "./zindan_akil.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const SEVIYE = 12, Y = PLAN.kale, SURE = 7200;
const yer = (x, z) => V(Y.x + x, Y.z + z);
const KRALLIK_AD = ["", "Valtheria", "Drakonia"];

/* ================================================================ Savaş saatleri (İstanbul): Salı, Perşembe, Cumartesi 20.00; Pazar 15.00; ikişer saat */
const GUNLER = [[2, 20], [4, 20], [6, 20], [0, 15]], GUN_AD = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
/* Hafta pazartesi başlar; savaşlar hafta içindeki yerine göre sıralı */
const SIRALI = GUNLER.map(([g, s]) => [(g + 6) % 7, g, s]).sort((a, b) => a[0] - b[0]);
const haftaBasi = (h) => (h * 7 - 3) * 86400 - 10800;
const savasAni = (no) => haftaBasi(Math.floor(no / 4)) + SIRALI[no % 4][0] * 86400 + SIRALI[no % 4][2] * 3600;
/** Son başlayan savaşın numarası */
export const savasNo = (t = simdi()) => { let n = (Math.floor((Math.floor((t + 10800) / 86400) + 3) / 7) + 1) * 4 - 1; while (savasAni(n) > t) n--; return n; };
export const kaleZaman = () => {
  const t = window.eldoria.$kaleAcik ? savasAni(savasNo()) + 60 : simdi(), no = savasNo(t), bas = savasAni(no), acik = t < bas + SURE, s = SIRALI[(no + 1) % 4];
  return { no, acik, kalan: acik ? bas + SURE - t : savasAni(no + 1) - t, sonraki: `${GUN_AD[s[1]]} ${s[2]}.00` };
};

/* ================================================================ Veri */
const er = (id, name, model, o) => ({ id, name, model, level: 12, hp: 420, atk: 31, def: 11, xp: 150, gold: [0, 0], speed: 4.9, aggro: 40, leash: 60, behavior: "brute", range: 2.4, interval: 1.7, windup: 0.5, radius: 0.5, respawn: 1e9, scale: 1, boss: false, drops: [], ...o });
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([
    ...JSON.parse(metin["Data/monsters"]),
    er("kale_kapi", "Hisar Kapısı", "kale_kapi", { hp: 5200, atk: 0, def: 16, xp: 0, speed: 0, aggro: 0, radius: 2.4 }),
    er("kale_koc", "Koçbaşı", "kocbasi", { hp: 1000, atk: 0, xp: 0, speed: 0, aggro: 0, behavior: "pet", radius: 1.5 }),
    er("kale_sancak", "Hisar Sancağı", "sancak_diregi", { hp: 6000, atk: 0, def: 12, xp: 0, speed: 0, aggro: 0, behavior: "pet", radius: 1.5 }),
    er("kale_bey", "Kale Beyi Karaca", "captain", { hp: 4200, atk: 40, def: 16, xp: 1500, behavior: "boss", scale: 1.42, range: 3.2, interval: 2, windup: 0.9, radius: 0.85, boss: true, title: "Hisarın beyi" }),
    er("kale_yuzbasi", "Hisar Yüzbaşısı", "captain", { hp: 1500, atk: 35, def: 14, xp: 500, scale: 1.18, range: 2.8, windup: 0.65, radius: 0.7 }),
    er("kale_muhafiz", "Kale Muhafızı", "soldier", { hp: 900, atk: 33, def: 13, xp: 260, scale: 1.14, range: 2.5, windup: 0.55, radius: 0.6 }),
  ]);
};

/* ================================================================ Kayıt ve sahiplik */
const bos = () => ({ s: 0, v: 0, f: 0, d: 0, g: [0, 0], b: savasNo() });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()), k = o.kb, a = o.kl;
    if (k) c.Ek.kb = { s: tam(k.s, 0, 1e6), v: tam(k.v, 0, 1e6), f: tam(k.f, 0, 1e6), d: tam(k.d, 0, 1e6), g: [tam(k.g?.[0], 0, 1e6), tam(k.g?.[1], 0, 99)], b: tam(k.b, 0, 1e6) };
    /* 2.2.0 ve öncesi: günlük kuşatma. Kale elindeyse bir sonraki savaşa kadar sende kalır */
    else if (Array.isArray(a)) c.Ek.kb = { ...bos(), f: tam(a[4], 0, 1e6), d: tam(a[5], 0, 1e6), v: tam(a[2], 0, 1e6), s: a[0] && gunNo() - Math.max(a[1], a[3]) <= 2 ? savasNo() : 0 };
  } catch {}
  return c;
});
const kb = (c) => {
  const k = (c.Ek.kb ??= bos()), z = kaleZaman(), biten = z.acik ? z.no - 1 : z.no;
  /* Katılmadığın savaşı loncan sensiz verir: beş savaştan ikisini kazanır */
  while (k.b < biten) { k.b++; if (k.s === k.b - 1 && k.s && kar(k.b * 71 + c.Name.length * 13) < 0.4) k.s = k.b; }
  return k;
};
/** Kale şu an kimin? { biz, ad, e, f } */
export const kaleSahibi = (veri, c) => {
  const k = kb(c), z = kaleZaman(), son = z.acik && k.s !== z.no ? z.no - 1 : z.no;
  if (c.Ek.l && k.s === son && k.s) return { biz: true, ad: c.Ek.l.a, e: c.Ek.l.e, f: c.Faction.Index, no: 0 };
  const f = 3 - c.Faction.Index, i = Math.floor(kar(son * 97 + 11) * LONCA[f].length), y = yzLonca(veri, f, i);
  return { biz: false, ad: y.ad, e: y.e, f, no: i };
};
export const kaleBeyi = (c) => !!c.Ek.kb?.s && !!c.Ek.l && kaleSahibi(oyun()?.Data ?? window.eldoria.root.Data, c).biz;
export const kaleSayi = (c, ne = "f") => c.Ek.kb?.[ne] ?? 0;
/** Bu savaşı bu kahraman kazandı mı */
const kazandi = (c) => { const z = kaleZaman(); return z.acik && kb(c).s === z.no; };
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski();
  if (this.Ek.kb?.s && this.Ek.l && kaleBeyi(this)) (s.Atk = Math.round(s.Atk * 1.02)), (s.Hp = Math.trunc(s.Hp * 1.03));
  return s;
});

/* ================================================================ Savaş alanındakiler */
const AVLU = [0, 17], BAYRAK = [[-12.5, 11], [12.5, 11], [0, 25]];
const dostlar = (w) => w.monsters.a.filter((m) => m.$er && m.Sinama && !m.Dead && m.$er.dost);
const canlilar = (w, s) => [...s.kalan].map((i) => w.FindMonster(i)).filter((m) => m && !m.Dead);
/** Loncandan yardıma gelenler: önce üyelerin, sonra krallığından başkaları. Düştükçe yenisi gelir */
W.KaleDost = function (s, burada, ev, kapi) {
  const p = burada[0];
  if (!p) return;
  const l = dostlar(this), kac = 5 + (s.oncu ? 2 : 0) - Math.min(2, p.Grup?.length ?? 0);
  for (const m of l) m.$er.ev = yer(ev[0] + ((m.Id * 37) % 9) - 4, ev[1] + ((m.Id * 53) % 5) - 2);
  if (l.length >= kac || this.Time < (s.dostAt ?? 0)) return;
  s.dostAt = this.Time + (s.dostN > 5 ? 6 : 0.5);
  s.dostN = (s.dostN ?? 0) + 1;
  const uye = new Set((p.C.Ek.l?.u ?? []).map((x) => x[0])), aday = kadro(this.Data).filter((o) => o.f === p.Side && !uyelik(p.C).includes(o.no) && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead)).sort((a, b) => uye.has(b.no) - uye.has(a.no) || kar(a.no * 7 + s.dostN) - kar(b.no * 7 + s.dostN));
  if (!aday.length) return;
  const m = this.ErKoy(aday[0], { yer: yer(((s.dostN * 7) % 16) - 8, kapi), taraf: p.Side, sv: p.C.Level, ev: yer(...ev), gor: 15, can: 0.95, vur: 0.8, sinama: true, yaw: 0 });
  m.$er.dost = true;
};
W.KaleDusman = function (s, p, x, z, o = {}) {
  const L = p.C.Level, aday = kadro(this.Data).filter((k) => k.f === s.taraf && !this.monsters.a.some((m) => m.$er?.o === k && !m.Dead)).sort((a, b) => (b.lonca === s.rakip) - (a.lonca === s.rakip));
  if (!aday.length) return null;
  const k = aday[(s.dusN = (s.dusN ?? 3) + 1) * 13 % Math.min(14, aday.length)], n = p.Grup?.length ?? 0;
  const m = this.ErKoy(k, { yer: yer(x, z), taraf: s.taraf, sv: L, ev: o.ev ? yer(...o.ev) : null, gor: o.gor ?? 15, can: (o.can ?? 0.85) * (1 + 0.12 * n), vur: o.vur ?? 1.05, xp: Math.round((20 + L * 9) * 0.6), sinama: true, yaw: o.yaw ?? 180, boy: o.boy ?? 1 });
  s.kalan.add(m.Id);
  m.$er.oy = 3.6;
  return m;
};
const sabit = (w, s, id, x, z, o) => {
  const m = w.EtkinlikDusmani(w.Data.Monster(id), { seviye: o.sv, can: o.can ?? 1, xp: 0, yer: yer(x, z), sabit: !!o.dost, ozel: { Faction: o.taraf, Behavior: 4 } });
  m.Pos = yer(x, z);
  m.Home = m.Pos.$c();
  m.Yaw = o.yaw ?? 180;
  m.$sabit = m.$hedef = true;
  if (o.dost) s.kalan.delete(m.Id);
  return m;
};
const yaratik = (w, s, id, x, z, o = {}) => w.EtkinlikDusmani(w.Data.Monster(id), { seviye: s.L + (o.ust ?? 0), can: (o.can ?? 1) * 1.15, hasar: o.hasar ?? 3.1, xp: o.xp ?? 0.4, yer: yer(x, z), ozel: { Faction: s.taraf, ...o.ozel } });
const nokta = (w, s, x, z, o) => w.NoktaKoy(s, { x: Y.x + x, z: Y.z + z, ...o });
const akin = (w, s, p, n, z, o) => { for (let i = 0; i < n; i++) w.KaleDusman(s, p, (i - (n - 1) / 2) * 2.2, z - (i % 2) * 2, o); };

/* ================================================================ Yedi aşama: saldırı ve savunma */
/* Hazırlık seçenekleri: [ad, açıklama, yer] */
const HAZIR = {
  saldir: [["Mancınıklar", "Kapıyı döver, surdakileri biçer", [-14, -50]], ["Şifacı çadırı", "Safların canını doldurur", [-5, -53]], ["Öncü birliği", "Yanında iki kişi daha", [5, -53]], ["Demir koçbaşı", "Kapıya iki kat hızlı vurur", [14, -50]]],
  savun: [["Kızgın yağ", "Kapı önündekileri yakar", [-10, 6]], ["Şifacı çadırı", "Safların canını doldurur", [-4, 12]], ["Burç okçuları", "Yanında iki kişi daha", [4, 12]], ["Kapı takviyesi", "Kapı bir buçuk kat dayanır", [10, 6]]],
};
const AD = ["Hazırlık", "Savaş alanı", "Kale kapısı", "İç avlu", "Muhafızlar", "Taht odası", "Hâkimiyet"];
const hazirlik = {
  kur(w, s, p) {
    s.secim = [];
    HAZIR[s.mod].forEach(([ad, , [x, z]], i) => nokta(w, s, x, z, { R: 2.2, sure: 1.3, tur: 0, tek: true, bitince: () => {
      s.secim.push(i);
      if (i === 2) s.oncu = true;
      w.Uyar(s, `${ad} hazır${s.secim.length < 2 ? ", birini daha seç" : ""}`, 2.5, 1);
      if (s.secim.length >= 2) w.NoktaSil(s);
    } }));
    w.Uyar(s, "Dört hazırlıktan ikisini seç, halkasına gir", 6, 1);
    s.hazAt = w.Time + 45;
  },
  adim(w, s) { if (w.Time > s.hazAt && s.secim.length < 2) w.NoktaSil(s), (s.secim = [...new Set([...s.secim, 1, 2])].slice(0, 2)), (s.oncu = s.secim.includes(2)); },
  bitti: (w, s) => s.secim.length >= 2,
};
/** Aşama sonunda içinde durulan halka: temizlenince açılır, dolunca aşama biter */
const tut = (x, z, soz, o = {}) => ({
  adim(w, s) { if (!s.tutKuruldu && !canlilar(w, s).length && !s.kuyruk.length) (s.tutKuruldu = true), nokta(w, s, x, z, { R: 3.8, sure: 4, tur: 0, ...o, bitince: () => (s.tutBitti = true) }), w.Uyar(s, soz, 4, 1); },
  bitti: (w, s) => s.tutBitti,
});
const ilan = {
  kur(w, s) { nokta(w, s, 0, 58, { R: 3, sure: 2.6, tur: 0, bitince: () => (s.ilanAt = w.Time + 5.5) }); w.Uyar(s, "Sancağı tahtın önüne dik!", 5, 1); },
  adim(w, s, p) {
    if (!s.ilanAt) return;
    if (!s.ilanEt) { s.ilanEt = true; for (const id of s.kimler) if (w.FindPlayer(id)) w.Emit(olay({ T: "kln", S: w.FindPlayer(id).C.Ek.l?.a ?? "", Flag: s.talim ? 1 : 0, X: Y.x, Z: Y.z + 58, OnlyFor: id })); }
    if (w.Tick % 14 === 0) w.Emit(olay({ T: "khf", X: Y.x + w.rng.Range(-14, 14), Z: Y.z + 58 + w.rng.Range(-9, 9) }));
  },
  bitti: (w, s) => s.ilanAt && w.Time >= s.ilanAt,
};
const SALDIR = [
  hazirlik,
  { /* 2: siperleri geç, ön hattı tut */
    kur(w, s, p) { for (const [x, z] of [[-9, -34], [0, -36], [9, -34], [4, -31]]) w.KaleDusman(s, p, x, z, { ev: [x, z] }); s.kuyruk.push([1, () => { for (const [x, z] of [[-12, -20], [12, -20], [0, -18]]) w.KaleDusman(s, p, x, z, { ev: [x * 0.6, -28], gor: 30 }); w.HerkeseYaz(s, "Surlardan takviye indi!"); }]); },
    ...tut(0, -28, "Ön siperi tut, ordun toplansın!"),
  },
  { /* 3: koçbaşını sür, kapıyı kır, karşı hücuma karşı kapıyı savun */
    kur(w, s, p) {
      s.kapi = sabit(w, s, "kale_kapi", 0, -6, { sv: s.L, taraf: s.taraf });
      s.koc = sabit(w, s, "kale_koc", 0, -36, { sv: s.L, taraf: p.Side, dost: true, yaw: 0 });
      for (const [x, z] of [[-6, -17], [6, -17], [0, -19]]) w.KaleDusman(s, p, x, z, { ev: [x, z] });
      s.takviye = 4;
      w.Uyar(s, "Koçbaşının yanında durun, kapıya yürüsün", 4.5, 1);
    },
    adim(w, s, p, burada) {
      const c = canlilar(w, s);
      if (!s.kapi.Dead) {
        const k = s.koc, son = Y.z - 11.6;
        if (w.Tick % 2 === 0) {
          const yakin = burada.some((q) => uz(q.Pos, k.Pos) < 6.5) || dostlar(w).filter((m) => uz(m.Pos, k.Pos) < 6).length >= 2, engel = c.some((m) => m.$er && uz(m.Pos, k.Pos) < 5);
          k.Anim = 0;
          if (yakin && !engel && k.Pos.Z < son) k.Pos = V(Y.x, Math.min(son, k.Pos.Z + 0.17));
          if (k.Pos.Z >= son - 0.05 && w.Time >= (s.vurAt ?? 0)) {
            s.vurAt = w.Time + (s.secim.includes(3) ? 1.3 : 2.4);
            w.Emit(olay({ T: "koc", Src: k.Id, X: Y.x, Z: Y.z - 7.5 }));
            w.DamageMonster(p, s.kapi, Math.round(s.kapi.MaxHp * 0.085), 0);
          }
        }
        if (s.takviye > 0 && c.filter((m) => m.$er).length < 3 && w.Time >= (s.takAt ?? 0)) s.takviye--, (s.takAt = w.Time + 5), w.KaleDusman(s, p, w.rng.Range(-7, 7), -13.5, { ev: [w.rng.Range(-7, 7), -18] });
        return;
      }
      if (!s.karsi) {
        s.karsi = true;
        s.takviye = 0;
        s.koc.ExpireAt = 0;
        s.koc.Dead = true;
        asamaKur(w.Zone, "kale", 1);
        akin(w, s, p, 5, 6, { ev: [0, -9], gor: 30, yaw: 180 });
        w.Uyar(s, "Kapı kırıldı! Karşı hücuma karşı kapıyı savunun", 5);
      }
    },
    bitti: (w, s) => s.karsi && !canlilar(w, s).length,
  },
  { /* 4: avlunun üç sancağı */
    kur(w, s, p) {
      s.bayrak = 0;
      BAYRAK.forEach(([x, z]) => nokta(w, s, x, z, { R: 3, sure: 5, tur: 2, kalici: true, bitince: () => { s.bayrak++; w.Uyar(s, s.bayrak < 3 ? `Avlunun ${s.bayrak}. sancağı bizim` : "İç avlu bizim!", 2.5, 1); } }));
      for (const [x, z] of [[-9, 14], [9, 14], [0, 22], [0, 12]]) w.KaleDusman(s, p, x, z, { ev: [x, z] });
      s.akAt = w.Time + 14;
      w.Uyar(s, "Avludaki üç sancağı da ele geçirin", 4.5, 1);
    },
    adim(w, s, p) { if (w.Time >= s.akAt && s.bayrak < 3 && canlilar(w, s).length < 5) (s.akAt = w.Time + 15), w.KaleDusman(s, p, -6, 30, { ev: [0, 18], gor: 30 }), w.KaleDusman(s, p, 6, 30, { ev: [0, 18], gor: 30 }); },
    bitti: (w, s) => s.bayrak >= 3,
  },
  { /* 5: kale muhafızları */
    kur(w, s) {
      yaratik(w, s, "kale_yuzbasi", 0, 27, { can: 1.25, ust: 1 });
      for (const [x, z] of [[-7, 25], [7, 25], [-4, 21], [4, 21]]) yaratik(w, s, "kale_muhafiz", x, z, { can: 0.9 });
      s.kuyruk.push([2, () => { for (const x of [-8, 8]) yaratik(w, s, "kale_muhafiz", x, 29, { can: 0.9 }); yaratik(w, s, "kale_yuzbasi", 0, 30, { can: 0.85 }); w.HerkeseYaz(s, "Taht kapısının muhafızları indi!"); }]);
      w.Uyar(s, "Kale muhafızlarını yenin", 4);
    },
    bitti: (w, s) => !canlilar(w, s).length && !s.kuyruk.length,
  },
  { /* 6: taht odası */
    kur(w, s, p) {
      asamaKur(w.Zone, "kale", 2);
      yaratik(w, s, "kale_bey", 0, 60, { ust: 1, can: 1.2, xp: 0.5 });
      for (const x of [-6, 6]) w.KaleDusman(s, p, x, 56, { ev: [x, 56] });
      s.kuyruk.push([1, () => { for (const x of [-8, 8]) w.KaleDusman(s, p, x, 60, { ev: [0, 55], gor: 40 }); }]);
      w.Uyar(s, "Taht odası! Kale Beyi karşınızda", 4);
    },
    ...tut(0, 55, "Taht odasını kontrol altına alın, halkada durun!", { sure: 6 }),
  },
  ilan,
];
const SAVUN = [
  hazirlik,
  { /* 2: düşman öncüsünü surların önünde karşıla */
    kur(w, s, p) { s.kapiTam = 1; for (const [x, z] of [[-8, -36], [0, -38], [8, -36], [0, -33]]) w.KaleDusman(s, p, x, z, { ev: [x * 0.5, -22], gor: 24, yaw: 0 }); s.kuyruk.push([1, () => akin(w, s, p, 3, -44, { ev: [0, -22], gor: 34, yaw: 0 })]); w.Uyar(s, "Surların önüne çık, öncüyü durdur!", 5); },
    ...tut(0, -16, "Kapının önünü tut, saflar toparlansın!"),
  },
  { /* 3: kapıyı koçbaşına karşı savun */
    kur(w, s, p) {
      s.kapi = sabit(w, s, "kale_kapi", 0, -6, { sv: s.L, taraf: p.Side, dost: true, can: s.secim.includes(3) ? 1.5 : 1 });
      s.koc = sabit(w, s, "kale_koc", 0, -44, { sv: s.L, taraf: s.taraf, can: 3.4, yaw: 0 });
      akin(w, s, p, 4, -40, { ev: [0, -14], gor: 16, yaw: 0 });
      s.dalgaAt = w.Time + 16;
      s.dalgaN = 2;
      w.Uyar(s, "Koçbaşını kapıya varmadan parçalayın!", 5);
    },
    adim(w, s, p) {
      const k = s.koc, son = Y.z - 11.6;
      if (!k.Dead && w.Tick % 2 === 0) {
        k.Anim = 0;
        if (k.Pos.Z < son) k.Pos = V(Y.x, Math.min(son, k.Pos.Z + 0.055));
        else if (w.Time >= (s.vurAt ?? 0) && !s.kapi.Dead) {
          s.vurAt = w.Time + 2.4;
          s.kapi.Hp = Math.max(1, s.kapi.Hp - Math.round(s.kapi.MaxHp * 0.07));
          w.Emit(olay({ T: "koc", Src: k.Id, X: Y.x, Z: Y.z - 7.5 }));
          if (s.kapi.Hp <= 1) (s.kapi.Hp = 0), w.KillMonster(s.kapi), (s.kapiTam = 0), w.Uyar(s, "Kapı düştü, avluya çekilin!", 3.5);
        }
      }
      if (s.dalgaN > 0 && w.Time >= s.dalgaAt && canlilar(w, s).length < 5) s.dalgaN--, (s.dalgaAt = w.Time + 16), akin(w, s, p, 3, -44, { ev: [0, -14], gor: 18, yaw: 0 });
    },
    bitti: (w, s) => !s.kapiTam || (!canlilar(w, s).length && !s.dalgaN),
  },
  { /* 4: avludaki sancağı koru */
    kur(w, s, p) {
      if (s.koc && !s.koc.Dead) (s.koc.Dead = true), (s.koc.ExpireAt = 0);
      if (s.kapi) s.kapi.$kilit = true; // avluya giren kapıyla uğraşmaz
      s.sancak = sabit(w, s, "kale_sancak", ...AVLU, { sv: s.L, taraf: p.Side, dost: true, yaw: 0 });
      akin(w, s, p, s.kapiTam ? 4 : 6, -20, { ev: AVLU, gor: 13, can: 0.7, yaw: 0 });
      s.kuyruk.push([2, () => { akin(w, s, p, 4, -24, { ev: AVLU, gor: 13, can: 0.7, yaw: 0 }); w.HerkeseYaz(s, "Avluya yenileri giriyor!"); }]);
      w.Uyar(s, "Avludaki sancağı koruyun!", 4.5);
    },
    adim(w, s) { if (s.sancak.Dead) w.SinamaBitir(false); },
    bitti: (w, s) => !canlilar(w, s).length && !s.kuyruk.length,
  },
  { /* 5: düşmanın seçkinleri */
    kur(w, s) { yaratik(w, s, "kale_yuzbasi", 0, -14, { can: 1.2, ust: 1 }); for (const x of [-5, -2, 2, 5]) yaratik(w, s, "kale_muhafiz", x, -16, { can: 0.9 }); s.kuyruk.push([1, () => { for (const x of [-3, 3]) yaratik(w, s, "kale_yuzbasi", x, -14, { can: 0.8 }); }]); w.Uyar(s, "Rakibin seçkinleri geliyor!", 4); },
    adim(w, s) { if (s.sancak.Dead) w.SinamaBitir(false); },
    bitti: (w, s) => !canlilar(w, s).length && !s.kuyruk.length,
  },
  { /* 6: tahtı rakip beye karşı tut */
    kur(w, s, p) { if (s.sancak) s.sancak.$kilit = true; const m = yaratik(w, s, "kale_bey", 0, 2, { ust: 1, can: 1.05, xp: 0.5 }); m.Home = yer(0, 50); w.Aggro(m, p.Id, 1, false); for (const x of [-4, 4]) w.KaleDusman(s, p, x, 2, { ev: [0, 48], gor: 40, yaw: 0 }); w.Uyar(s, "Rakip bey tahta yürüyor!", 4); },
    ...tut(0, 55, "Tahtın önünde durun, saldırı kırılsın!", { sure: 5 }),
  },
  ilan,
];
const listesi = (s) => (s.mod === "savun" ? SAVUN : SALDIR);
/** Aşama bitince ödülü verir ve sıradakine geçer (yenilikler.js: SinamaAdim'in elle yürütülen hâli) */
const gec = (w, s, burada) => {
  const tur = ETKINLIK.kale;
  s.faz = "bekle";
  s.sonra = w.Time + (s.dalga === 1 ? 2.5 : tur.ara);
  w.NoktaSil(s);
  const surer = tur.gecti.call(w, burada, s);
  for (const p of burada) w.Emit(olay({ T: "sin", Src: tur.no, S: "gecti", N: s.dalga, Flag: 0, OnlyFor: p.Id }));
  if (surer === false) w.SinamaBitir(true);
};
ETKINLIK.kale = {
  no: 9, ek: "kale", hak: 99, sabir: 45, ara: 4, elle: true, uzak: 95, cek: false, alan: { x: Y.x, z: Y.z, r: 84 },
  yazi: {
    dalga: (n) => `${Math.min(7, n)}/7 ${AD[Math.min(7, n) - 1] ?? ""}`,
    satir: (d) => `${Math.min(7, d.dalga)}/7 ${AD[Math.min(7, d.dalga) - 1]}`,
    basla: (n) => [AD[n - 1], ["Savaştan önce iki hazırlık seç", "Savaş alanına girin", "Kale kapıları", "İç avluyu alın", "Muhafızlar karşınızda", "Taht odası", "Sancağı dik"][n - 1]],
    gecti: (n) => [`${n}. aşama tamam`, n < 7 ? `Sırada: ${AD[n]}` : "Hisar sizin"],
    son: (n, k) => (k ? ["Zafer!", "Kara Hisar'da sancağınız dalgalanıyor"] : ["Savaş bitti", n ? `${n} aşama geçtiniz` : "Bir dahaki sefere"]),
  },
  flag: (s, p) => s.kalan.size,
  kur(burada, s) {
    const p = burada[0];
    s.L = Math.max(...burada.map((q) => q.C.Level));
    s.kuyruk = [];
    s.tutKuruldu = s.tutBitti = false;
    asamaKur(this.Zone, "kale", s.mod === "savun" ? 99 : s.dalga <= 3 ? 0 : s.dalga < 6 ? 1 : 2);
    listesi(s)[s.dalga - 1].kur(this, s, p);
  },
  adim(burada, s) {
    this.AkilAdim(s, burada);
    if (!burada.length) return;
    const p = burada[0], n = s.faz === "savas" ? s.dalga : Math.min(7, s.dalga + 1);
    const EV = s.mod === "savun" ? [[0, -2], [0, -18], [0, -12], AVLU, [0, 12], [0, 50], [0, 52]] : [[0, -48], [0, -36], [0, Math.min(-16, (s.koc && !s.koc.Dead ? s.koc.Pos.Z : Y.z - 20) - Y.z + 4)], AVLU, [0, 20], [0, 54], [0, 54]];
    if (n > 1) this.KaleDost(s, burada, EV[Math.max(1, n) - 1], s.mod === "savun" ? 40 : n > 4 ? 6 : -56);
    if (s.faz !== "savas") return;
    /* Seçilen hazırlıklar */
    if (s.dalga > 1 && this.Time >= (s.hazirAt ??= this.Time + 4)) {
      s.hazirAt = this.Time + 5.5;
      if (s.secim.includes(1)) for (const m of [...dostlar(this), ...burada.flatMap((q) => (q.Grup ?? []).map((g) => this.FindMonster(g.m)))]) if (m && !m.Dead) m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * 0.07));
      if (s.secim.includes(1)) for (const q of burada) if (q.Hp < q.MaxHp) this.HealPlayer(q, Math.round(q.MaxHp * 0.035));
      const h = canlilar(this, s).filter((m) => m.Def.Atk > 0);
      if (s.secim.includes(0) && h.length && s.dalga < 6) {
        const m = h[this.rng.Int(0, h.length - 1)], o = m.Pos;
        if (s.mod === "savun") { for (const k of h) if (k.Pos.Z - Y.z < -5 && k.Pos.Z - Y.z > -16) this.DamageMonster(p, k, Math.round(k.MaxHp * 0.09), 2); this.Emit(olay({ T: "imp", Src: p.Id, S: "burst", X: Y.x, Z: Y.z - 10, R: 4 })); }
        else { this.Emit(olay({ T: "man", X: Y.x + (this.rng.Chance(0.5) ? 15.5 : -15.5), Z: Y.z - 44, X2: o.X, Z2: o.Z, Dur: 1.5 })); for (const k of h) if (uz(k.Pos, o) < 3.4) this.DamageMonster(p, k, Math.round(k.MaxHp * 0.09), 2); if (s.dalga === 3 && !s.kapi.Dead) this.DamageMonster(p, s.kapi, Math.round(s.kapi.MaxHp * 0.03), 2); }
      }
    }
    if (s.kuyruk.length && canlilar(this, s).length <= s.kuyruk[0][0]) s.kuyruk.shift()[1]();
    const a = listesi(s)[s.dalga - 1];
    a.adim?.(this, s, p, burada);
    if (this.sinama === s && a.bitti(this, s)) gec(this, s, burada);
  },
  gecti(burada, s) {
    const son = s.dalga === 7, k = s.talim ? 0.35 : 1;
    if (s.dalga === 6 && s.mod !== "savun") asamaKur(this.Zone, "kale", 99);
    /* Önceki aşamadan kalan düşman yeni aşamaya taşınır; yalnız sonda dağılır */
    for (const p of burada) {
      const c = p.C, L = c.Level;
      this.Dinlendir(p, son ? 1 : 0.3, 0.5);
      if (!son) { if (s.dalga > 1) this.Odullendir(p, { altin: Math.round((40 + L * 7) * k), xp: Math.round(xpTaban(L) * 0.012 * k), seref: Math.round(12 * k), esya: [] }); continue; }
      const b = kb(c), ilk = s.talim ? b.g[1]++ < 3 : true, q = ilk ? k : 0.12;
      this.Odullendir(p, { altin: Math.round((700 + L * 70) * q), xp: Math.round(xpTaban(L) * 0.13 * q), seref: Math.round(260 * q), esya: s.talim ? [[TOZ, 2]] : [[TOZ, 10], ["efsun_tasi", 3], ["boss_sandigi_" + (1 + (L < 25 ? 0 : L < 40 ? 1 : L < 61 ? 2 : L < 80 ? 3 : 4)), 2], ...(L >= 70 ? [["efsane_parcasi", 3]] : [])] });
      this.LoncaKazan(p, Math.round((s.talim ? 90 : 380) * (ilk ? 1 : 0.4)));
      this.QuestProgress(p, "kale", "");
      if (!s.talim) (b.s = s.no), (b.b = Math.max(b.b, s.no)), b[s.mod === "savun" ? "d" : "f"]++, this.LoncaPrestij(p, 160), p.RefreshStats();
      p.Touch();
    }
    return !son;
  },
  bitti(s, kazanildi) {
    asamaKur(this.Zone, "kale", 99);
    if (kazanildi || s.talim) return;
    for (const id of s.kimler) { const p = this.FindPlayer(id); if (p) this.LoncaKazan(p, 20 + 12 * Math.max(0, s.dalga - 1)); }
  },
  otoYer(s, p) {
    const n = s.faz === "savas" ? s.dalga : s.dalga + 1;
    if (s.mod === "savun") return n < 2 ? null : odayaYol(Y, p.Pos, 0, [[0, -16, 12], [0, -14, 10], [0, 17, 13], [0, 10, 14], [0, 50, 12], [0, 55, 8]][Math.min(5, n - 2)]);
    if (n <= 1) return null;
    if (n === 3 && s.koc && !s.koc.Dead && s.kapi && !s.kapi.Dead) return uz(p.Pos, s.koc.Pos) > 4.5 ? V(s.koc.Pos.X + 2.6, s.koc.Pos.Z - 1) : null;
    return odayaYol(Y, p.Pos, 0, [[0, -30, 12], [0, -10, 9], [0, 17, 14], [0, 24, 12], [0, 55, 12], [0, 57, 8]][Math.min(5, n - 2)]);
  },
};

/* ================================================================ Komutlar */
const vergi = (c) => Math.round((260 + c.Level * 34) * (1 + Math.max(0, c.Level - 20) / 25));
/** S "talim": savaş saati dışında, küçük ödülle */
KOMUT.kus = function (p, k) {
  const c = p.C, talim = k.S === "talim", z = kaleZaman();
  if (c.Level < SEVIYE) return this.Fail(p, `Kale savaşı ${SEVIYE}. seviyede açılır.`);
  if (!c.Ek.l) return this.Fail(p, "Kale savaşı için bir loncan olmalı.");
  if (!talim && !z.acik) return this.Fail(p, `Sıradaki savaş ${z.sonraki}.`);
  if (!talim && kazandi(c)) return this.Fail(p, "Bu savaşı kazandın, kale bir sonraki savaşa kadar sizin.");
  const suren = this.sinama?.tur === "kale", sahip = kaleSahibi(this.Data, c), savun = !talim && sahip.biz, b = kb(c);
  if (b.g[0] !== gunNo()) b.g = [gunNo(), 0];
  this.EtkinligeGir(p, "kale");
  if (this.sinama?.tur !== "kale") return;
  const f = 3 - p.Side;
  if (!suren) Object.assign(this.sinama, { mod: savun ? "savun" : "saldir", talim, no: z.no, taraf: f, rakip: sahip.biz ? LONCA[f][this.rng.Int(0, 4)] : sahip.ad, secim: [], kuyruk: [] }), asamaKur(this.Zone, "kale", savun ? 99 : 0);
  const sv = this.sinama.mod === "savun";
  this.Isinla(p, Y.x, Y.z + (sv ? 24 : -60), sv ? 180 : 0);
  this.Emit(olay({ T: "ekg", S: "kale", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  if (!suren) this.Toast(p, `${talim ? "Talim" : savun ? "Kaleni savun" : "Kale savaşı"}: rakip ${this.sinama.rakip}`, 1);
};
KOMUT.kver = function (p) {
  const c = p.C, b = kb(c);
  if (!kaleBeyi(c) || b.v === gunNo()) return;
  b.v = gunNo();
  this.Odullendir(p, { altin: vergi(c), xp: 0, seref: 20, esya: [[TOZ, 2]] });
  this.LoncaKazan(p, 20);
  this.Toast(p, "Hisarın vergisi kasanda", 1);
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "kln");
/* Talimde düşürdüğün her asker ayrıca madalya vermez */
yontem(E.World, "GainHonor", function (eski, p, n, y) { if (!(this.sinama?.talim && y === 5)) eski(p, n, y); });
/* Hücum edenler, önlerinde kimse yoksa sancağa ya da kapıya vurur */
yontem(E.World, "ErHedef", function (eski, m, l) {
  const h = eski(m, l), s = this.sinama;
  if (h || l || !s || s.mod !== "savun" || m.$er.dost || !s.sancak || s.sancak.Dead) return h;
  return uz(m.Pos, s.sancak.Pos) < 9 ? s.sancak : null;
});

/* ================================================================ Görünüm */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "koc") {
    const g = this.fx.Ground(V(o.X, o.Z)), u = E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos);
    this.fx.Sparks(new U.Vector3(g.x, g.y + 1.3, g.z + 1), new U.Color(1, 0.75, 0.35), 22, 5);
    if (u < 22) this.rig.Shake(0.55);
    this.sound.Play("slam", 1, u, 0.8);
    const v = this.Find(o.Src);
    if (v) v.$vurus = U.Time.time;
    return;
  }
  if (o.T === "man") {
    this.$gulle ??= [];
    const a = this.fx.Ground(V(o.X, o.Z)), b = this.fx.Ground(V(o.X2, o.Z2));
    this.$gulle.push({ a: [a.x, a.y + 2, a.z], b: [b.x, b.y + 0.6, b.z], t: 0, s: o.Dur });
    this.sound.Play("swing", 0.6, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 0.5);
    return;
  }
  if (o.T === "khf") {
    const g = this.fx.Ground(V(o.X, o.Z)), r = [[1, 0.8, 0.35], [0.5, 0.75, 1], [0.8, 0.5, 1], [1, 0.45, 0.3]][Math.floor(Math.random() * 4)];
    this.fx.Sparks(new U.Vector3(g.x, g.y + 5 + Math.random() * 3, g.z), new U.Color(...r), 40, 6);
    this.sound.Play("fire", 0.4, 0, 1.3 + Math.random() * 0.4);
    return;
  }
  if (o.T === "kln") {
    this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(1, 0.8, 0.35));
    this.hud.Banner(o.S, o.Flag ? "Talimi kazandı" : "Kara Hisar'ın yeni sahibi", 4.5);
    this.sound.Play("levelup", 1, 0, 0.8);
    return;
  }
  if (o.T === "sin" && o.Src === 9 && this.session.constructor !== E.LocalSession && (o.S === "basla" || o.S === "gecti" || o.S === "son")) asamaKur(this.session.Data.Zone, "kale", o.S === "son" ? 99 : o.N < 3 ? 0 : o.N < 6 ? 1 : 2);
  eski(o);
});
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  if (!this.$gulle?.length) return;
  this.$gulle = this.$gulle.filter((g) => {
    g.t += dt / g.s;
    const t = Math.min(1, g.t), p = new U.Vector3(g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t + Math.sin(Math.PI * t) * 13, g.a[2] + (g.b[2] - g.a[2]) * t);
    this.fx.Rise(p, new U.Color(1, 0.45, 0.12), 0.75, 0.5, 0.5);
    this.fx.Rise(p, new U.Color(0.35, 0.3, 0.28), 0.9, 0.4, 0.9);
    if (t < 1) return true;
    this.fx.Sparks(p, new U.Color(1, 0.6, 0.25), 30, 6);
    this.sound.Play("slam", 0.7, E.Vec2.Distance(V(g.b[0], g.b[2]), this.session.SelfPos), 0.7);
    return false;
  });
});

/* ================================================================ Pencere */
const ASAMA_YAZI = ["Savaş öncesi hazırlık", "Savaş alanına giriş", "Kale kapılarının savunulması", "İç avlunun ele geçirilmesi", "Kale muhafızlarının yenilmesi", "Taht odasının kontrol altına alınması", "Kale hâkimiyetinin ilan edilmesi"];
PENCERE.kale = function () {
  const c = this.s.Self, D = this.s.Data, B = this.body.el, z = kaleZaman(), s = kaleSahibi(D, c), b = kb(c), lonca = !!c.Ek.l, acik = c.Level >= SEVIYE && lonca, kz = kazandi(c);
  this.title.text = "Kara Hisar";
  this.note.text = z.acik ? "Savaş sürüyor" : "";
  const bas = el("div", "z-bas kl-bas", el("div", "kl-sahip", amblem(s.e, ""), el("div", "", el("span", "", s.biz ? "Kale sizin" : "Kalenin sahibi"), el("b", "", s.ad), el("small", "", KRALLIK_AD[s.f]))));
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,0) 35%, rgba(10,7,9,.92) 100%), url("${new URL("./assets/ui/yer_kale.webp", import.meta.url).href}")`;
  B.append(bas);
  B.append(el("div", "hm-sure", el("span", "", z.acik ? "Savaşın bitmesine" : `Sıradaki savaş: ${z.sonraki}`), el("b", "", sureYaz(Math.round(z.kalan)))));
  if (!acik) this.body.Add(Text(c.Level < SEVIYE ? `Kale savaşı ${SEVIYE}. seviyede açılır.` : "Önce bir lonca kur ya da birine katıl.", "text gold"));
  this.body.Add(Text(z.acik ? (kz ? "Bu savaşı kazandınız. Kale bir sonraki savaşa kadar sizin." : s.biz ? "Rakip loncalar kapıda. Yedi aşamada kaleni savun." : `${s.ad} surların ardında. Yedi aşamayı geç, kale loncanın olsun.`) : "Savaş saatini beklerken talim yapabilirsin: aynı yedi aşama, küçük ödül.", "text"));
  if (s.biz) {
    const v = Btn(b.v === gunNo() ? "Alındı" : "Topla", "btn small" + (b.v === gunNo() ? "" : " primary"), () => this.s.Request("kver", 0, 0, ""));
    v.SetEnabled(b.v !== gunNo());
    this.Satir("coin", `Günün vergisi: ${this.Num(vergi(c))} altın`, "2 Kadim Kristal, 20 madalya. Kale sendeyken saldırın +%2, canın +%3", v);
  }
  this.body.Add(Text("Savaşın yedi aşaması", "section"));
  ASAMA_YAZI.forEach((y, i) => B.append(el("div", "kl-asama", el("em", "", i + 1), el("span", "", y))));
  this.body.Add(Text("Savaş günleri", "section"));
  B.append(el("div", "z-kim", ...SIRALI.map(([, g, st]) => el("span", "", `${GUN_AD[g]} ${st}.00`))));
  this.body.Add(Text("Savaş iki saat açık kalır. Kazanan: 260 madalya, 10 Kadim Kristal, iki Boss Sandığı, lonca prestiji ve bir sonraki savaşa kadar kale. İki tarafın askerleri de yapay zekâ oyunculardır.", "text muted"));
  this.body.Add(E.Panels.Stat("Fetih", String(b.f), ""));
  this.body.Add(E.Panels.Stat("Savunma", String(b.d), ""));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (!lonca && c.Level >= 7) return void this.foot.Add(Btn("Lonca", "btn primary", () => (this.Close(), oyun().Menu("lonca"))));
  const t = Btn("Talim", "btn" + (z.acik && !kz ? "" : " primary"), () => (this.Close(), this.s.Request("kus", 0, 0, "talim")));
  t.SetEnabled(acik);
  this.foot.Add(t);
  if (z.acik && !kz) { const g = Btn(s.biz ? "Savun" : "Savaşa gir", "btn primary", () => (this.Close(), this.s.Request("kus", 0, 0, ""))); g.SetEnabled(acik); this.foot.Add(g); }
};
MENU_EK.push(["kale", "Kale", "kale", (c) => c.Level >= SEVIYE && !!c.Ek.l && ((kaleZaman().acik && !kazandi(c)) || (kaleBeyi(c) && kb(c).v !== gunNo()))]);
MENU_SAAT.push(function () {
  const z = kaleZaman(), c = this.s.Self;
  this.Satir("kale", z.acik ? "Kale savaşı sürüyor!" : "Kale savaşı", z.acik ? `${sureYaz(Math.round(z.kalan))} daha açık` : `${z.sonraki}, ${sureYaz(Math.round(z.kalan))} sonra`, z.acik && c.Level >= SEVIYE ? Btn("Bak", "btn small primary", () => this.Go("kale")) : Text("", "text"));
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.kl-bas { height: 190px; }
.kl-sahip { display: flex; align-items: center; gap: 11px; padding: 10px 12px; }
.kl-sahip .amblem { width: 58px; height: 64px; flex: 0 0 58px; }
.kl-sahip span { display: block; font-size: 12.5px; color: #d9c4a0; }
.kl-sahip b { display: block; font: 20px/1.15 'Cinzel-Bold', serif; color: #ffe6b3; text-shadow: 0 2px 5px #000; }
.kl-sahip small { font-size: 12.5px; color: #cbb792; }
.kl-asama { display: flex; align-items: center; gap: 10px; padding: 5px 9px; margin: 0 0 3px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; font-size: 14px; color: #e6d6bb; }
.kl-asama em { display: grid; place-items: center; width: 22px; height: 22px; font: 13px/1 'AlegreyaSans-ExtraBold'; font-style: normal; color: #1a1008; background: linear-gradient(180deg, #f0c469, #a8742c); clip-path: polygon(50% 0, 100% 26%, 100% 74%, 50% 100%, 0 74%, 0 26%); }` }));
