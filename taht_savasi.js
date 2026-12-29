// ELDORIA 3.3.0: Kırık Taht. Loncalar yarılmış tahtın çevresindeki üç mühür için yediye yedi savaşır.
//   Bir mührün halkasında kalabalık olan taraf onu kendine çeker; tutulan mühür saniye saniye puan verir, taht iki kat verir. Yüz elliye ilk ulaşan kazanır.
//   Taht savaşı iki saatte bir yarım saat açıktır; kazanan lonca bir sonraki savaşa kadar tahtın sahibidir ve bölge hâkimiyetinden yarı katı daha çok kaynak toplar.
//   Başka zaman herhangi bir loncaya meydan okunur (aynı alan, sahiplik değişmez). Kayıt: Ek.th = { s: kazandığın son taht savaşı, z: zafer, n: savaş }
import { yontem, sar, V, olay, Text, Btn, KOMUT, ETKINLIK, TOZ, tam, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz } from "./yasam.js";
import { kadro, hal, LONCA } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { kart, sureYaz2 } from "./zindan.js";
import { PLAN } from "./ekplan.js";
import { yzLonca, amblem } from "./lonca.js";
import { el, kar, gunNo } from "./cuzdan.js";
import { DENGE_YAZI } from "./pvp_denge.js";
const { U, E } = window.eldoria;
const W = E.World.prototype, Y = PLAN.kirik;
const SEVIYE = 15, HEDEF = 150, SURE = 330, KISI = 7, DEVIR = 7200, ACIK = 1800;
const yer = (x, z) => V(Y.x + x, Y.z + z);
export const MUHUR = [
  { ad: "Batı Mührü", x: -24, z: 0, R: 6.6, puan: 0.3 },
  { ad: "Kırık Taht", x: 0, z: 0, R: 13.6, ic: 9.8, puan: 0.6 },
  { ad: "Doğu Mührü", x: 24, z: 0, R: 6.6, puan: 0.3 },
];

/* ================================================================ Savaş saati, sahiplik, kayıt */
export const tahtZaman = () => { const t = window.eldoria.$taht ?? simdi(), no = Math.floor(t / DEVIR), k = t % DEVIR; return { no, acik: k < ACIK, kalan: k < ACIK ? ACIK - k : DEVIR - k }; };
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).th;
    if (o) c.Ek.th = { s: tam(o.s, 0, 1e7), z: tam(o.z, 0, 1e6), n: tam(o.n, 0, 1e6) };
  } catch {}
  return c;
});
const th = (c) => (c.Ek.th ??= { s: 0, z: 0, n: 0 });
/** Taht senin loncanda mı: kazandığın savaştan sonraki savaşın sonuna kadar */
export const tahtBizde = (c) => { const z = tahtZaman(), s = c.Ek.th?.s ?? 0; return !!c.Ek.l && !!s && (s === z.no || (s === z.no - 1 && z.acik)); };
export const tahtSahibi = (veri, c) => {
  if (tahtBizde(c)) return { biz: true, ad: c.Ek.l.a, e: c.Ek.l.e, f: c.Faction.Index, no: 0 };
  const z = tahtZaman(), son = z.acik ? z.no - 1 : z.no, f = 3 - c.Faction.Index, i = Math.floor(kar(son * 53 + 29) * LONCA[f].length), y = yzLonca(veri, f, i);
  return { biz: false, ad: y.ad, e: y.e, f, no: i + 1 };
};
window.eldoria.$tahtBizde = tahtBizde;

/* ================================================================ Askerler */
const uc = (p) => (p.Side === 2 ? -1 : 1); // Valtheria güneyden, Drakonia kuzeyden girer
const alanda = (w) => w.monsters.a.filter((m) => m.$er && !m.Dead && !m.$yatar && uz(m.Pos, yer(0, 0)) < 66);
W.TahtEr = function (s, dost, p) {
  const n = dost ? (s.dN = (s.dN ?? 0) + 1) : (s.kN = (s.kN ?? 0) + 1), uye = new Set((p.C.Ek.l?.u ?? []).map((x) => x[0]));
  const bos = kadro(this.Data).filter((o) => o.f === (dost ? p.Side : s.taraf) && !uyelik(p.C).includes(o.no) && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
  bos.sort((a, b) => (dost ? uye.has(b.no) - uye.has(a.no) : (b.lonca === s.rakip) - (a.lonca === s.rakip)) || kar(a.no * 7 + n) - kar(b.no * 7 + n));
  const o = bos[0];
  if (!o) return null;
  const x = ((n * 5) % 11) - 5, y = (dost ? -46 : 46) * uc(p), k = Math.max(0.8, Math.min(2, p.Stats.Atk / (14 + 7.2 * p.C.Level)));
  const m = this.ErKoy(o, { yer: yer(x, y), taraf: dost ? p.Side : s.taraf, sv: p.C.Level + (dost ? 0 : 1), ev: yer(0, y * 0.3), gor: 12, can: dost ? 1 : 1.35 * k, vur: dost ? 0.7 : 1.1, xp: dost ? 0 : 12 + p.C.Level * 6, sinama: true, yaw: y < 0 ? 0 : 180 });
  m.$er.dost = dost;
  m.$er.kos = 1;
  if (!dost) (m.$er.oy = 3), s.kalan.add(m.Id);
  return m;
};
/** Her taraf önce elinde olmayan mühürlere, sonra tahta adam yollar */
const dagit = (l, s, biz) => {
  const once = [1, 0, 2].filter((i) => s.sahip[i] !== biz), hedef = once.length ? [...once, ...[1, 0, 2].filter((i) => s.sahip[i] === biz)] : [1, 1, 0, 2];
  l.sort((a, b) => a.Id - b.Id).forEach((m, k) => {
    const i = hedef[k % hedef.length], q = MUHUR[i], a = ((m.Id * 137) % 360) * (Math.PI / 180), r = q.ic ? 11.6 : 1 + (m.Id % 4);
    m.$er.ev = yer(q.x + Math.sin(a) * r, q.z + Math.cos(a) * r);
  });
};
const icinde = (q, p) => { const d = Math.hypot(p.X - Y.x - q.x, p.Z - Y.z - q.z); return d < q.R; };

ETKINLIK.lonca = {
  no: 2, ek: "kirik", hak: 99, sabir: 30, elle: true, uzak: 95, cek: false, alan: { x: Y.x, z: Y.z, r: 58 },
  yazi: {
    dalga: () => "Kırık Taht",
    satir: (d, kalan) => `Biz ${Math.floor(d.kalan / 1000)} · Onlar ${d.kalan % 1000} · ${sureYaz2(kalan)}`,
    basla: () => ["Mühürlere!", "Halkasında kalabalık olan mührü alır"],
    gecti: () => ["Taht bizim", ""],
    son: (n, kazandi) => (kazandi ? ["Taht bizim!", "Kırık Taht'ta loncanın sancağı dalgalanıyor"] : ["Taht düştü", "Bir sonraki savaşta geri alırız"]),
  },
  kamp: (p) => [yer(0, Y.giris[1] * uc(p)), uc(p) > 0 ? 0 : 180],
  flag: (s) => Math.min(HEDEF, Math.floor(s.puan?.[0] ?? 0)) * 1000 + Math.min(HEDEF, Math.floor(s.puan?.[1] ?? 0)),
  kalanSure(s) { return Math.max(0, (s.bitis ?? this.Time + SURE) - this.Time); },
  kur(burada, s) {
    s.puan = [0, 0];
    s.sahip = [0, 0, 0]; // 0 boş, 1 biz, 2 onlar
    s.cek = [0, 0, 0]; // -100 onların, 100 bizim
    s.bitis = this.Time + SURE;
    const p = burada[0];
    for (let i = 0; i < KISI; i++) this.TahtEr(s, false, p);
    for (let i = 0; i < Math.max(2, KISI - 1 - (p.Grup?.length ?? 0)) + (window.eldoria.$ittifakDost?.(p.C) ?? 0); i++) this.TahtEr(s, true, p); // müttefik loncalar da adam yollar
  },
  adim(burada, s) {
    if (s.faz !== "savas" || !burada.length) return;
    const p = burada[0];
    if (this.Tick % 5 === 0) {
      const S = MUHUR.map((q, i) => [900 + i, (Y.x + q.x).toFixed(1), (Y.z + q.z).toFixed(1), q.R, Math.abs(Math.round(s.cek[i])), s.sahip[i] ? 3 + s.sahip[i] : 6, 0].join()).join(";");
      for (const q of burada) this.Emit(olay({ T: "nkt", S, OnlyFor: q.Id }));
    }
    if (this.Tick % 20 !== 4) return;
    const er = alanda(this), biz = er.filter((m) => m.Side === p.Side), on = er.filter((m) => m.Side === s.taraf), ist = [Math.max(2, KISI - 1 - (p.Grup?.length ?? 0)), KISI];
    if (this.Time >= (s.geri ??= this.Time + 10)) {
      s.geri = this.Time + 10;
      for (let k = biz.filter((m) => m.$er.dost).length; k < ist[0]; k++) this.TahtEr(s, true, p);
      for (let k = on.length; k < ist[1]; k++) this.TahtEr(s, false, p);
    }
    MUHUR.forEach((q, i) => {
      const f = biz.filter((m) => icinde(q, m.Pos)).length + burada.filter((x) => icinde(q, x.Pos)).length * 2 - on.filter((m) => icinde(q, m.Pos)).length;
      if (f) s.cek[i] = Math.max(-100, Math.min(100, s.cek[i] + Math.sign(f) * (12 + 5 * Math.min(3, Math.abs(f)))));
      const once = s.sahip[i], yeni = s.cek[i] >= 100 ? 1 : s.cek[i] <= -100 ? 2 : once === 1 && s.cek[i] < 0 ? 0 : once === 2 && s.cek[i] > 0 ? 0 : once;
      if (yeni !== once) {
        s.sahip[i] = yeni;
        if (yeni) {
          this.HerkeseYaz(s, yeni === 1 ? `${q.ad} bizim!` : `${q.ad} rakibin eline geçti`, yeni === 1 ? 1 : 2);
          this.Emit(olay({ T: "tht", N: yeni, X: Y.x + q.x, Z: Y.z + q.z }));
        }
      }
      if (s.sahip[i]) s.puan[s.sahip[i] - 1] += q.puan;
    });
    if (this.Tick % 100 === 4 || !s.dagildi) (s.dagildi = true), dagit(biz.filter((m) => m.$er.dost), s, 1), dagit(on, s, 2);
    if (Math.max(...s.puan) >= HEDEF || this.Time >= s.bitis) {
      const kazandi = s.puan[0] >= s.puan[1];
      this.TahtOdul(burada, s, kazandi);
      this.SinamaBitir(kazandi);
    }
  },
  gecti() { return false; },
  bitti(s) { for (const id of s.kimler) if (this.FindPlayer(id)) this.Emit(olay({ T: "nkt", S: "", OnlyFor: id })); },
  /* OTO: elimizde olmayan en yakın mühre koş */
  otoYer(s, p) {
    let en = null, u = 1e9;
    MUHUR.forEach((q, i) => { if ((s.sahip?.[i] ?? 0) === 1 && s.cek[i] > 60) return; const d = Math.hypot(p.Pos.X - Y.x - q.x, p.Pos.Z - Y.z - q.z) - (q.ic ? 8 : 0); if (d < u) (u = d), (en = q); });
    en ??= MUHUR[1];
    const dx = p.Pos.X - Y.x - en.x, dz = p.Pos.Z - Y.z - en.z, d = Math.hypot(dx, dz) || 1, r = en.ic ? 11.7 : 0;
    return Math.abs(d - r) < (en.ic ? 1.6 : en.R * 0.6) ? null : yer(en.x + (dx / d) * r, en.z + (dz / d) * r);
  },
};
yontem(E.World, "KillMonster", function (eski, m) {
  const s = this.sinama;
  if (s?.tur === "lonca" && s.puan && m.$er) (s.puan[m.Side === s.taraf ? 0 : 1] += 1), s.kalan.delete(m.Id);
  eski(m);
});
W.TahtOdul = function (burada, s, kazandi) {
  for (const p of burada) {
    const c = p.C, L = c.Level, l = c.Ek.l, t = th(c);
    let pay = 1;
    if (l) {
      if (l.g[0] !== gunNo()) l.g = [gunNo(), 0];
      pay = l.g[1]++ < 3 ? 1 : 0.4; // günde üç savaş tam ödül
      if (kazandi) l.z++;
      this.LoncaPrestij(p, kazandi ? Math.round((s.taht ? 70 : 45) * pay) : -10);
      this.LoncaKazan(p, Math.round((kazandi ? 130 : 30) * pay));
    }
    t.n++;
    if (kazandi) t.z++;
    if (kazandi && s.taht) t.s = s.taht;
    this.Dinlendir(p, 1, 1);
    this.Odullendir(p, { altin: Math.round((kazandi ? 160 + L * 24 : 50 + L * 9) * pay), xp: Math.round(xpTaban(L) * (kazandi ? 0.1 : 0.035) * pay), seref: Math.round((kazandi ? 80 : 25) * pay), esya: kazandi && pay === 1 ? [[TOZ, 3], ...(s.taht ? [["efsun_tasi", 1]] : [])] : [] });
    p.Touch();
  }
};

/* ================================================================ Komutlar */
/** N: rakip lonca (1-5), S "taht": taht savaşı (saatinde) */
KOMUT.lsavas = function (p, k) {
  const c = p.C, l = c.Ek.l, taht = k.S === "taht", z = tahtZaman();
  if (!l) return this.Fail(p, "Kırık Taht için bir loncan olmalı.");
  if (c.Level < SEVIYE) return this.Fail(p, `Kırık Taht ${SEVIYE}. seviyede açılır.`);
  if (!this.sinama && l.r > 3) return this.Fail(p, "Adaylar savaş açamaz. Katkın 250 olunca Üye olursun.");
  if (taht && !z.acik) return this.Fail(p, `Sıradaki taht savaşı ${sureYaz(z.kalan)} sonra.`);
  const suren = this.sinama?.tur === "lonca";
  this.EtkinligeGir(p, "lonca");
  if (this.sinama?.tur !== "lonca") return;
  const f = 3 - p.Side, sahip = tahtSahibi(this.Data, c), i = taht && !sahip.biz ? sahip.no - 1 : k.N >= 1 && k.N <= 5 ? k.N - 1 : this.rng.Int(0, 4);
  if (!suren) Object.assign(this.sinama, { rakip: LONCA[f][i], taraf: f, rno: i, taht: taht ? z.no : 0, sonra: this.Time + 7 });
  this.Isinla(p, Y.x, Y.z + Y.giris[1] * uc(p), uc(p) > 0 ? 0 : 180);
  this.Emit(olay({ T: "ekg", S: "kirik", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  if (!suren) this.Toast(p, `Rakibin: ${this.sinama.rakip}`, 1);
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "tht") return eski(o);
  const g = this.fx.Ground(V(o.X, o.Z)), r = o.N === 1 ? new U.Color(0.45, 0.8, 1) : new U.Color(1, 0.3, 0.2);
  this.fx.Column(g, r);
  this.sound.Play(o.N === 1 ? "quest" : "horn", 0.8, 0, o.N === 1 ? 1.1 : 0.7);
});

/* ================================================================ Pencere */
PENCERE.taht = function () {
  const c = this.s.Self, D = this.s.Data, B = this.body.el, z = tahtZaman(), s = tahtSahibi(D, c), t = c.Ek.th ?? { s: 0, z: 0, n: 0 }, l = c.Ek.l, acik = !!l && c.Level >= SEVIYE;
  this.title.text = "Kırık Taht";
  this.note.text = t.n ? `${t.z}/${t.n} zafer` : "";
  kart(this, {
    gorsel: "kirik", ad: "Taht savaşı", sag: `Sv ${SEVIYE}+`, kapali: !acik,
    yazi: "Yediye yedi. Tahtı ve iki mührü tut: tutulan mühür puan verir, taht iki kat verir. Yüz elliye ilk ulaşan lonca tahta oturur.",
    alt: !l ? "Bir loncan olmalı" : c.Level < SEVIYE ? `${SEVIYE}. seviyede açılır` : z.acik ? `Kapanışa ${sureYaz(z.kalan)}` : `Sıradaki savaş ${sureYaz(z.kalan)} sonra`,
    dugme: acik && z.acik ? Btn(s.biz ? "Savun" : "Savaş", "btn small primary", () => (this.Close(), this.s.Request("lsavas", 0, 0, "taht"))) : !l ? Btn("Lonca", "btn small primary", () => this.Go("lonca")) : null,
  });
  B.append(el("div", "kl-sahip th-sahip", amblem(s.e, ""), el("div", "", el("span", "", s.biz ? "Taht sizin" : "Tahtın sahibi"), el("b", "", s.ad), el("small", "", s.biz ? "Bölge kaynakları yarı katı fazla birikiyor" : "Tahta oturan lonca bölge kaynaklarını yarı katı fazla toplar"))));
  if (acik) {
    this.body.Add(Text("Meydan oku", "section"));
    const f = 3 - c.Faction.Index;
    LONCA[f].map((_, i) => yzLonca(D, f, i)).sort((a, b) => b.pr - a.pr).forEach((x) => {
      const b = Btn("Savaş", "btn small", () => (this.Close(), this.s.Request("lsavas", 0, x.no, "")));
      B.append(el("div", "ln-satir", amblem(x.e), el("div", "ln-govde", el("b", "", x.ad), el("span", "", `${x.sv}. seviye · prestij ${Math.round(x.pr).toLocaleString("tr-TR")}`)), b.el));
    });
    const kalan = l.g[0] === gunNo() ? Math.max(0, 3 - l.g[1]) : 3;
    this.body.Add(Text(`Bugün tam ödüllü ${kalan} savaşın kaldı. Meydan okuma tahtın sahibini değiştirmez.`, "text muted"));
  }
  this.body.Add(Text(DENGE_YAZI, "text muted"));
  this.body.Add(Text("Taht savaşı iki saatte bir, yarım saat açıktır. İki taraftaki savaşçılar yapay zekâ oyunculardır.", "text muted"));
  this.foot.Add(Btn("Bölge hâkimiyeti", "btn", () => this.Go("hakimiyet")));
  this.foot.Add(Btn("Harita", "btn", () => this.Go("map")));
};
MENU_EK.push(["kupa", "Kırık Taht", "taht", (c) => c.Level >= SEVIYE && !!c.Ek.l && tahtZaman().acik && !tahtBizde(c)]);
let son = -1;
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const z = tahtZaman();
  if (!z.acik || son === z.no) return;
  const ilk = son === -1;
  son = z.no;
  if (s.Self.Level >= SEVIYE && s.Self.Ek.l && !this.$sinama && (!ilk || z.kalan > ACIK - 300)) this.Toast("Kırık Taht'ta lonca savaşı başladı: Menü, Kırık Taht", true);
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.th-sahip { margin: 8px 0 4px; padding: 8px 10px; background: linear-gradient(180deg, #1b1418, #120d10); box-shadow: inset 0 0 0 1px #4a3524; }
.th-sahip > div:last-child { min-width: 0; flex: 1 1 0; }
.th-sahip small { display: block; line-height: 1.25; white-space: normal; }
` }));
