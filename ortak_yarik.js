// ELDORIA 3.3.0: Ortak Yarık. Yarım saatte bir, ortak bölgelerde bir yarık açılır; iki krallığın savaşçıları onu birlikte kapatır.
//   Üç dalga: içinden çıkanlar yenilince yarık savunmasız kalır, üçte biri kırılınca yeniden kapanıp sıradaki dalgayı yollar. Son parçada kapanır, orada olan herkes ödül alır.
//   Açık dünyada geçer: yürüyerek gelinir, istenince bırakılır. Kayıt: Ek.oy = [son kapatılan zaman dilimi, kaç yarık kapatıldı]
import { yontem, sar, V, olay, tam, TOZ, Btn, oyun, xpTaban } from "./yenilikler.js";
import { MENU_SAAT, simdi, sureYaz } from "./yasam.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { BOSSLAR } from "./dunya_boss.js";
import { kadro } from "./oyuncular.js";
import { takip } from "./takip.js";
import { FX } from "./efekt.js";
const { U, E } = window.eldoria;
const W = E.World.prototype, uz = E.Vec2.Distance;
const DEVIR = 1800, KAY = 600, ACIK = 780, DALGA = 3, DOST = 6;
/* Yarığın açıldığı düzlükler (tools/alan_bul.mjs) */
const YER = { kor: [53, 69], batak: [-34, 33], yayla: [-22, 6], col: [14, 15], gok: [-10, 33] };
const ORTAK = DIYARLAR.filter((d) => d.dunya).sort((a, b) => a.ac - b.ac);
const yer = (d) => V(d.x + YER[d.id][0], d.z + YER[d.id][1]);
export const oyZaman = () => { const t = (window.eldoria.$oySaat ?? simdi()) + KAY, k = t % DEVIR; return { no: Math.floor(t / DEVIR), acik: k < ACIK, kalan: k < ACIK ? ACIK - k : DEVIR - k }; };
/** Yarık, oyuncunun girebildiği en ileri ortak bölgede açılır */
export const oyBolge = (c) => ORTAK.filter((d) => c.Level >= d.ac).at(-1) ?? null;
const kapatti = (c, z) => (c.Ek.oy?.[0] ?? 0) >= z.no;

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), { id: "oy_yarik", name: "Ortak Yarık", title: "İki krallığın ortak düşmanı", model: "yarik_tasi", tint: [1, 1, 1], level: 30, hp: 9000, atk: 40, def: 12, xp: 0, gold: [0, 0], speed: 0, aggro: 0, leash: 60, behavior: "pet", range: 1, interval: 9, windup: 1, radius: 3.7, respawn: 1e9, scale: 0.6, boss: true, drops: [] }]);
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).oy;
    if (Array.isArray(o)) c.Ek.oy = [tam(o[0], 0, 4e9), tam(o[1], 0, 1e6)];
  } catch {}
  return c;
});

/* ================================================================ Dünya */
const canli = (l) => l.filter((m) => !m.Dead);
const duyur = (w, S, tur, n = 0) => { for (const p of w.players.Values) if (uz(p.Pos, S.y) < 70) w.Emit(olay({ T: "oyk", S: tur, N: n, X: S.y.X, Z: S.y.Z, OnlyFor: p.Id })); };
const koy = (w, d, y, r = 0.5) => { const m = w.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: d.Id, Center: w.Zone.Resolve(y, 0.6), Radius: r, Count: 1 })); w.PlaceMonster(m); return m; };
const kopya = (m, o) => Object.assign(Object.create(Object.getPrototypeOf(m)), m, o);
const cevre = (S, a, r) => E.Vec2.op_Addition(S.y, E.Vec2.op_Multiply(E.Vec2.FromYaw(a), r));
W.OyKur = function (d, z) {
  const l = d.canavar.filter((m) => !m[7]).map((m) => this.Data.Monster(m[0])), elit = d.canavar.filter((m) => m[7]).map((m) => this.Data.Monster(m[0])), orta = l[Math.floor(l.length / 2)];
  const S = (this.$oy = { no: z.no, d, y: this.Zone.Resolve(yer(d), 0.6), l, elit, sv: Math.round((d.sv[0] + d.sv[1]) / 2), faz: "bekle", dalga: 0, dus: [], er: [], son: this.Time });
  S.m = koy(this, kopya(this.Data.Monster("oy_yarik"), { Level: S.sv, Hp: Math.round(orta.Hp * 14), Def: orta.Def, Atk: orta.Atk }), S.y, 0.05);
  Object.assign(S.m, { $oy: true, $hedef: true, $sabit: true, $kilit: true, Pos: S.y.$c(), Home: S.y.$c() });
  return S;
};
W.OyDalga = function (S) {
  S.dalga++;
  S.faz = "dalga";
  S.m.$kilit = true;
  const n = 5 + S.dalga, son = S.dalga === DALGA;
  S.dus = [];
  for (let i = 0; i < n; i++) {
    const e = son && i < 2, a = e ? S.elit[i % S.elit.length] : S.l[(S.no + S.dalga * 2 + (i % 2)) % S.l.length], k = koy(this, kopya(a, { Hp: Math.round(a.Hp * (e ? 0.6 : 0.85)), Atk: Math.round(a.Atk * 0.75), Xp: Math.round(a.Xp * 0.6), Aggro: 40, Leash: 60, Respawn: 1e9, Drops: [] }), cevre(S, (i / n) * 360 + S.dalga * 31, 5.2));
    k.$oy = true;
    this.Emit(olay({ T: "smn", Src: k.Id, Dst: k.Id, X: k.Pos.X, Z: k.Pos.Z }));
    S.dus.push(k);
  }
  duyur(this, S, "dalga", S.dalga);
};
W.OyDost = function (S, p) {
  S.er = canli(S.er);
  const l = kadro(this.Data).filter((o) => o.f !== 0 && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
  for (let i = S.er.length; i < DOST && l.length; i++) {
    const n = (S.erN = (S.erN ?? 0) + 1), f = (n % 2) + 1, u = l.filter((o) => o.f === f), o = u[(S.no * 7 + n * 5) % u.length], y = this.Zone.Resolve(cevre(S, 140 + n * 47, 15), 0.45);
    const k = this.ErKoy(o, { yer: y, taraf: p.Side, sv: Math.min(100, S.sv + (n % 5)), ev: cevre(S, 140 + n * 47, 6), gor: 30, can: 2, vur: 0.6 });
    k.$oy = true;
    k.ExpireAt = 1e12;
    S.er.push(k);
  }
};
W.OyKaldir = function (S, bekle) {
  for (const k of [...S.dus, S.m]) k.$oySil = this.Time + (k === S.m ? bekle : 0);
  for (const k of S.er) k.ExpireAt = this.Time + 9;
  this.$oy = null;
};
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  if (this.Tick % 5 !== 3) return;
  if (this.Tick % 20 === 3) this.monsters.RemoveAll((k) => { if (!k.$oy || k.$er || !(k.Dead ? this.Time >= k.StateUntil : this.Time >= (k.$oySil ?? 1e12))) return false; this.monsterById.Remove(k.Id); return true; });
  let S = this.$oy;
  const z = oyZaman();
  if (!S) {
    if (!z.acik || this.Tick % 20 !== 3) return;
    for (const p of this.players.Values) {
      const d = p.Dead ? null : diyar(p.Pos);
      if (d?.dunya && d === oyBolge(p.C) && !kapatti(p.C, z)) return void this.OyKur(d, z);
    }
    return;
  }
  const yakin = [...this.players.Values].filter((p) => !p.Dead && uz(p.Pos, S.y) < 55), p = yakin[0];
  if (yakin.length) S.son = this.Time;
  /* Süre doldu ya da herkes gitti */
  if (S.no !== z.no || !z.acik) S.uzat ??= this.Time + (S.dalga ? 90 : 0);
  if (S.uzat && this.Time >= S.uzat) return duyur(this, S, "kapandi"), this.OyKaldir(S, 0.1);
  if (this.Time - S.son > 45) return this.OyKaldir(S, 0);
  if (!p) return;
  if (S.faz === "bekle") {
    if (!yakin.some((q) => uz(q.Pos, S.y) < 25)) return;
    duyur(this, S, "basla");
    this.OyDost(S, p);
    S.faz = "ara";
    S.at = this.Time + 3.5;
    return;
  }
  if (S.faz === "ara") return void (this.Time >= S.at && this.OyDalga(S));
  if (this.Time > (S.dostAt ?? 0)) (S.dostAt = this.Time + 14), this.OyDost(S, p);
  if (S.faz === "dalga" && !canli(S.dus).length) {
    S.faz = "acik";
    S.m.$kilit = false;
    duyur(this, S, "acik", S.dalga);
  } else if (S.faz === "acik" && S.dalga < DALGA && S.m.Hp <= S.m.MaxHp * (1 - S.dalga / DALGA)) {
    S.m.Hp = Math.round(S.m.MaxHp * (1 - S.dalga / DALGA));
    this.OyDalga(S);
  }
  /* Yarık kapalıyken yeri çatlatır: halkadan çık */
  if (S.faz === "dalga" && S.dalga > 1 && this.Time > (S.catla ?? 0)) {
    S.catla = this.Time + 8;
    const q = yakin[this.rng.Int(0, yakin.length - 1)];
    for (let i = 0; i < S.dalga; i++) {
      const y = this.Zone.Resolve(i ? E.Vec2.op_Addition(q.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(this.rng.Range(0, 360)), 3.8)) : q.Pos.$c(), 0.2), t = 1.4 + i * 0.25;
      this.TeleCircle(S.m, y, 2.6, t);
      this.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: this.Time + t, MonsterId: S.m.Id, Center: y.$c(), Radius: 2.6, Power: 1 }));
    }
  }
});
yontem(E.World, "KillMonster", function (eski, m, ...a) {
  eski(m, ...a);
  const S = this.$oy;
  if (!S || m !== S.m) return;
  for (const k of canli(S.dus)) (k.Hp = 0), (k.Def = kopya(k.Def, { Xp: 0 })), this.KillMonster(k);
  const b = BOSSLAR.find((x) => x.yer === S.d.id);
  for (const p of this.players.Values) {
    if (uz(p.Pos, S.y) > 55 || kapatti(p.C, S)) continue;
    const c = p.C, L = c.Level;
    c.Ek.oy = [S.no, (c.Ek.oy?.[1] ?? 0) + 1];
    if (!p.Dead) this.Dinlendir(p, 0.6, 0.6);
    this.Odullendir(p, { altin: 300 + L * 45, xp: Math.round(xpTaban(L) * 0.11), seref: 40, esya: [[TOZ, 3], ["efsun_tasi", 1], ...(b?.malzeme ? [[b.malzeme, 1]] : [["efsane_parcasi", 2]])] });
    this.QuestProgress(p, "ortak", S.d.id);
    p.Touch();
  }
  duyur(this, S, "bitti");
  this.OyKaldir(S, 6);
});
/* Kilitliyken yarığa vurulmaz, açılınca OTO önce ona döner */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const S = this.$oy;
  if (!p.$isHedef) p.$oncelik = 0; // istila.js kendi hedefini seçtiyse ona dokunma
  if (S?.dalga && !p.Dead && uz(p.Pos, S.y) < 34) {
    const t = this.FindMonster(p.Target), k = S.faz === "acik" ? S.m : t && !t.Dead && S.dus.includes(t) ? t : canli(S.dus).sort((a, b) => uz(a.Pos, p.Pos) - uz(b.Pos, p.Pos))[0];
    if (k && !k.Dead) p.$oncelik = k.Id;
  }
  eski(p);
});

/* ================================================================ Ekran */
const YAZI = {
  basla: () => ["Ortak Yarık", "İki krallık omuz omuza. Çıkanları yen, açılınca yarığa vur"],
  dalga: (n) => [`${n}. dalga`, n === 1 ? "Yarıktan çıkanları yen" : "Kızıl halkadan çık, çıkanları yen"],
  acik: () => ["Yarık savunmasız!", "Bütün gücünle vur"],
  bitti: () => ["Yarık kapandı!", "Ödülün çantanda"],
  kapandi: () => ["Yarık kendiliğinden kapandı", "Yarım saat sonra yeniden açılır"],
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "oyk") return eski(o);
  this.hud.Banner(...YAZI[o.S](o.N), o.S === "dalga" ? 2.2 : 3.4);
  this.sound.Play(o.S === "bitti" ? "levelup" : o.S === "acik" ? "quest" : "horn", 0.75, 0, o.S === "dalga" ? 0.8 : 1);
  this.fx.Column(this.fx.Ground(V(o.X, o.Z)), o.S === "bitti" ? new U.Color(1, 0.85, 0.45) : new U.Color(0.62, 0.36, 1));
});
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  if (E.GameSettings.Quality === 0 || U.Time.time < (this.$oyAura ?? 0)) return;
  this.$oyAura = U.Time.time + 0.08;
  const d = diyar(this.session.SelfPos);
  if (!d?.dunya) return;
  const v = this.Views.a.find((v) => v.Snap.Kind === 1 && v.Snap.Anim !== 7 && this.session.Data.Monsters.a[v.Snap.Def].Id === "oy_yarik");
  if (!v) return;
  const x = -v.Pos.X, z = v.Pos.Z, y = FX.yuk(x, z), a = Math.random() * 6.28, r = FX.ara(1, 3.4), acik = this.session.World?.$oy?.faz === "acik", c = acik ? [1, 0.8, 0.45] : [0.66, 0.4, 1];
  FX.zerre(FX.S.isilti, x + Math.cos(a) * r, y + FX.ara(0.2, 5), z + Math.sin(a) * r, { ...FX.renkli(c, 1.1), vx: -Math.sin(a) * 1.6, vz: Math.cos(a) * 1.6, vy: 0.8, om: 1.4, b0: 0.2, b1: 0.04, gi: 0.2, ci: 0.4 });
  if (Math.random() < 0.09) FX.simsek(x + Math.cos(a) * r, y, z + Math.sin(a) * r, FX.ara(2.4, 5), c, 0.2, 0, 1);
});
/** Oyuncunun yarığı: bölge, saat, kapatıldı mı */
export const oyDurum = (c) => { const d = oyBolge(c), z = oyZaman(); return d && { d, z, bitti: kapatti(c, z), yer: yer(d) }; };
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const o = oyDurum(s.Self), acik = !!o && o.z.acik && !o.bitti && diyar(s.SelfPos) === o.d && !this.$sinama;
  if (!this.$oyIsaret) {
    if (!acik) return;
    this.$oyIsaret = Object.assign(document.createElement("i"), { className: "oy-isaret" });
    this.mapImage.el.parentElement.append(this.$oyIsaret);
  }
  const i = this.$oyIsaret;
  if (i.$a !== acik) (i.$a = acik), (i.style.display = acik ? "" : "none");
  if (!acik) return;
  const k = 1.35, x = (o.yer.X - s.SelfPos.X) * k, y = -(o.yer.Z - s.SelfPos.Z) * k, u = Math.hypot(x, y), n = u > 36 ? 36 / u : 1;
  i.style.transform = `translate(${(44 + x * n - 7).toFixed(1)}px, ${(44 + y * n - 7).toFixed(1)}px)`;
});
/* Açılınca seviyesi yetene haber ver */
let son = -1;
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const z = oyZaman();
  if (!z.acik || son === z.no) return;
  const ilk = son === -1, o = oyDurum(s.Self);
  son = z.no;
  if (o && !o.bitti && !this.$sinama && (!ilk || z.kalan > ACIK - 240)) this.Toast(`${o.d.ad}'nda yarık açıldı, iki krallık orada toplanıyor`.replace("Sınır'nda", "Sınır'da").replace("Krallık'nda", "Krallık'ta").replace("Tapınak'nda", "Tapınak'ta"), true);
});
E.GameRoot.prototype.$yarigaGit = function () {
  const s = this.Session, o = s && oyDurum(s.Self);
  if (!o || !s.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: U.Time.unscaledTime, sonYer: null, is: () => this.$yarigaGit(), patron: "oy_yarik" });
  const h = V(o.yer.X, o.yer.Z - 9);
  this.WalkTo(h, null);
  if (takip.yol) return;
  this.routeAct = "patron";
  if (this.route == null && uz(h, s.SelfPos) < 5) this.Arrive("patron");
};
const satir = (o) => (o.bitti ? `Kapattın · ${sureYaz(o.z.acik ? o.z.kalan + DEVIR - ACIK : o.z.kalan)} sonra yeniden` : o.z.acik ? `${o.d.ad} · kapanışa ${sureYaz(o.z.kalan)}` : `${o.d.ad} · ${sureYaz(o.z.kalan)} sonra açılır`);
MENU_SAAT.push(function () {
  const o = oyDurum(this.s.Self);
  if (o) this.Satir("gok_tasi", "Ortak Yarık", satir(o), o.z.acik && !o.bitti ? Btn("Git", "btn small primary", () => oyun().$yarigaGit()) : null);
});
(window.eldoria.$haritaEk ??= []).push((n, c) => {
  const o = oyDurum(c);
  return !o || o.d.id !== n.id || o.bitti || !o.z.acik ? null : ["Ortak Yarık açık", `kapanışa ${sureYaz(o.z.kalan)}`, () => oyun().$yarigaGit()];
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.oy-isaret { position: absolute; left: 0; top: 0; width: 14px; height: 14px; z-index: 3; pointer-events: none; background: #b98bff; filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 5px rgba(150,80,255,.9)); clip-path: polygon(50% 0, 70% 40%, 60% 50%, 72% 100%, 34% 56%, 44% 46%, 30% 14%); }
` }));
