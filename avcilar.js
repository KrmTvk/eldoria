// ELDORIA 1.19.0: diyarlarda avlanan yapay zekâ oyuncular. Kendi sürülerini keser, yaralanır, dinlenir, başka sürüye geçerler;
// senin vurduğun ya da peşindeki yaratığa dokunmazlar.
import { yontem, sar, V, oyun } from "./yenilikler.js";
import { kadro, hal } from "./oyuncular.js";
import { diyar } from "./diyar.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const sayi = () => [2, 3, 4][window.eldoria.ayar?.halk ?? 1];
const CIK = 84;

/* ---------- Kim nerede avlanıyor ---------- */
const suruler = (w, p) => {
  const d = diyar(p.Pos);
  if (d?.ek) return [];
  return w.Zone.Spawns.a.filter((g) => {
    const m = w.Data.Monster(g.MonsterId), u = uz(g.Center, p.Pos);
    return m && !m.Boss && m.Faction < 0 && g.Count > 1 && u > 19 && u < 62 && diyar(g.Center) === d && !w.Zone.InSafeZone(g.Center);
  });
};
const bosSuru = (w, p, haric) => {
  const l = suruler(w, p).filter((g) => g !== haric && !p.$avcilar.some((i) => { const m = w.FindMonster(i); return m && uz(m.$er.ev, g.Center) < 11; }));
  return l.length ? l[w.rng.Int(0, l.length - 1)] : null;
};
W.AvciTut = function (p) {
  const l = (p.$avcilar = (p.$avcilar ?? []).filter((i) => {
    const m = this.FindMonster(i);
    if (!m || m.Dead) return false;
    if (uz(m.Pos, p.Pos) < CIK && !this.sinama && !p.$gok) return true;
    m.ExpireAt = 0;
    return false;
  }));
  if (this.sinama || p.$gok || p.Dead || this.Zone.InSafeZone(p.Pos) || l.length >= sayi() || this.Time < (p.$avciAt ?? 6)) return;
  p.$avciAt = this.Time + 2.5;
  const g = bosSuru(this, p, null);
  if (!g) return;
  const sv = this.Data.Monster(g.MonsterId).Level, grup = uyelik(p.C);
  const aday = kadro(this.Data)
    .filter((o) => o.f === p.Side && !grup.includes(o.no) && !this.monsters.a.some((x) => x.$er?.o === o))
    .map((o) => [o, Math.abs(hal(o).sv - sv - 1) - (hal(o).sv > sv ? 2 : 0)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 4);
  if (!aday.length) return;
  const o = aday[this.rng.Int(0, aday.length - 1)][0];
  const m = this.ErKoy(o, { yer: this.Zone.Resolve(V(g.Center.X + this.rng.Range(-3, 3), g.Center.Z + this.rng.Range(-3, 3)), 0.45), taraf: p.Side, sv: Math.max(sv - 1, hal(o).sv), ev: g.Center.$c(), gor: Math.max(9, g.Radius + 4), yaw: this.rng.Range(0, 360) });
  m.$er.avci = { p: p.Id, g, bos: 0, degis: this.Time + this.rng.Range(70, 160) };
  l.push(m.Id);
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 16 === 5) this.AvciTut(p);
});

/* ---------- Avcının aklı ---------- */
const sahipli = (w, i, a) => {
  if (i.$kapis && i.$kapis !== a.Id) return true;
  for (const p of w.players.Values) if (i.Target === p.Id || p.Target === i.Id || p.IntentTarget === i.Id || uz(i.Pos, p.Pos) < 9 || i.Threat.ContainsKey(p.Id)) return true;
  return false;
};
yontem(E.World, "ErHedef", function (eski, m, l) {
  const a = m.$er.avci;
  if (!a) return eski(m, l);
  if (m.Hp < m.MaxHp * 0.35 && !m.$kapisan) return null; // soluklan
  const simdiki = m.Target && this.FindMonster(m.Target);
  if (simdiki && !simdiki.Dead && simdiki.State !== 5 && !sahipli(this, simdiki, m) && uz(simdiki.Pos, m.$er.ev) < 20) return simdiki;
  let en = null, u = m.$er.gor + 3;
  for (const i of this.monsters.a) {
    if (i.Dead || i.$er || i.State === 5 || i.Sinama || i.Def.Boss || i.Def.Faction >= 0 || i.Def.Atk <= 0 || uz(i.Pos, m.$er.ev) > m.$er.gor || sahipli(this, i, m)) continue;
    const k = uz(i.Pos, m.Pos);
    if (k < u) (u = k), (en = i);
  }
  if (en) a.bos = 0;
  else if (!a.bos) a.bos = this.Time;
  /* Sürü bitince ya da sıkılınca başka yere gider */
  const p = this.FindPlayer(a.p);
  if (p && ((a.bos && this.Time > a.bos + 7) || this.Time > a.degis)) {
    const g = bosSuru(this, p, a.g);
    a.degis = this.Time + this.rng.Range(70, 160);
    a.bos = 0;
    if (g) (a.g = g), (m.$er.ev = g.Center.$c()), (m.$er.gor = Math.max(9, g.Radius + 4));
  }
  return en;
});
/* Vuruşu yaratığın canına göredir: her sürüyü makul bir sürede keser. Yaratık da ona döner */
yontem(E.World, "ErYara", function (eski, h, m, guc) {
  if (!m.$er?.avci || h.$er) return eski(h, m, guc);
  if (h.Dead) return;
  const n = Math.min(h.Hp, Math.max(1, Math.round(h.MaxHp * 0.085 * guc * this.rng.Range(0.8, 1.2))));
  h.Hp -= n;
  if (!h.Target) h.$kapis = m.Id;
  m.$kapisan = true;
  this.Emit(Object.assign(new E.GameEvent(), { T: "dmg", Src: m.Id, Dst: h.Id, N: n, Flag: 2, X: h.Pos.X, Z: h.Pos.Z }));
  if (h.Hp <= 0) (h.$kapis = 0), (m.$kapisan = false), this.KillMonster(h);
});
yontem(E.World, "StepMonster", function (eski, t) {
  if (!t.$kapis) return eski(t);
  const a = this.FindMonster(t.$kapis);
  if (t.Dead || t.State === 6 || t.Target || !a || a.Dead || uz(a.Pos, t.Pos) > 15) {
    t.$kapis = 0;
    if (a) a.$kapisan = false;
    return eski(t);
  }
  this.StepStatuses(t);
  if (t.Dead) return;
  if (t.Has(0)) return void (t.Anim = 6);
  const u = uz(a.Pos, t.Pos), r = Math.min(t.Def.Range, 2.6) + 0.5, n = this.Time;
  if (t.$isir && n >= t.$isir) {
    t.$isir = 0;
    if (u < r + 1.3) this.ErYara(a, t, 0.8);
  }
  if (u > r) {
    if (n >= t.AnimUntil) (t.Anim = 1), this.WalkTo(t, a.Pos, t.Def.Speed * 0.9, t.Def.Radius, r * 0.8);
    return;
  }
  t.Yaw = E.Vec2.op_Subtraction(a.Pos, t.Pos).Yaw;
  if (n < t.NextAttack) return void (n >= t.AnimUntil && (t.Anim = 0));
  t.NextAttack = n + t.Def.Interval * this.rng.Range(1, 1.4);
  t.$isir = n + 0.42;
  t.Play(2, n + 0.75);
});
/* Uyuyan yaratık avcıya da uyanır */
yontem(E.World, "WakeMonsters", function (eski) {
  eski();
  for (const m of this.monsters.a) {
    if (!m.$er?.avci) continue;
    for (const i of this.monsters.a) if (!i.Awake && uz(i.Pos, m.Pos) < 18) i.Awake = true;
  }
});
/* Avcının iyileştirdiği ya da vurduğu sayılar ekranı doldurmasın: uzaktakilerin sayısı yazılmaz */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "dmg" && o.Flag === 2) {
    const w = oyun()?.Session?.World, m = w?.FindMonster?.(o.Src);
    if (m && (m.$er?.avci || m.$kapis)) return;
  }
  eski(o);
});
