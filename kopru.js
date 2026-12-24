// ELDORIA 1.12.0: Kızıl Köprü. Her saat başı yirmi dakika açık kalan altıya altı savaş; ortadaki sancağı tutan taraf puan toplar.
import { yontem, sar, V, olay, Text, Btn, KOMUT, ETKINLIK, TOZ, tam, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz } from "./yasam.js";
import { kadro } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { kart, sureYaz2 } from "./zindan.js";
import { PLAN } from "./ekplan.js";
const { U, E } = window.eldoria;
const W = E.World.prototype, Y = PLAN.kopru;
const SEVIYE = 8, ACIK = 1200, HEDEF = 100, SURE = 270, KISI = 6;
const gunNo = () => Math.floor((simdi() + 10800) / 86400);
const yer = (x, z) => V(Y.x + x, Y.z + z);
/* Güney ucu Valtheria'nın, kuzey ucu Drakonia'nın: oyuncu kendi ucundan girer */
const uc = (p) => (p.Side === 2 ? -1 : 1);
/** Savaş saati: her saatin ilk yirmi dakikası */
export const kopruZaman = () => {
  const t = (window.eldoria.$kopru ?? simdi()) % 3600;
  return { acik: t < ACIK, kalan: t < ACIK ? ACIK - t : 3600 - t };
};

/* Kayıt: Ek.kp = [gün, bugünkü savaş, savaş, galibiyet] */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const a = JSON.parse(ham.ToString()).kp;
    if (Array.isArray(a)) c.Ek.kp = [0, 1, 2, 3].map((i) => tam(a[i], 0, 1e6));
  } catch {}
  return c;
});
const durum = (c) => { const a = c.Ek.kp ?? [0, 0, 0, 0]; return a[0] === gunNo() ? [...a] : [gunNo(), 0, a[2], a[3]]; };

W.KopruEr = function (s, dost, p) {
  const sira = dost ? (s.dN = (s.dN ?? 0) + 1) : (s.kN = (s.kN ?? 0) + 1);
  const bos = kadro(this.Data).filter((o) => o.f === (dost ? p.Side : s.taraf) && !uyelik(p.C).includes(o.no) && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
  const o = bos[(sira * 17 + (dost ? 3 : 8)) % bos.length], x = ((sira * 5) % 11) - 5;
  const k = Math.max(0.8, Math.min(2, p.Stats.Atk / (14 + 7.2 * p.C.Level))); // güçlü oyuncunun karşısına dayanıklı erler çıkar
  const m = this.ErKoy(o, { yer: yer(x, (dost ? -46 : 46) * uc(p)), taraf: dost ? p.Side : s.taraf, sv: p.C.Level + (dost ? 0 : 1), ev: yer(((sira * 7) % 13) - 6, (dost ? -3 : 3) * uc(p)), gor: 15, can: dost ? 0.9 : 1.55 * k, vur: dost ? 0.66 : 1.2, xp: dost ? 0 : 12 + p.C.Level * 6, sinama: true, yaw: dost === uc(p) > 0 ? 0 : 180 });
  m.$er.dost = dost;
  m.$er.kos = 1;
  if (!dost) s.kalan.add(m.Id);
  return m;
};
ETKINLIK.kopru = {
  no: 10, ek: "kopru", hak: 99, sabir: 30, elle: true, alan: { x: Y.x, z: Y.z, r: 72 },
  yazi: {
    dalga: () => "Kızıl Köprü",
    satir: (d, kalan) => `Biz ${Math.floor(d.kalan / 1000)} · Onlar ${d.kalan % 1000} · ${sureYaz2(kalan)}`,
    basla: () => ["Köprüye!", "Ortadaki sancağın çevresini tutun"],
    gecti: () => ["Köprü bizim", ""],
    son: (n, kazandi) => (kazandi ? ["Köprü bizim!", "Kızıl Köprü'de sancağımız dalgalanıyor"] : ["Köprü düştü", "Bir dahaki saate rövanş var"]),
  },
  flag: (s) => Math.min(HEDEF, Math.floor(s.puan?.[0] ?? 0)) * 1000 + Math.min(HEDEF, Math.floor(s.puan?.[1] ?? 0)),
  kalanSure(s) { return Math.max(0, (s.bitis ?? this.Time + SURE) - this.Time); },
  kur(burada, s) {
    s.puan = [0, 0];
    s.bitis = this.Time + SURE;
    s.taraf ??= 3 - burada[0].Side;
    for (let i = 0; i < KISI; i++) this.KopruEr(s, false, burada[0]);
    for (let i = 0; i < Math.max(2, KISI - 1 - (burada[0].Grup?.length ?? 0)); i++) this.KopruEr(s, true, burada[0]);
  },
  adim(burada, s) {
    if (s.faz !== "savas" || !burada.length) return;
    const p = burada[0], er = this.monsters.a.filter((m) => m.$er && !m.Dead && !m.$yatar && uz(m.Pos, yer(0, 0)) < 90);
    /* Düşen erler on bir saniyede bir, topluca kendi uçlarından döner */
    if (this.Tick % 20 === 4) {
      const n = [er.filter((m) => m.$er.dost).length, er.filter((m) => m.Side === s.taraf).length], ist = [Math.max(2, KISI - 1 - (p.Grup?.length ?? 0)), KISI];
      if (this.Time >= (s.geri ??= this.Time + 11)) {
        s.geri = this.Time + 11;
        for (const i of [0, 1]) for (let k = n[i]; k < ist[i]; k++) this.KopruEr(s, i === 0, p);
      }
      const orta = (l) => l.filter((q) => uz(q.Pos, yer(0, 0)) < 11.5).length;
      const biz = orta(er.filter((m) => m.Side === p.Side)) + orta(burada), on = orta(er.filter((m) => m.Side === s.taraf));
      if (biz !== on) s.puan[biz > on ? 0 : 1] += Math.abs(biz - on) >= 3 ? 1.5 : 1;
      s.elde = biz > on ? 1 : on > biz ? 2 : 0;
      const yari = s.puan.findIndex((v) => v >= HEDEF / 2);
      if (yari >= 0 && !s.yari) (s.yari = true), this.HerkeseYaz(s, yari ? "Köprünün yarısı onların, ortayı geri alın!" : "Yarı yoldayız, sancağı bırakmayın!", yari ? 2 : 1);
    }
    if (Math.max(...s.puan) >= HEDEF || this.Time >= s.bitis) {
      const kazandi = s.puan[0] >= s.puan[1];
      this.KopruOdul(burada, s, kazandi);
      this.SinamaBitir(kazandi);
    }
  },
  gecti() { return false; },
  otoYer: (s, p) => (uz(p.Pos, yer(0, 0)) > 7 ? (Math.abs(p.Pos.X - Y.x) > 3.4 && Math.abs(p.Pos.Z - Y.z) > 12 ? yer(0, p.Pos.Z - Y.z + (p.Pos.Z < Y.z ? 3 : -3)) : yer(0, p.Pos.Z < Y.z ? -4 : 4)) : null),
};
/* Karşı taraftan düşürdüğün her er bir puan */
yontem(E.World, "KillMonster", function (eski, m) {
  const s = this.sinama;
  if (s?.tur === "kopru" && s.puan && m.$er) {
    const i = m.Side === s.taraf ? 0 : 1;
    s.puan[i] += 1;
    s.kalan.delete(m.Id);
  }
  eski(m);
});
W.KopruOdul = function (burada, s, kazandi) {
  for (const p of burada) {
    const c = p.C, L = c.Level, a = (c.Ek.kp = durum(c)), k = a[1]++ < 3 ? 1 : 0.35;
    a[2]++;
    if (kazandi) a[3]++;
    this.Dinlendir(p, 1, 1);
    this.Odullendir(p, { altin: Math.round((kazandi ? 170 + L * 22 : 60 + L * 9) * k), xp: Math.round(xpTaban(L) * (kazandi ? 0.1 : 0.035) * k), seref: Math.round((kazandi ? 90 : 30) * k), esya: kazandi && k === 1 ? [[TOZ, 2], ["beceri_kitabi", 1]] : [] });
    this.LoncaKazan?.(p, Math.round((kazandi ? 80 : 25) * k));
    this.QuestProgress(p, "kopru", kazandi ? "1" : "");
  }
};
/** Köprüye katıl. */
KOMUT.kpr = function (p) {
  if (p.C.Level < SEVIYE) return this.Fail(p, `Kızıl Köprü ${SEVIYE}. seviyede açılır.`);
  const suren = this.sinama?.tur === "kopru";
  if (!suren && !kopruZaman().acik) return this.Fail(p, `Sıradaki savaş ${sureYaz(kopruZaman().kalan)} sonra.`);
  this.EtkinligeGir(p, "kopru");
  if (this.sinama?.tur !== "kopru") return;
  if (!suren) this.sinama.sonra = this.Time + 8;
  this.Isinla(p, Y.x + Y.giris[0], Y.z + Y.giris[1] * uc(p), uc(p) > 0 ? 0 : 180);
  this.Emit(olay({ T: "ekg", S: "kopru", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};

/* ---------- Pencere ve çağrı ---------- */
PENCERE.kopru = function () {
  const c = this.s.Self, z = kopruZaman(), a = durum(c), acik = c.Level >= SEVIYE;
  this.title.text = "Kızıl Köprü";
  this.note.text = z.acik ? "Savaş sürüyor" : sureYaz(z.kalan) + " sonra";
  kart(this, {
    gorsel: "kopru", ad: "Köprübaşı savaşı", sag: "Sv 8+", kapali: !acik,
    yazi: "Altıya altı. Ortadaki sancağın çevresinde kalabalık olan taraf puan toplar, düşürülen her er bir puan. Yüze ilk ulaşan köprüyü alır.",
    alt: !acik ? `${SEVIYE}. seviyede açılır` : z.acik ? `Kapanışa ${sureYaz(z.kalan)} · bugün ${Math.max(0, 3 - a[1])} tam ödül` : `Sıradaki savaş ${sureYaz(z.kalan)} sonra`,
    dugme: acik && z.acik ? Btn("Katıl", "btn small primary", () => (this.Close(), this.s.Request("kpr", 0, 0, ""))) : null,
  });
  this.body.Add(E.Panels.Stat("Savaş", String(a[2]), ""));
  this.body.Add(E.Panels.Stat("Galibiyet", String(a[3]), ""));
  this.body.Add(Text("Her saat başı yirmi dakika açıktır. Grubun da seninle gelir. İki taraftaki erler yapay zekâ oyunculardır.", "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
MENU_EK.push(["kopru", "Köprü", "kopru", (c) => c.Level >= SEVIYE && kopruZaman().acik && durum(c)[1] < 3]);
let son = -1;
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const z = kopruZaman(), sa = Math.floor(simdi() / 3600);
  if (z.acik && son !== sa) {
    const ilk = son === -1;
    son = sa;
    if (s.Self.Level >= SEVIYE && !this.$sinama && (!ilk || z.kalan > ACIK - 300)) this.Toast("Kızıl Köprü'de savaş başladı: Menü, Köprü", true);
  }
});
