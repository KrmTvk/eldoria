// ELDORIA 3.3.0: nadir yaratıklar. Her türün rengi, iriliği ve gücüyle ayrılan bir nadiri var.
//   Ortak bölgelerde yarım saatte bir, adı bilinen bir nadir belirir: saati ve yeri herkes için aynıdır. Öteki sürülerin nadiri avlanırken seyrek çıkar.
//   Kayıt: Ek.nd = { y: { bölge: yenilen zaman dilimi }, n: yenilen nadir sayısı }
import { yontem, sar, V, olay, tam, kademe, yeniKademe, TOZ, Btn, oyun } from "./yenilikler.js";
import { MENU_SAAT, YUMURTA, simdi, sureYaz } from "./yasam.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { BOSSLAR } from "./dunya_boss.js";
import { takip } from "./takip.js";
import { kar } from "./cuzdan.js";
import { FX } from "./efekt.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const SURE = 1800, SANS = 0.012, EK = "nd_";

/* Ortak bölgelerin adı bilinen nadirleri: [ad, renk çarpanı] */
const ADLI = {
  ss_kurt: ["Boz Nefes", [1.75, 1.82, 1.95]], ss_bocek: ["Kehribar Kabuk", [2, 1.32, 0.4]], ss_trol: ["Köprü Yıkan", [0.46, 0.56, 0.78]],
  kk_yengec: ["İnci Kıskaç", [1.55, 1.55, 1.75]], kk_tazi: ["Kraliçenin Tazısı", [1.9, 1.5, 0.62]], kk_golem: ["Altın Damar", [1.8, 1.36, 0.55]],
  ev_akrep: ["Gece Kıskacı", [0.4, 0.34, 0.52]], ev_pars: ["Ak Pençe", [2, 2, 2.05]], ev_golem: ["Kara Kemik", [0.44, 0.4, 0.46]],
  km_akrep: ["Cam İğne", [0.62, 1.4, 1.6]], km_bocek: ["Güneş Kabuğu", [2.2, 1.62, 0.36]], km_cakal: ["Mezar Bekçisi", [1.9, 1.45, 0.55]],
  my_goz: ["Kapanmayan Göz", [2, 0.62, 0.52]], my_tazi: ["Gölgesiz", [1.85, 1.85, 2]], my_orumcek: ["Yıldız Dokuyan", [1.35, 1.25, 2.1]],
};
/* Ötekiler: yaratıklar rengiyle, savaşçılar geçmişiyle anılır */
const RENKLI = [["Ak", [1.85, 1.88, 1.95]], ["Kara", [0.4, 0.38, 0.46]], ["Al", [1.8, 0.52, 0.42]], ["Altın", [1.9, 1.42, 0.5]], ["Gök", [0.55, 0.95, 1.85]]];
const karma = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const INSAN = /^(scout|captain|skeleton|mage|archer|shaman|mumya|ejder_k|ejder_insan|hayalet|knight|warrior|morvax|gorath|noxar|kral|minotor)/, SAN = [["Yeminli", [1.45, 1.4, 1.2]], ["Kana Susamış", [1.6, 0.72, 0.64]], ["Adsız", [0.6, 0.6, 0.7]], ["Sürgün", [1.1, 1.3, 1.6]]];
const adla = (id, ad, model) => {
  if (ADLI[id]) return ADLI[id];
  if (INSAN.test(model)) { const [on, renk] = SAN[karma(id) % SAN.length]; return [`${on} ${ad}`, renk]; }
  const [on, renk] = RENKLI[karma(id) % RENKLI.length];
  return [/^(Kızıl|Kara|Ak|Altın|Boz|Gök|Al|Mavi|Gri|Yeşil|Beyaz|Kan|Buz|Sis) /.test(ad) ? "Yaşlı " + ad : `${on} ${ad}`, renk];
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const mon = JSON.parse(metin["Data/monsters"]), bul = new Map(mon.map((m) => [m.id, m]));
  for (const d of DIYARLAR)
    for (const [id, , , , , , , elit] of d.canavar) {
      const m = bul.get(id);
      if (!m) continue;
      const [name, tint] = adla(id, m.name, m.model), g = elit ? 3 : ADLI[id] ? 7 : 5.5;
      mon.push({ ...m, id: EK + id, name, tint, title: "Nadir", scale: +(m.scale * (ADLI[id] ? 1.42 : 1.26)).toFixed(2), hp: Math.round(m.hp * g), atk: Math.round(m.atk * (elit ? 1.1 : 1.2)), def: Math.round(m.def * 1.1), xp: Math.round(m.xp * (elit ? 3 : 8)), gold: m.gold.map((v) => v * (elit ? 3 : 9)), respawn: 1e9, aggro: 8, drops: [{ item: m.level >= 9 ? "dark_ore" : "ruin_stone", chance: 1, min: 3, max: 6 }, { item: TOZ, chance: 1, min: 1, max: 2 }, { item: YUMURTA, chance: 0.05, min: 1, max: 1 }] });
    }
  metin["Data/monsters"] = JSON.stringify(mon);
};
sar(E.GameData, "Load", (eski, oku) => {
  const v = eski(oku);
  for (const m of v.Monsters.a) if (m.Id.startsWith(EK)) m.Tur = 2;
  return v;
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).nd;
    if (o) c.Ek.nd = { y: Object.fromEntries(DIYARLAR.filter((d) => o.y?.[d.id]).map((d) => [d.id, tam(o.y[d.id], 0, 4e9)])), n: tam(o.n, 0, 1e6) };
  } catch {}
  return c;
});

/* ================================================================ Saat: hangi bölgede kim, nerede */
const ORTAK = DIYARLAR.filter((d) => d.dunya).sort((a, b) => a.ac - b.ac);
export const nadirZaman = (d) => {
  const b = ORTAK.indexOf(d), t = simdi() + b * 360, no = Math.floor(t / SURE), l = d.canavar.filter((m) => ADLI[m[0]]);
  const m = l[Math.floor(kar(no * 7 + b * 13) * l.length) % l.length], i = Math.floor(kar(no * 11 + b * 5 + 3) * d.plan.yer.length) % d.plan.yer.length, [x, z, r] = d.plan.yer[i], u = Math.hypot(x, z) || 1;
  return { no, kalan: SURE - (t % SURE), id: EK + m[0], ad: ADLI[m[0]][0], kamp: d.yerler?.[i] ?? d.ad, yer: V(d.x + x - (x / u) * (r + 4), d.z + z - (z / u) * (r + 4)) };
};
const yenildi = (c, d, z) => (c.Ek.nd?.y?.[d.id] ?? 0) >= z.no;
/** Oyuncunun seviyesine uygun bölgelerde şu an bekleyen nadirler */
export const nadirler = (c) => ORTAK.filter((d) => c.Level >= d.ac && c.Level <= d.sv[1] + 20).map((d) => ({ d, z: nadirZaman(d) })).filter(({ d, z }) => !yenildi(c, d, z));

/* ================================================================ Dünya */
W.NadirKoy = function (id, yer, bilgi) {
  const d = this.Data.Monster(id), y = this.Zone.Resolve(yer, 0.6);
  const m = this.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: id, Center: y, Radius: 0.6, Count: 1 }));
  this.PlaceMonster(m);
  m.$nd = bilgi;
  this.Emit(olay({ T: "smn", Src: m.Id, Dst: m.Id, X: m.Pos.X, Z: m.Pos.Z }));
  return m;
};
const at = (w, f) => w.monsters.RemoveAll((k) => { if (!k.$nd || !f(k)) return false; w.monsterById.Remove(k.Id); return true; });
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  if (this.Tick % 20 !== 11) return;
  at(this, (k) => (k.Dead ? this.Time >= k.StateUntil : k.$nd.bitis && this.Time > k.$nd.bitis && !k.Target));
  for (const x of (this.$ndSira ?? []).filter((x) => this.Time >= x.at)) this.NadirKoy(x.id, x.yer, { bitis: this.Time + 300 }), this.Emit(olay({ T: "ndr", S: x.id, X: x.yer.X, Z: x.yer.Z, OnlyFor: x.kim }));
  this.$ndSira = (this.$ndSira ?? []).filter((x) => this.Time < x.at);
  for (const p of this.players.Values) {
    const d = p.Dead ? null : diyar(p.Pos);
    if (!d?.dunya) continue;
    const z = nadirZaman(d), var_ = this.monsters.a.find((k) => k.$nd?.d === d.id && !k.Dead);
    if (var_ && var_.$nd.no !== z.no && !var_.Target) at(this, (k) => k === var_);
    if ((var_ && var_.$nd.no === z.no) || yenildi(p.C, d, z) || (var_ && var_.Target)) continue;
    this.NadirKoy(z.id, z.yer, { d: d.id, no: z.no });
  }
});
yontem(E.World, "KillMonster", function (eski, m, ...a) {
  const kim = [...this.players.Values].filter((p) => m.Threat?.ContainsKey(p.Id)), n = m.$nd;
  eski(m, ...a);
  if (!kim.length) return;
  if (n) {
    for (const p of kim) {
      const k = (p.C.Ek.nd ??= { y: {}, n: 0 });
      k.n++;
      if (n.d) k.y[n.d] = n.no;
      this.Emit(olay({ T: "ndr", N: 1, S: m.Def.Id, X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
      this.QuestProgress(p, "nadir", m.Def.Id);
      p.Touch();
    }
    return;
  }
  /* Sürü avlanırken seyrek olarak nadiri çıkagelir */
  if (m.Sinama || m.$er || m.$boss || this.sinama || !this.Data.Monsters.a.some((d) => d.Id === EK + m.Def.Id)) return;
  if (!this.rng.Chance(window.eldoria.$nadirSans ?? SANS) || (this.$ndSira?.length ?? 0) || this.monsters.a.some((k) => k.$nd && !k.Dead && E.Vec2.Distance(k.Pos, m.Pos) < 60)) return;
  (this.$ndSira ??= []).push({ id: EK + m.Def.Id, yer: (m.Home ?? m.Pos).$c(), at: this.Time + 2.4, kim: kim[0].Id });
});
/* "Şu yaratıktan avla" görevlerinde nadiri de sayılır */
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef, ...a) {
  eski(p, tip, hedef, ...a);
  if (tip === "kill" && String(hedef).startsWith(EK)) eski(p, tip, hedef.slice(EK.length), ...a);
});
/* Ganimet: kesin bir eşya, ortak bölgede bossunun malzemesi, yetmişten sonra Efsane Parçası */
yontem(E.World, "RollLoot", function (eski, p, m) {
  eski(p, m);
  if (!m.Def.Id.startsWith(EK)) return;
  const k = this.loot.a[this.loot.Count - 1], L = m.Def.Level, koy = (id, n) => { const d = this.Data.Item(id); if (d) k.Items.Add(new E.ItemStack().$ctor(d, n, 0)); };
  if (k?.Owner !== p.Id) return;
  k.ExpiresAt = this.Time + 180;
  const l = [...kademe(L), ...yeniKademe(L)], s = this.Data.ResolveItem(l[this.rng.Int(0, l.length - 1)], p.C.Class);
  if (s) k.Items.Add(this.Nitele(new E.ItemStack().$ctor(s, 1, 0), "patron", p));
  const b = BOSSLAR.find((b) => b.yer === m.$nd?.d);
  if (b?.malzeme) koy(b.malzeme, 1);
  if (L >= 70) koy("efsane_parcasi", 1);
});

/* ================================================================ Ekran */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "ndr") return eski(o);
  const ad = this.session.Data.Monster(o.S)?.Name ?? "";
  if (o.N) this.hud.Banner(`${ad} yenildi`, "Nadir yaratık · ganimeti yerde", 3.2), this.sound.Play("levelup", 0.7, 0, 0.9);
  else this.hud.Banner(ad, "Sürünün nadiri ortaya çıktı", 3), this.sound.Play("horn", 0.6, 0, 0.9), this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(1, 0.82, 0.4));
});
/* Çevresinde altın tozu döner */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  if (E.GameSettings.Quality === 0 || U.Time.time < (this.$ndAura ?? 0)) return;
  this.$ndAura = U.Time.time + 0.14;
  for (const v of this.Views.a) {
    if (v.Snap.Kind !== 1 || v.Snap.Anim === 7 || !this.session.Data.Monsters.a[v.Snap.Def].Id.startsWith(EK)) continue;
    const a = Math.random() * 6.28, r = FX.ara(0.5, 1.5), x = -v.Pos.X, z = v.Pos.Z, y = FX.yuk(x, z);
    FX.zerre(FX.S.isilti, x + Math.cos(a) * r, y + FX.ara(0.1, 1.9), z + Math.sin(a) * r, { ...FX.renkli([1, 0.82, 0.42], 1), vx: -Math.sin(a) * 0.7, vz: Math.cos(a) * 0.7, vy: FX.ara(0.3, 0.8), om: 1.3, b0: 0.13, b1: 0.03, gi: 0.2, ci: 0.4 });
  }
});
/* Küçük haritada yıldız; uzaktaysa kenarda yönünü gösterir */
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const d = diyar(s.SelfPos), z = d?.dunya ? nadirZaman(d) : null, acik = !!z && !yenildi(s.Self, d, z) && !this.$sinama;
  if (!this.$ndIsaret) {
    if (!acik) return;
    this.$ndIsaret = Object.assign(document.createElement("i"), { className: "nd-isaret" });
    this.mapImage.el.parentElement.append(this.$ndIsaret);
  }
  const i = this.$ndIsaret;
  if (i.$a !== acik) (i.$a = acik), (i.style.display = acik ? "" : "none");
  if (acik) {
    const k = 1.35, x = (z.yer.X - s.SelfPos.X) * k, y = -(z.yer.Z - s.SelfPos.Z) * k, u = Math.hypot(x, y), o = u > 37 ? 37 / u : 1;
    i.style.transform = `translate(${(44 + x * o - 7).toFixed(1)}px, ${(44 + y * o - 7).toFixed(1)}px)`;
  }
  if (!acik || this.$ndSoz === d.id + z.no) return;
  this.$ndSoz = d.id + z.no;
  this.Toast(`Nadir yaratık: ${z.ad}, ${z.kamp}`, true);
});
/* Nadirin yanına git */
E.GameRoot.prototype.$nadireGit = function (id) {
  const s = this.Session, d = DIYARLAR.find((x) => x.id === id), z = nadirZaman(d);
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: U.Time.unscaledTime, sonYer: null, is: () => this.$nadireGit(id), patron: z.id });
  this.WalkTo(z.yer, null);
  if (takip.yol) return;
  this.routeAct = "patron";
  if (this.route == null && E.Vec2.Distance(z.yer, s.SelfPos) < 5) this.Arrive("patron");
};
MENU_SAAT.push(function () {
  const l = nadirler(this.s.Self), x = l.at(-1);
  if (x) this.Satir(window.eldoria.canavarYuz?.(this.s.Data.Monster(x.z.id)) ?? "fang", x.z.ad, `Nadir yaratık · ${x.d.ad}, ${sureYaz(x.z.kalan)}`, Btn("Git", "btn small", () => oyun().$nadireGit(x.d.id)));
});
/** Haritada bölge kartının altına düşen satır */
(window.eldoria.$haritaEk ??= []).push((n, c) => {
  const d = ORTAK.find((x) => x.id === n.id);
  if (!d || c.Level < d.ac) return null;
  const z = nadirZaman(d);
  return yenildi(c, d, z) ? null : [`Nadir: ${z.ad}`, z.kamp, () => oyun().$nadireGit(d.id)];
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.nd-isaret { position: absolute; left: 0; top: 0; width: 14px; height: 14px; z-index: 3; pointer-events: none; background: #ffd772; filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 4px rgba(255,190,70,.8)); clip-path: polygon(50% 0, 62% 36%, 100% 38%, 70% 60%, 80% 98%, 50% 76%, 20% 98%, 30% 60%, 0 38%, 38% 36%); }
` }));
