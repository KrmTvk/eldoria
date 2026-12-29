// ELDORIA 3.3.0: Kuşatma Alanı'nda krallık savaşı. Kara Hisar'ın önündeki ovada iki ordu karşılaşır.
//   Her ordunun iki mancınığı ve bir komutanı var. Mancınıklar ayaktayken komutana dokunulmaz; ikisi de yıkılınca kalkanı düşer. Karşı komutanı deviren krallık kazanır.
//   Üç saatte bir kırk dakika açıktır, arada küçük ödüllü talim yapılır. Kayıt: Ek.kv = [gün, bugünkü savaş, savaş, zafer]
import { yontem, sar, V, olay, Text, Btn, KOMUT, ETKINLIK, TOZ, tam, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz } from "./yasam.js";
import { kadro } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { kart, sureYaz2 } from "./zindan.js";
import { asamaKur } from "./yerler.js";
import { PLAN } from "./ekplan.js";
import { kar, gunNo } from "./cuzdan.js";
import { DENGE_YAZI } from "./pvp_denge.js";
const { E } = window.eldoria;
const W = E.World.prototype, Y = PLAN.kale;
const SEVIYE = 12, SURE = 480, BIZ = 8, ONLAR = 9, DEVIR = 10800, ACIK = 2400;
const ORTA = -47; // ovanın ortası, kale planındaki z
const yer = (x, z) => V(Y.x + x, Y.z + z);
export const krallikZaman = () => { const t = window.eldoria.$ksavas ?? simdi(), k = t % DEVIR; return { no: Math.floor(t / DEVIR), acik: k < ACIK, kalan: k < ACIK ? ACIK - k : DEVIR - k }; };

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), { id: "kale_mancinik", name: "Mancınık", model: "mancinik", level: 12, hp: 2100, atk: 0, def: 12, xp: 0, gold: [0, 0], speed: 0, aggro: 0, leash: 60, behavior: "pet", range: 1, interval: 9, windup: 1, radius: 1.7, respawn: 1e9, scale: 1.1, boss: false, drops: [] }]);
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const a = JSON.parse(ham.ToString()).kv;
    if (Array.isArray(a)) c.Ek.kv = [0, 1, 2, 3].map((i) => tam(a[i], 0, 1e6));
  } catch {}
  return c;
});
const durum = (c) => { const a = c.Ek.kv ?? [0, 0, 0, 0]; return a[0] === gunNo() ? [...a] : [gunNo(), 0, a[2], a[3]]; };

/* ================================================================ Ordular. Oyuncunun ordusu hep güneyde, hisarı arkasına alan karşı ordu kuzeydedir */
const ordu = (w) => w.monsters.a.filter((m) => m.$er && m.Sinama && !m.Dead && !m.$yatar);
W.KsEr = function (s, dost, p, o = {}) {
  const n = dost ? (s.dN = (s.dN ?? 0) + 1) : (s.kN = (s.kN ?? 0) + 1);
  const bos = kadro(this.Data).filter((k) => k.f === (dost ? p.Side : s.taraf) && !uyelik(p.C).includes(k.no) && !this.monsters.a.some((m) => m.$er?.o === k && !m.Dead)).sort((a, b) => kar(a.no * 11 + n) - kar(b.no * 11 + n));
  if (!bos.length) return null;
  const k = Math.max(0.8, Math.min(2, p.Stats.Atk / (14 + 7.2 * p.C.Level))), z = dost ? -80 : -14;
  const m = this.ErKoy(bos[0], { yer: yer(o.x ?? ((n * 7) % 25) - 12, o.z ?? z), taraf: dost ? p.Side : s.taraf, sv: p.C.Level + (dost ? 0 : 1), ev: yer(o.x ?? 0, o.z ?? ORTA), gor: o.gor ?? 14, can: (dost ? 1 : 1.3 * k) * (o.can ?? 1), vur: (dost ? 0.7 : 1.05) * (o.vur ?? 1), xp: dost ? 0 : Math.round((12 + p.C.Level * 6) * (o.bey ? 4 : 1)), boy: o.boy ?? 1, patron: !!o.bey, sinama: true, yaw: dost ? 0 : 180 });
  m.$er.dost = dost;
  m.$er.kos = 1;
  if (!dost) (m.$er.oy = 3), s.kalan.add(m.Id);
  return m;
};
const mancinik = (w, s, p, dost, x, z) => {
  const m = w.EtkinlikDusmani(w.Data.Monster("kale_mancinik"), { seviye: p.C.Level, can: dost ? 1.5 : 1, xp: 0, yer: yer(x, z), sabit: dost, ozel: { Faction: dost ? p.Side : s.taraf, Behavior: 4 } });
  m.Pos = yer(x, z);
  m.Home = m.Pos.$c();
  m.Yaw = dost ? 0 : 180;
  m.$sabit = m.$hedef = true;
  if (dost) s.kalan.delete(m.Id);
  return m;
};
const ayakta = (l) => l.filter((m) => !m.Dead);
ETKINLIK.kusatma = {
  no: 15, ek: "kale", hak: 99, sabir: 40, elle: true, uzak: 95, cek: false, alan: { x: Y.x, z: Y.z + ORTA, r: 46 },
  yazi: {
    dalga: () => "Krallık savaşı",
    satir: (d, kalan) => `Mancınık ${Math.floor(d.kalan / 10)}–${d.kalan % 10} · ${sureYaz2(kalan)}`,
    basla: () => ["Hücum!", "Karşı ordunun iki mancınığını yık"],
    gecti: () => ["Zafer", ""],
    son: (n, kazandi) => (kazandi ? ["Zafer krallığımızın!", "Karşı komutan düştü, ova bizim"] : ["Ordu geri çekildi", "Bir sonraki savaşta toparlanırız"]),
  },
  kamp: () => [yer(0, -72), 0],
  flag: (s) => ayakta(s.bizM ?? []).length * 10 + ayakta(s.onM ?? []).length,
  kalanSure(s) { return Math.max(0, (s.bitis ?? this.Time + SURE) - this.Time); },
  kur(burada, s) {
    const p = burada[0];
    asamaKur(this.Zone, "kale", 0);
    s.bitis = this.Time + SURE;
    s.bizM = [-13, 13].map((x) => mancinik(this, s, p, true, x, -71));
    s.onM = [-13, 13].map((x) => mancinik(this, s, p, false, x, -23));
    s.bizBey = this.KsEr(s, true, p, { x: 0, z: -78, gor: 9, can: 7, vur: 1.1, boy: 1.28, bey: true });
    s.onBey = this.KsEr(s, false, p, { x: 0, z: -15, gor: 9, can: 6.4, vur: 1.15, boy: 1.28, bey: true });
    s.bizBey.$kalkan = s.bizM.map((m) => m.Id);
    s.onBey.$kalkan = s.onM.map((m) => m.Id);
    for (let i = 0; i < ONLAR; i++) this.KsEr(s, false, p);
    for (let i = 0; i < Math.max(3, BIZ - (p.Grup?.length ?? 0)); i++) this.KsEr(s, true, p);
    s.atis = [this.Time + 6, this.Time + 9];
    s.dev = [0, 0]; // son hücumdan beri devrilenler: bizim devirdiklerimiz, onların devirdikleri
  },
  adim(burada, s) {
    if (s.faz !== "savas" || !burada.length || !s.onBey) return;
    this.AkilAdim(s, burada);
    const p = burada[0], T = this.Time;
    if (this.Tick % 20 === 4) {
      const l = ordu(this).filter((m) => m !== s.bizBey && m !== s.onBey), biz = l.filter((m) => m.$er.dost), on = l.filter((m) => m.Side === s.taraf);
      if (T >= (s.geri ??= T + 13)) {
        s.geri = T + 13;
        for (let k = biz.length; k < Math.max(3, BIZ - (p.Grup?.length ?? 0)); k++) this.KsEr(s, true, p);
        for (let k = on.length; k < ONLAR; k++) this.KsEr(s, false, p);
      }
      /* Hücum: kırk saniyede bir, o arada daha çok düşman deviren ordu karşı mancınığa yüklenir */
      if (T >= (s.hucAt ??= T + 30)) {
        s.hucAt = T + 40;
        const i = s.dev[0] >= s.dev[1] ? 0 : 1, l = i ? on : biz, h = ayakta(i ? s.bizM : s.onM).sort((a, b) => a.Hp - b.Hp)[0] ?? (i ? s.bizBey : s.onBey);
        s.dev = [0, 0];
        s.emir = T + 17;
        for (const m of l) { m.$hcm = T + 16; m.$er.gor = 5; m.$sec = 0; m.Target = 0; const a = ((m.Id * 137) % 360) * (Math.PI / 180); m.$er.ev = V(h.Pos.X + Math.sin(a) * 2.8, h.Pos.Z + Math.cos(a) * 2.8); }
        this.Uyar(s, i ? "Karşı ordu hücuma kalktı, safları tut!" : "Hücum sırası bizde, mancınığa!", 4, i ? 0 : 1);
      }
      for (const m of l) if (m.$hcm && T >= m.$hcm) (m.$hcm = 0), (m.$er.gor = 14);
      /* Emirler: üçte ikisi hücuma, üçte biri savunmaya */
      if (T >= (s.emir ?? 0)) {
        s.emir = T + 5;
        const yolla = (l, hedef, bey, kendi) => l.sort((a, b) => a.Id - b.Id).forEach((m, k) => {
          const h = ayakta(hedef), v = ayakta(kendi), q = k % 3 === 2 && v.length ? v[k % v.length] : h.length ? h[k % h.length] : bey, a = ((m.Id * 137) % 360) * (Math.PI / 180);
          m.$er.ev = V(q.Pos.X + Math.sin(a) * 3.4, q.Pos.Z + Math.cos(a) * 3.4);
        });
        yolla(biz, s.onM, s.onBey, s.bizM);
        yolla(on, s.bizM, s.bizBey, s.onM);
      }
      for (const [l, i] of [[s.bizM, 0], [s.onM, 1]]) {
        const n = ayakta(l).length;
        if ((s.sonM ??= [2, 2])[i] === n) continue;
        s.sonM[i] = n;
        this.HerkeseYaz(s, i ? (n ? "Karşı mancınıklardan biri yıkıldı!" : "Komutanın kalkanı düştü, hücum!") : n ? "Mancınıklarımızdan biri yıkıldı" : "Komutanımız savunmasız, geri dönün!", i ? 1 : 2);
      }
    }
    /* Mancınık atışları: bizimki karşı safları biçer, onlarınki yeri işaretler, işaretten çık */
    const l0 = ordu(this);
    if (T >= s.atis[0] && ayakta(s.bizM).length) {
      s.atis[0] = T + 8;
      const h = l0.filter((m) => m.Side === s.taraf && m !== s.onBey), m = h[this.rng.Int(0, Math.max(0, h.length - 1))], a = ayakta(s.bizM)[0];
      if (m) {
        const o = m.Pos.$c();
        this.Emit(olay({ T: "man", X: a.Pos.X, Z: a.Pos.Z, X2: o.X, Z2: o.Z, Dur: 1.4 }));
        for (const k of h) if (uz(k.Pos, o) < 3.4) this.DamageMonster(p, k, Math.round(k.MaxHp * 0.12), 2);
      }
    }
    if (T >= s.atis[1] && ayakta(s.onM).length) {
      s.atis[1] = T + 9;
      const a = ayakta(s.onM)[this.rng.Int(0, ayakta(s.onM).length - 1)], h = this.rng.Chance(0.6) ? burada[this.rng.Int(0, burada.length - 1)] : l0.filter((m) => m.$er.dost)[0] ?? burada[0], o = h.Pos.$c();
      this.Emit(olay({ T: "man", X: a.Pos.X, Z: a.Pos.Z, X2: o.X, Z2: o.Z, Dur: 1.7 }));
      this.TeleCircle(s.onBey, o, 3.1, 1.7);
      this.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: T + 1.7, MonsterId: s.onBey.Id, Center: o.$c(), Radius: 3.1, Power: 1.5 }));
    }
    const kaldi = (m, l) => ayakta(l).reduce((t, x) => t + x.Hp / x.MaxHp, 0) + (m.Dead ? 0 : m.Hp / m.MaxHp);
    const kazandi = s.onBey.Dead ? true : s.bizBey.Dead ? false : T >= s.bitis ? kaldi(s.bizBey, s.bizM) >= kaldi(s.onBey, s.onM) : null;
    if (kazandi !== null) this.KsOdul(burada, s, kazandi), this.SinamaBitir(kazandi);
  },
  gecti() { return false; },
  bitti() { asamaKur(this.Zone, "kale", 99); },
  otoYer(s, p) {
    const h = ayakta(s.onM ?? []).sort((a, b) => uz(a.Pos, p.Pos) - uz(b.Pos, p.Pos))[0] ?? s.onBey;
    return h && uz(h.Pos, p.Pos) > 5 ? V(h.Pos.X, h.Pos.Z - 3) : null;
  },
};
yontem(E.World, "KillMonster", function (eski, m) {
  const s = this.sinama;
  if (s?.tur === "kusatma" && s.dev && m.$er) s.dev[m.Side === s.taraf ? 0 : 1]++;
  eski(m);
});
/* Askerler mancınığa ağır vurur; hücuma kalkan ordu daha da sert */
yontem(E.World, "ErYara", function (eski, h, m, guc) {
  if (this.sinama?.tur !== "kusatma") return eski(h, m, guc);
  eski(h, m, guc * (h.$hedef ? 2.4 : 1) * (m.$hcm > this.Time ? 1.35 : 1));
});
/* OTO: mancınık elinin altındaysa ona vurur, kalkanı düşen komutana yürür */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const s = this.sinama;
  if (s?.tur === "kusatma" && s.onM && !p.Dead && p.Hp > p.MaxHp * 0.4) {
    const h = ayakta(s.onM).find((m) => uz(m.Pos, p.Pos) < 8 + (p.C.Class?.Ranged ? 4 : 0)) ?? (!ayakta(s.onM).length && uz(s.onBey.Pos, p.Pos) < 14 ? s.onBey : null);
    if (h && !h.Dead) p.Target = h.Id;
  }
  eski(p);
});
W.KsOdul = function (burada, s, kazandi) {
  for (const p of burada) {
    const c = p.C, L = c.Level, a = (c.Ek.kv = durum(c)), k = (a[1]++ < 3 ? 1 : 0.35) * (s.talim ? 0.35 : 1);
    a[2]++;
    if (kazandi) a[3]++;
    this.Dinlendir(p, 1, 1);
    this.Odullendir(p, { altin: Math.round((kazandi ? 260 + L * 32 : 90 + L * 12) * k), xp: Math.round(xpTaban(L) * (kazandi ? 0.13 : 0.045) * k), seref: Math.round((kazandi ? 120 : 40) * k), esya: kazandi && k === 1 ? [[TOZ, 4], ["efsun_tasi", 1], ["dark_ore", 6]] : [] });
    this.LoncaKazan?.(p, Math.round((kazandi ? 90 : 25) * k));
    p.Touch();
  }
};
/** S "talim": savaş saati dışında */
KOMUT.ksv = function (p, k) {
  const c = p.C, talim = k.S === "talim", z = krallikZaman();
  if (c.Level < SEVIYE) return this.Fail(p, `Krallık savaşı ${SEVIYE}. seviyede açılır.`);
  const suren = this.sinama?.tur === "kusatma";
  if (!talim && !z.acik && !suren) return this.Fail(p, `Sıradaki krallık savaşı ${sureYaz(z.kalan)} sonra.`);
  this.EtkinligeGir(p, "kusatma");
  if (this.sinama?.tur !== "kusatma") return;
  if (!suren) Object.assign(this.sinama, { taraf: 3 - p.Side, talim, sonra: this.Time + 8 }), asamaKur(this.Zone, "kale", 0);
  this.Isinla(p, Y.x, Y.z - 66, 0);
  this.Emit(olay({ T: "ekg", S: "kusatma", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};

/* ================================================================ Pencere: Kuşatma Alanı'nda önce krallık savaşı, altında lonca kuşatması */
const eskiKale = PENCERE.kale;
PENCERE.kale = function () {
  const c = this.s.Self, z = krallikZaman(), a = durum(c), acik = c.Level >= SEVIYE, git = (t) => () => (this.Close(), this.s.Request("ksv", 0, 0, t));
  kart(this, {
    gorsel: "kusatma", ad: "Krallık savaşı", sag: `Sv ${SEVIYE}+`, kapali: !acik,
    yazi: "Ona on, büyük savaş. Karşı ordunun iki mancınığını yık, komutanın kalkanı düşünce onu devir. Yerdeki kızıl işaretten çık.",
    alt: !acik ? `${SEVIYE}. seviyede açılır` : z.acik ? `Kapanışa ${sureYaz(z.kalan)} · bugün ${Math.max(0, 3 - a[1])} tam ödül` : `Sıradaki savaş ${sureYaz(z.kalan)} sonra`,
    dugme: acik ? (z.acik ? Btn("Katıl", "btn small primary", git("")) : Btn("Talim", "btn small", git("talim"))) : null,
  });
  if (a[2]) this.body.Add(Text(`Krallık savaşı: ${a[3]}/${a[2]} zafer`, "text muted"));
  this.body.Add(Text("Lonca kuşatması", "section"));
  eskiKale.call(this);
  this.title.text = "Kuşatma Alanı";
  this.body.Add(Text(DENGE_YAZI, "text muted"));
};
const giris = MENU_EK.find((x) => x[0] === "kale"), eskiUyari = giris[3];
giris[1] = "Kuşatma Alanı";
giris[3] = (c) => eskiUyari(c) || (c.Level >= SEVIYE && krallikZaman().acik && durum(c)[1] < 1);
let son = -1;
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const z = krallikZaman();
  if (!z.acik || son === z.no) return;
  const ilk = son === -1;
  son = z.no;
  if (s.Self.Level >= SEVIYE && !this.$sinama && (!ilk || z.kalan > ACIK - 300)) this.Toast("Kuşatma Alanı'nda krallık savaşı başladı: Menü, Kuşatma Alanı", true);
});
