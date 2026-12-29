// ELDORIA 2.3.0: bölge hâkimiyeti. Altı bölgede birer sancak karakolu; dört saatte bir mücadele yeniden başlar.
//   Sancağı elinde tutan krallık: bölgeye özel görev, kaynak toplama, krallık puanı, bölge kostümü ve lonca prestiji alır.
//   Kayıt: Ek.bh = { d: devir, a: [aldıkların, savundukların] (bit), b: [birikmiş kaynak (saat) x6], k: [son sayım (sn) x6], q: [gün, av x6, alınan (bit)], n: [itibar x6] }
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, tam, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, MENU_SAAT, sureYaz, simdi } from "./yasam.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { KRALLIK } from "./krallik.js";
import { kadro, hal } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { takip } from "./takip.js";
import { el, sayi, kar, gunNo } from "./cuzdan.js";
import "./zindan_akil.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
export const DEVIR = 14400;
export const devirNo = () => Math.floor(simdi() / DEVIR);
const TARAF = ["", "ice", "shadow"], AV = 30, ITIBAR = 8, EN_COK = 12;
/* kaynak: [eşya, saatte kaç] */
const BOLGE = [
  { yer: [20, 38], kaynak: ["dark_ore", 3], ek: "Geliştirme Taşı ocağı" }, // sınır boyu: kendi krallığının kuzeyi ya da vadisi
  { id: "yayla", yer: [20, 38], kaynak: ["boar_hide", 4], ek: "Pul ve deri ocağı" },
  { id: "col", yer: [-18, 38], kaynak: ["kadim_toz", 0.5], ek: "Tapınak hazinesi" },
  { id: "batak", yer: [0, -29], kaynak: ["beceri_kitabi", 0.25], ek: "Unutulmuş kitaplık" },
  { id: "kor", yer: [0, -26], kaynak: ["kadim_toz", 1], ek: "Sınır taşları" },
  { id: "gok", yer: [0, -29], kaynak: ["efsane_parcasi", 0.25], ek: "Mühür kırıkları" },
];
const SINIR_BOYU = ["", "ayaz", "gunes"];
export const bolgeId = (f, i) => (i ? BOLGE[i].id : SINIR_BOYU[f]);
const D_ = (id) => DIYARLAR.find((d) => d.id === id);
const sancakYeri = (id, i) => { const d = D_(id), [x, z] = d.b ? [27, 58] : BOLGE[i].yer; return V(d.x + x, d.z + z); };

/* ================================================================ Veri */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const s = (id, name, model, scale) => ({ id, name, model, level: 30, hp: 5000, atk: 0, def: 10, xp: 0, gold: [0, 0], speed: 0, aggro: 0, leash: 9, behavior: "pet", range: 1, interval: 9, windup: 1, radius: 1.3, respawn: 1e9, scale, boss: false, drops: [] });
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), s("hk_sancak", "Boş Sancak", "sancak_diregi", 1), s("hk_sancak_1", "Valtheria Sancağı", "banner_ice", 1.5), s("hk_sancak_2", "Drakonia Sancağı", "banner_shadow", 1.5)]);
};

/* ================================================================ Kayıt ve durum */
const bos = () => ({ d: devirNo(), a: [0, 0], b: Array(6).fill(0), k: Array(6).fill(Math.floor(simdi())), q: [gunNo(), 0, 0, 0, 0, 0, 0, 0], n: Array(6).fill(0) });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).bh, d = (a, n, t) => Array.from({ length: n }, (_, i) => Math.max(0, Math.min(t, +a?.[i] || 0)));
    if (o) c.Ek.bh = { d: tam(o.d, 0, 1e7), a: d(o.a, 2, 63).map(Math.trunc), b: d(o.b, 6, EN_COK), k: d(o.k, 6, 4e9).map(Math.trunc), q: d(o.q, 8, 1e6).map(Math.trunc), n: d(o.n, 6, 1e5).map(Math.trunc) };
  } catch {}
  return c;
});
/** Kimse dokunmasa bu devirde bölge kimde olurdu */
const kendi = (f, i, devir) => { const z = kar(devir * 131 + i * 17 + 5); return i ? (z < 0.5 ? 1 : 2) : z < 0.62 ? f : 3 - f; };
const sahip_ = (c, b, i) => ((b.a[0] >> i) & 1 ? c.Faction.Index : kendi(c.Faction.Index, i, b.d));
export const bolgeDurum = (c) => {
  const b = (c.Ek.bh ??= bos()), n = simdi(), f = c.Faction.Index;
  const say = (son) => { for (let i = 0; i < 6; i++) { if (sahip_(c, b, i) === f && acik(c, i)) b.b[i] = Math.min(EN_COK, b.b[i] + (Math.max(0, son - b.k[i]) / 3600) * (window.eldoria.$tahtBizde?.(c) ? 1.5 : 1)); b.k[i] = Math.floor(son); } };
  if (b.d !== devirNo()) {
    say(Math.min(n, (b.d + 1) * DEVIR)); // eski devrin sonuna kadar biriken
    b.d = devirNo();
    b.a = [0, 0];
    b.k = b.k.map(() => Math.max(b.d * DEVIR, 0));
  }
  if (b.q[0] !== gunNo()) b.q = [gunNo(), 0, 0, 0, 0, 0, 0, 0];
  say(n);
  return b;
};
const acik = (c, i) => c.Level >= D_(bolgeId(c.Faction.Index, i)).ac;
export const bolgeSahibi = (c, i) => sahip_(c, bolgeDurum(c), i);
export const itibar = (c, i) => c.Ek.bh?.n[i] ?? 0;
const kacDk = () => (devirNo() + 1) * DEVIR - simdi();
const birikmis = (b, i) => Math.floor(b.b[i] * BOLGE[i].kaynak[1] + 1e-6);

/* ================================================================ Dünyada: karakol, askerler, sancak */
const nerede = (c, p) => { const d = diyar(p); if (!d || d.ek) return -1; for (let i = 0; i < 6; i++) if (bolgeId(c.Faction.Index, i) === d.id) return i; return -1; };
const kaldir = (w, l) => { for (const id of l) { const m = w.FindMonster(id); if (m) m.ExpireAt = 0, (m.$blgSil = true); } };
W.BlgKur = function (p, i) {
  const c = p.C, f = p.Side, id = bolgeId(f, i), d = D_(id), y = sancakYeri(id, i), b = bolgeDurum(c), s = sahip_(c, b, i), biz = s === f;
  const asil = this.Data.Monster("hk_sancak_" + s), q = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, { Faction: s });
  const t = this.AddMonster(q, Object.assign(new E.SpawnGroup(), { MonsterId: asil.Id, Center: y, Radius: 0.1, Count: 1 }));
  this.PlaceMonster(t);
  t.Pos = y.$c();
  t.Yaw = 180;
  t.$sabit = t.$kilit = t.$blg = true;
  t.ExpireAt = 1e12;
  const h = (p.$blg = { i, id, sahip: s, sancak: t.Id, l: [], kimler: new Set([p.Id]), nokta: [], kalan: new Set(), y, faz: biz ? "bizim" : "dusman", bas: this.Time });
  const sv = Math.max(d.sv[0], Math.min(d.sv[1], c.Level)), n = uyelik(c).length;
  const aday = (g) => kadro(this.Data).filter((o) => o.f === g && !uyelik(c).includes(o.no) && !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead)).sort((a, z) => Math.abs(hal(a).sv - sv) - Math.abs(hal(z).sv - sv));
  h.asker = (g, adet, uzak, o = {}) => {
    const l = aday(g).slice(0, 14);
    for (let k = 0; k < adet && l.length; k++) {
      const kim = l.splice(this.rng.Int(0, l.length - 1), 1)[0], a = ((k / adet) * 360 + this.rng.Range(0, 40)) * (Math.PI / 180), yer = this.Zone.Resolve(V(y.X + Math.sin(a) * uzak, y.Z + Math.cos(a) * uzak), 0.5), bas = o.komutan && !k;
      const m = this.ErKoy(kim, { yer, taraf: g, sv, ev: o.ev ?? yer, gor: o.gor ?? 13, can: (bas ? 2.1 : 0.85) * (1 + 0.16 * n), vur: bas ? 0.85 : 0.6, xp: Math.round((20 + sv * 9) * (bas ? 2.4 : 1)), boy: bas ? 1.16 : 1 });
      m.$blg = true;
      m.ExpireAt = 1e12;
      h.l.push(m.Id);
      if (g !== f) h.kalan.add(m.Id);
    }
  };
  if (biz) h.asker(f, 3, 4.6, { gor: 16 });
  else h.asker(s, 5, 5.2, { komutan: true });
  this.Emit(olay({ T: "hkm", S: "geldi", N: i, Flag: s, X: y.X, Z: y.Z, OnlyFor: p.Id }));
};
W.BlgBirak = function (p) {
  const h = p.$blg;
  if (!h) return;
  kaldir(this, [...h.l, h.sancak]);
  p.$blg = null;
};
W.BlgOdul = function (p, i, savun) {
  const c = p.C, b = bolgeDurum(c), L = c.Level;
  b.n[i]++;
  this.Odullendir(p, { altin: Math.round((savun ? 160 : 260) + L * (savun ? 20 : 34)), xp: Math.round(xpTaban(L) * (savun ? 0.022 : 0.035)), seref: savun ? 30 : 50, esya: [["dark_ore", savun ? 3 : 5], ...(savun ? [] : [["kadim_toz", 1]])] });
  this.LoncaKazan?.(p, savun ? 25 : 45);
  this.LoncaPrestij?.(p, savun ? 6 : 12);
  this.QuestProgress(p, "bolge", bolgeId(p.Side, i));
};
W.BlgAdim = function (p) {
  const c = p.C, i = p.Dead ? (p.$blg ? p.$blg.i : -1) : nerede(c, p.Pos), h = p.$blg;
  if (h && (h.i !== i || uz(p.Pos, h.y) > 78 || h.sahip !== sahip_(c, bolgeDurum(c), h.i))) return this.BlgBirak(p); // uzaklaştı ya da devir döndü
  if (!h) {
    if (i >= 0 && acik(c, i) && uz(p.Pos, sancakYeri(bolgeId(p.Side, i), i)) < 62 && !this.sinama) this.BlgKur(p, i);
    return;
  }
  this.NoktaAdim(h, [p]);
  const canli = [...h.kalan].filter((id) => { const m = this.FindMonster(id); return m && !m.Dead; }).length, yakin = uz(p.Pos, h.y) < 13 && !p.Dead;
  if (h.faz === "dusman" && !canli) {
    h.faz = "al";
    this.NoktaKoy(h, { x: h.y.X, z: h.y.Z, R: 4.8, sure: 6, tur: 0, bitince: () => {
      const b = bolgeDurum(c);
      b.a[0] |= 1 << h.i;
      b.a[1] |= 1 << h.i;
      b.k[h.i] = Math.floor(simdi());
      this.BlgOdul(p, h.i, false);
      this.Emit(olay({ T: "hkm", S: "alindi", N: h.i, Flag: p.Side, X: h.y.X, Z: h.y.Z, OnlyFor: p.Id }));
      this.BlgBirak(p);
      p.Touch();
    } });
    this.Uyar(h, "Sancağın dibinde dur, bölge bizim olsun!", 5, 1);
  } else if (h.faz === "bizim" && yakin && !((bolgeDurum(c).a[1] >> h.i) & 1)) {
    h.at ??= this.Time + 5;
    if (this.Time < h.at) return;
    h.faz = "savun";
    h.asker(3 - p.Side, 5, 24, { ev: h.y.$c(), gor: 30, komutan: true });
    this.Uyar(h, "Karakola saldırıyorlar, sancağı koru!", 4.5);
  } else if (h.faz === "savun" && !canli) {
    h.faz = "bitti";
    bolgeDurum(c).a[1] |= 1 << h.i;
    this.BlgOdul(p, h.i, true);
    this.Emit(olay({ T: "hkm", S: "savunuldu", N: h.i, Flag: p.Side, X: h.y.X, Z: h.y.Z, OnlyFor: p.Id }));
    p.Touch();
  }
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 5 === 0 && (p.$blg || this.Tick % 20 === 5)) this.BlgAdim(p);
});
/* OTO karakolda önce askerleri indirir, sonra sancağın halkasına girer. Uzakta avlanan karakola çekilmez; iş bitince OTO kendi av yerine döner (yanki.js) */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const h = p.$blg;
  if (!h || this.sinama || p.Dead || p.$patron || p.$oncelik || !["dusman", "savun", "al"].includes(h.faz) || uz(p.Pos, h.y) > (h.$kat ? 46 : 22)) return eski(p);
  h.$kat = true;
  p.$olayAt = this.Time;
  p.AutoAnchor = h.y.$c();
  if (h.faz === "al") {
    if (uz(p.Pos, h.y) < 2.6) return;
    E.World.ClearIntent(p);
    p.AutoMove = true;
    return void this.WalkTo(p, h.y, p.Speed, 0.42, 2);
  }
  let n = this.Target(p, p.Target);
  if (!(n instanceof E.Monster) || !h.kalan.has(n.Id)) n = this.NearestMonster(p.Pos, 8, (m) => m.Target === p.Id && this.CanHit(p, m)) ?? this.NearestMonster(p.Pos, 60, (m) => h.kalan.has(m.Id) && this.CanHit(p, m));
  if (!n) return eski(p);
  if (p.Hp < p.MaxHp * 0.45 && this.Time >= p.PotionReady) { const i = p.C.Bag.findIndex((x) => x?.Def.Heal > 0); if (i >= 0) this.UseItem(p, i, null); }
  p.Target = n.Id;
  if (p.IntentSkill < 0 && this.AutoSkill(p, n)) return;
  if (p.IntentTarget !== n.Id || this.Time > p.IntentUntil - 1) (p.IntentTarget = n.Id), (p.IntentSkill = -1), (p.IntentUntil = this.Time + 4);
});
yontem(E.World, "Step", function (eski) {
  eski();
  if (this.Tick % 20 === 13) this.monsters.RemoveAll((m) => { if (!m.$blgSil || m.$er) return false; this.monsterById.Remove(m.Id); return true; });
});
/* Bölge görevi ve bölgede %5 deneyim */
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  if (tip !== "kill" || p.C.Level < 15) return;
  const i = nerede(p.C, p.Pos);
  if (i < 0 || bolgeSahibi(p.C, i) !== p.Side) return;
  const q = bolgeDurum(p.C).q;
  if (q[i + 1] < AV && ++q[i + 1] === AV) this.Toast(p, `${D_(bolgeId(p.Side, i)).ad} görevi tamam`, 1);
});
yontem(E.World, "GainXp", function (eski, p, n) {
  const i = p.C.Level >= 15 ? nerede(p.C, p.Pos) : -1;
  eski(p, i >= 0 && bolgeSahibi(p.C, i) === p.Side ? Math.round(n * 1.05) : n);
});
/** N: bölge. S "kaynak": birikeni topla, "gorev": bölge görevinin ödülü */
KOMUT.hkm = function (p, k) {
  const c = p.C, i = k.N, b = bolgeDurum(c);
  if (!(i >= 0 && i < 6)) return;
  if (k.S === "kaynak") {
    const n = birikmis(b, i), [id, hiz] = BOLGE[i].kaynak;
    if (n < 1) return;
    if (!c.CanAdd(this.Data.Item(id), n)) return this.Fail(p, "Çantanda yer aç.");
    b.b[i] -= n / hiz;
    this.Ver(p, id, n);
  } else if (k.S === "gorev") {
    if (b.q[i + 1] < AV || (b.q[7] >> i) & 1) return;
    b.q[7] |= 1 << i;
    b.n[i]++;
    this.Odullendir(p, { altin: Math.round(200 + c.Level * 26), xp: Math.round(xpTaban(c.Level) * 0.03), seref: 40, esya: [["kadim_toz", 2], ["dark_ore", 4]] });
    this.LoncaKazan?.(p, 25);
  }
  p.Touch();
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "hkm");

/* ================================================================ Görünüm */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "hkm") return eski(o);
  const s = this.session, d = D_(bolgeId(s.Self.Faction.Index, o.N)), k = KRALLIK[TARAF[o.Flag]].ad, y = this.fx.Ground(V(o.X, o.Z));
  if (o.S === "geldi") return void this.hud.Toast(o.Flag === s.Self.Faction.Index ? `${d.ad} karakolu bizim elimizde` : `${d.ad} karakolu ${k} elinde, askerleri yen`, o.Flag === s.Self.Faction.Index);
  this.fx.Column(y, o.Flag === 1 ? new U.Color(0.45, 0.7, 1) : new U.Color(0.75, 0.45, 1));
  this.fx.Sparks(new U.Vector3(y.x, y.y + 2, y.z), new U.Color(1, 0.8, 0.4), 34, 5);
  this.hud.Banner(d.ad, o.S === "alindi" ? `Sancağı ${k} dikti` : "Karakol dayandı", 3.4);
  this.sound.Play("levelup", 0.9, 0, 0.85);
});

/* ================================================================ Pencere */
const GR = E.GameRoot.prototype;
GR.$hakimiyetGit = function (i) {
  const s = this.Session;
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: U.Time.unscaledTime, sonYer: null, is: () => this.$hakimiyetGit(i) });
  this.WalkTo(sancakYeri(bolgeId(s.Self.Faction.Index, i), i), null);
};
export const hakimOzet = (c) => { const f = c.Faction.Index; let n = 0; for (let i = 0; i < 6; i++) if (bolgeSahibi(c, i) === f) n++; return n; };
const toplanir = (c) => { const b = bolgeDurum(c); for (let i = 0; i < 6; i++) if (acik(c, i) && (birikmis(b, i) > 0 || (b.q[i + 1] >= AV && !((b.q[7] >> i) & 1)))) return true; return false; };
PENCERE.hakimiyet = function () {
  const c = this.s.Self, D = this.s.Data, B = this.body.el, f = c.Faction.Index, b = bolgeDurum(c);
  this.title.text = "Bölge hâkimiyeti";
  this.note.text = `${hakimOzet(c)}/6 bizde`;
  B.append(el("div", "hm-sure", el("span", "", "Mücadele yeniden başlar"), el("b", "", sureYaz(Math.round(kacDk())))));
  if (window.eldoria.$tahtBizde?.(c)) this.body.Add(Text("Kırık Taht loncanda: bölge kaynakları yarı katı fazla birikiyor.", "text gold"));
  for (let i = 0; i < 6; i++) {
    const id = bolgeId(f, i), d = D_(id), s = sahip_(c, b, i), biz = s === f, a = acik(c, i), n = birikmis(b, i), [esya] = BOLGE[i].kaynak, m = D.Item(esya), qn = Math.min(AV, b.q[i + 1]), qa = (b.q[7] >> i) & 1;
    const k = el("div", `hm-kart ${TARAF[s]}${a ? "" : " kapali"}`, el("div", "hm-bas", el("i", "sc-arma " + TARAF[s]), el("div", "", el("b", "", d.ad), el("span", "", a ? `${KRALLIK[TARAF[s]].ad} elinde · Sv ${d.sv.join("–")}` : `${d.ac}. seviyede açılır`)), a ? Btn(biz ? "Git" : "Ele geçir", "btn small" + (biz ? "" : " primary"), () => oyun().$hakimiyetGit(i)).el : ""));
    if (a) {
      const t = Btn(n ? "Topla" : "Birikiyor", "btn small" + (n ? " primary" : ""), () => this.s.Request("hkm", 0, i, "kaynak"));
      t.SetEnabled(n > 0);
      const g = Btn(qa ? "Alındı" : "Al", "btn small" + (qn >= AV && !qa ? " primary" : ""), () => this.s.Request("hkm", 0, i, "gorev"));
      g.SetEnabled(qn >= AV && !qa);
      k.append(
        el("div", "hm-satir", Icon(m.Icon, "hm-ikon").el, el("span", "", `${m.Name}${n ? ` ×${n}` : ""}`, el("small", "", biz ? `Saatte ${BOLGE[i].kaynak[1].toLocaleString("tr-TR")}` : "Bölge bizde değilken durur")), t.el),
        el("div", "hm-satir", Icon("scroll", "hm-ikon").el, el("span", "", `Bölgede ${AV} yaratık avla`, el("small", "", biz || qn >= AV ? `${qn}/${AV} · 40 madalya, 2 Kadim Kristal` : "Bölge bizdeyken ilerler")), g.el),
        el("div", "hm-itibar", el("span", "", `İtibar ${Math.min(ITIBAR, b.n[i])}/${ITIBAR}`), el("i", "bas-cubuk", Object.assign(el("u"), { style: `width:${Math.min(100, (b.n[i] / ITIBAR) * 100)}%` })), el("span", "", b.n[i] >= ITIBAR ? "Kostümün açık" : "bölge kostümü")),
      );
    }
    B.append(k);
  }
  this.body.Add(Text("Karakolu almak için askerleri yen, sonra sancağın dibinde dur. Elimizdeki bölgede deneyimin %5 artar. Her fetih loncana prestij kazandırır. Askerler yapay zekâ oyunculardır.", "text muted"));
  this.foot.Add(Btn("Kırık Taht", "btn", () => this.Go("taht")));
  this.foot.Add(Btn("Harita", "btn", () => this.Go("map")));
};
MENU_EK.push(["hakimiyet", "Hâkimiyet", "hakimiyet", (c) => c.Level >= 15 && toplanir(c)]);
/* Dünya haritasında bölgelerin kimde olduğu */
yontem(E.Panels, "Map", function (eski, ...a) {
  eski(...a);
  const c = this.s.Self, f = c.Faction.Index;
  for (let i = 0; i < 6; i++) {
    const id = bolgeId(f, i), n = this.body.el.querySelector(`.dh-nokta[data-id="${id}"]`);
    if (n) n.append(el("u", "hm-rozet " + TARAF[bolgeSahibi(c, i)]));
  }
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.hm-sure { display: flex; justify-content: space-between; align-items: center; padding: 6px 11px; margin: 0 0 8px; background: #171115; box-shadow: inset 0 0 0 1px #4a3524; font-size: 13px; color: #cbb99c; }
.hm-sure b { font: 15px/1 'AlegreyaSans-ExtraBold'; color: #ffd778; }
.hm-kart { margin: 0 0 9px; padding: 8px 9px 7px; background: linear-gradient(180deg, #1b1418, #120d10); box-shadow: inset 0 0 0 1px #4a3524, inset 4px 0 0 #555; }
.hm-kart.ice { box-shadow: inset 0 0 0 1px #4a3524, inset 4px 0 0 #3f77c8; }
.hm-kart.shadow { box-shadow: inset 0 0 0 1px #4a3524, inset 4px 0 0 #8a4fd0; }
.hm-kart.kapali { opacity: .55; }
.hm-bas { display: flex; align-items: center; gap: 9px; }
.hm-bas > div:not(.btn) { flex: 1; min-width: 0; }
.hm-bas .sc-arma { width: 32px; height: 37px; flex: 0 0 32px; }
.hm-bas b { display: block; font: 16px/1.2 'Cinzel-Bold', serif; color: #ffe3ab; }
.hm-bas span { font-size: 12.5px; color: #b9a78c; }
.hm-satir { display: flex; align-items: center; gap: 8px; margin: 6px 0 0; padding: 4px 6px; background: #0d090c88; }
.hm-satir > span { flex: 1; font-size: 13.5px; line-height: 1.2; color: #ecdcbd; }
.hm-satir .btn { margin: 0 0 0 4px; }
.hm-satir small { display: block; font-size: 12px; color: #9c8a72; }
.hm-ikon { width: 30px; height: 30px; flex: 0 0 30px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.hm-itibar { display: flex; align-items: center; gap: 8px; margin: 7px 2px 0; font-size: 12px; color: #a08c70; }
.hm-itibar .bas-cubuk { flex: 1; margin: 0; }
.hm-itibar u { display: block; height: 100%; background: linear-gradient(90deg, #7a5b2a, #f0c45a); }
.dh-nokta .hm-rozet { position: absolute; right: -9px; top: -8px; width: 13px; height: 15px; clip-path: polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%); background: #777; }
.dh-nokta .hm-rozet.ice { background: linear-gradient(180deg, #8fc0ff, #2f5fae); }
.dh-nokta .hm-rozet.shadow { background: linear-gradient(180deg, #cfa0ff, #6a35ae); }` }));
