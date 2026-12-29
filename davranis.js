// ELDORIA 3.4.0: yaratıkların kendi yetenekleri ve kendi vuruşları (kim ne yapar: davranis_veri.js)
//   Yetenek, yaratığın olağan vuruşunun yerine geçer: önce yerde işareti çıkar, sonra iner. Kaçılabilir.
import { yontem, sar, V, olay } from "./yenilikler.js";
import { uz } from "./er.js";
import { KIM, SOYDAN, YETENEK_YAZI } from "./davranis_veri.js";
const { U, E, R } = window.eldoria;
const W = E.World.prototype, T = R.THREE;

/* ================================================================ Kim ne yapar */
const cozulen = new Map(), YABAN = /^(er_|arena_|rakip_|hk_|dz_|kale_|kopru_|ova_|gok_|tk_|ks_v|at_)/;
/** Bir yaratığın yetenekleri ve vuruş listesi; yoksa null */
export const davranis = (d) => {
  const id = d.Id.replace(/^nd_/, "");
  let x = cozulen.get(id);
  if (x !== undefined) return x;
  const m = KIM[id] ?? (YABAN.test(id) ? null : (id.startsWith("sc_") || d.Aggro > 0) && !d.Faction ? SOYDAN[d.Model] : null);
  if (!m) return cozulen.set(id, null), null;
  const [y, v] = m.split("|");
  x = { y: y.split(" ").filter(Boolean).map((s) => { const [tam, ek] = s.split(":"), [ad, oge] = tam.split("."); return { ad, oge, ek, tam }; }), v };
  cozulen.set(id, x);
  return x;
};
/** Yaratık Kitabı için: ne yaptığı, kısa sözlerle */
export const davranisYazi = (d) => (davranis(d)?.y ?? []).map((a) => YETENEK_YAZI[a.tam] ?? YETENEK_YAZI[a.ad]).filter(Boolean);
/** Yaratığın öğesi: alan vuruşları ve soluğu bu renkte olur (kor ve toprak dışında) */
const OGELI = new Set(["buz", "golge", "zehir", "ruh", "altin", "simsek", "kan"]), ogeler = new Map();
const ogesi = (d) => { let o = ogeler.get(d.Id); if (o === undefined) ogeler.set(d.Id, (o = davranis(d)?.y.find((a) => OGELI.has(a.oge) && /soluk|halka|yagmur|tukur|patlar|dondur/.test(a.ad))?.oge ?? null)); return o; };
const ALANV = new Set(["burst", "slam", "meteor"]);
const PASIF = new Set(["kudur", "emer", "patlar", "vurkac"]);
const var_ = (m, ad) => (m.$er ? null : davranis(m.Def)?.y.find((a) => a.ad === ad));

/* ================================================================ Ortak işler */
const sonra = (w, sn, m, is) => (w.$dvS ??= []).push([w.Time + sn, m, is]);
const kat = (m) => (m.Def.Level < 6 ? 0.7 : m.Def.Level < 12 ? 0.85 : 1);
const yavas = (w, m, p, sn, oran) => w.AddStatus(p, 1, sn, oran, m.Id, false);
const sersem = (w, m, p, sn) => w.AddStatus(p, 0, sn, 0, m.Id, false);
const damla = (w, m, p, sn, oran, kor = false) => w.AddStatus(p, 2, sn, Math.max(1, m.Def.Atk * oran * kat(m)), m.Id, kor);
const ETKI = {
  zehir: (w, m, p) => damla(w, m, p, 4, 0.09), kor: (w, m, p) => damla(w, m, p, 3, 0.1, true), kan: (w, m, p) => damla(w, m, p, 4, 0.07),
  buz: (w, m, p) => yavas(w, m, p, 2.2, 0.4), golge: (w, m, p) => yavas(w, m, p, 1.6, 0.25), kum: (w, m, p) => yavas(w, m, p, 1.6, 0.35), simsek: (w, m, p) => sersem(w, m, p, 0.3),
};
const RENK = { kor: [1, 0.42, 0.1], kan: [1, 0.1, 0.07], altin: [1, 0.62, 0.2], celik: [0.86, 0.9, 1], buz: [0.36, 0.74, 1], ruh: [0.2, 1, 0.68], golge: [0.6, 0.28, 1], zehir: [0.45, 1, 0.16], toprak: [0.8, 0.52, 0.26], kum: [1, 0.72, 0.36], simsek: [0.5, 0.66, 1], ok: [1, 0.84, 0.5] };
const MERMI = { zehir: "venom", buz: "frost", kor: "ember", golge: "shadow", altin: "spirit", kan: "life_drain", simsek: "frost", toprak: "rock", ok: "arrow", kum: "spirit" };
const vur = (w, m, yer, r, guc, oge, etki) => {
  const l = [];
  for (const p of w.players.Values) if (!p.Dead && w.Time >= p.SafeUntil && uz(p.Pos, yer) < r + 0.25) l.push(p);
  w.$dvOge = oge ?? "celik";
  w.HitCircle(m, yer, r, guc * kat(m));
  w.$dvOge = null;
  for (const p of l) if (!p.Dead) ETKI[oge]?.(w, m, p), etki?.(p);
};
const cizgi = (w, m, uzun, en, guc, oge, etki) => {
  const icinde = (k) => { const x = k.Pos.X - m.Pos.X, z = k.Pos.Z - m.Pos.Z, o = x * m.AimDir.X + z * m.AimDir.Z; return o > -0.4 && o < uzun && Math.abs(x * m.AimDir.Z - z * m.AimDir.X) < en / 2 + 0.25; };
  for (const p of [...w.players.Values]) if (!p.Dead && w.Time >= p.SafeUntil && icinde(p)) { w.DamagePlayer(p, m, guc * kat(m)); if (!p.Dead) ETKI[oge]?.(w, m, p), etki?.(p); }
  for (const k of w.monsters.a.slice(0, w.monsters.Count)) if (k.$er && !k.Dead && !k.$yatar && k.Side !== m.Side && icinde(k)) w.ErYara(k, m, guc);
};
const ileri = (m, u) => V(m.Pos.X + m.AimDir.X * u, m.Pos.Z + m.AimDir.Z * u);
const yolCiz = (w, m, uzun, en, sn) => { const s = ileri(m, uzun); w.Emit(olay({ T: "tl", Src: m.Id, X: m.Pos.X, Z: m.Pos.Z, X2: s.X, Z2: s.Z, R: en, Dur: sn })); };
const mermi = (w, m, yer, tur, sn) => w.Emit(olay({ T: "prj", Src: m.Id, X: m.Pos.X, Z: m.Pos.Z, X2: yer.X, Z2: yer.Z, Dur: sn, S: tur }));
const gor = (w, m, S, o = {}) => w.Emit(olay({ T: "dve", Src: m.Id, S, X: m.Pos.X, Z: m.Pos.Z, ...o }));
const klip = (w, m, S, sn) => w.Emit(olay({ T: "dvr", Src: m.Id, S, Dur: sn }));
/** Yaratık bir yerden ötekine uçar gibi geçer (sıçrama, geri çekilme) */
const uc = (w, m, hedef, t0, t1) => (m.$ucus = { a: m.Pos.$c(), b: w.Zone.Resolve(hedef, m.Def.Radius), t0: w.Time + t0, t1: w.Time + t1 });
const evden = (m, y) => uz(y, m.Home) < Math.max(8, m.Def.Leash - 2);
const geri = (w, m, h, u, t0, t1) => { const x = m.Pos.X - h.Pos.X, z = m.Pos.Z - h.Pos.Z, n = Math.hypot(x, z) || 1, y = V(m.Pos.X + (x / n) * u, m.Pos.Z + (z / n) * u); return evden(m, y) && (uc(w, m, y, t0, t1), true); };
const dostlar = (w, m, u) => w.monsters.a.filter((k) => !k.Dead && !k.$er && k.Side === m.Side && !k.Def.Faction && k.Def.Atk > 0 && uz(k.Pos, m.Pos) < u);
const boyR = (m, r) => r * Math.max(0.85, Math.min(1.5, 0.55 + (m.Def.Scale ?? 1) * 0.42));
/* Yardımcılar: ganimeti yoktur, sahibi ölünce ya da süresi dolunca çekilir (dunya_boss.js süpürür) */
W.DvYavru = function (m, id, n, { can = 0.24, hasar = 0.5, boy = 1, uzak = 1.8, sn = 26 } = {}) {
  const asil = this.Data.Monster(id) ?? m.Def;
  const d = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, { Level: m.Def.Level, Hp: Math.max(20, Math.round(m.Def.Hp * can)), Atk: Math.round(m.Def.Atk * hasar), Def: m.Def.Def, Xp: Math.round(m.Def.Xp * 0.05), GoldMin: 0, GoldMax: 0, Gold: [0, 0], Drops: [], Boss: false, Tur: 0, Scale: (asil.Scale ?? 1) * boy, Respawn: 1e9, Aggro: 20, Leash: 40 });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + this.rng.Range(0, 1.6), y = this.Zone.Resolve(V(m.Pos.X + Math.sin(a) * uzak, m.Pos.Z + Math.cos(a) * uzak), 0.5);
    const k = this.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: asil.Id, Center: y, Radius: 0.1, Count: 1 }));
    this.PlaceMonster(k);
    k.$boss = m.Id;
    k.$yavru = true;
    k.Sinama = m.Sinama;
    k.ExpireAt = this.Time + sn;
    if (m.Sinama) this.sinama?.kalan?.add(k.Id);
    if (m.Target) this.Aggro(k, m.Target, 1, false);
    this.Emit(olay({ T: "smn", Src: k.Id, Dst: k.Id, X: k.Pos.X, Z: k.Pos.Z }));
  }
};
const yavruSay = (w, m) => w.monsters.a.reduce((n, k) => n + (k.$boss === m.Id && !k.Dead ? 1 : 0), 0);
/** Yanan ya da zehirli toprak parçası */
const yerYak = (w, m, yer, r, sn, oge) => {
  const l = (w.$dvY ??= []);
  if (l.length > 9) l.shift();
  l.push({ m: m.Id, yer: yer.$c(), r, bit: w.Time + sn, son: w.Time + 0.6, oge });
  gor(w, m, "yer." + oge, { X: yer.X, Z: yer.Z, R: r, Dur: sn });
};

/* ================================================================ Yetenekler */
/* klip: görünümün seçeceği hareket türü; sure: hazırlık; bek: yeniden yapma süresi; uz, yak: hedefin uzaklığı */
const Y = {
  atla: { klip: "sicra", sure: 0.8, bek: [7, 11], uz: 9.5, yak: 2.4, bas(w, m, h, s) { const y = w.Zone.Resolve(h.Pos.$c(), m.Def.Radius); m.Aim = y; w.TeleCircle(m, y, boyR(m, 1.9), s); uc(w, m, V(y.X - m.AimDir.X * 0.9, y.Z - m.AimDir.Z * 0.9), s * 0.45, s); }, vur: (w, m) => vur(w, m, m.Aim, boyR(m, 1.9), 1.25, "toprak") },
  suru: { klip: "cagri", sure: 1, bek: [20, 26], uz: 14, kos: (w, m) => m.Hp < m.MaxHp * 0.7 && dostlar(w, m, 13).some((k) => k !== m && k.Def.Model === m.Def.Model), vur(w, m) { gor(w, m, "nara"); for (const k of dostlar(w, m, 13)) if (k.Def.Model === m.Def.Model) { if (k !== m && k.State === 0 && m.Target) w.Aggro(k, m.Target, 1, false); k.$guc = { bit: w.Time + 7, k: 1.12 }; gor(w, k, "cosku"); } } },
  hamle: { bek: [7, 11], uz: 10, yak: 3.6, ani(w, m, h) { w.BeginAttack(m, 1, h, 0.75); klip(w, m, "darbe", 0.75); } },
  ag: { klip: "at", sure: 0.7, bek: [8, 12], uz: 9.5, bas(w, m, h, s) { m.Aim = h.Pos.$c(); w.TeleCircle(m, m.Aim, 1.8, s + 0.3); }, vur(w, m) { const y = m.Aim.$c(); mermi(w, m, y, "web", 0.3); sonra(w, 0.3, m, () => vur(w, m, y, 1.8, 0.45, "celik", (p) => yavas(w, m, p, 2.6, 0.6))); } },
  tukur: { klip: "at", sure: 0.75, bek: [7, 10], uz: 9, bas: (w, m, h, s) => yolCiz(w, m, 8.5, 2.2, s), vur(w, m, h, a) { for (const u of [4, 6.4, 8.5]) mermi(w, m, ileri(m, u), MERMI[a.oge], 0.14 + u * 0.03); cizgi(w, m, 8.5, 2.2, 1.05, a.oge); } },
  soluk: { klip: "ufle", sure: 1, bek: [9, 13], uz: 9.5, son: 0.8, bas: (w, m, h, s) => yolCiz(w, m, 10, boyR(m, 3.6), s), vur(w, m, h, a) { const s = ileri(m, 10); gor(w, m, "soluk." + a.oge, { X2: s.X, Z2: s.Z, R: boyR(m, 3.6) }); cizgi(w, m, 10, boyR(m, 3.6), 1.3, a.oge); } },
  gom: {
    klip: "cagri", sure: 1.55, bek: [12, 16], uz: 11, yak: 1.6,
    bas(w, m, h, s) { m.$gomulu = true; m.$zrh = { bit: w.Time + s, k: 0.15 }; gor(w, m, "gom", { N: 1 }); sonra(w, 0.6, m, () => { if (!m.$gomulu) return; const k = w.FindActor(m.Target) ?? h; m.Aim = w.Zone.Resolve(k.Pos.$c(), m.Def.Radius); w.TeleCircle(m, m.Aim, boyR(m, 2), s - 0.6); uc(w, m, m.Aim, 0, s - 0.7); }); },
    vur(w, m) { cik(w, m); vur(w, m, m.Aim, boyR(m, 2), 1.35, "toprak", (p) => sersem(w, m, p, 0.4)); },
  },
  iyi: { klip: "cagri", sure: 1.1, bek: [10, 14], uz: 14, kos: (w, m) => !!yarali(w, m), vur(w, m) { const k = yarali(w, m); if (!k) return; const n = Math.round(k.MaxHp * (k === m ? 0.1 : 0.18)); k.Hp = Math.min(k.MaxHp, k.Hp + n); w.Emit(olay({ T: "heal", Src: m.Id, Dst: k.Id, N: n, X: k.Pos.X, Z: k.Pos.Z })); gor(w, k, "iyi"); } },
  yavru: { klip: "cagri", sure: 1.1, bek: [20, 28], uz: 15, kos: (w, m) => yavruSay(w, m) < 2 && w.monsters.Count < 1400, vur(w, m, h, a) { const c = (m.Def.Tur ?? 0) >= 3; gor(w, m, "nara"); w.DvYavru(m, a.ek ?? m.Def.Id, c ? 3 : 2, { can: c ? 0.035 : m.Def.Tur === 2 ? 0.1 : 0.22, hasar: c ? 0.4 : 0.5, boy: a.ek ? 0.9 : 0.6 }); } },
  gerisic: { klip: "sicra", sure: 0.85, bek: [7, 10], uz: 4, kos: (w, m, h) => geri(w, m, h, 5, 0, 0.36), bas(w, m, h, s) { m.Aim = h.Pos.$c(); w.TeleCircle(m, m.Aim, 1.6, s + 0.22); }, vur(w, m) { const y = m.Aim.$c(); mermi(w, m, y, m.Def.Shot || "arrow", 0.22); sonra(w, 0.22, m, () => vur(w, m, y, 1.6, 1.15, "ok")); } },
  isinla: { klip: "kalk", sure: 0.5, bek: [9, 13], uz: 12, bas: (w, m) => gor(w, m, "isin"), vur(w, m, h) { if (!h || h.Dead) return; const a = ((h.Yaw ?? 0) * Math.PI) / 180, y = w.Zone.Resolve(V(h.Pos.X - Math.sin(a) * 1.7, h.Pos.Z - Math.cos(a) * 1.7), m.Def.Radius); if (!evden(m, y)) return; m.Pos = y; gor(w, m, "isin"); w.BeginAttack(m, 0, h, 0.5); } },
  kaya: { bek: [7, 11], uz: 12, yak: 3, ani(w, m, h) { w.BeginAttack(m, 4, h, 0.85); klip(w, m, "at", 0.85); } },
  yer: { bek: [9, 13], uz: 10, ani(w, m, h) { w.BeginAttack(m, 5, h, 1); klip(w, m, "carp", 1); } },
  carp: { klip: "carp", sure: 1, bek: [8, 12], uz: 3.8, bas: (w, m, h, s) => w.TeleCircle(m, m.Pos.$c(), boyR(m, 3), s), vur: (w, m) => vur(w, m, m.Pos.$c(), boyR(m, 3), 1.35, "toprak", (p) => sersem(w, m, p, 0.6)) },
  diken: { klip: "cagri", sure: 0.5, bek: [13, 17], uz: 7, vur(w, m) { m.$dkn = { bit: w.Time + 4, k: 0.14 }; gor(w, m, "kubbe.kan", { Dur: 4 }); } },
  kabuk: { klip: "cagri", sure: 0.4, bek: [14, 19], uz: 8, kos: (w, m) => m.Hp < m.MaxHp * 0.8, vur(w, m) { m.$zrh = { bit: w.Time + 3, k: 0.35 }; gor(w, m, "kubbe.celik", { Dur: 3 }); } },
  sancak: { klip: "cagri", sure: 1, bek: [16, 22], uz: 12, vur(w, m) { gor(w, m, "nara"); for (const k of dostlar(w, m, 11)) (k.$guc = { bit: w.Time + 7, k: 1.22 }), gor(w, k, "cosku"); } },
  tuzak: { klip: "at", sure: 0.6, bek: [10, 14], uz: 9, vur(w, m, h) { if (!h) return; for (let i = 0; i < 3; i++) { const y = w.Zone.Resolve(i ? V(h.Pos.X + w.rng.Range(-2.6, 2.6), h.Pos.Z + w.rng.Range(-2.6, 2.6)) : h.Pos.$c(), 0.3), t = 1.3 + i * 0.2; w.TeleCircle(m, y, 1.4, t); sonra(w, t, m, () => vur(w, m, y, 1.4, 0.85, "celik", (p) => yavas(w, m, p, 1, 0.9))); } } },
  yagmur: { klip: "gok", sure: 0.55, bek: [9, 13], uz: 12, vur(w, m, h, a) { if (!h) return; const n = [3, 3, 4, 5, 5][m.Def.Tur ?? 0]; for (let i = 0; i < n; i++) { const y = i ? V(h.Pos.X + w.rng.Range(-3.4, 3.4), h.Pos.Z + w.rng.Range(-3.4, 3.4)) : h.Pos.$c(), t = 1.05 + i * 0.22; w.TeleCircle(m, y, 1.9, t); sonra(w, t, m, () => vur(w, m, y, 1.9, 0.95, a.oge)); } } },
  seri: { klip: "seri", sure: 0.45, bek: [7, 10], uz: 10.5, son: 1.1, vur(w, m) { for (let i = 0; i < 3; i++) sonra(w, i * 0.3, m, () => { const h = w.FindActor(m.Target); if (!h || h.Dead || m.Has(0)) return; const y = h.Pos.$c(); w.TeleCircle(m, y, 1.15, 0.44); sonra(w, 0.24, m, () => mermi(w, m, y, m.Def.Shot || "arrow", 0.2)); sonra(w, 0.44, m, () => vur(w, m, y, 1.15, 0.6, "ok")); }); } },
  halka: { klip: "cagri", sure: 0.45, bek: [10, 14], uz: 7.5, vur(w, m, h, a) { const c = (m.Def.Tur ?? 0) >= 3, n = c ? 9 : 7, u = c ? 5 : 3.5, q = w.rng.Range(0, 1), l = []; for (let i = 0; i < n; i++) { const f = (i / n) * 6.283 + q, y = V(m.Pos.X + Math.sin(f) * u, m.Pos.Z + Math.cos(f) * u); w.TeleCircle(m, y, c ? 2.1 : 1.6, 1.05); l.push(y); } sonra(w, 1.05, m, () => l.forEach((y) => vur(w, m, y, c ? 2.1 : 1.6, 1.05, a.oge))); } },
  bol: { klip: "cagri", sure: 0.8, bek: [900, 900], uz: 16, kos: (w, m) => m.Hp < m.MaxHp * 0.5 && !m.$yavru, vur(w, m) { gor(w, m, "isin"); w.DvYavru(m, m.Def.Id, 1, { can: 0.32, hasar: 0.7, uzak: 2.4, sn: 60 }); } },
  cek: { klip: "cek", sure: 0.8, bek: [10, 14], uz: 9, yak: 3, bas: (w, m, h, s) => yolCiz(w, m, 9, 1.9, s), vur(w, m) { cizgi(w, m, 9, 1.9, 0.7, "golge", (p) => { p.Pos = w.Zone.Resolve(ileri(m, 1.9 + m.Def.Radius * 0.6), 0.42); E.World.ClearIntent(p); yavas(w, m, p, 1, 0.5); }); const s = ileri(m, 8); gor(w, m, "cek", { X2: s.X, Z2: s.Z }); } },
  kasirga: { klip: "savur", sure: 0.75, bek: [10, 14], uz: 4.6, son: 1.6, bas: (w, m, h, s) => w.TeleCircle(m, m.Pos.$c(), 2.6, s), vur(w, m) { m.$kas = { bit: w.Time + 1.5, son: w.Time }; klip(w, m, "firil", 0.5); } },
  kalkan: { klip: "kalk", sure: 0.35, bek: [11, 15], uz: 6, vur(w, m) { m.$zrh = { bit: w.Time + 2.4, k: 0.35 }; gor(w, m, "kubbe.altin", { Dur: 2.4 }); sonra(w, 2.45, m, () => { const h = w.FindActor(m.Target); if (h && !h.Dead && m.State === 1 && uz(h.Pos, m.Pos) < 4.4) yBasla(w, m, h, { ad: "darbe", tam: "darbe" }); }); } },
  darbe: { klip: "darbe", sure: 0.55, bek: [1, 2], uz: 4.4, bas(w, m, h, s) { m.Aim = ileri(m, 1.7); w.TeleCircle(m, m.Aim, 2.1, s); }, vur: (w, m) => vur(w, m, m.Aim, 2.1, 1.2, "celik", (p) => sersem(w, m, p, 0.5)) },
  lanet: { klip: "gok", sure: 0.95, bek: [10, 14], uz: 10.5, bas(w, m, h, s) { m.Aim = h.Pos.$c(); w.TeleCircle(m, m.Aim, 2.1, s); }, vur: (w, m) => vur(w, m, m.Aim, 2.1, 0.5, "golge", (p) => damla(w, m, p, 6, 0.12)) },
  dondur: { klip: "gok", sure: 0.95, bek: [11, 15], uz: 10.5, bas(w, m, h, s) { m.Aim = h.Pos.$c(); w.TeleCircle(m, m.Aim, 1.9, s); }, vur: (w, m) => vur(w, m, m.Aim, 1.9, 0.7, "buz", (p) => yavas(w, m, p, 0.9, 0.92)) },
  iz: { klip: "savur", sure: 0.6, bek: [8, 12], uz: 6.5, vur(w, m, h, a) { yerYak(w, m, m.Pos, 1.7, 5, a.oge); if (h && uz(h.Pos, m.Pos) > 2) yerYak(w, m, h.Pos, 1.5, 4, a.oge); } },
};
const yarali = (w, m) => dostlar(w, m, 12).filter((k) => k.State !== 0 && k.Hp < k.MaxHp * (k === m ? 0.5 : 0.75) && !k.$yavru).sort((a, b) => a.Hp / a.MaxHp - b.Hp / b.MaxHp)[0];
const cik = (w, m) => { if (!m.$gomulu) return; m.$gomulu = false; m.$zrh = null; gor(w, m, "gom", { N: 0 }); };
/* Türe göre iki yetenek arası (saniye): Normal, Güçlü, Elit, Boss, Dünya bossu */
const ARA = [[6, 9.5], [5.2, 8], [3.8, 6], [3.4, 5.2], [5, 7]];
const yBasla = (w, m, h, a) => {
  const y = Y[a.ad], t = w.Time;
  m.$yAn = t + w.rng.Range(...ARA[m.Def.Tur ?? (m.Def.Boss ? 3 : 0)]) * (m.Def.Level < 6 ? 1.35 : 1);
  (m.$yb ??= {})[a.tam] = t + w.rng.Range(...y.bek) * (m.Enraged ? 0.8 : 1);
  if (y.ani) return y.ani(w, m, h, a);
  const s = y.sure * (m.Enraged ? 0.88 : 1), x = h.Pos.X - m.Pos.X, z = h.Pos.Z - m.Pos.Z, n = Math.hypot(x, z);
  m.Attack = 100;
  m.$y = a;
  m.State = 2;
  m.StateUntil = t + s;
  m.AimDir = n > 0.05 ? V(x / n, z / n) : E.Vec2.FromYaw(m.Yaw);
  m.Aim = h.Pos.$c();
  m.Yaw = m.AimDir.Yaw;
  m.NextAttack = t + s + m.Def.Interval * w.rng.Range(0.9, 1.15);
  m.Play(4, m.StateUntil);
  klip(w, m, y.klip, s);
  y.bas?.(w, m, h, s, a);
};

/* ================================================================ Dünya */
yontem(E.World, "StepChase", function (eski, m) {
  const d = m.$er || m.Def.Faction ? null : davranis(m.Def), t = this.Time;
  if (!d?.y.length) return eski(m);
  if (m.$ucus) return;
  if (!m.$kdr && m.Hp < m.MaxHp * 0.35 && !m.Def.Boss && d.y.some((a) => a.ad === "kudur")) (m.$kdr = true), (m.Enraged = true), gor(this, m, "kudur");
  if (t >= (m.$yAn ??= t + this.rng.Range(1.6, 4)) && t >= m.NextAttack - 0.15 && !m.$yavru) {
    const h = m.Target ? this.FindActor(m.Target) : null;
    if (h && !h.Dead) {
      const u = uz(h.Pos, m.Pos) - Math.max(0, m.Def.Radius - 0.6);
      const l = d.y.filter((a) => !PASIF.has(a.ad) && t >= (m.$yb?.[a.tam] ?? 0) && u <= Y[a.ad].uz && u >= (Y[a.ad].yak ?? 0));
      while (l.length) {
        const a = l.splice(this.rng.Int(0, l.length - 1), 1)[0];
        if (Y[a.ad].kos && !Y[a.ad].kos(this, m, h, a)) continue;
        return yBasla(this, m, h, a);
      }
    }
  }
  eski(m);
});
yontem(E.World, "Strike", function (eski, m) {
  if (m.Attack !== 100) {
    const o = m.Attack;
    eski(m);
    if (o === 0 && m.State === 4 && !m.$er && var_(m, "vurkac") && this.rng.Chance(0.55)) { const h = this.FindActor(m.Target); if (h) geri(this, m, h, 3.6, 0.12, 0.5); }
    return;
  }
  const a = m.$y, y = Y[a?.ad];
  m.Play(2, this.Time + 0.55);
  m.State = 4;
  m.StateUntil = this.Time + (y?.son ?? 0.45);
  y?.vur?.(this, m, this.FindActor(m.Target), a);
});
yontem(E.World, "StepMonster", function (eski, m) {
  const t = this.Time, f = m.$ucus;
  if (f) {
    if (m.Dead || m.Has(0)) m.$ucus = null;
    else if (t >= f.t0) {
      const k = Math.min(1, (t - f.t0) / Math.max(0.05, f.t1 - f.t0));
      m.Pos = V(f.a.X + (f.b.X - f.a.X) * k, f.a.Z + (f.b.Z - f.a.Z) * k);
      if (k >= 1) m.$ucus = null;
    }
  }
  if (m.$gomulu && (m.Dead || m.State !== 2)) cik(this, m);
  const q = m.$kas;
  if (q) {
    if (m.Dead || m.Has(0) || t >= q.bit || m.State !== 4) m.$kas = null;
    else {
      const h = this.FindActor(m.Target);
      if (h && !h.Dead) { const x = h.Pos.X - m.Pos.X, z = h.Pos.Z - m.Pos.Z, n = Math.hypot(x, z); if (n > 1.2) m.Pos = E.World.MoveStep(this.Zone, m.Pos, V(x / n, z / n), m.Def.Speed * 0.85, 0.05, m.Def.Radius); }
      if (t >= q.son) (q.son = t + 0.5), vur(this, m, m.Pos.$c(), 2.4, 0.55, "celik");
    }
  }
  eski(m);
});
/* Yeni bir dövüş: sayaçlar baştan */
yontem(E.World, "Aggro", function (eski, m, ...a) {
  const bos = m.State === 0;
  eski(m, ...a);
  if (bos && m.State === 1) (m.$yAn = this.Time + this.rng.Range(1.6, 4)), (m.$yb = null), (m.$kdr = false);
});
yontem(E.World, "PlaceMonster", function (eski, m) {
  m.$ucus = m.$kas = m.$zrh = m.$dkn = m.$guc = m.$yb = m.$yAn = null;
  m.$gomulu = m.$kdr = false;
  eski(m);
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  if (m.$zrh && this.Time < m.$zrh.bit) n = Math.max(1, Math.round(n * m.$zrh.k));
  eski(p, m, n, i);
  if (m.$dkn && i !== 2 && this.Time < m.$dkn.bit && p instanceof E.Player && !p.Dead && uz(p.Pos, m.Pos) < 5.5) this.HurtPlayer(p, Math.max(1, Math.round(Math.min(n * m.$dkn.k, p.MaxHp * 0.03))), m, 0);
});
yontem(E.World, "DamagePlayer", function (eski, p, m, guc) {
  if (m.$guc && this.Time < m.$guc.bit) guc *= m.$guc.k;
  const o = p.Hp;
  eski(p, m, guc);
  if (p.Hp < o && m instanceof E.Monster && !m.Dead && !m.$er && m.Hp < m.MaxHp && (m.$emer || var_(m, "emer"))) {
    const n = Math.max(1, Math.round(Math.min((o - p.Hp) * 1.6, m.MaxHp * 0.035)));
    m.Hp = Math.min(m.MaxHp, m.Hp + n);
    this.Emit(olay({ T: "heal", Src: m.Id, Dst: m.Id, N: n, X: m.Pos.X, Z: m.Pos.Z }));
  }
});
yontem(E.World, "KillMonster", function (eski, m) {
  const a = m.$yavru ? null : var_(m, "patlar"), kim = m.Threat.Count;
  eski(m);
  if (a && kim) {
    const y = m.Pos.$c(), r = boyR(m, 2.3);
    this.TeleCircle(m, y, r, 0.95);
    sonra(this, 0.95, null, () => vur(this, m, y, r, 1.2, a.oge));
  }
  /* Sahibi ölen yardımcılar dağılır */
  if (!m.$er) for (const k of this.monsters.a) if (k.$yavru && k.$boss === m.Id && !k.Dead) k.ExpireAt = Math.min(k.ExpireAt, this.Time + 0.6);
});
yontem(E.World, "Emit", function (eski, o) {
  if (o.T === "imp") {
    if (this.$dvOge) o.S = "dvi_" + this.$dvOge;
    else if (ALANV.has(o.S)) { const m = this.FindMonster(o.Src), g = m && !m.$er ? ogesi(m.Def) : null; if (g) o.S = "dvi_" + g; }
  }
  return eski(o);
});
yontem(E.World, "StepWar", function (eski) {
  eski();
  const t = this.Time;
  if (this.$dvS?.length) {
    const l = this.$dvS.filter((x) => t >= x[0]);
    if (l.length) {
      this.$dvS = this.$dvS.filter((x) => t < x[0]);
      for (const [, m, is] of l) if (!m || !m.Dead) is();
    }
  }
  if (this.$dvY?.length)
    this.$dvY = this.$dvY.filter((k) => {
      if (t >= k.bit) return false;
      if (t < k.son) return true;
      k.son = t + 0.8;
      const m = this.FindMonster(k.m);
      if (!m) return false;
      for (const p of this.players.Values) if (!p.Dead && t >= p.SafeUntil && uz(p.Pos, k.yer) < k.r + 0.2) this.DamagePlayer(p, m, 0.24 * kat(m));
      return true;
    });
});

/* ================================================================ Hareketler: her iskeletten altı ayrı vuruş */
const yum = (a, b, t) => ((t = Math.max(0, Math.min(1, (t - a) / (b - a)))), t * t * (3 - 2 * t));
const tepe = (a, b, t) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));
/* Kök kemiğe eklenen devinim: [y, z, eğilme, dönme, yatma] (metre, derece) */
const EK = {
  Sicra2: (t, v) => { const a = v - 0.44, u = Math.max(0, Math.min(1, (t - a) / 0.44)); return [4 * 1.05 * u * (1 - u) - 0.12 * tepe(a - 0.22, a + 0.05, t) - 0.13 * tepe(v - 0.02, v + 0.26, t), 0.12 * tepe(a, v + 0.2, t), -20 * tepe(a - 0.05, a + 0.3, t) + 17 * tepe(v - 0.16, v + 0.2, t), 0, 0]; },
  Don: (t, v) => [0.14 * tepe(v - 0.3, v + 0.34, t), 0, 6 * tepe(v - 0.3, v + 0.34, t), -26 * yum(0, v - 0.32, t) + 386 * yum(v - 0.32, v + 0.34, t), 8 * tepe(v - 0.32, v + 0.34, t)],
  Atilis: (t, v) => { const k = yum(v - 0.2, v + 0.03, t) * (1 - yum(v + 0.18, v + 0.52, t)), g = yum(0.02, v - 0.24, t) * (1 - yum(v - 0.2, v - 0.04, t)); return [-0.1 * g + 0.05 * k, 0.8 * k - 0.24 * g, 11 * k - 9 * g, 0, 0]; },
  Sahlan: (t, v) => { const k = yum(0.04, Math.max(0.2, v - 0.2), t) * (1 - yum(v - 0.1, v + 0.07, t)); return [0.3 * k - 0.07 * tepe(v - 0.02, v + 0.2, t), -0.24 * k, -33 * k + 9 * tepe(v - 0.05, v + 0.3, t), 4.5 * Math.sin(t * 21) * k, 0]; },
  Savrul: (t, v) => [0, 0.16 * tepe(v - 0.15, v + 0.3, t), 0, -50 * yum(0, v * 0.72, t) * (1 - yum(v - 0.12, v + 0.05, t)) + 36 * yum(v - 0.12, v + 0.05, t) * (1 - yum(v + 0.16, v + 0.5, t)), 5 * tepe(v - 0.2, v + 0.3, t)],
  Firil: (t) => [0.05, 0, 5, 720 * Math.min(1, t / 1), 5],
};
const turetilen = new WeakMap(), DER = Math.PI / 180;
const izlerden = (l, ad) => l.tracks.filter((t) => t.name.split(".")[0] !== ad);
/* Kurulma ile vuruş tek klipte */
const birlestir = (w, a) => {
  const L = w.duration + 0.015, m = new Map(a.tracks.map((t) => [t.name, t]));
  const tr = w.tracks.map((t) => { const b = m.get(t.name); if (!b) return t; m.delete(t.name); const zaman = [...t.times, ...[...b.times].map((x) => x + L)], deger = [...t.values, ...b.values]; return new t.constructor(t.name, zaman, deger); });
  return { c: new T.AnimationClip("Duz", L + a.duration, tr), vur: L + 0.07 };
};
/* Sağını soluna çevirir: soldan gelen vuruş sağdan gelir */
const aynala = (c) => new T.AnimationClip("Yan", c.duration, c.tracks.map((t) => {
  const ad = t.name.replace(/([a-z0-9])(L|R)\./, (_, a, b) => a + (b === "L" ? "R" : "L") + "."), v = Float32Array.from(t.values);
  if (t.name.endsWith("quaternion")) for (let i = 0; i < v.length; i += 4) (v[i + 1] *= -1), (v[i + 2] *= -1);
  else if (t.name.endsWith("position")) for (let i = 0; i < v.length; i += 3) v[i] *= -1;
  return new t.constructor(ad, t.times, v);
}));
const ekle = (B, ad, kok, fn, sure) => {
  const L = sure ?? B.c.duration, N = Math.ceil(L * 30) + 1, z = new Float32Array(N), P = new Float32Array(N * 3), Q = new Float32Array(N * 4), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, "YXZ");
  for (let i = 0; i < N; i++) {
    const t = (i / (N - 1)) * L, [y, il, eg, dn, yt] = fn(t, B.vur);
    z[i] = t;
    P.set([kok.p.x, kok.p.y + y, kok.p.z + il], i * 3);
    q.setFromEuler(e.set(eg * DER, dn * DER, yt * DER)).multiply(kok.q).toArray(Q, i * 4);
  }
  return new T.AnimationClip(ad, L, [...izlerden(B.c, kok.ad), new T.VectorKeyframeTrack(kok.ad + ".position", z, P), new T.QuaternionKeyframeTrack(kok.ad + ".quaternion", z, Q)]);
};
const uret = (y) => {
  const m = y.clips.m;
  if (m.has("Don")) return;
  const v1 = m.get("V1"), at = m.get("Attack"), wi = m.get("Windup"), asil = (v1 ?? at)?.$clip;
  if (!asil) return;
  let l = turetilen.get(asil);
  if (!l) {
    let k = null;
    y.mixer.getRoot().traverse((o) => { if (!k && o.isBone) k = o; });
    if (!k) return;
    l = [];
    const kok = { ad: k.name, p: { x: 0, y: 0, z: 0 }, q: new T.Quaternion() }, iz = asil.tracks.find((t) => t.name === k.name + ".position"), iq = asil.tracks.find((t) => t.name === k.name + ".quaternion");
    if (iz) (kok.p = { x: iz.values[0], y: iz.values[1], z: iz.values[2] }), iq && kok.q.fromArray(iq.values, 0);
    else (kok.p = { x: k.position.x, y: k.position.y, z: k.position.z }), kok.q.copy(k.quaternion);
    const B = v1 ? { c: v1.$clip, vur: v1.D?.vur ?? 0.3 } : wi ? birlestir(wi.$clip, at.$clip) : { c: at.$clip, vur: 0.12 };
    const koy = (ad, c) => l.push({ name: ad, length: c.duration, $clip: c, D: { ...(v1?.D?.iz ? { iz: v1.D.iz, kol: v1.D.kol } : null), vur: B.vur } });
    koy("Duz", B.c);
    koy("Yan", asil.tracks.some((t) => t.name.startsWith("hips.")) || v1 ? ekle(B, "Yan", kok, EK.Savrul) : aynala(B.c));
    for (const ad of ["Sicra2", "Don", "Atilis", "Sahlan", "Savrul"]) koy(ad, ekle(B, ad, kok, EK[ad]));
    koy("Firil", ekle({ c: new T.AnimationClip("Firil", 1, B.c.tracks), vur: 0.5 }, "Firil", kok, EK.Firil, 1));
    turetilen.set(asil, l);
  }
  for (const k of l) m.set(k.name, k);
  if (m.has("V4")) m.set("V4y", m.get("V4"));
};
/* Vuruş kodları: davranis_veri.js'teki harfler */
const SILAHLI = ["V1", "V2", "V3", "V4y", "Darbe", "Kasirga", "YerVur", "Infaz"], OZGE = ["V1", "Yan", "Sicra2", "Don", "Atilis", "Sahlan", "V2", "V3"];
const VURUS = {
  kalkan: SILAHLI, cekic: SILAHLI, rune: SILAHLI, ikiel: ["V1", "V2", "V3", "V4y", "Atil", "YerSapla", "Yan", "Don"], cift: ["V1", "V2", "V3", "V4y", "Sapla", "Batir", "Savur", "Yan"],
  yay: ["V1", "V2", "V3", "Keskin", "Sicra2", "Yagmur", "V1", "V2"], arbalet: ["V1", "V2", "V3", "Keskin", "Cifte", "Yagmur", "V1", "V2"], asa: ["V1", "V2", "V3", "Firlat", "Vur", "Cagir", "Yan", "Atilis"], golem: OZGE, hayvan: OZGE,
  "": ["Duz", "Yan", "Sicra2", "Don", "Atilis", "Sahlan", "Savrul", "Yan"],
};
/* Yeteneklerin hareketi: iskelette bulunan ilk klip */
const KLIP = {
  cagri: ["Nara", "Cagir", "Duman", "Cast", "Sahlan"], sicra: ["Sicra2"], carp: ["YerVur", "YerSapla", "Vur", "V3", "Sicra2"], savur: ["Kasirga", "Don"], firil: ["Firil"], at: ["Firlat", "Keskin", "Savur", "Darbe", "Atilis"], ufle: ["Atilis"],
  gok: ["Cagir", "Yagmur", "Nara", "Cast", "Sahlan"], kalk: ["Guc", "Cast", "Sahlan"], darbe: ["Darbe", "Atil", "Atilis"], seri: ["Seri", "Keskin", "Firlat", "Atilis"], cek: ["Em", "Cast", "Atilis"],
};
const kur = (v, d) => {
  const y = v.player;
  uret(y);
  const h = y.clips.$hareket ?? "", l = VURUS[h] ?? SILAHLI;
  d.l ??= {};
  const s = (d.l[h] ??= [...d.v].map((c) => l["abcdefgh".indexOf(c)]).filter((ad) => y.clips.m.has(ad)));
  v.$dvL = s.length ? s : null;
  if (h && s.length) y.$kombo = s;
};
yontem(E.EntityVisual, "Animate", function (eski, s, dt) {
  const y = this.player, d = this.$dv;
  if (!y || !d) return eski(s, dt);
  if (this.$dvK !== d) (this.$dvK = d), kur(this, d), (this.$dvk = null);
  if (s.Anim === 6 || s.Anim === 7) return (this.$dvk = null), eski(s, dt);
  const an = U.Time.time, glb = !y.clips.$hareket, yeni = s.AnimSeq !== this.seq;
  let k = this.$dvk;
  if (!k && glb && yeni && this.$dvL && (s.Anim === 4 || s.Anim === 2)) k = this.$dvk = { ad: this.$dvL[(this.$dvN = (this.$dvN ?? s.Id) + 1) % this.$dvL.length], wind: s.Anim === 4 ? Math.max(0.2, this.$wind ?? 0.5) : 0 };
  if (!k) {
    if (glb && s.Anim >= 2 && s.Anim <= 4 && s.AnimSeq === this.$dvSeq) {
      const v = this.moved / this.scale;
      y.Play(v > 0.35 ? "Run" : "Idle", true, false, v > 0.35 ? Math.max(0.45, Math.min(1.7, v / (this.runSpeed || 5))) : 1);
      y.Update(dt);
      return;
    }
    return eski(s, dt);
  }
  if (!k.t) {
    const c = y.clips.m.get(k.ad);
    k.t = an;
    k.vur = c?.D?.vur ?? 0.3;
    k.uz = c?.length ?? 1;
    window.eldoria.hareket.cal(y, k.ad, { hiz: k.wind ? k.vur / k.wind : 1, bas: k.wind ? 0 : Math.max(0, k.vur - 0.06), gecis: 0.12, dongu: !!k.dongu });
  }
  this.seq = this.$dvSeq = s.AnimSeq;
  if (this.$h) this.$h.hazir = null;
  const g = an - k.t;
  y.rate = k.dongu ? 1.6 : g < k.wind ? k.vur / k.wind : 1.1;
  y.Update(dt);
  if (k.dongu ? g > k.dongu : g > k.wind + (k.uz - k.vur) / 1.1 - 0.05 || (g > k.wind + 0.32 && s.Anim <= 1 && this.moved / this.scale > 0.6)) this.$dvk = null;
});
const birak = (v) => { v.$dv = v.$dvK = v.$dvk = v.$dvL = null; if (v.player) v.player.$kombo = null; };
yontem(E.WorldRenderer, "Park", (eski, v) => { if (v?.$dv) birak(v); return eski(v); });

/* ================================================================ Görünüm */
sar(E.Effects, "KindColor", (eski, k) => { const c = typeof k === "string" && k.startsWith("dvi_") ? RENK[k.slice(4)] : null; return c ? new U.Color(...c) : eski(k); });
/* Kubbe: kalkan, kabuk, diken */
const KB = { l: [], g: null };
const kubbeMalz = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { uC: { value: new T.Vector3() }, uA: { value: 0 }, uT: { value: 0 } },
  vertexShader: "varying vec3 vN, vV; varying float vY; void main(){ vec4 m = modelViewMatrix * vec4( position, 1. ); vN = normalize( normalMatrix * normal ); vV = normalize( - m.xyz ); vY = position.y; gl_Position = projectionMatrix * m; }",
  fragmentShader: "uniform vec3 uC; uniform float uA, uT; varying vec3 vN, vV; varying float vY; void main(){ float f = pow( 1. - abs( dot( vN, vV ) ), 2.4 ), b = .5 + .5 * sin( vY * 13. - uT * 6. ); gl_FragColor = vec4( uC * ( f * .95 + b * .06 ) * uA, 1. ); }",
});
const kubbe = (v, renk, sn) => {
  KB.g ??= new T.SphereGeometry(1, 20, 12);
  let k = KB.l.find((x) => !x.v);
  if (!k) { if (KB.l.length > 7) return; k = { o: new T.Mesh(KB.g, kubbeMalz()) }; k.o.renderOrder = 6; R.scene.add(k.o); KB.l.push(k); }
  k.v = v;
  k.bit = U.Time.time + sn;
  k.a = 0;
  k.o.material.uniforms.uC.value.set(...renk);
};
const SES = { nara: ["horn", 0.4, 0.7], gom: ["slam", 0.5, 0.8], isin: ["swing", 0.6, 0.5], iyi: ["quest", 0.35, 1.3], cek: ["swing", 0.7, 0.4] };
const yerler = [];
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "dvr") {
    const v = this.Find(o.Src);
    if (v?.player && v.$dv) {
      if (v.$dvK !== v.$dv) (v.$dvK = v.$dv), kur(v, v.$dv);
      const ad = (KLIP[o.S] ?? []).find((k) => v.player.clips.m.has(k));
      if (ad) v.$dvk = { ad, wind: Math.max(0.2, o.Dur), dongu: o.S === "firil" ? 1.45 : 0 };
    }
    return;
  }
  if (o.T === "imp" && o.S === "breath") { // ejderin soluğu kendi öğesinin renginde
    const g = this.Views.a.find((x) => x.Snap.Id === o.Src && x.Snap.Kind === 1), c = g && ogesi(this.session.Data.Monsters.a[g.Snap.Def]);
    window.eldoria.$solukRenk = c ? RENK[c] : null;
    eski(o);
    window.eldoria.$solukRenk = null;
    return;
  }
  if (o.T !== "dve") return eski(o);
  const v = this.Find(o.Src), e = window.eldoria.efekt, uzak = uz(V(o.X, o.Z), this.session.SelfPos);
  if (!e || uzak > 42) return;
  const [tur, oge] = o.S.split("."), x = -o.X, z = o.Z, y = this.session.Data.Zone.Height(o.X, o.Z), r = RENK[oge] ?? RENK.altin, s = SES[tur], b = v?.scale ?? 1;
  if (s) this.sound.Play(s[0], s[1], uzak, s[2]);
  if (tur === "soluk") {
    window.eldoria.$solukRenk = r;
    this.fx.Breath(v, V(o.X, o.Z), V(o.X2, o.Z2), o.R);
    window.eldoria.$solukRenk = null;
    this.sound.Play("breath", 0.7, uzak * 0.6, 1.15);
  } else if (tur === "nara") e.halka(x, z, 7, RENK.kor, 0.7, { p: 0.6 }), e.halka(x, z, 4, RENK.altin, 0.55, { p: 0.6, bekle: 0.12 }), e.duman(x, y + 0.2, z, 0.8, 5, 1.2, { k: 0.25 });
  else if (tur === "cosku" || tur === "kudur") { const c = tur === "kudur" ? RENK.kan : RENK.altin; e.halka(x, z, 1.5 * b, c, 0.5); e.sutun(x, z, c, 2.6 * b, 1.1 * b, 0.7, 0.45); e.kivilcim(x, y + 0.8 * b, z, 9, c, 3.4); }
  else if (tur === "iyi") e.sutun(x, z, RENK.ruh, 3 * b, 1.3 * b, 0.9, 0.6), e.halka(x, z, 1.4 * b, RENK.ruh, 0.6);
  else if (tur === "isin") e.duman(x, y + 0.7 * b, z, 0.6, 8, 1.3 * b, { renk: [0.16, 0.1, 0.26], k: 0.6, om: 0.9 }), e.kure(x, y + 0.9 * b, z, 1.9 * b, RENK.golge, 0.35);
  else if (tur === "cek") { for (let i = 0; i < 9; i++) { const f = (i + 1) / 9; e.kure(x + (-o.X2 - x) * f, y + 0.9, z + (o.Z2 - z) * f, 0.9, RENK.golge, 0.45, 0.8, { bekle: (1 - f) * 0.22 }); } }
  else if (tur === "kubbe") v && kubbe(v, r, o.Dur);
  else if (tur === "gom") {
    e.duman(x, y + 0.2, z, 0.9 * b, 9, 1.3 * b, { renk: [0.36, 0.3, 0.22], k: 0.6, om: 1.1 });
    e.kayalar(x, z, 0.9 * b, 8, 0.2, 5);
    if (v) (this.$dvG ??= new Map()).set(o.Src, { h: o.N ? 1.7 * b + 0.5 : 0, k: this.$dvG?.get(o.Src)?.k ?? 0 });
    if (!o.N && uzak < 9) this.rig.Shake(0.3);
  } else if (tur === "yer") {
    e.yerIz(4, x, z, o.R * 1.25, { doku: e.S.catlak, renk: oge === "kor" ? [0.75, 0.26, 0.05] : r.map((n) => n * 0.6), om: o.Dur, ac: 0, koyu: 0.8, ci: 0.6 });
    yerler.push({ x, z, r: o.R, c: r, bit: U.Time.time + o.Dur, son: 0 });
  }
});
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  const D = this.session.Data.Monsters.a, e = window.eldoria.efekt, n = U.Time.time;
  for (const g of this.Views.a) {
    if (g.Snap.Kind !== 1) continue;
    const v = this.Find(g.Snap.Id), d = v?.player && D[g.Snap.Def];
    if (d && v.$dvId !== d.Id) (v.$dvId = d.Id), (v.$dv = davranis(d));
    else if (d && !v.$dv) v.$dv = davranis(d);
  }
  eski(dt);
  if (this.$dvG?.size)
    for (const [id, k] of this.$dvG) {
      const v = this.Find(id);
      if (!v) { this.$dvG.delete(id); continue; }
      k.k += (k.h - k.k) * (1 - Math.exp(-(k.h ? 5 : 11) * dt));
      if (!k.h && k.k < 0.03) { this.$dvG.delete(id); continue; }
      const p = v.transform.position;
      v.transform.position = new U.Vector3(p.x, p.y - k.k, p.z);
    }
  for (const k of KB.l) {
    if (!k.v) continue;
    const bitti = n > k.bit || U.$dead(k.v) || !k.v.player, h = 0.95 * (k.v.scale ?? 1);
    k.a += ((bitti ? 0 : 1) - k.a) * (1 - Math.exp(-9 * dt));
    if (bitti && k.a < 0.04) { k.v = null; k.o.visible = false; continue; }
    if (!U.$dead(k.v)) { const p = k.v.transform.position; k.o.position.set(-p.x, p.y + h * 0.95, p.z); }
    k.o.visible = true;
    k.o.scale.set(h * 1.15, h * 1.3, h * 1.15);
    k.o.material.uniforms.uA.value = k.a;
    k.o.material.uniforms.uT.value = n % 600;
  }
  for (let i = yerler.length; i--; ) {
    const k = yerler[i];
    if (n > k.bit) { yerler.splice(i, 1); continue; }
    if (n < k.son) continue;
    k.son = n + 0.32;
    e?.alevler(k.x, k.z, k.r * 0.75, 3, 0.75, { renk: k.c, om: 0.6 });
  }
});
yontem(E.WorldRenderer, "End", function (eski) {
  yerler.length = 0;
  this.$dvG?.clear();
  for (const k of KB.l) (k.v = null), (k.o.visible = false);
  eski();
});
window.eldoria.davranis = { davranis, davranisYazi, Y, basla: yBasla };
