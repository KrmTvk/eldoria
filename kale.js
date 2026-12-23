// ELDORIA 1.12.0: Kara Hisar kuşatması. Koçbaşını kapıya it, avluyu al, tahttaki beyi yen; kale senin olunca her gün vergi topla ve savun.
import { yontem, sar, V, olay, Text, Btn, KOMUT, ETKINLIK, TOZ, tam, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
import { ruhId, RUH } from "./gelisim.js";
import { kadro, hal } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { asamaKur, odayaYol } from "./yerler.js";
import { kart } from "./zindan.js";
import { PLAN } from "./ekplan.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const SEVIYE = 12, Y = PLAN.kale, SAVUN_GUN = 2;
const gunNo = () => Math.floor((simdi() + 10800) / 86400);
const yer = (x, z) => V(Y.x + x, Y.z + z);
const SAHIPLER = ["Kor Ocağı", "Buz Sancağı", "Gece Nöbeti", "Altın Pençe", "Son Kale"];
const sahibi = () => SAHIPLER[Math.floor(gunNo() / 2) % SAHIPLER.length];

/* ---------- Veri ---------- */
const er = (id, name, model, o) => ({ id, name, model, level: 12, hp: 420, atk: 31, def: 11, xp: 150, gold: [0, 0], speed: 4.9, aggro: 40, leash: 60, behavior: "brute", range: 2.4, interval: 1.7, windup: 0.5, radius: 0.5, respawn: 1e9, scale: 1, boss: false, drops: [], ...o });
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([
    ...JSON.parse(metin["Data/monsters"]),
    er("kale_kapi", "Hisar Kapısı", "kale_kapi", { hp: 5200, atk: 0, def: 16, xp: 0, speed: 0, aggro: 0, radius: 2.4 }),
    er("kale_koc", "Koçbaşı", "kocbasi", { hp: 1000, atk: 0, xp: 0, speed: 0, aggro: 0, behavior: "pet", radius: 1.5 }),
    er("kale_sancak", "Hisar Sancağı", "sancak_diregi", { hp: 6000, atk: 0, def: 12, xp: 0, speed: 0, aggro: 0, behavior: "pet", radius: 1.5 }),
    er("kale_bey", "Karaca Bey", "captain", { hp: 4200, atk: 40, def: 16, xp: 1500, behavior: "boss", scale: 1.42, range: 3.2, interval: 2, windup: 0.9, radius: 0.85, boss: true, title: "Hisarın beyi" }),
    er("kale_yuzbasi", "Hisar Yüzbaşısı", "captain", { hp: 1500, atk: 35, def: 14, xp: 500, scale: 1.18, range: 2.8, windup: 0.65, radius: 0.7 }),
  ]);
};

/* ---------- Kayıt: Ek.kl = [sahip, alındığı gün, vergi günü, son savunma günü, fetih, savunma, bugünkü kuşatma, günü] ---------- */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const a = JSON.parse(ham.ToString()).kl;
    if (Array.isArray(a)) c.Ek.kl = [tam(a[0], 0, 1), ...[1, 2, 3, 4, 5, 6, 7].map((i) => tam(a[i], 0, 1e6))];
  } catch {}
  return c;
});
export const kaleDurum = (c) => {
  const a = [...(c.Ek.kl ?? [0, 0, 0, 0, 0, 0, 0, 0])];
  if (a[7] !== gunNo()) (a[7] = gunNo()), (a[6] = 0);
  if (a[0] && gunNo() - Math.max(a[1], a[3]) > SAVUN_GUN) a[0] = 0; // iki gün savunulmayan kale el değiştirir
  return a;
};
export const kaleBeyi = (c) => !!c.Ek.kl && !!kaleDurum(c)[0];

/* ---------- Savaş alanı ---------- */
const AVLU = [0, 17];
const dostlar = (w, s) => w.monsters.a.filter((m) => m.$er && m.Sinama && !m.Dead && m.$er.dost);
/** Lonca arkadaşların: düştükçe kamptan yenisi gelir. */
W.KaleDost = function (s, burada, kac, ev) {
  const p = burada[0];
  if (!p) return;
  const l = dostlar(this, s);
  for (const m of l) m.$er.ev = yer(ev[0] + ((m.Id * 37) % 9) - 4, ev[1] + ((m.Id * 53) % 5) - 2);
  if (l.length >= kac || this.Time < (s.dostAt ?? 0)) return;
  s.dostAt = this.Time + (s.dostN > 4 ? 6 : 0.6);
  s.dostN = (s.dostN ?? 0) + 1;
  const L = p.C.Level, aday = kadro(this.Data).filter((o) => !uyelik(p.C).includes(o.no) && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
  const o = aday[(s.dostN * 11 + 5) % aday.length];
  const kapi = s.mod === "savun" ? [((s.dostN * 7) % 16) - 8, 40] : [((s.dostN * 7) % 16) - 8, -58];
  const m = this.ErKoy(o, { yer: yer(...kapi), taraf: p.Side, sv: L, ev: yer(...ev), gor: 15, can: 0.95, vur: 0.8, sinama: true, yaw: 0 });
  m.$er.dost = true;
};
W.KaleDusman = function (s, p, x, z, o = {}) {
  const L = p.C.Level, aday = kadro(this.Data).filter((k) => !uyelik(p.C).includes(k.no) && !this.monsters.a.some((m) => m.$er?.o === k && !m.Dead));
  const k = aday[(s.dusN = (s.dusN ?? 3) + 1) * 13 % aday.length];
  const n = p.Grup?.length ?? 0;
  const m = this.ErKoy(k, { yer: yer(x, z), taraf: s.taraf, sv: L, ev: o.ev ? yer(...o.ev) : null, gor: o.gor ?? 15, can: (o.can ?? 0.75) * (1 + 0.12 * n), vur: o.vur ?? 0.62, xp: Math.round((20 + L * 9) * 0.8), sinama: true, yaw: o.yaw ?? 180 });
  s.kalan.add(m.Id);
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
ETKINLIK.kale = {
  no: 9, ek: "kale", hak: 99, sabir: 45, ara: 5, alan: { x: Y.x, z: Y.z, r: 84 },
  yazi: {
    dalga: (n) => ["Kapı", "Avlu", "Taht"][Math.min(3, n) - 1] ?? "Kuşatma",
    basla: (n) => [["Kapıya!", "Avluya!", "Tahta!"][n - 1], ["Koçbaşının yanında durun, kapıya yürüsün", "Yüzbaşıyı ve muhafızları yenin", "Karaca Bey karşınızda"][n - 1]],
    gecti: (n) => [["Kapı kırıldı!", "Avlu bizim!", "Hisar düştü!"][n - 1], ["İçeri girin", "Tahta giden yol açıldı", "Sancağın burçlarda"][n - 1]],
    son: (n, kazandi) => (kazandi ? ["Kara Hisar senin", "Her gün vergini topla, sancağını koru"] : ["Kuşatma bitti", "Hisar bu kez dayandı"]),
  },
  kur(burada, s) {
    const p = burada[0], L = Math.max(...burada.map((q) => q.C.Level));
    s.mod = "kusat";
    s.taraf ??= (p.Side + 1) % 3;
    s.kuyruk = [];
    asamaKur(this.Zone, "kale", s.dalga - 1);
    if (s.dalga === 1) {
      s.kapi = sabit(this, s, "kale_kapi", 0, -6, { sv: L, taraf: s.taraf });
      s.koc = sabit(this, s, "kale_koc", 0, -40, { sv: L, taraf: p.Side, dost: true, yaw: 0 });
      s.ilk = s.koc.Pos.Z;
      for (const [x, z] of [[-9, -18], [9, -18], [-4, -15], [4, -15], [0, -20]]) this.KaleDusman(s, p, x, z, { ev: [x, z] });
      s.takviye = 5;
    } else if (s.dalga === 2) {
      if (s.koc) (s.koc.ExpireAt = 0), (s.koc = null);
      for (const [x, z] of [[-8, 14], [8, 14], [-5, 22], [5, 22]]) this.KaleDusman(s, p, x, z, { ev: [x, z] });
      this.EtkinlikDusmani(this.Data.Monster("kale_yuzbasi"), { seviye: L, can: 1.1, hasar: 0.85, xp: 0.5, yer: yer(0, 24), ozel: { Faction: s.taraf } });
      s.kuyruk.push([2, () => { for (const [x, z] of [[-12, 28], [12, 28], [0, 30]]) this.KaleDusman(s, p, x, z, { ev: AVLU, gor: 40 }); this.HerkeseYaz(s, "Muhafızlar taht kapısından iniyor!"); }]);
    } else {
      s.bey = this.EtkinlikDusmani(this.Data.Monster("kale_bey"), { seviye: L + 1, can: 1.15, hasar: 0.85, xp: 0.5, yer: yer(0, 60), ozel: { Faction: s.taraf } });
      for (const [x, z] of [[-6, 56], [6, 56]]) this.KaleDusman(s, p, x, z, { ev: [x, z] });
      s.kuyruk.push([1, () => { for (const [x, z] of [[-8, 60], [8, 60]]) this.KaleDusman(s, p, x, z, { ev: [0, 55], gor: 40 }); }]);
      return true;
    }
  },
  adim(burada, s) {
    if (!burada.length) return;
    const p = burada[0];
    if (s.dalga >= 1) this.KaleDost(s, burada, 5, s.dalga === 1 ? [0, Math.min(-16, (s.koc?.Pos.Z ?? Y.z - 20) - Y.z + 4)] : s.dalga === 2 ? AVLU : [0, 54]);
    if (s.faz !== "savas") return;
    const canli = [...s.kalan].map((i) => this.FindMonster(i)).filter((m) => m && !m.Dead);
    if (s.kuyruk.length && canli.length <= s.kuyruk[0][0]) s.kuyruk.shift()[1]();
    if (s.dalga !== 1 || !s.kapi || s.kapi.Dead) return;
    /* Koçbaşı: yanında dost varsa ve düşman yoksa yürür, kapıya varınca dövmeye başlar */
    const k = s.koc, son = Y.z - 11.6;
    if (this.Tick % 2 === 0) {
      const yakin = burada.some((q) => uz(q.Pos, k.Pos) < 6.5) || dostlar(this, s).filter((m) => uz(m.Pos, k.Pos) < 6).length >= 2;
      const engel = canli.some((m) => m.$er && uz(m.Pos, k.Pos) < 5);
      k.Anim = 0;
      if (yakin && !engel && k.Pos.Z < son) k.Pos = V(Y.x, Math.min(son, k.Pos.Z + 0.15));
      if (k.Pos.Z >= son - 0.05 && this.Time >= (s.vurAt ?? 0)) {
        s.vurAt = this.Time + 2.4;
        const n = Math.round(s.kapi.MaxHp * 0.075);
        this.Emit(olay({ T: "koc", Src: k.Id, X: Y.x, Z: Y.z - 7.5 }));
        this.DamageMonster(p, s.kapi, n, 0);
      }
    }
    if (this.Time >= (s.mancAt ??= this.Time + 5)) {
      s.mancAt = this.Time + 5.5;
      const g = this.rng.Chance(0.5) ? 1 : -1, x = this.rng.Range(-20, 20);
      this.Emit(olay({ T: "man", X: Y.x + g * 15.5, Z: Y.z - 44, X2: Y.x + x, Z2: Y.z - 6, Dur: 1.5 }));
      if (!s.kapi.Dead) this.DamageMonster(p, s.kapi, Math.round(s.kapi.MaxHp * 0.012), 2);
    }
    if (s.takviye > 0 && canli.filter((m) => m.$er).length < 3 && this.Time >= (s.takAt ?? 0)) {
      s.takviye--;
      s.takAt = this.Time + 4;
      this.KaleDusman(s, p, this.rng.Range(-7, 7), -13.5, { ev: [this.rng.Range(-7, 7), -18] });
    }
    if (s.kapi.Hp <= 0) return;
  },
  gecti(burada, s) {
    asamaKur(this.Zone, "kale", s.dalga);
    const son = s.dalga === 3;
    for (const p of burada) {
      const c = p.C, L = c.Level, xp = (k) => Math.round(L < 20 ? E.GameData.XpForNext(L) * k : 3600 * k);
      this.Dinlendir(p, son ? 1 : 0.35, 0.6);
      if (!son) {
        this.Odullendir(p, { altin: 30 + L * 6, xp: xp(0.025), seref: 10, esya: [] });
        continue;
      }
      const a = (c.Ek.kl = kaleDurum(c)), k = a[6]++ < 2 ? 1 : 0.35;
      a[0] = 1;
      a[1] = gunNo();
      a[4]++;
      const tur = Object.keys(RUH);
      this.Odullendir(p, { altin: Math.round((360 + L * 34) * k), xp: xp(0.17 * k), seref: Math.round(140 * k), esya: k === 1 ? [[TOZ, 4], ["efsun_tasi", 1], [ruhId(tur[this.rng.Int(0, tur.length - 1)], 2), 1]] : [[TOZ, 1]] });
      this.LoncaKazan(p, Math.round(220 * k));
      this.QuestProgress(p, "kale", "");
      p.RefreshStats();
      this.Emit(olay({ T: "kln", S: c.Ek.l?.a ?? c.Name, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    }
    return !son;
  },
  bitti() { asamaKur(this.Zone, "kale", 99); },
  otoYer(s, p) {
    const n = s.faz === "savas" ? s.dalga : s.dalga + 1;
    if (n <= 1) return s.koc && !s.koc.Dead && uz(p.Pos, s.koc.Pos) > 4.5 ? V(s.koc.Pos.X + 2.6, s.koc.Pos.Z - 1) : null;
    return odayaYol(Y, p.Pos, 0, n === 2 ? [0, 17, 14] : [0, 55, 12]);
  },
};

/* ---------- Savunma ---------- */
ETKINLIK.savunma = {
  no: 11, ek: "kale", hak: 99, sabir: 45, ara: 6, alan: ETKINLIK.kale.alan,
  yazi: {
    dalga: (n) => `Savunma ${Math.min(3, n)}/3`,
    satir: (d) => `Savunma ${d.dalga}/3 · sancak %${d.kalan}`,
    basla: (n) => [n === 3 ? "Son hücum" : n + ". hücum", "Avludaki sancağı koru"],
    gecti: (n) => [n === 3 ? "Hisar dayandı!" : "Hücum kırıldı", n === 3 ? "Bugünlük kimse yaklaşamaz" : "Toparlanın, yenisi geliyor"],
    son: (n, kazandi) => (kazandi ? ["Sancağın yerinde", "Vergi iki katına çıktı"] : ["Sancak düştü", "Hisar el değiştirdi, geri alabilirsin"]),
  },
  flag: (s) => (s.sancak ? Math.max(0, Math.round((s.sancak.Hp / s.sancak.MaxHp) * 100)) : 100),
  kur(burada, s) {
    const p = burada[0], L = Math.max(...burada.map((q) => q.C.Level));
    s.mod = "savun";
    s.taraf ??= (p.Side + 1) % 3;
    asamaKur(this.Zone, "kale", 99);
    if (!s.sancak || s.sancak.Dead) s.sancak = sabit(this, s, "kale_sancak", ...AVLU, { sv: L, taraf: p.Side, dost: true, yaw: 0 });
    s.kuyruk = [];
    const akin = (n) => { for (let i = 0; i < n; i++) this.KaleDusman(s, p, (i - (n - 1) / 2) * 1.6, -30 - (i % 3) * 3, { ev: AVLU, gor: 13, can: 0.7, yaw: 0 }); };
    akin(3 + s.dalga);
    s.kuyruk.push([2, () => { akin(2 + s.dalga); this.HerkeseYaz(s, "Kapıdan yenileri giriyor!"); }]);
    if (s.dalga === 3) {
      const m = this.EtkinlikDusmani(this.Data.Monster("kale_bey"), { seviye: L + 1, can: 0.85, hasar: 0.85, xp: 0.5, yer: yer(0, -34), ozel: { Faction: s.taraf } });
      m.Home = yer(0, 10); // beyin yolu avluya
      this.Aggro(m, p.Id, 1, false);
      return true;
    }
  },
  adim(burada, s) {
    if (!burada.length) return;
    this.KaleDost(s, burada, 4, AVLU);
    if (s.faz !== "savas") return;
    const canli = [...s.kalan].map((i) => this.FindMonster(i)).filter((m) => m && !m.Dead);
    if (s.kuyruk.length && canli.length <= s.kuyruk[0][0]) s.kuyruk.shift()[1]();
    if (s.sancak?.Dead) this.SinamaBitir(false);
  },
  otoYer: (s, p) => (uz(p.Pos, yer(...AVLU)) > 10 ? yer(...AVLU) : null),
  gecti(burada, s) {
    const son = s.dalga === 3;
    for (const p of burada) {
      const c = p.C, L = c.Level;
      this.Dinlendir(p, 0.5, 0.7);
      if (s.sancak && !s.sancak.Dead) s.sancak.Hp = Math.min(s.sancak.MaxHp, s.sancak.Hp + Math.round(s.sancak.MaxHp * 0.15));
      this.Odullendir(p, { altin: son ? 260 + L * 26 : 30 + L * 5, xp: Math.round(L < 20 ? E.GameData.XpForNext(L) * (son ? 0.13 : 0.02) : son ? 480 : 80), seref: son ? 110 : 10, esya: son ? [[TOZ, 4]] : [] });
      if (!son) continue;
      const a = (c.Ek.kl = kaleDurum(c));
      a[0] = 1;
      a[3] = gunNo();
      a[5]++;
      this.LoncaKazan(p, 160);
    }
    return !son;
  },
  bitti(s, kazanildi) {
    if (kazanildi) return;
    for (const id of s.kimler) {
      const p = this.FindPlayer(id);
      if (!p || !s.sancak?.Dead) continue;
      p.C.Ek.kl = kaleDurum(p.C);
      p.C.Ek.kl[0] = 0;
      p.RefreshStats();
      p.Touch();
    }
  },
};
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski();
  if (kaleBeyi(this)) (s.Atk = Math.round(s.Atk * 1.02)), (s.Hp = Math.trunc(s.Hp * 1.03));
  return s;
});

/* ---------- Komutlar ---------- */
const vergi = (c) => (260 + c.Level * 30) * (c.Ek.kl?.[3] === gunNo() ? 2 : 1);
KOMUT.kus = function (p, k) {
  const c = p.C;
  if (c.Level < SEVIYE) return this.Fail(p, `Kuşatma ${SEVIYE}. seviyede açılır.`);
  if (!c.Ek.l) return this.Fail(p, "Kuşatma için bir loncan olmalı.");
  const a = kaleDurum(c), tur = a[0] ? "savunma" : "kale";
  if (a[0] && a[3] === gunNo()) return this.Fail(p, "Bugünkü hücumu püskürttün, yarın yenisi gelir.");
  const suren = this.sinama?.tur === tur;
  this.EtkinligeGir(p, tur);
  if (this.sinama?.tur !== tur) return;
  if (!suren) asamaKur(this.Zone, "kale", tur === "kale" ? 0 : 99);
  this.Isinla(p, Y.x + (tur === "kale" ? 0 : 0), Y.z + (tur === "kale" ? -60 : 30), tur === "kale" ? 0 : 180);
  this.Emit(olay({ T: "ekg", S: "kale", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
KOMUT.kver = function (p) {
  const c = p.C, a = kaleDurum(c);
  if (!a[0] || a[2] === gunNo()) return;
  c.Ek.kl = a;
  a[2] = gunNo();
  this.Odullendir(p, { altin: vergi(c), xp: 0, esya: [[TOZ, 1]] });
  this.Toast(p, "Hisarın vergisi kasanda", 1);
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "kln");
/* Kapı ve koçbaşı iksir dökmez, sancak dost ateşinden korunur */
yontem(E.World, "ErHedef", function (eski, m, l) {
  const h = eski(m, l);
  /* Hücum edenler, önlerinde kimse yoksa sancağa ya da kapıya vurur */
  const s = this.sinama;
  if (h || l || !s || s.mod !== "savun" || m.$er.dost || !s.sancak || s.sancak.Dead) return h;
  return uz(m.Pos, s.sancak.Pos) < 9 ? s.sancak : null;
});

/* ---------- Görünüm ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "koc") {
    const g = this.fx.Ground(V(o.X, o.Z));
    this.fx.Sparks(new U.Vector3(g.x, g.y + 1.3, g.z + 1), new U.Color(1, 0.75, 0.35), 22, 5);
    if (E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos) < 22) this.rig.Shake(0.55);
    this.sound.Play("slam", 1, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 0.8);
    const v = this.Find(o.Src);
    if (v) v.$vurus = U.Time.time;
    return;
  }
  if (o.T === "man") {
    this.$gulle ??= [];
    const a = this.fx.Ground(V(o.X, o.Z)), b = this.fx.Ground(V(o.X2, o.Z2));
    this.$gulle.push({ a: [a.x, a.y + 2, a.z], b: [b.x, b.y + 4 + Math.random() * 1.5, b.z], t: 0, s: o.Dur });
    this.sound.Play("swing", 0.6, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 0.5);
    return;
  }
  if (o.T === "kln") {
    this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(1, 0.8, 0.35));
    this.hud.Banner(o.S, "Kara Hisar'ın yeni sahibi", 4);
    this.sound.Play("levelup", 1, 0, 0.8);
    return;
  }
  if (o.T === "sin" && (o.Src === 9 || o.Src === 11) && this.session.constructor !== E.LocalSession && (o.S === "basla" || o.S === "gecti" || o.S === "son")) asamaKur(this.session.Data.Zone, "kale", o.S === "son" || o.Src === 11 ? 99 : o.S === "gecti" ? o.N : o.N - 1);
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

/* ---------- Pencere ---------- */
PENCERE.kale = function () {
  const c = this.s.Self, a = kaleDurum(c), g = gunNo();
  this.title.text = "Kara Hisar";
  this.note.text = a[0] ? "Senin elinde" : sahibi() + " loncasının elinde";
  const acik = c.Level >= SEVIYE && !!c.Ek.l, bitti = a[0] && a[3] === g;
  const b = Btn(a[0] ? "Savun" : "Kuşat", "btn small primary", () => (this.Close(), this.s.Request("kus", 0, 0, "")));
  kart(this, {
    gorsel: "kale", ad: "Hisar kuşatması", sag: "Sv 12+", kapali: !acik,
    yazi: a[0] ? "Sancağın avluda dalgalanıyor. Üç hücumu püskürt, vergin iki katına çıksın." : "Koçbaşını kapıya sür, avluyu al, tahttaki Karaca Bey'i yen. Loncan ve grubun yanında dövüşür.",
    alt: c.Level < SEVIYE ? `${SEVIYE}. seviyede açılır` : !c.Ek.l ? "Önce bir lonca kur" : bitti ? "Bugünkü hücumu püskürttün" : a[0] ? `Savunman için ${Math.max(0, SAVUN_GUN - (g - Math.max(a[1], a[3])))} günün var` : `Bugün ${Math.max(0, 2 - a[6])} tam ödül`,
    dugme: acik && !bitti ? b : null,
  });
  if (a[0]) {
    const v = Btn(a[2] === g ? "Alındı" : "Topla", "btn small" + (a[2] === g ? "" : " primary"), () => this.s.Request("kver", 0, 0, ""));
    v.SetEnabled(a[2] !== g);
    this.Satir("coin", `Günün vergisi: ${this.Num(vergi(c))} altın`, "Savunduğun gün iki katı, yanında bir Kadim Toz", v);
    this.body.Add(Text("Hisar sendeyken saldırın +%2, canın +%3. İki gün savunmazsan el değiştirir.", "text muted"));
  }
  this.body.Add(E.Panels.Stat("Fetih", String(a[4]), ""));
  this.body.Add(E.Panels.Stat("Savunma", String(a[5]), ""));
  this.body.Add(Text("Kuşatmada iki tarafın askerleri de yapay zekâ oyunculardır.", "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (!c.Ek.l && c.Level >= 7) this.foot.Add(Btn("Lonca kur", "btn primary", () => (this.Close(), oyun().Menu("lonca"))));
};
MENU_EK.push(["kale", "Kale", "kale", (c) => kaleBeyi(c) && kaleDurum(c)[2] !== gunNo()]);
