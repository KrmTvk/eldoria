// ELDORIA 1.12.0: Örümcek Mağarası ve Ejder İni. Dört odalı iki zindan; oda temizlenince sonraki kapı açılır, sonda bir hükümdar bekler.
import { yontem, sar, V, olay, Box, Text, Btn, Icon, KOMUT, ETKINLIK, TOZ, tam, oyun, xpTaban, kademe, yeniKademe } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
import { ruhId, RUH } from "./gelisim.js";
import { kadro, hal } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { asamaKur, odayaYol } from "./yerler.js";
import { PLAN } from "./ekplan.js";
import { PALET } from "./diyar.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi", TAM = 3;
const gunNo = () => Math.floor((simdi() + 10800) / 86400);
export const sureYaz2 = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;

/* ---------- Yaratıklar ---------- */
const er = (id, name, model, level, o) => ({ id, name, model, level, hp: 400, atk: 26, def: 10, xp: 90, gold: [0, 0], speed: 5, aggro: 13, leash: 60, behavior: "pack", range: 2.2, interval: 1.6, windup: 0.45, radius: 0.55, respawn: 1e9, scale: 1, boss: false, drops: [], ...o });
const YARATIK = [
  er("zn_yavru", "Yavru Örümcek", "spider", 10, { hp: 120, atk: 15, def: 4, xp: 30, scale: 0.55, speed: 5.8, radius: 0.35, interval: 1.2, range: 1.7 }),
  er("zn_avci", "Mağara Avcısı", "spider", 10, { hp: 430, atk: 25, scale: 1.05, tint: [0.8, 0.72, 1.15], onHit: "poison" }),
  er("zn_tukuren", "Zehir Tüküren", "spider", 10, { hp: 310, atk: 27, def: 7, behavior: "ranged", range: 9, shot: "spirit", tint: [0.6, 1.5, 0.6], onHit: "poison", interval: 2 }),
  er("zn_muhafiz", "Ağ Muhafızı", "spider", 10, { hp: 1300, atk: 34, def: 14, xp: 260, behavior: "brute", scale: 1.75, range: 3, windup: 0.6, radius: 0.95, tint: [1.2, 0.6, 0.55] }),
  er("zn_yumurta", "Yumurta Kesesi", "yumurta", 10, { hp: 420, atk: 0, def: 4, xp: 40, speed: 0, aggro: 0, radius: 0.95 }),
  er("zn_koza", "Sarılı Yolcu", "koza", 10, { hp: 520, atk: 0, def: 5, xp: 40, speed: 0, aggro: 0, radius: 0.6 }),
  er("zn_bingoz", "Kraliçe Bingöz", "spider", 10, { hp: 6200, atk: 40, def: 15, xp: 1700, behavior: "boss", scale: 3.3, range: 4.2, interval: 2.1, windup: 0.95, radius: 1.7, speed: 4.2, aggro: 40, tint: [1.0, 0.45, 1.25], onHit: "poison", boss: true, title: "Bin gözlü ağ ustası" }),
  er("zn_kemik", "Yanık Kemik", "skeleton", 18, { hp: 980, atk: 50, def: 21, xp: 230, tint: [1.5, 0.85, 0.65], scale: 1.1 }),
  er("zn_nisanci", "Kül Nişancısı", "scout", 18, { hp: 760, atk: 52, def: 17, xp: 230, behavior: "ranged", range: 10, shot: "arrow", interval: 1.9, tint: [1.4, 0.8, 0.6] }),
  er("zn_bekci", "İn Bekçisi", "guardian", 18, { hp: 2500, atk: 62, def: 29, xp: 560, behavior: "brute", scale: 0.92, range: 3, windup: 0.65, radius: 0.95, speed: 4.2, tint: [1.5, 0.75, 0.5], onHit: "burn" }),
  er("zn_ejdercik", "Ejder Yavrusu", "dragon", 18, { hp: 880, atk: 48, def: 18, xp: 260, scale: 0.3, range: 2.6, radius: 0.7, speed: 5.6, onHit: "burn", tint: [1.3, 0.9, 1.3] }),
  er("zn_muhur", "Mühür Taşı", "muhur_tasi", 18, { hp: 2400, atk: 0, def: 12, xp: 200, speed: 0, aggro: 0, radius: 0.9 }),
  er("zn_zifir", "Zifir", "dragon", 18, { hp: 21000, atk: 70, def: 31, xp: 6200, behavior: "dragon", scale: 1.18, range: 5.4, interval: 2.3, windup: 1.15, radius: 2.7, speed: 4.4, aggro: 45, tint: [1.15, 0.85, 1.5], onHit: "burn", boss: true, title: "Derinliğin ejderi" }),
];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), ...YARATIK]);
};
PALET.set("zn_zifir", "firtina");
PALET.set("zn_ejdercik", "firtina");

/* ---------- Kayıt: Ek.zn = [gün, bugün mağara, bugün in, en hızlı mağara, en hızlı in, toplam mağara, toplam in] ---------- */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const a = JSON.parse(ham.ToString()).zn;
    if (Array.isArray(a)) c.Ek.zn = [0, 1, 2, 3, 4, 5, 6].map((i) => tam(a[i], 0, i === 0 ? 1e6 : 1e5));
  } catch {}
  return c;
});
export const zindanDurum = (c) => {
  const a = c.Ek.zn ?? [0, 0, 0, 0, 0, 0, 0];
  return a[0] === gunNo() ? a : [gunNo(), 0, 0, ...a.slice(3)];
};

/* ---------- Hareketsiz hedefler: yumurta, koza, mühür ---------- */
yontem(E.World, "StepMonster", function (eski, m) {
  if (!m.$sabit) return eski(m);
  if (m.State === 6) return;
  this.StepStatuses(m);
  if (m.Dead) return;
  m.Anim = 0;
  if (m.$catla && this.Time >= m.$catla) this.YumurtaCatla(m);
});
const kalkanli = (w, m) => m.$kalkan?.some((id) => { const k = w.FindMonster(id); return k && !k.Dead; });
yontem(E.World, "CanHit", function (eski, p, h) {
  return eski(p, h) && !(h.$kalkan && kalkanli(this, h));
});
yontem(E.World, "ErDusman", function (eski, m, h) {
  return eski(m, h) && !(h.$kalkan && kalkanli(this, h));
});
yontem(E.World, "SeparateMonsters", function (eski) {
  const sabit = this.monsters.a.slice(0, this.monsters.Count).filter((m) => m.$sabit && !m.Dead).map((m) => [m, m.Pos.$c()]);
  eski();
  for (const [m, y] of sabit) m.Pos = y; // yumurta itilmez
});
W.YumurtaCatla = function (m) {
  m.$catla = 0;
  m.$bosa = true;
  const yer = m.Pos.$c(), sv = m.Def.Level;
  m.Hp = 0;
  this.KillMonster(m);
  if (!this.sinama) return;
  for (let i = 0; i < 2; i++) this.EtkinlikDusmani(this.Data.Monster("zn_yavru"), { seviye: sv, yer: V(yer.X + (i ? 0.9 : -0.9), yer.Z + 0.4), xp: 0.3, ozel: { Aggro: 40 } });
  this.Emit(olay({ T: "imp", Src: m.Id, S: "burst", X: yer.X, Z: yer.Z, R: 1.8 }));
};
/* Kırılan koza: içinden kurtulan yolcu sonuna kadar yanında dövüşür */
yontem(E.World, "KillMonster", function (eski, m) {
  const b = m.Def.Behavior;
  if (m.Def.Id === "zn_zifir") m.Def.Behavior = 4; // ana haritadaki ejder haberi çıkmasın
  const kim = [...this.players.Values].filter((p) => m.Threat.ContainsKey(p.Id)).sort((x, y) => m.Threat.get_Item(y.Id) - m.Threat.get_Item(x.Id))[0];
  eski(m);
  m.Def.Behavior = b;
  if (m.Def.Id !== "zn_koza" || !this.sinama || !kim) return;
  const L = kim.C.Level, aday = kadro(this.Data).filter((o) => !uyelik(kim.C).includes(o.no) && !this.monsters.a.some((x) => x.$er?.o === o)).sort((a, b) => Math.abs(hal(a).sv - L) - Math.abs(hal(b).sv - L)).slice(0, 9);
  const o = aday[this.rng.Int(0, aday.length - 1)];
  if (!o) return;
  this.ErKoy(o, { yer: m.Pos.$c(), taraf: kim.Side, sv: L, lider: kim.Id, sira: 2, can: 0.8, vur: 0.8, sinama: true });
  this.Emit(olay({ T: "zkr", N: o.no, X: m.Pos.X, Z: m.Pos.Z, OnlyFor: kim.Id }));
});

/* ---------- Odalar ---------- */
const TURLER = Object.keys(RUH);
const kur = (id) => {
  const y = PLAN[id], yer = (i, a, u) => { const [x, z] = y.daire[i + 1], t = (a * Math.PI) / 180; return V(y.x + x + Math.sin(t) * u, y.z + z + Math.cos(t) * u); };
  return { y, yer };
};
const M = kur("magara"), I = kur("in");
const koy = (w, id, sv, yer, o = {}) => {
  const m = w.EtkinlikDusmani(w.Data.Monster(id), { seviye: sv, yer, can: 1, hasar: 0.85, xp: 0.4, ...o, ozel: { Aggro: 14, ...o.ozel } });
  if (o.sabit) (m.$sabit = true), (m.$hedef = true), (m.Yaw = o.yaw ?? w.rng.Range(0, 360));
  return m;
};
const sarma = (n) => n * 137.5;
const ODALAR = {
  magara: [
    (w, s, sv) => {
      for (let i = 0; i < 4; i++) koy(w, "zn_avci", sv, M.yer(0, -60 + i * 40, 6.5 + (i % 2) * 2));
      koy(w, "zn_tukuren", sv, M.yer(0, 10, 10));
      s.kuyruk.push([2, () => { for (let i = 0; i < 5; i++) koy(w, "zn_yavru", sv, M.yer(0, sarma(i), 5 + i * 0.7), { ozel: { Aggro: 40 } }); w.HerkeseYaz(s, "Tavandan yavrular iniyor!"); }]);
    },
    (w, s, sv) => {
      for (let i = 0; i < 6; i++) koy(w, "zn_yumurta", sv, M.yer(1, 20 + i * 60, 8.6 - (i % 2) * 2.6), { sabit: true }).$catla = w.Time + 15 + i * 3.5;
      koy(w, "zn_avci", sv, M.yer(1, 40, 4)); koy(w, "zn_avci", sv, M.yer(1, 220, 4)); koy(w, "zn_tukuren", sv, M.yer(1, 300, 10.5));
      w.HerkeseYaz(s, "Yumurtaları çatlamadan kır!");
    },
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) koy(w, "zn_koza", sv, M.yer(2, 40 + i * 120, 8.4), { sabit: true });
      koy(w, "zn_muhafiz", sv, M.yer(2, 0, 3.5)); koy(w, "zn_avci", sv, M.yer(2, 120, 6)); koy(w, "zn_avci", sv, M.yer(2, 240, 6));
      s.kuyruk.push([2, () => { koy(w, "zn_muhafiz", sv, M.yer(2, 20, 9), { ozel: { Aggro: 40 } }); koy(w, "zn_tukuren", sv, M.yer(2, 200, 9.5), { ozel: { Aggro: 40 } }); }]);
      w.HerkeseYaz(s, "Kozaları kır, içindekiler sana katılır");
    },
    (w, s, sv) => {
      s.dev = koy(w, "zn_bingoz", sv, M.yer(3, 0, 5), { hasar: 0.9, xp: 0.5, ozel: { Aggro: 40 } });
      s.esik = [0.72, 0.42, 0.18];
      s.cagir = (n) => {
        for (let i = 0; i < 2 + n; i++) koy(w, "zn_yumurta", sv, M.yer(3, sarma(i) + n * 50, 11.5), { sabit: true }).$catla = w.Time + 9 + i * 1.5;
        for (let i = 0; i < 2 + n; i++) koy(w, "zn_yavru", sv, M.yer(3, sarma(i) + 70, 9), { ozel: { Aggro: 40 } });
        w.HerkeseYaz(s, "Bingöz yavrularını çağırdı!");
      };
      return true;
    },
  ],
  in: [
    (w, s, sv) => {
      for (let i = 0; i < 4; i++) koy(w, "zn_kemik", sv, I.yer(0, -70 + i * 45, 7));
      koy(w, "zn_nisanci", sv, I.yer(0, 20, 11)); koy(w, "zn_nisanci", sv, I.yer(0, -40, 11));
      s.kuyruk.push([2, () => { koy(w, "zn_bekci", sv, I.yer(0, 45, 8), { ozel: { Aggro: 40 } }); for (let i = 0; i < 2; i++) koy(w, "zn_kemik", sv, I.yer(0, 100 + i * 120, 8), { ozel: { Aggro: 40 } }); w.HerkeseYaz(s, "İnin bekçisi uyandı!"); }]);
    },
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) {
        const a = 40 + i * 120, t = koy(w, "zn_muhur", sv, I.yer(1, a, 9.2), { sabit: true, yaw: a + 180 });
        t.$kalkan = [koy(w, i === 1 ? "zn_bekci" : "zn_kemik", sv, I.yer(1, a - 14, 6.6)).Id, koy(w, i === 1 ? "zn_kemik" : "zn_nisanci", sv, I.yer(1, a + 16, 6.8)).Id];
      }
      w.HerkeseYaz(s, "Koruyucuları yen, sonra üç mührü kır");
    },
    (w, s, sv) => {
      koy(w, "zn_bekci", sv, I.yer(2, 100, 5)); koy(w, "zn_bekci", sv, I.yer(2, 60, 8)); for (let i = 0; i < 3; i++) koy(w, "zn_nisanci", sv, I.yer(2, 250 + i * 45, 9.5), { ozel: { Aggro: 22 } });
      s.kuyruk.push([3, () => { for (let i = 0; i < 3; i++) koy(w, "zn_ejdercik", sv, I.yer(2, i * 120 + 20, 8), { ozel: { Aggro: 40 } }); w.HerkeseYaz(s, "Ejder yavruları kokunu aldı!"); }]);
    },
    (w, s, sv) => {
      s.dev = koy(w, "zn_zifir", sv, I.yer(3, 0, 6), { hasar: 0.9, xp: 0.5, ozel: { Aggro: 45 } });
      s.esik = [0.7, 0.4, 0.15];
      s.cagir = (n) => { for (let i = 0; i < 2 + (n > 0); i++) koy(w, "zn_ejdercik", sv, I.yer(3, 180 + sarma(i), 13), { ozel: { Aggro: 45 } }); w.HerkeseYaz(s, n === 2 ? "Zifir'in son nefesi, dayan!" : "Zifir yavrularını çağırdı!"); };
      return true;
    },
  ],
};
W.HerkeseYaz = function (s, yazi, tur = 0) {
  for (const id of s.kimler) if (this.FindPlayer(id)) this.Toast(this.FindPlayer(id), yazi, tur);
};
const buyu = (L) => 1 + Math.max(0, L - 20) / 18;
/* 26. seviyeden sonra kendi kademenin sekiz parçasından biri */
const takim = (w, p, eski) => { const L = p.C.Level, l = L < 26 ? [eski, ...yeniKademe(L)] : [...kademe(L), ...yeniKademe(L)]; return l[w.rng.Int(0, l.length - 1)]; };
const ODUL = {
  magara: (w, p, tamOdul) => ({ altin: Math.round((220 + p.C.Level * 26) * buyu(p.C.Level)), pay: 0.16, seref: 30, esya: [[TOZ, 3], [KITAP, 2], [ruhId(TURLER[w.rng.Int(0, TURLER.length - 1)], w.rng.Chance(0.4) ? 2 : 1), 2], ...(tamOdul ? [[EFSUN, 1]] : [])], silah: takim(w, p, p.C.Level >= 14 ? "class_weapon_5" : "class_weapon_4"), sans: 0.4 }),
  in: (w, p, tamOdul) => ({ altin: Math.round((480 + p.C.Level * 40) * buyu(p.C.Level)), pay: 0.2, seref: 70, esya: [[TOZ, 5], [KITAP, 3], [ruhId(TURLER[w.rng.Int(0, TURLER.length - 1)], w.rng.Chance(0.12) ? 3 : 2), 2], ...(tamOdul ? [[EFSUN, 2]] : [])], silah: takim(w, p, p.C.Level >= 19 ? "class_weapon_6" : "class_weapon_5"), sans: 0.5 }),
};
const tanim = (id, no, ad, sira, svA, svU, patron) => ({
  no, ek: id, hak: 2, sabir: 25, ara: 4, alan: { x: PLAN[id].x, z: PLAN[id].z, r: 78 },
  yazi: {
    dalga: (n) => PLAN[id].oda[Math.min(4, n) - 1] ?? ad,
    basla: (n) => [PLAN[id].oda[n - 1], n === 4 ? patron + " karşında" : `${n}. oda`],
    gecti: (n) => [n === 4 ? "Zindan senin!" : "Yol açıldı", n === 4 ? patron + " düştü" : "Sonraki odaya geç"],
    son: (n, kazandi) => (kazandi ? [ad + " temizlendi", "Ganimetini topla, sonra çık"] : ["Zindan kapandı", n ? `${n} oda geçtin` : "Grubunla yeniden dene"]),
  },
  kur(burada, s) {
    const L = Math.max(...burada.map((p) => p.C.Level)), sv = Math.max(svA, L); // zindan senin seviyene çıkar
    s.bas ??= this.Time;
    s.kuyruk = [];
    s.dev = null;
    asamaKur(this.Zone, id, s.dalga - 1);
    return ODALAR[id][s.dalga - 1](this, s, sv);
  },
  adim(burada, s) {
    if (s.faz !== "savas") return;
    if (s.kuyruk.length && [...s.kalan].filter((i) => { const m = this.FindMonster(i); return m && !m.Dead; }).length <= s.kuyruk[0][0]) s.kuyruk.shift()[1]();
    const d = s.dev;
    if (!d || d.Dead) return;
    if (s.esik.length && d.Hp < d.MaxHp * s.esik[0]) {
      s.esik.shift();
      s.cagir(2 - s.esik.length);
    }
    /* Bingöz yapışkan ağ fırlatır: yakalanan ağırlaşır */
    if (id === "magara" && d.State !== 0 && this.Time >= (s.ag ??= this.Time + 7)) {
      s.ag = this.Time + (d.Enraged ? 6.5 : 9.5);
      for (const p of burada)
        for (let i = 0; i < (d.Enraged ? 4 : 3); i++) {
          const yer = i ? V(p.Pos.X + this.rng.Range(-5, 5), p.Pos.Z + this.rng.Range(-5, 5)) : p.Pos.$c();
          this.TeleCircle(d, yer, 2.3, 1.1 + i * 0.15);
          (s.aglar ??= []).push([this.Time + 1.1 + i * 0.15, yer]);
        }
    }
    if (s.aglar?.length)
      s.aglar = s.aglar.filter(([t, yer]) => {
        if (this.Time < t) return true;
        this.Emit(olay({ T: "imp", Src: d.Id, S: "burst", X: yer.X, Z: yer.Z, R: 2.3 }));
        for (const p of burada) if (uz(p.Pos, yer) < 2.5 && this.Time >= p.SafeUntil) (this.DamagePlayer(p, d, 0.7), this.AddStatus(p, 1, 2.6, 0.55, d.Id, false));
        return false;
      });
  },
  gecti(burada, s) {
    asamaKur(this.Zone, id, s.dalga);
    const son = s.dalga === 4;
    for (const p of burada) {
      const c = p.C, L = c.Level, xp = (k) => Math.round(xpTaban(L) * k);
      if (!son) {
        this.Dinlendir(p, 0.35, 0.5);
        this.Odullendir(p, { altin: Math.round((14 + L * 3) * s.dalga), xp: xp(0.018), esya: [] });
        continue;
      }
      const a = (c.Ek.zn = [...zindanDurum(c)]), tamOdul = a[sira]++ < TAM, k = tamOdul ? 1 : 0.35, o = ODUL[id](this, p, tamOdul), sure = Math.round(this.Time - s.bas);
      const rekor = !a[2 + sira] || sure < a[2 + sira];
      if (rekor) a[2 + sira] = sure;
      a[4 + sira]++;
      this.Dinlendir(p, 1, 1);
      const esya = tamOdul ? o.esya : o.esya.slice(0, 1).map(([i, n]) => [i, Math.ceil(n * k)]);
      if (tamOdul && this.rng.Chance(o.sans)) esya.push([o.silah, 1, this.rng.Int(1, 4)]);
      this.Odullendir(p, { altin: Math.round(o.altin * k), xp: xp(o.pay * k), seref: Math.round(o.seref * k), esya });
      this.LoncaKazan?.(p, Math.round(90 * k));
      this.QuestProgress(p, "zindan", id);
      this.Emit(olay({ T: "znd", N: sure, Flag: rekor ? 1 : 0, S: id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    }
    return !son;
  },
  bitti() { asamaKur(this.Zone, id, 99); },
  otoYer: (s, p) => odayaYol(PLAN[id], p.Pos, Math.min(3, s.faz === "savas" ? s.dalga - 1 : s.dalga)),
});
ETKINLIK.magara = tanim("magara", 7, "Örümcek Mağarası", 1, 9, 17, "Kraliçe Bingöz");
ETKINLIK.in = tanim("in", 8, "Ejder İni", 2, 17, 23, "Zifir");
export const ZINDAN = [
  { id: "magara", ad: "Örümcek Mağarası", ac: 9, sv: "9+", sira: 1, ikon: "orumcek", yazi: "Ağlarla örülü dört oda. Yumurtaları çatlamadan kır, kozadaki yolcuları kurtar, dipteki Kraliçe Bingöz'ü yen." },
  { id: "in", ad: "Ejder İni", ac: 17, sv: "17+", sira: 2, ikon: "ejder_ini", yazi: "Lavların arasında üç mühür, bir köprü ve hazinesinin üstünde uyuyan Zifir. Yanında bir şifacı olsun." },
];
/** N 1: Örümcek Mağarası, 2: Ejder İni. */
KOMUT.zin = function (p, k) {
  const z = ZINDAN[k.N - 1];
  if (!z) return;
  if (p.C.Level < z.ac) return this.Fail(p, `${z.ad} ${z.ac}. seviyede açılır.`);
  const suren = this.sinama?.tur === z.id;
  this.EtkinligeGir(p, z.id);
  if (this.sinama?.tur !== z.id) return;
  const y = PLAN[z.id];
  if (!suren) asamaKur(this.Zone, z.id, 0);
  this.Isinla(p, y.x + y.giris[0], y.z + y.giris[1], 0);
  this.Emit(olay({ T: "ekg", S: z.id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "znd" || t === "ekg");

/* ---------- Görünüm ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "ekg") {
    this.rig.Snap(this.session.Latest.Yaw);
    this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.7, 0.5, 1));
    this.sound.Play("horn", 0.6, 0, 0.75);
    return;
  }
  if (o.T === "zkr") {
    const k = kadro(this.session.Data)[o.N];
    this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.6, 1, 0.7));
    this.hud.Toast(`${k.ad} kurtuldu, sana katıldı`, true);
    this.sound.Play("quest", 0.7, 0, 1.2);
    return;
  }
  if (o.T === "znd") {
    this.hud.Toast(o.Flag ? `Yeni rekorun: ${sureYaz2(o.N)}` : `Süren ${sureYaz2(o.N)}`, true);
    this.sound.Play("levelup", 0.9, 0, 0.9);
    return;
  }
  /* Başka birinin dünyasında oynayan da kapıların açıldığını görsün */
  if (o.T === "sin" && (o.S === "basla" || o.S === "gecti" || o.S === "son")) {
    const id = o.Src === 7 ? "magara" : o.Src === 8 ? "in" : null;
    if (id && this.session.constructor !== E.LocalSession) asamaKur(this.session.Data.Zone, id, o.S === "son" ? 99 : o.S === "gecti" ? o.N : o.N - 1);
  }
  eski(o);
});

/* ---------- Pencere ---------- */
export const kart = (P, { gorsel, ad, sag, yazi, alt, dugme, kapali }) => {
  const d = document.createElement("div");
  d.className = "yer-kart" + (kapali ? " kapali" : "");
  d.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,.12) 0%, rgba(10,7,9,.55) 46%, rgba(10,7,9,.95) 78%), url("${new URL(`./assets/ui/yer_${gorsel}.webp`, import.meta.url).href}")`;
  const b = document.createElement("div");
  b.className = "yer-bas";
  b.append(Object.assign(document.createElement("b"), { textContent: ad }), Object.assign(document.createElement("em"), { textContent: sag }));
  d.append(b, Object.assign(document.createElement("p"), { textContent: yazi }));
  const f = document.createElement("div");
  f.className = "yer-alt";
  f.append(Object.assign(document.createElement("span"), { textContent: alt }));
  if (dugme) f.append(dugme.el);
  d.append(f);
  P.body.el.append(d);
};
PENCERE.zindan = function () {
  const c = this.s.Self, a = zindanDurum(c), g = uyelik(c).length;
  this.title.text = "Zindanlar";
  this.note.text = g ? `Grubun ${g + 1} kişi` : "Grupsuzsun";
  ZINDAN.forEach((z, i) => {
    const acik = c.Level >= z.ac, b = Btn("Gir", "btn small primary", () => (this.Close(), this.s.Request("zin", 0, i + 1, "")));
    const kalan = Math.max(0, TAM - a[z.sira]);
    kart(this, { gorsel: z.id, ad: z.ad, sag: "Sv " + z.sv, yazi: z.yazi, kapali: !acik, dugme: acik ? b : null, alt: acik ? `Bugün ${kalan} tam ödül${a[2 + z.sira] ? ` · en hızlı ${sureYaz2(a[2 + z.sira])}` : ""}` : `${z.ac}. seviyede açılır` });
  });
  this.body.Add(Text("Oda temizlenince sonraki kapı açılır. Zindanda iki kez girişte canlanabilirsin. Kapıdaki ödüller: altın, deneyim, ruh taşı, beceri kitabı, efsun taşı ve şansın varsa silah.", "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (g < 3) this.foot.Add(Btn("Grup kur", "btn", () => this.Go("grup")));
};
MENU_EK.push(["orumcek", "Zindanlar", "zindan"]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yer-kart { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: 196px; margin: 0 0 10px; padding: 10px 11px; background-size: cover; background-position: 50% 30%; box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px #8a6334aa, 0 2px 6px #000a; border-radius: 2px; }
.yer-kart.kapali { filter: grayscale(.75) brightness(.72); }
.yer-bas { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.yer-bas b { font: 700 18px/22px 'Cinzel-Bold', serif; color: #ffe3a8; text-shadow: 0 2px 5px #000; }
.yer-bas em { font: 800 12px/14px 'AlegreyaSans-ExtraBold', sans-serif; font-style: normal; color: #f0c778; white-space: nowrap; }
.yer-kart p { margin: 3px 0 7px; font: 500 13px/16px 'AlegreyaSans-Medium', sans-serif; color: #ece0c8; text-shadow: 0 1px 3px #000; }
.yer-alt { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.yer-alt span { font: 800 12px/15px 'AlegreyaSans-ExtraBold', sans-serif; color: #cdbb98; }` }));
