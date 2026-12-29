// ELDORIA 3.7.0: lonca merkezi. Loncanın surla çevrili arazisi: altı geliştirilen bina, şölen, talim kuklaları, kupalar, üyeler ve günlük baskın.
//   Arazi dünyada ayrı bir yerdedir (ekplan.js "lmv" Valtheria, "lmd" Drakonia). Binalar, sancaklar, kupalar ve gezen üyeler yalnız görüntüdür; engelleri harekete eklenir.
//   Katıldığın loncanın merkezi zaten kuruludur; kendi loncanınkini sen kurarsın. Üyeler yapay zekâdır, her gün malzeme getirir.
//   Kayıt: Ek.lm = { a: lonca adı, s: [bina kademeleri], m: yapı malzemesi, d: [gün, bugün getirdiğin], f: [şölen günü, şölenin sonu], b: [baskın günü, kazanılan, üç yıldızlı], t: [talim rekoru, hafta, haftanın en iyisi, ödül günü], u: verdiğin toplam }
import { yontem, sar, olay, tam, V, TOZ, Text, Btn, Icon, KOMUT, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz } from "./yasam.js";
import { diyar, EKYER } from "./diyar.js";
import { PLAN } from "./ekplan.js";
import { kadro, hal, yzIsik, soyle } from "./oyuncular.js";
import { modelAdi } from "./kadin.js";
import { isikVer } from "./nostalji.js";
import { yuru } from "./sehir.js";
import { cevrimici } from "./arkadas.js";
import { BOLUM as LONCA_BOLUM, SEKME as LONCA_SEKME, amblem, RUTBE, KALKAN, RENKLER, DESEN, SIMGE, yzLonca } from "./lonca.js";
import { ittifak } from "./ittifak.js";
import { gucYaz } from "./set.js";
import { boya, seyrelt } from "./ev.js";
import { CANLI, isZaman } from "./istila.js";
import { BASARIM } from "./unvan.js";
import { BUGUN } from "./bugun.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { el, sayi, gunNo, haftaNo, kar } from "./cuzdan.js";
import { BINA, EN_KADEME, BAGIS, GUNLUK, KAIDE, SANCAK, KUKLA, SOFRA } from "./merkez_yer.js";
const { U, E, assets, R } = window.eldoria;
const T = R.THREE, W = E.World.prototype, uz = Math.hypot;
const YER = { 1: EKYER.find((d) => d.id === "lmv"), 2: EKYER.find((d) => d.id === "lmd") };
const yeri = (f) => PLAN[f === 2 ? "lmd" : "lmv"];
const KUR_ALTIN = 10000, KUR_SEVIYE = 2, SOLEN = 3600, SOLEN_BEDEL = 30, TALIM = 30;
/** Hangi krallığın merkezindesin? 0: hiçbiri */
const burada = (p) => { for (const f of [1, 2]) { const y = yeri(f); if (Math.abs(p.X - y.x) < 100 && Math.abs(p.Z - y.z) < 100) return f; } return 0; };

/* ================================================================ Kayıt */
const ilk = (l) => {
  if (!l.t) return [0, 0, 0, 0, 0, 0];
  const s = Math.min(EN_KADEME, Math.max(1, Math.ceil(l.v / 2)));
  return BINA.map((_, i) => (i ? Math.max(1, s - Math.floor(kar(l.t * 17 + i * 5) * 2)) : s));
};
const bos = (l) => ({ a: l.a, s: ilk(l), m: l.t ? 60 : 0, d: [gunNo(), 0], f: [0, 0], b: [0, 0, 0], t: [0, 0, 0, 0], u: 0 });
/** Oyuncunun loncasının merkezi; loncası yoksa null. Kaydı yoksa başlangıç hâlini verir */
export const merkez = (c) => { const l = c.Ek.l; return !l ? null : c.Ek.lm?.a === l.a ? c.Ek.lm : bos(l); };
const yaz = (c) => (c.Ek.lm = merkez(c));
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).lm;
    if (o && c.Ek.l && o.a === c.Ek.l.a) {
      const say = (a, n, t) => Array.from({ length: n }, (_, i) => tam(a?.[i], 0, t));
      c.Ek.lm = { a: o.a, s: say(o.s, BINA.length, EN_KADEME), m: tam(o.m, 0, 1e6), d: say(o.d, 2, 1e6), f: say(o.f, 2, 4e9), b: say(o.b, 3, 1e6), t: say(o.t, 4, 2e9), u: tam(o.u, 0, 1e7) };
    }
  } catch {}
  return c;
});
const solende = (k) => !!k && k.f[1] > simdi();
export const solenGuc = (s) => ({ Xp: 5 + s, Hp: 1 + Math.round(s * 4) / 10 });
const binaGuc = (i, s) => Object.fromEntries(Object.entries(BINA[i][5] ?? {}).map(([a, n]) => [a, Math.round(n * s * 100) / 100]));
(window.eldoria.$ekGuc ??= []).push((c) => {
  const k = c.Ek.l && merkez(c);
  if (!k?.s[0]) return null;
  const g = {}, ekle = (o) => { for (const a in o) g[a] = Math.round(((g[a] ?? 0) + o[a]) * 100) / 100; };
  BINA.forEach((_, i) => k.s[i] && ekle(binaGuc(i, k.s[i])));
  if (solende(k)) ekle(solenGuc(k.s[3]));
  return g;
});
window.eldoria.$merkezDepo = (c) => (c ? 4 * (merkez(c)?.s[4] ?? 0) : 0);
window.eldoria.$merkezYer = (c) => (c ? merkez(c)?.s[0] ?? 0 : 0);
const uyeler = (veri, c) => (c.Ek.l?.u ?? []).map(([no]) => kadro(veri)[no]).filter(Boolean);
const bedel = (k, i) => BINA[i][6][k.s[i]];
/** Bina büyüyebilir mi? Olmuyorsa nedeni */
const engeli = (c, k, i) => (!k.s[0] ? "Önce merkezi kur" : k.s[i] >= EN_KADEME ? "En yüksek kademe" : i && k.s[i] >= k.s[0] ? `Önce Büyük Salon ${k.s[i] + 1}. kademe` : k.m < bedel(k, i) ? "Malzeme yetmiyor" : c.Ek.l.r > 2 ? "Kararı subaylar verir" : "");

/* Üyelerin getirdiği malzeme; düşük rütbedeysen yapıma lonca lideri karar verir */
yontem(E.World, "LoncaGun", function (eski, p) {
  eski(p);
  const c = p.C;
  if (!c.Ek.l) { if (c.Ek.lm) delete c.Ek.lm, p.RefreshStats(); return; }
  let k = merkez(c);
  const g = gunNo();
  if (!k.s[0] || (c.Ek.lm && k.d[0] === g)) return;
  const gun = Math.min(3, Math.max(0, g - k.d[0]));
  k = yaz(c);
  k.d = [g, 0];
  if (gun) {
    const n = uyeler(this.Data, c).reduce((t, o) => t + 2 + Math.floor(kar(o.no * 7 + g) * 3), 0) * gun;
    k.m += n;
    if (n) this.Toast(p, `Lonca üyelerin merkeze ${n} yapı malzemesi getirdi`, 1);
    if (c.Ek.l.r > 2) { const i = BINA.map((_, i) => i).filter((i) => k.s[i] < EN_KADEME && (!i || k.s[i] < k.s[0]) && k.m >= bedel(k, i)).sort((a, b) => bedel(k, a) - bedel(k, b))[0]; if (i !== undefined) buyut(this, p, k, i); }
  }
  p.Touch();
});
const buyut = (w, p, k, i) => {
  k.m -= bedel(k, i);
  k.s[i]++;
  p.RefreshStats();
  w.Emit(olay({ T: "mrk", S: "yap", N: i, Flag: k.s[i], X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  if (burada(p.Pos)) engelKur(w, p.C), (p.Pos = w.Zone.Resolve(p.Pos, 0.42));
};

/* ================================================================ Engeller */
const engelKur = (w, c, baskin = w.$is?.i === 2) => {
  const f = c.Faction.Index, P = yeri(f), k = merkez(c), l = w.Zone.colliders.a.filter((q) => uz(q.X - P.x, q.Z - P.z) < 120);
  const d = (x, z, r) => l.push(Object.assign(new E.Zone_Collider(), { X: P.x + x, Z: P.z + z, Radius: r, Bound: r }));
  const kutu = (x, z, yon, a, b) => { const t = (yon * Math.PI) / 180; l.push(Object.assign(new E.Zone_Collider(), { X: P.x + x, Z: P.z + z, Cos: Math.cos(t), Sin: Math.sin(t), HalfX: a, HalfZ: b, Box: true, Bound: uz(a, b) })); };
  if (k?.s[0]) {
    kutu(0, 24.6, 0, 9.4, 7.8);
    kutu(-25.6, 13.4, 297, 5.2, 4.4);
    kutu(25.8, 13.4, 63, 6.2, 5);
    if (!baskin) d(0, 0, 1.5); // baskında yerini vurulabilen lonca ateşi alır
    KAIDE.forEach(([x, z]) => d(x, z, 0.95));
    SOFRA.forEach(([x, z, y]) => kutu(x, z, y, 2, 1.3));
    d(22, -12, 1);
    KUKLA.forEach(([x, z], i) => i < k.s[2] && d(x, z, 0.45));
    for (const q of [-1, 1]) d(q * BINA[5][4][0], BINA[5][4][1], k.s[5] ? 2 : 1.3);
  }
  YER[f].$engel = l;
};

/* ================================================================ Komutlar */
KOMUT.mrk = function (p, q) {
  const c = p.C, l = c.Ek.l, [is, a] = String(q.S).split(":"), i = +a || 0;
  if (!l) return this.Fail(p, "Önce bir loncan olmalı.");
  let k = merkez(c);
  const f = c.Faction.Index;
  if (is === "kur") {
    if (k.s[0]) return;
    if (l.v < KUR_SEVIYE) return this.Fail(p, `Merkez için loncan ${KUR_SEVIYE}. seviyede olmalı.`);
    if (c.Gold < KUR_ALTIN) return this.Fail(p, "Altının yetmiyor.");
    c.Gold -= KUR_ALTIN;
    k = yaz(c);
    k.s = [1, 0, 0, 0, 0, 0];
    k.m = 120;
    this.LoncaKazan(p, 150);
    p.RefreshStats();
    this.Emit(olay({ T: "mrk", S: "kur", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    return p.Touch();
  }
  if (!k.s[0]) return this.Fail(p, "Loncanın henüz merkezi yok.");
  k = yaz(c);
  if (is === "git") {
    if (burada(p.Pos) || p.Dead) return;
    if (this.sinama || diyar(p.Pos)?.ek) return this.Fail(p, "Önce buradaki mücadeleyi bitir.");
    if (this.Time < p.CombatUntil) return this.Fail(p, "Dövüşürken gidilmez.");
    engelKur(this, c);
    const P = yeri(f);
    this.Isinla(p, P.x + P.giris[0], P.z + P.giris[1], 0);
    this.Emit(olay({ T: "ekg", S: P.id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  } else if (is === "yap") {
    if (!BINA[i]) return;
    const e = engeli(c, k, i);
    if (e) return this.Fail(p, e + ".");
    buyut(this, p, k, i);
  } else if (is === "ver") {
    const b = BAGIS[i];
    if (!b) return;
    if (k.d[0] !== gunNo()) k.d = [gunNo(), 0];
    if (k.d[1] >= GUNLUK) return this.Fail(p, "Bugün yeterince malzeme getirdin.");
    if (b[0] === "altin") { if (c.Gold < b[1]) return this.Fail(p, "Altının yetmiyor."); c.Gold -= b[1]; }
    else if (!c.RemoveItem(b[0], b[1])) return this.Fail(p, `${this.Data.Item(b[0]).Name} yetmiyor.`);
    k.m += b[2];
    k.d[1] += b[2];
    k.u += b[2];
    this.LoncaIlerle(p, "bagis", 2);
    this.LoncaKazan(p, b[2] * 6);
    this.Emit(olay({ T: "mrk", S: "ver", N: b[2], OnlyFor: p.Id }));
  } else if (is === "solen") {
    if (burada(p.Pos) !== f) return this.Fail(p, "Şölen merkezde verilir.");
    if (!k.s[3]) return this.Fail(p, "Önce Şölen Sofrası'nı kur.");
    if (k.f[0] === gunNo()) return this.Fail(p, "Bugünün şöleni verildi.");
    if (this.$is?.i === 2) return this.Fail(p, "Önce kapıdakileri kov.");
    if (k.m < SOLEN_BEDEL) return this.Fail(p, `Şölen ${SOLEN_BEDEL} yapı malzemesi ister.`);
    k.m -= SOLEN_BEDEL;
    k.f = [gunNo(), Math.floor(simdi()) + SOLEN];
    p.RefreshStats();
    p.Hp = p.MaxHp;
    p.Mp = p.MaxMp;
    this.LoncaKazan(p, 40);
    this.Emit(olay({ T: "mrk", S: "solen", X: yeri(f).x + 22, Z: yeri(f).z - 12, OnlyFor: p.Id }));
  } else if (is === "talim") return this.TalimBasla(p, k, f);
  else if (is === "baskin") return this.MerkezBaskin(p, k, f);
  else return;
  p.Touch();
};
const dagit = KOMUT.ldagit;
KOMUT.ldagit = function (p, ...a) { dagit.call(this, p, ...a); if (!p.C.Ek.l && p.C.Ek.lm) { delete p.C.Ek.lm; p.RefreshStats(); if (burada(p.Pos)) KOMUT.zcik.call(this, p); } };
/* Merkezdeyken kapıdan yürüyüp çıkılır; loncası olmayan içeride kalmaz */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 10 !== 6) return;
  const f = burada(p.Pos);
  if (!f) return void (p.$tl && this.TalimBitir(p, true));
  if (f !== p.C.Faction.Index || !merkez(p.C)?.s[0]) return KOMUT.zcik.call(this, p);
  const Y = YER[f];
  const bk = this.$is?.i === 2;
  if (!Y.$engel || Y.$mrK !== this || Y.$bk !== bk) (Y.$mrK = this), (Y.$bk = bk), engelKur(this, p.C);
  if (p.Pos.Z - yeri(f).z < -47) KOMUT.zcik.call(this, p);
});
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "mrk");
/* Demirhane: başkentteki demircinin işi burada da görülür */
yontem(E.World, "NearNpc", function (eski, p, rol, ...a) {
  const n = eski(p, rol, ...a);
  if (n != null || rol !== "smith") return n;
  const f = burada(p.Pos), P = f && yeri(f);
  return f && (merkez(p.C)?.s[1] ?? 0) > 0 && uz(p.Pos.X - P.x + 19.6, p.Pos.Z - P.z - 10.4) < 7 ? demirci(this.Data, f) : n;
});
const demirci = (veri, f) => veri.Npcs.a.find((n) => n.Role === "smith" && n.Faction === f) ?? veri.Npcs.a.find((n) => n.Role === "smith");

/* ================================================================ Talim: otuz saniyelik güç ölçümü */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), { id: "lm_kukla", name: "Talim Kuklası", title: "Vur, ölçülsün", model: "dummy", tint: [1, 1, 1], level: 1, hp: 100000000, atk: 0, def: 0, xp: 0, gold: [0, 0], speed: 0, aggro: 0, leash: 60, behavior: "pet", range: 1, interval: 9, windup: 1, radius: 0.5, respawn: 1e9, scale: 1.3, drops: [] }]);
};
/** Yapay zekâ üyenin talim sonucu: seviyesine göre, haftadan haftaya biraz değişir */
export const uyeTalim = (o) => { const sv = hal(o).sv; return Math.round((14 + 2.9 * sv + 0.172 * sv * sv) * (0.82 + 0.42 * kar(o.no * 31 + haftaNo() * 7))); };
W.TalimBasla = function (p, k, f) {
  if (burada(p.Pos) !== f) return this.Fail(p, "Talim merkezde yapılır.");
  if (!k.s[2]) return this.Fail(p, "Önce Talim Alanı'nı kur.");
  if (p.$tl || this.$is?.i === 2) return;
  const P = yeri(f), y = V(P.x + KUKLA[0][0], P.z + KUKLA[0][1]), a = this.Data.Monster("lm_kukla");
  const m = this.AddMonster(Object.assign(Object.create(Object.getPrototypeOf(a)), a, { Level: p.C.Level, Def: Math.round(p.C.Level * 1.2), Faction: 3 - f }), Object.assign(new E.SpawnGroup(), { MonsterId: a.Id, Center: y, Radius: 0.02, Count: 1 }));
  this.PlaceMonster(m);
  Object.assign(m, { $lmk: true, $sabit: true, Pos: y.$c(), Home: y.$c(), Yaw: 180, Awake: true });
  p.$tl = { m, bas: this.Time + 3, son: this.Time + 3 + TALIM, top: 0, yaz: 0 };
  p.Target = m.Id;
  this.Emit(olay({ T: "mrk", S: "talim", N: 3, Dst: m.Id, OnlyFor: p.Id }));
};
W.TalimBitir = function (p, birak) {
  const t = p.$tl, c = p.C;
  p.$tl = null;
  this.monsters.RemoveAll((m) => { if (m !== t.m) return false; this.monsterById.Remove(m.Id); return true; });
  if (p.Target === t.m.Id) p.Target = 0;
  E.World.ClearIntent(p);
  if (birak || !merkez(c)) return this.Emit(olay({ T: "mrk", S: "birak", OnlyFor: p.Id }));
  const k = yaz(c), n = Math.round(t.top / TALIM), h = haftaNo(), rekor = n > k.t[0];
  if (k.t[1] !== h) (k.t[1] = h), (k.t[2] = 0);
  k.t[0] = Math.max(k.t[0], n);
  k.t[2] = Math.max(k.t[2], n);
  if (k.t[3] !== gunNo() && n > 0) (k.t[3] = gunNo()), this.LoncaKazan(p, 30), this.Odullendir(p, { altin: 0, xp: Math.round(xpTaban(c.Level) * 0.02), esya: [[TOZ, 1]] });
  const sira = 1 + uyeler(this.Data, c).filter((o) => uyeTalim(o) > k.t[2]).length;
  this.Emit(olay({ T: "mrk", S: "olcum", N: n, Flag: rekor ? 1 : 0, Dur: sira, OnlyFor: p.Id }));
  p.Touch();
};
yontem(E.World, "DamageMonster", function (eski, kim, m, n, ...a) {
  if (!m.$lmk) return eski(kim, m, n, ...a);
  const once = m.Hp;
  eski(kim, m, n, ...a);
  for (const p of this.players.Values) if (p.$tl?.m === m && this.Time >= p.$tl.bas) p.$tl.top += once - m.Hp;
  m.Hp = m.MaxHp;
});
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  if (this.Tick % 5 !== 2) return;
  for (const p of this.players.Values) {
    const t = p.$tl;
    if (!t) continue;
    if (this.Time >= t.son || p.Dead) this.TalimBitir(p, p.Dead);
    else if (this.Time >= t.yaz) (t.yaz = this.Time + 0.5), this.Emit(olay({ T: "mrk", S: "say", N: Math.round(t.top / Math.max(1, this.Time - t.bas)), Dur: Math.ceil((this.Time < t.bas ? t.bas : t.son) - this.Time), Flag: this.Time < t.bas ? 1 : 0, OnlyFor: p.Id }));
  }
});
/* OTO talimde kuklaya vurur */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  if (p.$tl) p.$oncelik = p.$isHedef = p.$tl.m.Id;
  eski(p);
});

/* ================================================================ Baskın: istila.js'in dalgaları, ortada lonca ateşi */
const baskinci = (veri, f, no) => { const l = [0, 1, 2, 3, 4].map((i) => yzLonca(veri, 3 - f, i)); return l[no % l.length]; };
W.MerkezBaskin = function (p, k, f) {
  const c = p.C, P = yeri(f), no = isZaman(2).no;
  if (burada(p.Pos) !== f || p.Dead) return this.Fail(p, "Boruyu merkezde çalarsın.");
  if (k.b[0] === no) return this.Fail(p, "Bugünkü baskını karşıladın.");
  if (p.$tl) this.TalimBitir(p, true);
  if (this.$is) { if (this.$is.i === 2) return; this.IsKaldir(this.$is, 0); }
  engelKur(this, c, (YER[f].$bk = true));
  const S = this.IsKur(2, { id: P.id, ad: "Lonca Merkezi", canavar: [], sv: [1, 100], x: P.x, z: P.z }, { no }, p);
  Object.assign(S, {
    yon: [[180, 32], [171, 30], [189, 30]], faz: "ara", at: this.Time + 6, sv: c.Level,
    dost: uyeler(this.Data, c).filter(cevrimici), dostN: 3, zor: 1.55,
    bitir: (q, y) => {
      const m = yaz(q.C), L = q.C.Level, n = [0, 30, 50, 80][y] + 5 * m.s[5], kt = [0, 0.7, 0.9, 1.15][y];
      m.b = [no, m.b[1] + 1, m.b[2] + (y === 3 ? 1 : 0)];
      m.m += n;
      this.Odullendir(q, { altin: Math.round((550 + L * 72) * kt), xp: Math.round(xpTaban(L) * 0.13 * kt), seref: Math.round(80 * kt), esya: [[TOZ, 2 + y], ["efsun_tasi", y], ["boss_sandigi_" + Math.min(5, 1 + Math.floor(L / 20)), 1]] });
      this.LoncaKazan(q, 80 * y);
      this.LoncaPrestij(q, 25 * y);
      this.QuestProgress(q, "istila", "savunma");
      this.Emit(olay({ T: "mrk", S: "savundu", N: n, OnlyFor: q.Id }));
      q.Touch();
    },
    sondu: (q) => { const m = yaz(q.C); m.b[0] = no; q.Touch(); },
  });
  if (S.dost.length < 3) S.dost = kadro(this.Data).filter((o) => o.f === f);
  this.IsDost(S);
  this.Emit(olay({ T: "ist", S: "basla", N: 0, Flag: 0, Id: 2, X: S.y.X, Z: S.y.Z, Dur: CANLI[2].dalga, OnlyFor: p.Id }));
  this.Emit(olay({ T: "mrk", S: "baskin", Txt: baskinci(this.Data, f, no).ad, OnlyFor: p.Id }));
  p.Touch();
};
/* Surdaki okçular: kule kademesi arttıkça sık ve sert vurur */
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  const S = this.$is;
  if (this.Tick % 10 !== 8 || S?.i !== 2 || S.faz !== "dalga") return;
  const p = [...this.players.Values].find((q) => !q.Dead && burada(q.Pos)), kd = p ? merkez(p.C)?.s[5] ?? 0 : 0;
  if (!kd || this.Time < (S.okAt ?? 0)) return;
  S.okAt = this.Time + 3.4 - 0.4 * kd;
  const P = yeri(p.C.Faction.Index), h = S.dus.filter((m) => !m.Dead).sort((x, y) => uz(x.Pos.X - P.x, x.Pos.Z - P.z) - uz(y.Pos.X - P.x, y.Pos.Z - P.z))[0];
  if (!h) return;
  const q = h.Pos.X > P.x ? 1 : -1;
  this.Emit(olay({ T: "prj", Src: 0, Dst: h.Id, X: P.x + q * BINA[5][4][0], Z: P.z + BINA[5][4][1], X2: h.Pos.X, Z2: h.Pos.Z, Dur: 0.7, S: "arrow" }));
  this.DamageMonster(p, h, Math.max(1, Math.round(h.MaxHp * (0.035 + 0.012 * kd))), 0);
});

/* ================================================================ Görüntü */
const G = { w: null, ak: "", l: [], c: [], f: 0 };
const temizle = () => {
  for (const x of G.l) U.$dead?.(x) || U.Object.Destroy(x);
  for (const k of G.c) k.sil();
  G.l = []; G.c = []; G.ak = ""; G.ates = null;
};
const yer3 = (w, x, z, yk = 0) => { const P = yeri(G.f), X = P.x + x, Z = P.z + z; return new U.Vector3(X, w.session.Data.Zone.Height(X, Z) + yk, Z); };
const dik = (w, ad, x, z, yon, s, f = G.f, yk = 0) => {
  if (!assets.models[ad]) return null;
  const g = assets.spawn(ad, w.transform);
  g.transform.position = yer3(w, x, z, yk);
  g.transform.rotation = U.Quaternion.Euler(0, yon, 0);
  g.transform.localScale = new U.Vector3(s, s, s);
  boya(g, ad, f);
  seyrelt(g.$o);
  G.l.push(g);
  return g;
};
/* Amblemli sancak kumaşı: loncanın renkleri ve simgesi */
const kumas = (e) => {
  const c = Object.assign(document.createElement("canvas"), { width: 256, height: 512 }), g = c.getContext("2d"), [k, a, b, d, s] = e ?? [0, 0, 4, 0, 0];
  g.fillStyle = RENKLER[a] ?? RENKLER[0];
  g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,0"},.035)`; g.fillRect(Math.random() * 256, Math.random() * 512, 2 + Math.random() * 26, 1); }
  const p = g.createLinearGradient(0, 0, 256, 0);
  for (const [o, r] of [[0, 0.32], [0.18, 0], [0.36, 0.2], [0.55, 0], [0.74, 0.22], [0.9, 0], [1, 0.3]]) p.addColorStop(o, `rgba(0,0,0,${r})`);
  g.save(); g.translate(28, 96); g.scale(3.125, 3.125);
  const kl = new Path2D(KALKAN[k % KALKAN.length]);
  g.save(); g.clip(kl); g.fillStyle = RENKLER[a]; g.fillRect(0, 0, 64, 72); if (d) (g.fillStyle = RENKLER[b]), g.fill(new Path2D(DESEN[d]));
  g.restore(); g.lineWidth = 2.2; g.strokeStyle = "#d9b15a"; g.stroke(kl);
  g.fillStyle = "#f3dfae"; g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 5; g.fill(new Path2D(SIMGE[s % SIMGE.length]), "evenodd");
  g.restore();
  g.fillStyle = "#c99b45"; g.fillRect(0, 0, 256, 13); g.fillRect(0, 0, 9, 512); g.fillRect(247, 0, 9, 512); g.fillRect(9, 400, 238, 5);
  g.fillStyle = p; g.fillRect(0, 0, 256, 512);
  g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 440); g.lineTo(128, 512); g.lineTo(256, 440); g.lineTo(256, 512); g.fill();
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
};
let SM = null;
const sancakDik = (w, x, z, yon, boy, doku) => {
  SM ??= { direk: new T.CylinderGeometry(0.055, 0.075, 5.6, 7), kol: new T.CylinderGeometry(0.035, 0.035, 1.55, 6), uc: new T.OctahedronGeometry(0.15), taban: new T.CylinderGeometry(0.34, 0.46, 0.42, 8), odun: new T.MeshStandardMaterial({ color: 0x4a3322, roughness: 0.8 }), al: new T.MeshStandardMaterial({ color: 0xd1a14a, roughness: 0.35, metalness: 0.75 }), tas: new T.MeshStandardMaterial({ color: 0x7d756b, roughness: 0.95 }) };
  const g = new T.Group(), y = yer3(w, x, z), m = (geo, mat, a, b, c) => { const q = new T.Mesh(geo, mat); q.position.set(a, b, c); q.castShadow = true; g.add(q); return q; };
  m(SM.taban, SM.tas, 0, 0.2, 0); m(SM.direk, SM.odun, 0, 2.9, 0); m(SM.uc, SM.al, 0, 5.82, 0); m(SM.kol, SM.al, 0, 5.3, -0.08).rotation.z = Math.PI / 2;
  const kg = new T.PlaneGeometry(1.34, 2.7, 6, 12), pz = kg.attributes.position, ilkZ = Array.from({ length: pz.count }, (_, i) => [pz.getX(i), pz.getY(i)]);
  const k = m(kg, new T.MeshStandardMaterial({ map: doku, side: T.DoubleSide, roughness: 0.92, alphaTest: 0.5 }), 0, 3.92, -0.14);
  k.rotation.y = Math.PI;
  seyrelt(g);
  g.position.set(-y.x, y.y, y.z);
  g.rotation.y = (-yon * Math.PI) / 180;
  g.scale.setScalar(boy);
  R.scene.add(g);
  let t0 = Math.random() * 6, son = 0;
  G.c.push({ adim(dt) { t0 += dt; if (E.GameSettings.Quality === 0 || t0 - son < 0.05) return; son = t0; for (let i = 0; i < pz.count; i++) { const [a, b] = ilkZ[i], u = (1.35 - b) / 2.7; pz.setZ(i, (Math.sin(t0 * 1.9 + b * 2.1 + a * 1.3) * 0.11 + Math.sin(t0 * 1.1) * 0.07) * u); } pz.needsUpdate = true; }, sil: () => { R.scene.remove(g); kg.dispose(); } });
};
/* Şölen sofrası: uzun masa, iki sıra, üstünde tabaklar ve kupalar */
let SF = null;
const sofraDik = (w, x, z, yon, dolu) => {
  SF ??= { b: new T.BoxGeometry(1, 1, 1), t: new T.CylinderGeometry(0.19, 0.15, 0.05, 10), k: new T.CylinderGeometry(0.075, 0.065, 0.17, 8), et: new T.SphereGeometry(0.2, 9, 7), odun: new T.MeshStandardMaterial({ color: 0x6a4526, roughness: 0.75 }), koyu: new T.MeshStandardMaterial({ color: 0x412a18, roughness: 0.85 }), ortu: new T.MeshStandardMaterial({ color: 0x8c1f22, roughness: 0.95 }), kal: new T.MeshStandardMaterial({ color: 0x6f6a62, roughness: 0.7, metalness: 0.25 }), al: new T.MeshStandardMaterial({ color: 0x9a6c26, roughness: 0.6, metalness: 0.4 }), kiz: new T.MeshStandardMaterial({ color: 0x8a4a1e, roughness: 0.55 }), ye: new T.MeshStandardMaterial({ color: 0x5c8a2c, roughness: 0.7 }) };
  const g = new T.Group(), y = yer3(w, x, z), k = (sx, sy, sz, a, b, c, mat) => { const q = new T.Mesh(SF.b, mat); q.scale.set(sx, sy, sz); q.position.set(a, b, c); q.castShadow = q.receiveShadow = true; g.add(q); }, m = (geo, mat, a, b, c, s = [1, 1, 1]) => { const q = new T.Mesh(geo, mat); q.position.set(a, b, c); q.scale.set(...s); g.add(q); };
  k(3.8, 0.09, 1.02, 0, 0.84, 0, SF.odun); k(3.84, 0.02, 0.42, 0, 0.895, 0, SF.ortu); k(0.03, 0.3, 0.42, 1.92, 0.74, 0, SF.ortu); k(0.03, 0.3, 0.42, -1.92, 0.74, 0, SF.ortu);
  for (const a of [-1.55, 1.55]) k(0.12, 0.8, 0.8, a, 0.42, 0, SF.koyu);
  for (const c of [-0.98, 0.98]) { k(3.5, 0.08, 0.34, 0, 0.48, c, SF.odun); for (const a of [-1.4, 1.4]) k(0.1, 0.46, 0.3, a, 0.24, c, SF.koyu); }
  for (let i = 0; i < (dolu ? 7 : 3); i++) { const a = -1.5 + i * (dolu ? 0.5 : 1.5), c = i % 2 ? 0.3 : -0.3; m(SF.t, SF.kal, a, 0.92, c); m(SF.k, i % 3 ? SF.al : SF.koyu, a + 0.24, 0.98, c * 0.75); if (dolu) m(SF.et, i % 3 === 1 ? SF.ye : SF.kiz, a, 0.98, c, [0.7, 0.42, 0.55]); }
  if (dolu) { m(SF.t, SF.kal, 0, 0.93, 0, [2.3, 1.2, 1.5]); m(SF.et, SF.kiz, 0, 1.06, 0, [1.7, 0.95, 1.05]); m(SF.et, SF.kiz, 0.36, 1.12, 0.05, [0.5, 0.4, 0.4]); }
  g.position.set(-y.x, y.y, y.z);
  g.rotation.y = (-yon * Math.PI) / 180;
  R.scene.add(g);
  G.c.push({ adim() {}, sil: () => R.scene.remove(g) });
};
let KD = null;
const kaideDik = (w, x, z) => {
  KD ??= [new T.CylinderGeometry(0.82, 1, 0.86, 8), new T.CylinderGeometry(0.95, 0.9, 0.13, 8)];
  const Vv = G.f === 1, y = yer3(w, x, z), g = new T.Group(), mat = (KD[Vv ? 2 : 3] ??= new T.MeshStandardMaterial({ color: Vv ? 0x9a9184 : 0x5b5361, roughness: 0.94 })), a = new T.Mesh(KD[0], mat), b = new T.Mesh(KD[1], mat);
  a.position.y = 0.42; b.position.y = 0.9;
  a.castShadow = a.receiveShadow = b.receiveShadow = true;
  g.add(a, b);
  g.position.set(-y.x, y.y, y.z);
  R.scene.add(g);
  G.c.push({ adim() {}, sil: () => R.scene.remove(g) });
};
/** Kupalar: [ad, nasıl kazanılır, koşul, dikilen (model, ölçek) ya da boss kimliği] */
export const KUPA = [
  ["Kara Hisar", "Kale savaşını kazan", (c) => (c.Ek.kb?.f ?? 0) > 0, ["kale", 0.052]],
  ["Harkon'un Başı", "Lonca bossunu devir", (c) => (c.Ek.lb?.s ?? 0) > 0, ["harkon", 0]],
  ["Savaş Taşı", "Loncanla 5 lonca savaşı kazan", (c) => (c.Ek.l?.z ?? 0) >= 5, ["war_stone", 0.27]],
  ["Sönmeyen Ateş", "Merkezi 5 kez savun", (c) => (merkez(c)?.b[1] ?? 0) >= 5, ["ejder_anit", 0.155]],
  ["Kırık Taht", "Kırık Taht'ı loncana kazandır", (c) => (c.Ek.th?.z ?? 0) > 0, ["kral_kirik", 0.17]],
  ["Kardeş Sancaklar", "İki loncayla ittifak kur", (c) => ittifak(c).length >= 2, ["monument", 0.4]],
];
const heykel = (w, d, x, z, yon) => {
  const v = d && E.Art.Spawn(d.Model, w.transform)?.GetComponent(E.EntityVisual);
  if (!v) return;
  v.Setup(Math.min(0.5, 1.5 / Math.max(1, window.eldoria.$kutu?.(d.Model) ?? 3)), 3, new U.Color(0.92, 0.66, 0.34));
  v.transform.position = yer3(w, x, z, 0.96);
  v.transform.rotation = U.Quaternion.Euler(0, yon, 0);
  v.player?.Play("Idle", true, true, 1);
  v.player?.Update(0.2);
  G.l.push(v.gameObject);
};
/* Üyeler: dolaşanlar, kuklada çalışanlar, sofrada oturanlar */
const uyeGorunus = (w, o) => {
  const v = E.Art.Spawn(modelAdi(o.sinif, o.kadin), w.transform).GetComponent(E.EntityVisual), ad = el("div", "gezgin-ad", el("b", "", o.ad), el("span", "", "Sv " + hal(o).sv));
  v.Setup(1, o.f, U.Color.white);
  isikVer(v, yzIsik(o));
  v.GetComponentInChildren(U.Renderer).$giysi?.(window.eldoria.svRengi(["fire", "ice", "shadow"][o.f], hal(o).sv, o.no % 5 < 2));
  yuru(v);
  w.hud.world.el.append(ad);
  return [v, ad];
};
const etiket = (w, k, ad, p) => {
  const q = w.rig?.Camera?.WorldToViewportPoint(new U.Vector3(p.x, p.y + 2.25, p.z)), g = q && q.z > 1 && q.z < 34 && q.x > 0.03 && q.x < 0.97 && q.y > 0.12 && q.y < 0.95 && !oyun().Panels.Open;
  if (g) ad.style.transform = `translate(-50%,-100%) translate(${(q.x * 100).toFixed(2)}vw,${((1 - q.y) * U.Screen.height).toFixed(1)}px)`;
  if (k.g !== g) ad.style.display = (k.g = g) ? "" : "none";
};
const gezen = (w, o) => {
  const [v, ad] = uyeGorunus(w, o), bosluk = (x, z) => !G.engel.some((q) => uz(x - q[0], z - q[1]) < q[2] + 1);
  const nokta = () => { for (let i = 0; ; i++) { const a = Math.random() * 6.283, r = 5 + Math.random() * 15, x = Math.sin(a) * r, z = Math.cos(a) * r - 1; if (bosluk(x, z) || i > 20) return [x, z]; } };
  const [x0, z0] = nokta(), k = { x: x0, z: z0, hx: x0, hz: z0, yaw: Math.random() * 360, bekle: Math.random() * 4, sil: () => (U.Object.Destroy(v.gameObject), ad.remove()) };
  k.adim = (dt) => {
    let kosar = false;
    const hedef = G.solen > U.Time.unscaledTime ? 1 : 0;
    if (hedef && !k.sofra) { const s = SOFRA[o.no % 3], a = Math.random() * 6.283; (k.sofra = 1), ([k.hx, k.hz] = [s[0] + Math.sin(a) * 2.9, s[1] + Math.cos(a) * 2.9]), (k.bekle = 0); } else if (!hedef) k.sofra = 0;
    const dx = k.hx - k.x, dz = k.hz - k.z, u = uz(dx, dz);
    if ((k.bekle -= dt) <= 0) {
      if (u < 0.3) { if (k.sofra) k.yaw += U.Mathf.DeltaAngle(k.yaw, (Math.atan2(22 - k.x, -12 - k.z) * 180) / Math.PI) * 0.2; else { [k.hx, k.hz] = nokta(); if (Math.random() < 0.65) k.bekle = 2 + Math.random() * 7; } }
      else {
        const s = Math.min(u, (k.sofra ? 3 : 1.45) * dt), nx = k.x + (dx / u) * s, nz = k.z + (dz / u) * s;
        if (G.engel.some((q) => uz(nx - q[0], nz - q[1]) < q[2] + 0.45 && uz(nx - q[0], nz - q[1]) < uz(k.x - q[0], k.z - q[1]))) { const a = Math.atan2(dx, dz) + (o.no % 2 ? 1 : -1) * 1.25; k.x += Math.sin(a) * s; k.z += Math.cos(a) * s; kosar = true; if ((k.tak = (k.tak ?? 0) + dt) > 4) ([k.hx, k.hz] = nokta()), (k.tak = 0); }
        else (k.x = nx), (k.z = nz), (kosar = true);
        k.yaw += U.Mathf.DeltaAngle(k.yaw, (Math.atan2(dx, dz) * 180) / Math.PI) * (1 - Math.exp(-7 * dt));
      }
    }
    const p = yer3(w, k.x, k.z), t = v.gameObject.transform;
    t.position = p;
    t.rotation = U.Quaternion.Euler(0, k.yaw, 0);
    v.player?.Play(kosar ? "Run" : "Idle", true, false, kosar ? (k.sofra ? 0.8 : 0.42) : 1);
    v.player?.Update(dt);
    etiket(w, k, ad, p);
  };
  G.c.push(k);
};
const calisan = (w, o, x, z, yaw) => {
  const [v, ad] = uyeGorunus(w, o), k = { t: Math.random() * 2, sil: () => (U.Object.Destroy(v.gameObject), ad.remove()) };
  k.adim = (dt) => {
    const p = yer3(w, x, z);
    v.gameObject.transform.position = p;
    v.gameObject.transform.rotation = U.Quaternion.Euler(0, yaw, 0);
    if ((k.t -= dt) <= 0) (k.t = 1.5 + Math.random() * 0.9), (k.vur = 0.75), v.player?.Play("Attack", false, true, 1);
    else if (k.vur > 0 && (k.vur -= dt) <= 0) v.player?.Play("Idle", true, false, 1);
    v.player?.Update(dt);
    etiket(w, k, ad, p);
  };
  G.c.push(k);
};
const kur = (w, c, k, baskin) => {
  temizle();
  const f = (G.f = c.Faction.Index), Vv = f === 1, D = w.session.Data, l = c.Ek.l;
  G.engel = [[0, 0, 1.6], [0, 24.6, 10.6], [-25.6, 13.4, 6], [25.8, 13.4, 7], ...KAIDE.map(([x, z]) => [x, z, 1]), ...SOFRA.map(([x, z]) => [x, z, 2]), [22, -12, 1.1], ...KUKLA.slice(0, k.s[2]).map(([x, z]) => [x, z, 0.7]), ...[-1, 1].map((q) => [q * BINA[5][4][0], BINA[5][4][1], 2.2])];
  /* Kurulmamış binanın yerinde kereste ve taş durur */
  const insaat = (x, z) => { dik(w, "crate", x - 1.6, z + 0.6, 20, 1.1, 3); dik(w, "crate", x - 0.6, z + 1.4, 65, 0.9, 3); dik(w, "log", x + 1.4, z - 0.4, 30, 1.2, 3); dik(w, "log", x + 1.7, z + 0.7, 38, 1.1, 3); dik(w, "rubble", x, z - 1.6, 0, 1.6, 3); dik(w, "barrel", x - 2.2, z - 1, 0, 1, 3); };
  const s = k.s;
  dik(w, "lonca_konagi", 0, 24.6, 0, 0.86 + 0.045 * s[0]);
  for (let i = 1; i < s[0]; i++) for (const q of [-1, 1]) dik(w, Vv ? "banner_ice" : "banner_shadow", q * (11.4 + (i % 2) * 1.6), 16.4 + i * 3, q * 40, 1 + 0.05 * i);
  if (s[1]) { dik(w, "silahhane", -25.6, 13.4, 297, 0.8 + 0.045 * s[1]); dik(w, "forge", -19.4, 15.8, 200, 0.85); dik(w, "barrel", -18.6, 8.6, 0, 1, 3); if (s[1] > 2) dik(w, "tezgah_silah", -30.6, 6.4, 325, 0.86); } else insaat(-25.6, 13.4);
  if (s[4]) { dik(w, "depo_bina", 25.8, 13.4, 63, 0.72 + 0.04 * s[4]); dik(w, "chest", 19.6, 9.8, 230, 1.1, 3); if (s[4] > 2) dik(w, "hazine", 19.4, 16.4, 0, 0.8, 3); if (s[4] > 3) dik(w, "chest", 20.8, 8.4, 200, 1, 3); } else insaat(25.8, 13.4);
  if (s[2]) { KUKLA.slice(0, s[2]).forEach(([x, z, y], i) => (i || !G.talim) && dik(w, "dummy", x, z, y + 180, 1.28)); dik(w, "tezgah_silah", -30.4, -11, 90, 0.82); if (s[2] > 3) dik(w, "war_stone", -30, -4.4, 0, 0.42); } else insaat(-22, -12);
  if (s[3]) { SOFRA.forEach(([x, z, y]) => sofraDik(w, x, z, y, G.solen > U.Time.unscaledTime || solende(k))); dik(w, "brazier", 22, -12, 0, 1.25); dik(w, "barrel", 28.4, -9.6, 0, 1.2, 3); dik(w, "barrel", 29.2, -10.5, 0, 1.1, 3); if (s[3] > 1) dik(w, "tezgah_meyve", 31.4, -13.6, 262, 0.82); if (s[3] > 2) dik(w, "tezgah_balik", 29.8, -5.2, 300, 0.8); if (s[3] > 3) dik(w, "davul", 27, -3.6, 215, 0.7); } else insaat(22, -12);
  for (const q of [-1, 1]) if (s[5]) dik(w, "tower", q * BINA[5][4][0], BINA[5][4][1], 0, 0.56 + 0.045 * s[5]); else insaat(q * BINA[5][4][0], BINA[5][4][1]);
  if (!baskin) G.ates = dik(w, "brazier", 0, 0, 0, 1.7);
  const doku = kumas(l.e);
  SANCAK.forEach(([x, z, y, b]) => sancakDik(w, x, z, y, b, doku));
  G.c.push({ adim() {}, sil: () => doku.dispose() });
  KAIDE.forEach(([x, z, y], i) => {
    kaideDik(w, x, z);
    const [, , kosul, [m, o]] = KUPA[i];
    if (!kosul(c)) return;
    if (m === "harkon") return heykel(w, D.Monsters.a.find((d) => /harkon/i.test(d.Id)), x, z, y);
    dik(w, m === "kale" ? (Vv ? "castle_ice" : "castle_shadow") : m, x, z, y + 180, o, f, 0.96);
  });
  const uy = uyeler(D, c).filter(cevrimici).slice(0, E.GameSettings.Quality === 0 ? 4 : 8), cal = baskin || G.solen > U.Time.unscaledTime || G.talim ? [] : uy.slice(0, Math.min(2, Math.max(0, s[2] - 1)));
  cal.forEach((o, i) => { const [x, z, y] = KUKLA[i + 1], a = (y * Math.PI) / 180; calisan(w, o, x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5, y + 180); });
  if (!baskin) for (const o of uy.slice(cal.length)) gezen(w, o);
};
const SOZ = ["Salon büyüdükçe içim genişliyor", "Dün kuklaya öyle bir vurdum ki sapı kırıldı", "Kapıda ses var mı, bana öyle geldi", "Şölen ne zaman?", "Şu sancağı gördükçe gurur duyuyorum", "Demirhane sabaha kadar yandı", "Depoya iki sandık bıraktım, bakarsınız", "Kuleden sınır görünüyor"];
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, c = s.Self, k = c.Ek.l ? merkez(c) : null, f = burada(s.SelfPos);
  if (!k?.s[0] || f !== c.Faction.Index) { if (G.w) temizle(), (G.w = null); return; }
  const baskin = this.Views.a.some((v) => v.Snap.Kind === 1 && s.Data.Monsters.a[v.Snap.Def].Id === "is_ocak");
  const ak = JSON.stringify([k.s, c.Ek.l.e, baskin, !!G.talim, G.solen > U.Time.unscaledTime, solende(k), KUPA.map((q) => (q[2](c) ? 1 : 0)).join(""), uyeler(s.Data, c).filter(cevrimici).map((o) => o.no), E.GameSettings.Quality]);
  if (G.w !== this || G.ak !== ak) { G.w = this; kur(this, c, k, baskin); G.ak = ak; G.soz ??= U.Time.unscaledTime + 7; }
  for (const q of G.c) q.adim(dt);
  if (!baskin && U.Time.unscaledTime > G.soz) { G.soz = U.Time.unscaledTime + 34 + Math.random() * 40; const l = uyeler(s.Data, c).filter(cevrimici); if (l.length && !E.GameSettings.$sessiz) soyle(s, l[Math.floor(Math.random() * l.length)].ad, SOZ[Math.floor(Math.random() * SOZ.length)], "lonca"); }
});
yontem(E.WorldRenderer, "End", function (eski) { temizle(); G.w = null; G.solen = 0; G.talim = false; eski(); });

/* ================================================================ Olaylar, dokunulan yerler */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "mrk") return eski(o);
  const h = this.hud, s = this.session;
  if (o.S === "say") {
    const B = (h.$tlB ??= (() => { const d = el("div", "is-kutu mrk-olcum", el("b", ""), el("span", "")); h.root.el.append(d); return d; })());
    B.$son = U.Time.unscaledTime + 1.4;
    B.children[0].textContent = o.Flag ? `Hazırlan: ${o.Dur}` : `${sayi(o.N)} hasar/sn`;
    B.children[1].textContent = o.Flag ? "Otuz saniye boyunca vur" : `${o.Dur} saniye kaldı`;
    return;
  }
  if (o.S === "talim") return (G.talim = true), h.Banner("Talim", "Üç saniye sonra ölçüm başlıyor", 2.4), void this.sound.Play("horn", 0.5, 0, 1.2);
  if (o.S === "birak") return void (G.talim = false);
  if (o.S === "olcum") return (G.talim = false), h.Banner(`${sayi(o.N)} hasar/sn`, `${o.Flag ? "Yeni rekorun! " : ""}Loncada bu haftaki sıran: ${o.Dur}`, 4), void this.sound.Play(o.Flag ? "levelup" : "loot", 0.8, 0, 1);
  if (o.S === "ver") return h.Toast(`Merkeze ${o.N} yapı malzemesi`, true), void this.sound.Play("coin", 0.7, 0, 1);
  if (o.S === "savundu") return void h.Toast(`Merkeze ${o.N} yapı malzemesi kaldı`, true);
  if (o.S === "baskin") return void h.Toast(`${o.Txt} ve yandaşları kapıda`, false);
  const y = this.fx.Ground(V(o.X, o.Z));
  this.fx.Column(y, new U.Color(1, 0.8, 0.45));
  if (o.S === "kur") return h.Banner("Lonca Merkezi", `${s.Self.Ek.l?.a ?? ""} artık kendi toprağında`, 3.8), void this.sound.Play("levelup", 1, 0, 0.85);
  if (o.S === "yap") return h.Banner(BINA[o.N][1], `${o.Flag}. kademe${BINA[o.N][5] ? " · " + gucYaz(binaGuc(o.N, o.Flag)) : ""}`, 3.4), void this.sound.Play("levelup", 0.9, 0, 0.95);
  if (o.S === "solen") {
    G.solen = U.Time.unscaledTime + 50;
    h.Banner("Şölen!", `Bir saat boyunca ${gucYaz(solenGuc(merkez(s.Self)?.s[3] ?? 1))}`, 4);
    this.sound.Play("levelup", 1, 0, 1.1);
    const l = uyeler(s.Data, s.Self).filter(cevrimici);
    ["Afiyet olsun!", "Kupayı uzatın!", "Bu et tam kıvamında", "Loncaya!"].forEach((m, i) => l[i] && setTimeout(() => soyle(s, l[i].ad, m, "lonca"), 1500 + i * 2600));
  }
});
/** [x, z, yarıçap, yazı, simge, iş, koşul] */
const NOKTA = [
  [0, 12.4, 3.2, () => "Büyük Salon: merkezi yönet", "merkez", (o) => o.Menu("merkez"), () => true],
  [-19.6, 10.4, 3.4, () => "Demirhane: eşya geliştir", "ors", (o, s) => o.Panels.OpenNpc(demirci(s.Data, s.Self.Faction.Index)), (k) => k.s[1] > 0],
  [-22, -12.6, 4, () => "Kuklada gücünü ölç", "sword", (o, s) => s.Request("mrk", 0, 0, "talim"), (k) => k.s[2] > 0 && !G.talim],
  [22, -12, 4.4, (k) => (k.f[0] === gunNo() ? "Bugünün şöleni verildi" : "Şölen ver"), "arkadas", (o, s, k) => (k.f[0] === gunNo() ? ((o.Panels.$mrS = 2), o.Menu("merkez")) : s.Request("mrk", 0, 0, "solen")), (k) => k.s[3] > 0],
  [19, 10.4, 3.4, () => "Hazine: lonca deposu", "depo", (o) => ((o.Panels.$lnSekme = 3), o.Menu("lonca")), (k) => k.s[4] > 0],
  [0, 0, 4, (k) => (k.b[0] === isZaman(2).no ? "Bugünkü baskın karşılandı" : "Boruyu çal: baskını karşıla"), "savunma", (o, s, k) => (k.b[0] === isZaman(2).no ? ((o.Panels.$mrS = 2), o.Menu("merkez")) : s.Request("mrk", 0, 0, "baskin")), () => true],
];
yontem(E.GameRoot, "FindInteraction", function (eski) {
  eski();
  const s = this.Session, f = burada(s.SelfPos);
  if (!f || this.Panels.Open || this.interactKind || s.Latest.Dead || s.Latest.InCombat || G.talim) return;
  const k = merkez(s.Self), P = yeri(f);
  if (!k?.s[0]) return;
  const i = NOKTA.findIndex(([x, z, r, , , , kos]) => uz(s.SelfPos.X - P.x - x, s.SelfPos.Z - P.z - z) < r && kos(k));
  if (i >= 0) (this.interactKind = "mz"), (this.interactId = i);
});
yontem(E.GameRoot, "Interact", function (eski) {
  if (this.interactKind !== "mz") return eski();
  const s = this.Session, n = NOKTA[this.interactId], k = merkez(s.Self);
  this.StopRoute();
  if (n && k) n[5](this, s, k);
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  const o = oyun(), k = o.interactKind === "mz" && merkez(s.Self);
  if (k) (a[4] = NOKTA[o.interactId][3](k)), (a[5] = NOKTA[o.interactId][4]);
  eski(s, ...a);
  const B = this.$tlB;
  if (B) { const g = B.$son > U.Time.unscaledTime && !o.Panels.Open; if (B.$g !== g) (B.$g = g), (B.style.display = g ? "" : "none"), (this.tracker.el.style.visibility = g ? "hidden" : ""); }
  const g = burada(s.SelfPos) === s.Self.Faction.Index && !!s.Self.Ek.l;
  if (!this.$mrDug) { if (!g) return; this.$mrDug = Btn("Merkezi yönet", "btn small ev-dug", () => oyun().Menu("merkez")); this.root.el.append(this.$mrDug.el); }
  const gor = g && !(this.$isB?.$g || B?.$g);
  if (this.$mrG !== gor) this.$mrDug.el.style.display = (this.$mrG = gor) ? "" : "none";
});

/* ================================================================ Pencere */
const SEKME = ["Binalar", "Bağış", "Etkinlik", "Kupalar"];
const kademe = (n) => { const d = el("i", "mrk-kad"); for (let i = 0; i < EN_KADEME; i++) d.append(el("b", i < n ? "on" : "")); return d; };
const satir = (ikon, ad, alt, sag, sinif = "", ek) => el("div", "ev-satir" + sinif, Icon(ikon, "ev-ikon2").el, el("div", "ev-govde", el("b", "", ad), ...(ek ? [ek] : []), ...[].concat(alt).filter(Boolean).map((y) => (typeof y === "string" ? el("span", "", y) : y))), ...(sag ? [sag.el ?? sag] : []));
const BOLUM = [
  function binalar(P, c, k, iste) {
    const B = P.body.el;
    BINA.forEach((b, i) => {
      const s = k.s[i], son = s >= EN_KADEME, e = engeli(c, k, i), dg = son ? el("em", "mrk-tam", "Tamam") : Btn(s ? "Büyüt" : "Kur", "btn small" + (e ? "" : " primary"), iste("yap:" + i));
      if (!son) dg.SetEnabled(!e);
      const guc = b[5] ? (s ? gucYaz(binaGuc(i, s)) + (son ? "" : " → " + gucYaz(binaGuc(i, s + 1)).replace(/^[^+−]*/, "")) : gucYaz(binaGuc(i, 1))) : s ? `Şölen: ${gucYaz(solenGuc(s))}` : `Şölen: ${gucYaz(solenGuc(1))}`;
      B.append(satir(b[2], b[1], [b[3], el("em", "mrk-guc", guc), son ? null : el("em", k.m >= bedel(k, i) ? "ok" : "", `${bedel(k, i)} malzeme`), e && !son && e !== "Malzeme yetmiyor" ? el("em", "", e) : null], dg, s ? "" : " yeni", kademe(s)));
    });
    P.body.Add(Text("Binaların gücü loncada olduğun sürece hep seninle.", "text muted"));
  },
  function bagis(P, c, k, iste) {
    const B = P.body.el, D = P.s.Data, bg = k.d[0] === gunNo() ? k.d[1] : 0;
    P.body.Add(Text(`Bugün ${bg}/${GUNLUK} malzeme getirdin. Her bağış loncana deneyim, sana Lonca Puanı kazandırır.`, "text"));
    BAGIS.forEach((b, i) => {
      const al = b[0] === "altin", var_ = al ? c.Gold : c.CountOf(b[0]), d = al ? null : D.Item(b[0]), ok = var_ >= b[1] && bg < GUNLUK, dg = Btn("Ver", "btn small" + (ok ? " primary" : ""), iste("ver:" + i));
      dg.SetEnabled(ok);
      B.append(satir(al ? "coin" : d.Icon, al ? `${sayi(b[1])} altın` : `${b[1]} ${d.Name}`, [`+${b[2]} yapı malzemesi`, al ? null : `Sende ${var_}`], dg));
    });
    P.body.Add(Text(`Üyeler de her gün malzeme getirir. Bugüne kadar ${sayi(k.u)} malzeme verdin.`, "text muted"));
  },
  function etkinlik(P, c, k, iste) {
    const B = P.body.el, ic = burada(P.s.SelfPos) === c.Faction.Index, git = () => el("em", "mrk-tam soluk", "Merkezde"), D = P.s.Data;
    const bas = k.b[0] === isZaman(2).no, sol = k.f[0] === gunNo(), kapat = (S) => () => (P.Close(), P.s.Request("mrk", 0, 0, S));
    B.append(satir("savunma", "Merkez baskını", bas ? `Bugün karşıladın. ${k.b[1]} kez savundun, ${k.b[2]} kez üç yıldızla` : `${baskinci(D, c.Faction.Index, isZaman(2).no).ad} kapıya dayanacak. Dört dalga, sonunda komutanları`, bas ? el("em", "mrk-tam", "Tamam") : ic ? Btn("Boruyu çal", "btn small primary", kapat("baskin")) : git()));
    const db = sol ? el("em", "mrk-tam", solende(k) ? sureYaz(k.f[1] - simdi()) : "Tamam") : !k.s[3] ? null : ic ? Btn("Şölen ver", "btn small" + (k.m >= SOLEN_BEDEL ? " primary" : ""), kapat("solen")) : git();
    B.append(satir("arkadas", "Şölen", !k.s[3] ? "Önce Şölen Sofrası'nı kur" : [`Bir saat ${gucYaz(solenGuc(k.s[3]))}. Günde bir kez`, el("em", k.m >= SOLEN_BEDEL ? "ok" : "", `${SOLEN_BEDEL} malzeme`)], db));
    B.append(satir("sword", "Talim", !k.s[2] ? "Önce Talim Alanı'nı kur" : k.t[0] ? `Rekorun ${sayi(k.t[0])} hasar/sn` : "Otuz saniye kuklaya vur, hasarın ölçülsün", !k.s[2] ? null : ic ? Btn("Başla", "btn small primary", kapat("talim")) : git()));
    if (!k.s[2]) return;
    P.body.Add(Text("Haftanın talim sırası", "section"));
    const ben = k.t[1] === haftaNo() ? k.t[2] : 0, l = [...uyeler(D, c).map((o) => ({ ad: o.ad, n: uyeTalim(o) })), { ad: c.Name, n: ben, ben: true }].sort((a, b) => b.n - a.n);
    l.forEach((x, i) => { if (i < 8 || x.ben) B.append(el("div", "mrk-sira" + (x.ben ? " ben" : ""), el("b", "", i + 1), el("span", "", x.ad), el("em", "", x.n ? sayi(x.n) : "ölçülmedi"))); });
    P.body.Add(Text("Üyeler yapay zekâ oyunculardır.", "text muted"));
  },
  function kupalar(P, c) {
    P.body.Add(Text("Kazandığın kupa merkezin meydanında bir kaideye dikilir.", "text muted"));
    const IK = ["kale", "patron", "sinir", "savunma", "tac", "ittifak"];
    KUPA.forEach((q, i) => { const v = q[2](c); P.body.el.append(satir(assets.icons?.[IK[i]] || i !== 4 ? IK[i] : "kupa", q[0], q[1], v ? el("em", "mrk-tam", "Meydanda") : null, v ? "" : " yok")); });
  },
];
PENCERE.merkez = function () {
  const c = this.s.Self, l = c.Ek.l, k = l && merkez(c), B = this.body.el, iste = (S) => () => this.s.Request("mrk", 0, 0, S);
  this.title.text = "Lonca Merkezi";
  this.foot.Add(Btn("Lonca", "btn", () => ((this.$lnSekme = 0), this.Go("lonca"))));
  if (!l) return void (this.body.Add(Text("Merkez loncanındır. Bir lonca kur ya da krallığının loncalarından birine katıl; katıldığın loncanın merkezi zaten kuruludur.", "text")));
  if (!k.s[0]) {
    const ok = l.v >= KUR_SEVIYE && c.Gold >= KUR_ALTIN, b = Btn("Merkezi kur", "btn small" + (ok ? " primary" : ""), iste("kur"));
    b.SetEnabled(ok);
    this.body.Add(Text("Loncana surla çevrili bir arazi: Büyük Salon, demirhane, talim alanı, şölen sofrası, hazine ve kuleler. Üyelerin orada dolaşır, binalar hepinize güç verir.", "text"));
    B.append(satir("merkez", "Lonca Merkezi", [el("em", l.v >= KUR_SEVIYE ? "ok" : "", `Lonca ${KUR_SEVIYE}. seviye`), el("em", c.Gold >= KUR_ALTIN ? "ok" : "", `${sayi(KUR_ALTIN)} altın`)], b, " yeni"));
    return;
  }
  const no = (this.$mrS ??= 0), ic = burada(this.s.SelfPos) === c.Faction.Index;
  B.append(el("div", "mrk-bas", amblem(l.e, "mrk-am"), el("div", "", el("b", "", l.a), el("span", "", `${uyeler(this.s.Data, c).filter(cevrimici).length} üye çevrimiçi`)), el("em", "", el("b", "", sayi(k.m)), "yapı malzemesi")));
  const cub = el("div", "ln-sekme gp-sekme");
  SEKME.forEach((ad, i) => { const b = el("button", i === no ? "on" : "", ad); b.type = "button"; b.addEventListener("click", () => ((this.$mrS = i), this.Clicked?.(), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())); cub.append(b); });
  B.append(cub);
  BOLUM[no](this, c, k, iste);
  this.foot.Add(ic ? Btn("Çık", "btn primary", () => (this.Close(), this.s.Request("zcik", 0, 0, ""))) : Btn("Merkeze git", "btn primary", () => (this.Close(), this.s.Request("mrk", 0, 0, "git"))));
};
const bekler = (c) => { const k = c.Ek.l && merkez(c); return !!k && (!k.s[0] ? c.Ek.l.v >= KUR_SEVIYE && c.Gold >= KUR_ALTIN : BINA.some((_, i) => !engeli(c, k, i))); };
MENU_EK.push(["merkez", "Lonca Merkezi", "merkez", bekler]);
const genel = LONCA_BOLUM[0];
LONCA_BOLUM[0] = function (P, c, l) { genel(P, c, l); P.foot.Add(Btn("Merkez", "btn primary", () => P.Go("merkez"))); };

/* ================================================================ Rehber, başarımlar, sohbet */
BUGUN.push(
  (c) => { const k = c.Ek.l && merkez(c); if (!k?.s[0]) return null; const b = k.b[0] === isZaman(2).no; return ["merkez", "Merkez baskını", b ? "Bugün karşıladın" : "Boru çalınmayı bekliyor", b, "merkez"]; },
  (c) => { const k = c.Ek.l && merkez(c); if (!k?.s[3]) return null; const b = k.f[0] === gunNo(); return ["arkadas", "Lonca şöleni", b ? "Bugün verildi" : `Bir saat ${gucYaz(solenGuc(k.s[3]))}`, b, "merkez"]; },
);
BASARIM.push(
  ["Kendi Toprağı", "Loncanın merkezinde Büyük Salon'u 3. kademeye çıkar", "merkez", (c) => merkez(c)?.s[0] ?? 0, 3, 20000, 12, "Salon Beyi"],
  ["Kapı Tutan", "Lonca merkezini 10 kez savun", "savunma", (c) => c.Ek.lm?.b[1] ?? 0, 10, 30000, 16, "Kapı Tutan"],
);
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Merkezin salonu üçüncü kademe oldu", sec(["Sıra demirhanede", "Malzeme getiren herkese teşekkürler", "Akşam şölen var o zaman"])],
  () => ["Kuklada kaç vuruyorsunuz?", sec(["Söylemem, güldürürüm", "Geçen haftadan iyiyim", "Önce şölen, sonra kukla"])],
);
CEVAP.unshift([/merkez|salon|şölen|solen|kukla|talim/, () => ["Lonca penceresinde Merkez'e bas. Binaları büyüt, günde bir şölen ver, baskını karşıla"]]);

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.mrk-bas { display: flex; align-items: center; gap: 11px; padding: 9px 12px; margin: 0 0 8px; border: 1px solid #7a5a34; background: linear-gradient(100deg, #3a2616d9, #150f10d9); }
.mrk-bas .mrk-am { width: 42px; height: 47px; flex: 0 0 42px; } .mrk-bas > div { flex: 1; min-width: 0; } .mrk-bas > div b { display: block; font: 20px/1.15 'Cinzel-Bold'; color: #ffe2ab; } .mrk-bas > div span { font: 14.5px/1.3 'AlegreyaSans-Medium'; color: #c9b998; }
.mrk-bas > em { flex: 0 0 auto; text-align: center; font: normal 13.5px/1.15 'AlegreyaSans-Medium'; color: #c9b998; } .mrk-bas > em b { display: block; font: 21px/1.1 'AlegreyaSans-ExtraBold'; color: #ffcf6a; }
.mrk-kad { display: flex; gap: 3px; margin: 3px 0 4px; } .mrk-kad b.on, .mrk-kad b { display: block; width: 17px; height: 5px; background: #2a2020; box-shadow: 0 0 0 1px #000; } .mrk-kad b.on { background: linear-gradient(#ffd98a, #c8862a); }
.ev-govde em.mrk-guc { display: block; margin: 2px 0 0; color: #a9d987; } .mrk-tam { flex: 0 0 auto; font: normal 14.5px 'AlegreyaSans-ExtraBold'; color: #9fdc7c; } .mrk-tam.soluk { color: #9c8c74; }
.mrk-sira { display: flex; align-items: center; gap: 10px; padding: 5px 10px; margin: 0 0 3px; background: #1711158c; font: 15px/1.2 'AlegreyaSans-Medium'; color: #d9c8a8; } .mrk-sira b { width: 22px; font: 15px 'AlegreyaSans-ExtraBold'; color: #c9a35c; } .mrk-sira span { flex: 1; } .mrk-sira em { font: normal 15px 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .mrk-sira.ben { background: #4a3215b0; box-shadow: inset 0 0 0 1px #b98a3e; }
.is-kutu.mrk-olcum b { font-size: 21px; font-variant-numeric: tabular-nums; }
` }));
