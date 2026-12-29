// ELDORIA 3.6.0: canlı dünya. Yaratık istilaları ve sınır savunması.
//   İstila: kırk dakikada bir, seviyene uygun kendi bölgende yaratıklar bir ocağa yürür. Ocağı söndürtme, dört dalgayı ve başlarını yen.
//   Sınır savunması: iki saatte bir düşman krallığın savaşçıları ilk bölgendeki sınır ocağına dayanır; beş dalga, sonunda komutanları gelir.
//   Açık dünyada geçer: yürüyerek gelinir, istenince bırakılır, yanında krallığının savaşçıları (yapay zekâ) dövüşür.
//   Kayıt: Ek.is = [son istila, son savunma, biten istila, biten savunma, üç yıldızlı]
import { yontem, sar, V, olay, tam, TOZ, Btn, oyun, xpTaban } from "./yenilikler.js";
import { MENU_SAAT, simdi, sureYaz } from "./yasam.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { kadro } from "./oyuncular.js";
import { takip } from "./takip.js";
import { FX } from "./efekt.js";
import { el, sayi } from "./cuzdan.js";
import { ISTILA_YER } from "./istila_yer.js";
import { kesik } from "./kamera.js";
const { U, E } = window.eldoria;
const W = E.World.prototype, uz = E.Vec2.Distance;
export const CANLI = [
  { id: "istila", ad: "Yaratık İstilası", ikon: "istila", devir: 2400, kay: 900, acik: 900, dalga: 4, sv: 8 },
  { id: "savunma", ad: "Sınır Savunması", ikon: "savunma", devir: 7200, kay: 2700, acik: 1200, dalga: 5, sv: 15 },
  /* 3.7.0: lonca merkezine baskın. Saati yoktur, boruyu oyuncu çalar (merkez.js); ödülünü ve kaydını merkez tutar */
  { id: "merkez", ad: "Merkez Baskını", ikon: "merkez", devir: 86400, kay: 10800, acik: 86400, dalga: 4, sv: 7 },
];
export const isZaman = (i) => { const o = CANLI[i], t = (window.eldoria.$isSaat ?? simdi()) + o.kay, k = t % o.devir; return { no: Math.floor(t / o.devir), acik: k < o.acik, kalan: k < o.acik ? o.acik - k : o.devir - k }; };
/** Olayın bölgesi: istila seviyene en uygun iki bölgenden birinde, savunma ilk bölgende */
export const isBolge = (c, i, no) => {
  const l = DIYARLAR.filter((d) => d.k === c.Faction.Index && c.Level >= (d.ac ?? 0) && ISTILA_YER[d.id]).sort((a, b) => a.sv[0] - b.sv[0]);
  if (!l.length || c.Level < CANLI[i].sv) return null;
  if (i === 1) return l[0];
  const u = l.filter((d) => c.Level <= d.sv[1] + 8);
  return u.length ? u[no % u.length] : l.at(-1);
};
const yeri = (d) => V(d.x + ISTILA_YER[d.id][0], d.z + ISTILA_YER[d.id][1]);
const bitti = (c, i, z) => (c.Ek.is?.[i] ?? 0) >= z.no;

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), { id: "is_ocak", name: "Sınır Ocağı", title: "Sönmesine izin verme", model: "brazier", tint: [1, 1, 1], level: 1, hp: 1000, atk: 0, def: 0, xp: 0, gold: [0, 0], speed: 0, aggro: 0, leash: 60, behavior: "pet", range: 1, interval: 9, windup: 1, radius: 0.8, respawn: 1e9, scale: 1.7, drops: [] }]);
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try { const o = JSON.parse(ham.ToString()).is; if (Array.isArray(o)) c.Ek.is = [0, 1, 2, 3, 4].map((i) => tam(o[i], 0, 4e9)); } catch {}
  return c;
});

/* ================================================================ Dünya */
const canli = (l) => l.filter((m) => !m.Dead);
const duyur = (w, S, tur, n = 0, f = 0) => { for (const p of w.players.Values) if (uz(p.Pos, S.y) < 75) w.Emit(olay({ T: "ist", S: tur, N: n, Flag: f, Id: S.i, X: S.y.X, Z: S.y.Z, Dur: CANLI[S.i].dalga, OnlyFor: p.Id })); };
export const koy = (w, d, y, r = 0.5) => { const m = w.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: d.Id, Center: w.Zone.Resolve(y, 0.6), Radius: r, Count: 1 })); w.PlaceMonster(m); return m; };
export const kopya = (m, o) => Object.assign(Object.create(Object.getPrototypeOf(m)), m, o);
const cevre = (S, a, r) => E.Vec2.op_Addition(S.y, E.Vec2.op_Multiply(E.Vec2.FromYaw(a), r));
W.IsKur = function (i, d, z, p) {
  const l = d.canavar.filter((m) => !m[7]).map((m) => this.Data.Monster(m[0])), elit = d.canavar.filter((m) => m[7]).map((m) => this.Data.Monster(m[0]));
  const S = (this.$is = { i, no: z.no, d, y: this.Zone.Resolve(yeri(d), 0.8), l, elit, sv: i ? p.C.Level : Math.min(d.sv[1], Math.max(d.sv[0], p.C.Level)), taraf: p.Side, faz: "bekle", dalga: 0, can: 100, dus: [], er: [], son: this.Time });
  S.m = koy(this, kopya(this.Data.Monster("is_ocak"), { Level: S.sv, Faction: p.Side }), S.y, 0.05);
  Object.assign(S.m, { $ist: true, $isOcak: true, $sabit: true, $kilit: true, Pos: S.y.$c(), Home: S.y.$c() });
  S.yon = this.IsYollar(S.y, S.no);
  return S;
};
/** Ocağa düz gelinebilen üç yön: [açı, uzaklık]. Araya giren kaya, yapı ya da duvar o yönü kısaltır */
W.IsYollar = function (y, no) {
  const l = [];
  for (let a = 0; a < 360; a += 12) {
    let r = 5;
    for (; r < 30; r += 1.2) { const q = E.Vec2.op_Addition(y, E.Vec2.op_Multiply(E.Vec2.FromYaw(a), r)); if (uz(q, this.Zone.Resolve(q, 0.7)) > 0.3) break; }
    l.push([a, Math.min(28, r - 1.5)]);
  }
  const s = [], fark = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  l.sort((a, b) => b[1] - a[1] || ((a[0] * 7 + no * 53) % 97) - ((b[0] * 7 + no * 53) % 97));
  for (const x of l) if (s.length < 3 && s.every((k) => fark(k[0], x[0]) >= 70)) s.push(x);
  while (s.length < 3) s.push(l[s.length]);
  return s;
};
/* Ocak hedef alınmaz, istilacılar uzakta da uyumaz */
yontem(E.World, "NearestMonster", function (eski, t, e, n) { return this.$is ? eski(t, e, (m) => !m.$isOcak && (!n || n(m))) : eski(t, e, n); });
yontem(E.World, "Target", function (eski, p, id) { const m = eski(p, id); return m?.$isOcak ? null : m; });
yontem(E.World, "WakeMonsters", function (eski) { eski(); if (this.$is) for (const m of this.$is.dus) if (!m.Dead) m.Awake = true; });
/* Seviye farkını kapatır: istilacının gücü bölgenin değil, oyuncunun seviyesine göre */
const olcek = (S, a) => { const k = S.sv / Math.max(1, a.Level); return k > 1 ? Math.pow(k, 1.35) : Math.max(0.55, k); };
W.IsDalga = function (S, p) {
  S.dalga++;
  S.faz = "dalga";
  const O = CANLI[S.i], son = S.dalga === O.dalga, kac = Math.min(3, S.players ?? 1);
  S.dus = [];
  if (S.i === 0) {
    const n = 5 + S.dalga + (kac - 1) * 2;
    for (let i = 0; i < n; i++) {
      const e = son ? i < 2 : S.dalga > 1 && i === 0, a = e ? S.elit[(S.no + i) % S.elit.length] : S.l[(S.no + S.dalga + (i % 3)) % S.l.length], bas = son && i === 0, k = olcek(S, a);
      const m = koy(this, kopya(a, { Level: S.sv, Hp: Math.round(a.Hp * k * (S.sv > 30 ? Math.pow(30 / S.sv, 0.55) : 1) * (bas ? 1.3 : e ? 0.7 : 0.75)), Atk: Math.round(a.Atk * k * (bas ? 0.95 : 0.7)), Def: Math.round(a.Def * k), Xp: Math.round(a.Xp * 0.6), Aggro: bas ? 9 : 6, Leash: 70, Respawn: 1e9, Drops: [], ...(bas ? { Name: `${a.Name} Başı`, Title: "İstilanın önündeki", Boss: true, Scale: a.Scale * 1.35 } : {}) }), cevre(S, S.yon[i % 3][0] + ((i * 5) % 7) - 3, S.yon[i % 3][1] - (Math.floor(i / 3) % 3) * 1.6));
      Object.assign(m, { $ist: true, Home: S.y.$c(), Wander: S.y.$c(), NextWander: this.Time - 1, $yuru: true });
      if (bas) S.bas = m;
      S.dus.push(m);
    }
  } else {
    const n = 4 + Math.ceil(S.dalga * 0.8) + (kac - 1) + (S.zor ? 2 : 0), l = kadro(this.Data).filter((o) => o.f !== S.taraf && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
    for (let i = 0; i < n && l.length; i++) {
      const bas = son && i === 0, o = l[(S.no * 5 + S.dalga * 11 + i * 7) % l.length], yl = S.yon[S.dalga % 2 ? 0 : i % 2];
      const m = this.ErKoy(o, { yer: this.Zone.Resolve(cevre(S, yl[0] + ((i * 5) % 7) - 3, yl[1] - (i % 4) * 1.5), 0.5), taraf: o.f, sv: S.sv, ev: S.y.$c(), gor: 11, can: (bas ? 2.5 * (1 + 0.2 * (kac - 1)) : 0.76) * (S.zor ?? 1), vur: bas ? 1.05 : 0.8, xp: Math.round((20 + S.sv * 9) * (bas ? 2.4 : 0.8)), boy: bas ? 1.18 : 1 });
      Object.assign(m, { $ist: true, ExpireAt: 1e12, $kararli: !bas && (S.zor ? i % 2 === 1 : i % 3 === 2) }); // kararlılar yoluna çıkana bakmaz, ateşe yürür
      if (bas) S.bas = m;
      S.dus.push(m);
    }
  }
  duyur(this, S, son ? "son" : "dalga", S.dalga, Math.round(S.can));
};
W.IsDost = function (S) {
  S.er = canli(S.er);
  const l = (S.dost ?? kadro(this.Data)).filter((o) => o.f === S.taraf && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
  for (let i = S.er.length; i < (S.dostN ?? 4) && l.length; i++) {
    const n = (S.erN = (S.erN ?? 0) + 1), o = l[(S.no * 7 + n * 5) % l.length], k = this.ErKoy(o, { yer: this.Zone.Resolve(cevre(S, 40 + n * 83, 7), 0.45), taraf: S.taraf, sv: Math.min(100, S.sv + (n % 3) - 1), ev: cevre(S, 40 + n * 83, 4.5), gor: 16, can: 1.6, vur: S.i ? 0.6 : 0.9 });
    Object.assign(k, { $ist: true, ExpireAt: 1e12 });
    S.er.push(k);
  }
};
W.IsKaldir = function (S, bekle) {
  for (const k of S.dus) if (k.$er) k.ExpireAt = this.Time + 0.5; else k.$istSil = this.Time;
  S.m.$istSil = this.Time + bekle;
  for (const k of S.er) k.ExpireAt = this.Time + 9;
  this.$is = null;
};
/** Üç yıldız: ocağın canına göre */
export const yildiz = (can) => (can >= 75 ? 3 : can >= 40 ? 2 : 1);
W.IsBitir = function (S) {
  const y = yildiz(S.can);
  for (const p of this.players.Values) {
    const c = p.C, L = c.Level;
    if (uz(p.Pos, S.y) > 60) continue;
    if (S.bitir) { if (!p.Dead) this.Dinlendir(p, 0.6, 0.6); S.bitir(p, y); continue; }
    if (bitti(c, S.i, S)) continue;
    const e = (c.Ek.is ??= [0, 0, 0, 0, 0]);
    e[S.i] = S.no;
    e[2 + S.i]++;
    if (y === 3) e[4]++;
    if (!p.Dead) this.Dinlendir(p, 0.6, 0.6);
    const k = [0, 0.7, 0.9, 1.15][y];
    this.Odullendir(p, S.i ? { altin: Math.round((500 + L * 70) * k), xp: Math.round(xpTaban(L) * 0.13 * k), seref: Math.round(90 * k), esya: [[TOZ, 2 + y], ["efsun_tasi", y], ["boss_sandigi_" + Math.min(5, 1 + Math.floor(L / 20)), 1]] } : { altin: Math.round((220 + L * 34) * k), xp: Math.round(xpTaban(L) * 0.08 * k), seref: Math.round(35 * k), esya: [[TOZ, y], ["efsun_tasi", 1], ["yaban_eti", 2 * y], ["dark_ore", 2 + y]] });
    this.QuestProgress(p, "istila", CANLI[S.i].id);
    p.Touch();
  }
  duyur(this, S, "bitti", y);
  this.IsKaldir(S, 8);
};
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  if (this.Tick % 5 !== 1) return;
  if (this.Tick % 20 === 1) this.monsters.RemoveAll((k) => { if (!k.$ist || k.$er || !(k.Dead ? this.Time >= k.StateUntil : this.Time >= (k.$istSil ?? 1e12))) return false; this.monsterById.Remove(k.Id); return true; });
  const S = this.$is;
  if (!S) {
    if (this.Tick % 20 !== 1 || this.sinama) return;
    for (const p of this.players.Values) {
      if (p.Dead) continue;
      const d = diyar(p.Pos);
      if (d) for (const i of [1, 0]) { const z = isZaman(i); if (z.acik && d === isBolge(p.C, i, z.no) && !bitti(p.C, i, z) && uz(p.Pos, yeri(d)) < 90) return void this.IsKur(i, d, z, p); }
    }
    return;
  }
  const O = CANLI[S.i], z = isZaman(S.i), yakin = [...this.players.Values].filter((p) => !p.Dead && uz(p.Pos, S.y) < 60), p = yakin[0];
  if (yakin.length) (S.son = this.Time), (S.players = yakin.length);
  if (S.no !== z.no || !z.acik) S.uzat ??= this.Time + (S.dalga ? 150 : 0);
  if (S.uzat && this.Time >= S.uzat) return duyur(this, S, "kapandi"), this.IsKaldir(S, 0.1);
  if (this.Time - S.son > 40) return this.IsKaldir(S, 0);
  if (!p) return;
  if (S.faz === "bekle") {
    if (!yakin.some((q) => uz(q.Pos, S.y) < 16)) return;
    duyur(this, S, "basla");
    this.IsDost(S);
    S.faz = "ara";
    S.at = this.Time + 5;
    return;
  }
  if (S.faz === "ara") { if (this.Time >= S.at) this.IsDalga(S, p); return; }
  if (this.Time > (S.dostAt ?? 0)) (S.dostAt = this.Time + 16), this.IsDost(S);
  /* Ocağa varanlar onu söndürür */
  let k = 0;
  for (const m of S.dus) {
    if (m.Dead) { if (m.$er && m.ExpireAt > this.Time + 60) m.ExpireAt = this.Time + 6; continue; }
    const u = uz(m.Pos, S.y);
    /* Ağaca, kayaya takılan üç saniyede bir biraz ileri alınır */
    if (this.Time > (m.$ilerAt ?? 0)) {
      if (m.$ilerAt && u > 6 && !m.Target && m.$ilerU - u < 1) m.Pos = this.Zone.Resolve(E.Vec2.op_Addition(m.Pos, E.Vec2.op_Multiply(E.Vec2.op_Subtraction(S.y, m.Pos).Normalized, 4)), 0.5);
      (m.$ilerAt = this.Time + 3), (m.$ilerU = u);
    }
    if (m.$yuru && m.State === 0 && u > 3.2) this.WalkTo(m, S.y, m.Def.Speed * 0.55, m.Def.Radius, 2.6), (m.Wander = S.y.$c()), (m.NextWander = this.Time - 1);
    if (u < 5.2 && (m.$er ? !m.Target : m.State === 0)) { k += m === S.bas ? 2.4 : 1; if (this.Time > (m.$vurAt ?? 0)) (m.$vurAt = this.Time + 1.6), (m.Yaw = E.Vec2.op_Subtraction(S.y, m.Pos).Yaw), m.Play(2, this.Time + 0.7); }
  }
  if (k) S.can = Math.max(0, S.can - k * 0.11);
  S.m.Hp = Math.max(1, Math.round((S.m.MaxHp * S.can) / 100));
  if (this.Tick % 20 === 1) duyur(this, S, "can", Math.round(S.can), S.dalga);
  if (S.can <= 0) {
    for (const q of yakin) { if (S.sondu) { S.sondu(q); continue; } const e = (q.C.Ek.is ??= [0, 0, 0, 0, 0]); e[S.i] = S.no; q.Touch(); }
    duyur(this, S, "sondu");
    return this.IsKaldir(S, 0.1);
  }
  if (!canli(S.dus).length) {
    if (S.dalga >= O.dalga) return this.IsBitir(S);
    S.faz = "ara";
    S.at = this.Time + 4;
    duyur(this, S, "temiz", S.dalga);
    for (const q of yakin) this.Dinlendir(q, 0.18, 0.25);
  }
});
/* Ocağı tutanlar yaban hayvanının peşine düşmez: yalnız istilacılara döner. Düşman savaşçı ocağa yürür, yoluna çıkanla dövüşür */
yontem(E.World, "ErHedef", function (eski, m, l) {
  const S = this.$is;
  if (!m.$ist || !S) return eski(m, l);
  const biz = S.er.includes(m), hepsi = biz ? S.dus.filter((h) => uz(h.Pos, S.y) < 24) : [...S.er, ...[...this.players.Values].filter((p) => uz(p.Pos, S.y) < 40)];
  let en = null, u = biz ? 30 : m.$kararli ? 1.9 : 7;
  for (const h of hepsi) { if (h.Dead || !this.ErDusman(m, h)) continue; const k = uz(h.Pos, m.Pos); if (k < u) (u = k), (en = h); }
  return en;
});
/* Ocağa vurulmaz; OTO önce ocağa en yakın düşmana döner */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const S = this.$is;
  p.$isHedef = 0;
  if (S && S.faz !== "bekle" && !p.Dead && uz(p.Pos, S.y) < 40) {
    p.$olayAt = this.Time;
    p.AutoAnchor = S.y.$c(); // dalga arasında ocağın çevresinde kalır
    const t = this.FindMonster(p.Target), k = t && !t.Dead && S.dus.includes(t) ? t : canli(S.dus).sort((a, b) => uz(a.Pos, S.y) + uz(a.Pos, p.Pos) * 0.5 - uz(b.Pos, S.y) - uz(b.Pos, p.Pos) * 0.5)[0];
    if (k) p.$oncelik = p.$isHedef = k.Id;
  }
  eski(p);
});

/* ================================================================ Ekran */
const YAZI = {
  basla: (n, i) => [["Yaratık İstilası", "Ocağa yürüyorlar. Söndürmeden durdur"], ["Sınır Savunması", "Düşman ocağa yürüyor. Yanaştırma"], ["Kapıdalar!", "Lonca ateşini söndürtme"]][i],
  dalga: (n) => [`${n}. dalga`, "Ocağa varan onu söndürür"],
  son: (n, i) => ["Son dalga", i ? "Komutanları geldi" : "Başları önde yürüyor"],
  bitti: (n, i) => [["İstila durduruldu!", "Sınır tutuldu!", "Merkez ayakta!"][i], `${"★".repeat(n)}${"☆".repeat(3 - n)}  Ödülün çantanda`],
  sondu: (n, i) => (i === 2 ? ["Lonca ateşi söndü", "Üyeler yeniden yakıyor. Yarın yine gelirler"] : ["Ocak söndü", "Bir dahaki sefere daha erken yetiş"]),
  kapandi: () => ["Dağıldılar", "Süre doldu"],
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "ist") return eski(o);
  const h = this.hud, B = (h.$isB ??= (() => { const d = el("div", "is-kutu", el("b", ""), el("i", "", el("u", "")), el("span", "")); h.root.el.append(d); return d; })());
  if (o.S === "can") {
    B.$son = U.Time.unscaledTime + 3.2;
    B.children[0].textContent = CANLI[o.Id].ad;
    B.querySelector("u").style.width = o.N + "%";
    B.querySelector("u").className = o.N >= 75 ? "" : o.N >= 40 ? "orta" : "az";
    B.children[2].textContent = `${o.Id === 2 ? "Lonca ateşi" : "Ocak"} %${o.N} · Dalga ${o.Flag}/${o.Dur}`;
    return;
  }
  if (o.S === "temiz") return h.Toast(`${o.N}. dalga bitti`, true);
  h.Banner(...YAZI[o.S](o.N, o.Id), o.S === "dalga" ? 2 : 3.4);
  this.sound.Play(o.S === "bitti" ? "levelup" : o.S === "sondu" ? "hurt" : "horn", 0.75, 0, o.S === "son" ? 0.75 : 1);
  if (o.S === "bitti" || o.S === "basla") this.fx.Column(this.fx.Ground(V(o.X, o.Z)), o.S === "bitti" ? new U.Color(1, 0.85, 0.45) : new U.Color(1, 0.5, 0.2));
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const B = this.$isB;
  if (B) { const g = (B.$son ?? 0) > U.Time.unscaledTime && !oyun().Panels.Open; if (B.$g !== g) (B.$g = g), (B.style.display = g ? "" : "none"), (this.tracker.el.style.visibility = g ? "hidden" : ""); } // görev kutusu yerini istilaya bırakır
  for (const i of [0, 1]) {
    const z = isZaman(i), son = (this.$isDuy ??= {});
    if (!z.acik || son[i] === z.no) continue;
    const d = isBolge(s.Self, i, z.no);
    son[i] = z.no;
    if (d && !bitti(s.Self, i, z) && !this.$sinama && z.kalan > 200) this.Toast(i ? `Düşman sınır ocağına yürüyor: ${d.ad}` : `Yaratıklar ocağa yürüyor: ${d.ad}`, true);
  }
});
/* Ocağın ateşi */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  if (E.GameSettings.Quality === 0 || U.Time.time < (this.$isAlev ?? 0)) return;
  this.$isAlev = U.Time.time + 0.07;
  const v = this.Views.a.find((v) => v.Snap.Kind === 1 && this.session.Data.Monsters.a[v.Snap.Def].Id === "is_ocak");
  if (!v) return;
  /* Ocak kamerayla kahraman arasında kalınca seyrelir */
  const go = this.Find(v.Snap.Id);
  if (go && !go.$kes) (go.$kes = true), go.gameObject.$o.traverse((q) => { if (q.isMesh && q.material && !Array.isArray(q.material)) q.material = kesik(q.material); });
  const x = -v.Pos.X, z = v.Pos.Z, y = FX.yuk(x, z), k = v.Snap.Hp / Math.max(1, v.Snap.MaxHp), a = Math.random() * 6.28, r = FX.ara(0, 0.45);
  FX.zerre(FX.S.isilti, x + Math.cos(a) * r, y + 1.5, z + Math.sin(a) * r, { ...FX.renkli([1, 0.55 + 0.25 * k, 0.2], 1.2), vy: 1.4 + 1.6 * k, om: 0.9, b0: 0.32 * (0.4 + k), b1: 0.05, gi: 0.1, ci: 0.5 });
});
export const isDurum = (c, i) => { const z = isZaman(i), d = isBolge(c, i, z.no); return d && { d, z, bitti: bitti(c, i, z), yer: yeri(d) }; };
E.GameRoot.prototype.$istilayaGit = function (i) {
  const s = this.Session, o = s && isDurum(s.Self, i);
  if (!o || !s.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: U.Time.unscaledTime, sonYer: null, is: () => this.$istilayaGit(i), patron: null });
  this.WalkTo(V(o.yer.X, o.yer.Z - 5), null);
};
const satir = (o, i) => (o.bitti ? `Bitti · ${sureYaz(o.z.acik ? o.z.kalan + CANLI[i].devir - CANLI[i].acik : o.z.kalan)} sonra yeniden` : o.z.acik ? `${o.d.ad} · kapanışa ${sureYaz(o.z.kalan)}` : `${o.d.ad} · ${sureYaz(o.z.kalan)} sonra`);
for (const i of [0, 1]) {
  MENU_SAAT.push(function () { const o = isDurum(this.s.Self, i); if (o) this.Satir(CANLI[i].ikon, CANLI[i].ad, satir(o, i), o.z.acik && !o.bitti ? Btn("Git", "btn small primary", () => oyun().$istilayaGit(i)) : null); });
  (window.eldoria.$haritaEk ??= []).push((n, c) => { const o = isDurum(c, i); return !o || o.d.id !== n.id || o.bitti || !o.z.acik ? null : [CANLI[i].ad, `kapanışa ${sureYaz(o.z.kalan)}`, () => oyun().$istilayaGit(i)]; });
}
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const o = [1, 0].map((i) => isDurum(s.Self, i)).find((o) => o && o.z.acik && !o.bitti && diyar(s.SelfPos) === o.d), acik = !!o && !this.$sinama;
  if (!this.$isIsaret) { if (!acik) return; this.$isIsaret = el("i", "is-isaret"); this.mapImage.el.parentElement.append(this.$isIsaret); }
  const i = this.$isIsaret;
  if (i.$a !== acik) (i.$a = acik), (i.style.display = acik ? "" : "none");
  if (!acik) return;
  const x = (o.yer.X - s.SelfPos.X) * 1.35, y = -(o.yer.Z - s.SelfPos.Z) * 1.35, u = Math.hypot(x, y), n = u > 36 ? 36 / u : 1;
  i.style.transform = `translate(${(44 + x * n - 6).toFixed(1)}px, ${(44 + y * n - 6).toFixed(1)}px)`;
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.is-kutu { position: absolute; left: 50%; top: 110px; width: 214px; margin-left: -107px; padding: 5px 11px 6px; text-align: center; pointer-events: none; z-index: 4; background: linear-gradient(90deg, #0000, #0b0709d9 18%, #0b0709d9 82%, #0000); }
.landscape .is-kutu { top: 52px; }
.is-kutu b { display: block; font: 15px/1.2 'AlegreyaSans-ExtraBold'; color: #ffd998; text-shadow: 0 1px 2px #000; }
.is-kutu i { display: block; height: 7px; margin: 3px 0; background: #1a1012; box-shadow: 0 0 0 1px #000, 0 0 0 2px #6b4b2c; } .is-kutu u { display: block; height: 100%; background: linear-gradient(#ffcf6a, #d8701c); } .is-kutu .orta { background: linear-gradient(#ffb04a, #c04a14); } .is-kutu .az { background: linear-gradient(#ff7a5a, #a81a10); }
.is-kutu span { font: 14px/1.2 'AlegreyaSans-Medium'; color: #e6d8bd; text-shadow: 0 1px 2px #000; }
.is-isaret { position: absolute; left: 0; top: 0; width: 12px; height: 12px; z-index: 3; pointer-events: none; background: #ff8a3a; clip-path: polygon(50% 0, 66% 34%, 100% 60%, 72% 100%, 28% 100%, 0 60%, 34% 34%); filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 5px #ff7a2acc); }
` }));
