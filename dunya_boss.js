// ELDORIA 2.0.0: üç dünya bossu. Ignar Ateş Dağı'nda, Morvax Kara Vadi'nin derinliklerinde, Azhur Mühür Yarığı'nda bekler.
//   Yenilen boss yarım saat sonra döner; dövüş başlayınca çevredeki yapay zekâ oyuncular yardıma koşar.
//   Kayıt: Ek.db = { y: [son yenilme anı (saniye) x3], n: [kaç kez yenildi x3] }
import { yontem, sar, olay, tam, Text, Btn, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, MENU_SAAT, sureYaz, simdi, KAYNAK } from "./yasam.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { kadro } from "./oyuncular.js";
import { nitelikli } from "./nitelik.js";
import { takip } from "./takip.js";
import { FX } from "./efekt.js";
const { U, E } = window.eldoria;
const SURE = 1800, PARCA = "efsane_parcasi";
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const resim = (ad) => new URL(`./assets/ui/${ad}.webp`, import.meta.url).href;

/* takas: beş malzeme karşılığı verilen eşya (demirci dövmüş gibi, niteliği Destansı) */
export const BOSSLAR = [
  {
    id: "yy_bork", yer: "yayla", ad: "Ignar", unvan: "Ateş Ejderhası", sv: 45, ac: 40, resim: "boss_ignar",
    yazi: "Ateş Dağı'nda ortaya çıkar. Yerdeki kızıl halkadan çık, soluğu oraya iner.",
    dusen: "Ejderha pulları ve nadir silah malzemeleri", malzeme: "ejderha_pulu", adet: [2, 3], parca: 2, yardim: 4, cagri: [["kr_goblin", 2, 0.66], ["kr_goblin", 3, 0.33]],
    takas: ["Silah döv", () => "class_weapon_8~d"], kesin: ["class_weapon_8", "k40_eldiven", "k40_cizme"], renk: [1, 0.42, 0.12],
  },
  {
    id: "bt_ana", yer: "batak", ad: "Morvax", unvan: "Gölge Efendisi", sv: 65, ac: 58, resim: "boss_morvax",
    yazi: "Kara Vadi'nin derinliklerinde bulunur. Çağırdığı gölgeleri önce temizle.",
    dusen: "Karanlık zırh ve özel aksesuarlar", malzeme: "karanlik_plaka", adet: [2, 3], parca: 4, yardim: 5, cagri: [["bt_goblin", 3, 0.7], ["bt_goblin", 4, 0.4]],
    takas: ["Zırh döv", (c) => ["zirh", "migfer", "eldiven", "cizme"].map((x, i) => ["k60_" + x + "~d", c.Equip[[2, 1, 6, 7][i]]?.Power ?? 0]).sort((a, b) => a[1] - b[1])[0][0]], kesin: ["k60_zirh", "k60_yuzuk", "k60_kolye", "k60_kupe"], renk: [0.7, 0.25, 1],
  },
  {
    id: "gk_ejder", yer: "gok", ad: "Azhur", unvan: "Kadim Varlık", sv: 100, ac: 80, resim: "boss_azhur",
    yazi: "Mühür Yarığı'nın son bossu. Halkalar açılınca aralarında dur, sonra vur.",
    dusen: "Efsanevi ekipman ve efsanevi malzeme", malzeme: "", adet: [0, 0], parca: 10, yardim: 6, cagri: [["gk_orumcek", 2, 0.75], ["gk_kurt", 3, 0.5], ["gk_orumcek", 3, 0.25]], efsane: 0.15,
    kesin: ["class_weapon_13", "k90_zirh", "k90_migfer", "k90_yuzuk"], renk: [0.85, 0.6, 1],
  },
];
const NO = new Map(BOSSLAR.map((b, i) => [b.id, i]));
const TAKAS_ADET = 5;

/* ================================================================ Veri */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const l = JSON.parse(metin["Data/items"]);
  l.push(
    { id: "ejderha_pulu", name: "Ejderha Pulu", type: "material", level: 40, rarity: "epic", price: 900, icon: "ejder_ozu", stack: 99, desc: `Ignar'ın sırtından. ${TAKAS_ADET} tanesinden 40. seviyenin Destansı silahı dövülür.` },
    { id: "karanlik_plaka", name: "Karanlık Zırh Parçası", type: "material", level: 60, rarity: "epic", price: 1600, icon: "dark_ore", stack: 99, desc: `Morvax'ın zırhından koptu, hâlâ soğuk. ${TAKAS_ADET} tanesinden 60. seviyenin Destansı zırh parçası dövülür.` },
  );
  metin["Data/items"] = JSON.stringify(l);
};
KAYNAK.push([/^ejderha_pulu$/, "Ignar, Ateş Dağı"], [/^karanlik_plaka$/, "Morvax, Kara Vadi Derinlikleri"]);

/* ================================================================ Kayıt ve durum */
const kayit = (c) => (c.Ek.db ??= { y: [0, 0, 0], n: [0, 0, 0] });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).db;
    if (o) c.Ek.db = { y: [0, 1, 2].map((i) => tam(o.y?.[i], 0, 4e9)), n: [0, 1, 2].map((i) => tam(o.n?.[i], 0, 1e6)) };
  } catch {}
  return c;
});
/** Boss şu an yerinde mi, değilse kaç saniye sonra döner */
export const bossDurum = (c, i) => { const k = (c.Ek.db?.y[i] ?? 0) + SURE - simdi(); return { var: k <= 0, kalan: Math.max(0, Math.min(SURE, k)) }; };
export const bossSayi = (c, i) => c.Ek.db?.n[i] ?? 0;
/* takip.js: günün buyruğu yerinde olmayan bossa göndermez */
window.eldoria.$bossVar = (c, id) => { const i = BOSSLAR.findIndex((b) => b.id === id); return i < 0 || bossDurum(c, i).var; };

/* ================================================================ Dünya kuralları */
const W = E.World.prototype;
const bossu = (w, i) => (w.$dbs ??= BOSSLAR.map((b) => w.monsters.a.find((m) => m.Def.Id === b.id)))[i];
/* Dünyaya girince: yakın zamanda yenildiyse yeri boştur */
yontem(E.World, "AddPlayer", function (eski, c) {
  const p = eski(c);
  BOSSLAR.forEach((b, i) => {
    const m = bossu(this, i), d = bossDurum(c, i);
    if (m && !d.var && !m.Dead) Object.assign(m, { Dead: true, State: 6, StateUntil: 0, RespawnAt: this.Time + d.kalan });
  });
  return p;
});
yontem(E.World, "KillMonster", function (eski, m) {
  const i = NO.get(m.Def.Id), kim = i === undefined ? null : [...this.players.Values].filter((p) => m.Threat.ContainsKey(p.Id));
  eski(m);
  if (!kim) return;
  for (const p of kim) {
    const k = kayit(p.C);
    k.y[i] = Math.floor(simdi());
    k.n[i]++;
    this.Emit(olay({ T: "dbs", S: "yendi", N: i, OnlyFor: p.Id }));
    p.Touch();
  }
  this.DbDagit(m, 9);
});
/* Boss ganimeti: malzeme, Efsane Parçası, kendi sınıfına uygun Destansı bir parça */
yontem(E.World, "RollLoot", function (eski, p, m) {
  eski(p, m);
  const i = NO.get(m.Def.Id);
  if (i === undefined) return;
  const b = BOSSLAR[i], k = this.loot.a[this.loot.Count - 1], koy = (d, n = 1) => d && k.Items.Add(new E.ItemStack().$ctor(d, n, 0));
  if (k?.Owner !== p.Id) return;
  k.ExpiresAt = this.Time + 240;
  if (b.malzeme) koy(this.Data.Item(b.malzeme), this.rng.Int(...b.adet));
  koy(this.Data.Item(PARCA), b.parca);
  const s = new E.ItemStack().$ctor(this.Data.ResolveItem(b.kesin[this.rng.Int(0, b.kesin.length - 1)], p.C.Class), 1, 0);
  this.Nitele(s, "patron");
  s.Def = nitelikli(this.Data, s.Def, 2);
  k.Items.Add(s);
  if (b.efsane && this.rng.Chance(b.efsane)) {
    const l = ["ef_" + p.C.Class.Id, "ef_migfer", "ef_zirh", "ef_yuzuk", "ef_eldiven", "ef_cizme", "ef_kolye", "ef_kupe"];
    koy(this.Data.Item(l[this.rng.Int(0, l.length - 1)]));
  }
});
/* Yardıma gelenler ve çağrılanlar bir süre sonra çekilir */
W.DbDagit = function (m, sure) {
  for (const k of this.monsters.a) if (k.$boss === m.Id) k.ExpireAt = this.Time + (k.$er ? sure : 0.1);
};
W.DbCagir = function (m, id, n) {
  const asil = this.Data.Monster(id), p = [...this.players.Values].find((x) => !x.Dead && m.Threat.ContainsKey(x.Id));
  const d = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, { Level: m.Def.Level - 3, Hp: Math.round(m.Def.Hp * 0.018), Atk: Math.round(m.Def.Atk * 0.3), Def: Math.round(m.Def.Def * 0.7), Xp: Math.round(m.Def.Xp * 0.004), GoldMin: 0, GoldMax: 0, Drops: [], Respawn: 1e9, Aggro: 30, Leash: 60, Boss: false });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360 + this.rng.Range(0, 60), y = this.Zone.Resolve(E.Vec2.op_Addition(m.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(a), 6.5)), 0.6);
    const k = this.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: id, Center: y, Radius: 0.1, Count: 1 }));
    this.PlaceMonster(k);
    k.$boss = m.Id;
    k.ExpireAt = 1e12;
    if (p) this.Aggro(k, p.Id, 1, false);
    this.Emit(olay({ T: "smn", Src: k.Id, Dst: k.Id, X: k.Pos.X, Z: k.Pos.Z }));
  }
};
const HALKA = (w, m, adet, uzak, bekle, R = 2.7, guc = 1.1, kay = 0) => {
  for (let i = 0; i < adet; i++) {
    const y = w.Zone.Resolve(E.Vec2.op_Addition(m.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw((i / adet) * 360 + kay), uzak)), 0.2);
    w.TeleCircle(m, y, R, bekle);
    w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + bekle, MonsterId: m.Id, Center: y.$c(), Radius: R, Power: guc }));
  }
};
yontem(E.World, "Step", function (eski) {
  eski();
  if (this.Tick % 5 !== 2) return;
  /* Çekilme zamanı gelen çağrılmışlar (yapay zekâ dövüşçüleri er.js kaldırır) */
  if (this.Tick % 20 === 2) this.monsters.RemoveAll((k) => { if (!k.$boss || k.$er || (this.Time < k.ExpireAt && !k.Dead) || (k.Dead && this.Time < k.StateUntil)) return false; this.monsterById.Remove(k.Id); return true; });
  BOSSLAR.forEach((b, i) => {
    const m = bossu(this, i);
    if (!m) return;
    if (m.Dead) {
      if (m.State === 6) m.$uyudu = true;
      return void (m.$db = null);
    }
    if (m.$uyudu) {
      m.$uyudu = false;
      for (const p of this.players.Values) if (p.C.Level >= b.ac && this.Time > 5) this.Emit(olay({ T: "dbs", S: "uyandi", N: i, OnlyFor: p.Id }));
    }
    const saldiran = [...this.players.Values].filter((p) => !p.Dead && m.Threat.ContainsKey(p.Id) && E.Vec2.Distance(p.Pos, m.Pos) < 45);
    const S = (m.$db ??= { yardim: 0, sira: 0, cagri: 0, son: 0, halka: 0, tek: 0 });
    if (!saldiran.length) {
      /* Kimse kalmadıysa yardıma gelenler vurmayı bırakır, boss toparlanır */
      for (const k of this.monsters.a) if (k.$boss === m.Id) k.$er ? (k.$er.gor = 0) : (k.ExpireAt = this.Time);
      if (S.bas && this.Time - S.son > 45) this.DbDagit(m, 1), (m.$db = null);
      if (m.Hp >= m.MaxHp) S.cagri = 0;
      return;
    }
    S.son = this.Time;
    const p = saldiran[0];
    if (!S.bas) {
      S.bas = this.Time;
      S.halka = this.Time + 11;
      this.Emit(olay({ T: "dbs", S: "yardim", N: i, OnlyFor: p.Id }));
    }
    for (const k of this.monsters.a) if (k.$boss === m.Id && k.$er) k.$er.gor = 40;
    /* Yardım birer birer gelir */
    if (S.sira < b.yardim && this.Time > S.bas + 2.2 + S.sira * 1.6) {
      const l = kadro(this.Data).filter((o) => i === 2 || o.f === p.Side), n = S.sira++;
      const o = l[(Math.floor(simdi() / 1800) * 7 + n * 5 + i * 3) % l.length], a = 150 + n * (60 / b.yardim) * 1.6;
      const y = this.Zone.Resolve(E.Vec2.op_Addition(m.Home ?? m.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(a), 13)), 0.45);
      const k = this.ErKoy(o, { yer: y, taraf: p.Side, sv: Math.min(100, b.sv + (n % 3) - 1), ev: y, gor: 40, can: 2.4, vur: 0.55 });
      k.$boss = m.Id;
      k.ExpireAt = 1e12;
    }
    const oran = m.Hp / m.MaxHp, c = b.cagri[S.cagri];
    if (c && oran < c[2]) {
      S.cagri++;
      this.DbCagir(m, c[0], c[1]);
      if (i === 2) HALKA(this, m, 10, 7.5, 1.6, 2.6, 1.15), HALKA(this, m, 6, 3.8, 2.3, 2.4, 1.15, 30);
      this.Emit(olay({ T: "dbs", S: "cagir", N: i, OnlyFor: p.Id }));
    }
    /* Morvax gölge halkası, Azhur mühür halkası açar; Ignar'ın soluğu ve taş yağmuru motordan gelir */
    if (i && this.Time > S.halka && m.State !== 2) {
      S.halka = this.Time + (i === 2 ? 11 : 14) * (m.Enraged ? 0.75 : 1);
      S.tek ^= 1;
      if (i === 1) for (const q of saldiran) for (let j = 0; j < 3; j++) { const y = j ? E.Vec2.op_Addition(q.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(this.rng.Range(0, 360)), 3.4)) : q.Pos.$c(), t = 1.25 + j * 0.3; this.TeleCircle(m, y, 2.4, t); this.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: this.Time + t, MonsterId: m.Id, Center: y.$c(), Radius: 2.4, Power: 1.1 })); }
      else HALKA(this, m, 9, S.tek ? 5.2 : 8.8, 1.5, 2.5, 1.1, this.rng.Range(0, 40));
    }
  });
});
/* Beş malzeme karşılığı eşya */
KOMUT.dbt = function (p, k) {
  const b = BOSSLAR[k.N];
  if (!b?.takas) return;
  if (p.C.CountOf(b.malzeme) < TAKAS_ADET) return this.Fail(p, `${TAKAS_ADET} ${this.Data.Item(b.malzeme).Name} gerekiyor.`);
  if (!p.C.Bag.includes(null)) return this.Fail(p, "Çantanda yer aç.");
  p.C.RemoveItem(b.malzeme, TAKAS_ADET);
  this.Ver(p, b.takas[1](p.C), 1);
  p.Touch();
};

/* ================================================================ Ekran */
const renk = (r) => new U.Color(...r);
yontem(E.WorldRenderer, "Handle", function (eski, e) {
  if (e.T !== "dbs") return eski(e);
  const b = BOSSLAR[e.N], h = this.hud;
  if (e.S === "yendi") {
    h.Banner(`${b.ad} yenildi`, "Yarım saat sonra yeniden uyanır", 4);
    this.sound.Play("levelup", 0.8, 0, 0.8);
  } else if (e.S === "uyandi") h.Banner(`${b.ad} uyandı`, `${DIYARLAR.find((d) => d.id === b.yer).ad} · Sv ${b.sv}`, 3.4), this.sound.Play("levelup", 0.5, 0, 0.6);
  else if (e.S === "yardim") h.Banner(b.ad, `${b.unvan} · çevredeki savaşçılar yardımına geliyor`, 3.6);
  else if (e.S === "cagir") {
    const m = this.Views.a.find((v) => v.Snap.Kind === 1 && this.session.Data.Monsters.a[v.Snap.Def].Id === b.id);
    if (m) this.fx.Column(this.fx.Ground(m.Pos), renk(b.renk));
    h.Toast(["Ignar yavrularını çağırdı", "Morvax gölgelerini çağırdı", "Azhur yarığı genişletti"][e.N], false);
  }
});
/* Bossların çevresi: Ignar'dan kor, Morvax'tan gölge, Azhur'dan ışık yükselir */
const AURA = [
  (x, y, z) => {
    for (let i = 0; i < 2; i++) FX.zerre(FX.S.alev, x + FX.ara(-1.8, 1.8), y + FX.ara(0.4, 3), z + FX.ara(-1.8, 1.8), { ...FX.renkli([1, 0.42, 0.12], 0.85), vy: FX.ara(0.7, 1.7), om: FX.ara(0.6, 1), b0: FX.ara(0.5, 0.9), b1: 0.2, fps: 18, faz: Math.random() * 16, a: FX.ara(-0.4, 0.4), gi: 0.15, ci: 0.5 });
    FX.zerre(FX.S.kor, x + FX.ara(-2.4, 2.4), y + FX.ara(0.2, 2.4), z + FX.ara(-2.4, 2.4), { ...FX.renkli([1, 0.55, 0.18], 1.1), vy: FX.ara(1, 2.4), vx: FX.ara(-0.5, 0.5), vz: FX.ara(-0.5, 0.5), om: 1.4, b0: 0.09, b1: 0.03, gi: 0.1, ci: 0.4 });
  },
  (x, y, z) => {
    const a = Math.random() * 6.28, r = FX.ara(0.5, 1.7);
    FX.zerre(FX.S.duman, x + Math.cos(a) * r, y + FX.ara(0, 0.6), z + Math.sin(a) * r, { ...FX.dumanli([0.09, 0.04, 0.16], 0.6), vy: FX.ara(0.5, 1.2), om: FX.ara(1, 1.7), b0: 0.8, b1: 1.9, a, da: FX.ara(-0.7, 0.7), gi: 0.3, ci: 0.5 });
    if (Math.random() < 0.6) FX.zerre(FX.S.isilti, x + Math.cos(a) * r, y + FX.ara(0.4, 3), z + Math.sin(a) * r, { ...FX.renkli([0.7, 0.25, 1], 0.9), vy: FX.ara(0.4, 1.1), om: 1.1, b0: 0.16, b1: 0.05, gi: 0.15, ci: 0.4 });
  },
  (x, y, z) => {
    const a = Math.random() * 6.28, r = FX.ara(0.8, 2.6);
    FX.zerre(FX.S.isilti, x + Math.cos(a) * r, y + FX.ara(0.2, 4.6), z + Math.sin(a) * r, { ...FX.renkli([0.86, 0.62, 1], 1.1), vx: -Math.sin(a) * 0.8, vz: Math.cos(a) * 0.8, vy: 0.5, om: 1.6, b0: 0.2, b1: 0.04, gi: 0.2, ci: 0.4 });
    if (Math.random() < 0.12) FX.simsek(x + Math.cos(a) * r, y, z + Math.sin(a) * r, FX.ara(2, 3.6), [0.75, 0.45, 1], 0.22, 0, 1);
  },
];
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  if (E.GameSettings.Quality === 0 || U.Time.time < (this.$dbAura ?? 0)) return;
  this.$dbAura = U.Time.time + 0.09;
  for (const v of this.Views.a) {
    if (v.Snap.Kind !== 1 || v.Snap.Anim === 7) continue;
    const i = NO.get(this.session.Data.Monsters.a[v.Snap.Def].Id);
    if (i !== undefined) AURA[i](-v.Pos.X, FX.yuk(-v.Pos.X, v.Pos.Z), v.Pos.Z);
  }
});
/* İnine varınca yerinde yoksa söyle */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const d = diyar(s.SelfPos)?.id;
  if (d === this.$dbYer) return;
  this.$dbYer = d;
  const i = BOSSLAR.findIndex((b) => b.yer === d);
  if (i < 0) return;
  const t = bossDurum(s.Self, i);
  if (!t.var) this.Toast(`${BOSSLAR[i].ad} ${sureYaz(t.kalan)} sonra uyanır`, true);
});
/* İri bossla dövüşürken kamera geri çekilir: hem boss hem sen ekranda kalırsınız */
const irilik = (d) => (NO.has(d.Id) ? 1 : d.Boss && (d.Model === "dragon" || d.Scale >= 1.5) ? 0.55 : 0);
yontem(E.CameraRig, "Follow", function (eski, t, zone, hareket, dt) {
  const o = oyun(), s = o?.Session;
  let ist = 0, bv = null;
  if (s?.InWorld && !s.Latest.Dead && o.world)
    for (const v of o.world.Views.a) {
      if (v.Snap.Kind !== 1 || v.Snap.Anim === 7) continue;
      const g = irilik(s.Data.Monsters.a[v.Snap.Def]);
      if (g > ist && Math.hypot(v.Pos.X - s.SelfPos.X, v.Pos.Z - s.SelfPos.Z) < 14) (ist = g), (bv = v);
    }
  const k = (this.$bk = (this.$bk ?? 0) + (ist - (this.$bk ?? 0)) * (1 - Math.exp(-1.5 * dt)));
  if (k < 0.01) return eski(t, zone, hareket, dt);
  /* Boss seninle kameranın arasında kalmasın: elle çevirmiyorsan bakış yavaşça bossa döner */
  if (bv && s.Latest.InCombat && U.Time.unscaledTime - this.lastLook > 2.5) {
    const g = U.Mathf.DeltaAngle(this.yaw, (Math.atan2(bv.Pos.X - s.SelfPos.X, bv.Pos.Z - s.SelfPos.Z) * 180) / Math.PI);
    if (Math.abs(g) > 24) this.yaw += (g - Math.sign(g) * 22) * (1 - Math.exp(-1.6 * dt));
  }
  const y = [this.portraitDistance, this.landscapeDistance, this.focusHeight];
  this.portraitDistance *= 1 + 0.72 * k;
  this.landscapeDistance *= 1 + 0.75 * k;
  this.focusHeight += 0.9 * k;
  eski(t, zone, hareket, dt);
  [this.portraitDistance, this.landscapeDistance, this.focusHeight] = y;
});
/* Bossun yanına git */
const GR = E.GameRoot.prototype;
GR.$bossaGit = function (i) {
  const s = this.Session, b = BOSSLAR[i];
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  const n = U.Time.unscaledTime;
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: n, sonYer: null, is: () => this.$bossaGit(i), patron: b.id });
  const h = s.Data.Zone.Spawns.a.find((x) => x.MonsterId === b.id).Center;
  this.WalkTo(h, null);
  if (takip.yol) return;
  this.routeAct = "patron";
  if (this.route == null && E.Vec2.Distance(h, s.SelfPos) < 5) this.Arrive("patron");
};

/* ================================================================ Pencere */
const kart = function (P, i) {
  const c = P.s.Self, b = BOSSLAR[i], d = bossDurum(c, i), acik = c.Level >= b.ac, n = bossSayi(c, i);
  const k = el("div", "db-kart" + (acik ? "" : " kapali"));
  k.style.setProperty("--db", `rgb(${b.renk.map((x) => Math.round(Math.min(1, x) * 255)).join(",")})`);
  const ust = el("div", "db-resim", el("em", "db-sv", "Sv " + b.sv), el("div", "db-ad", el("b", "", b.ad), el("span", "", b.unvan)));
  ust.style.backgroundImage = `linear-gradient(180deg, rgba(8,6,12,0) 45%, rgba(8,6,12,.92) 100%), url("${resim(b.resim)}")`;
  const alt = el("div", "db-alt", el("p", "", b.yazi), el("p", "db-dusen", el("b", "", "Düşürür"), " " + b.dusen));
  const satir = el("div", "db-dugme", el("span", "db-durum" + (acik && d.var ? " var" : ""), !acik ? `${b.ac}. seviyede açılır` : d.var ? "Yerinde bekliyor" : `${sureYaz(d.kalan)} sonra uyanır`));
  if (acik) satir.append(Btn("Git", "btn small" + (d.var ? " primary" : ""), () => oyun().$bossaGit(i)).el);
  alt.append(satir);
  if (b.takas && (acik || c.CountOf(b.malzeme))) {
    const v = c.CountOf(b.malzeme), t = Btn(b.takas[0], "btn small", () => P.s.Request("dbt", 0, i, ""));
    t.SetEnabled(v >= TAKAS_ADET);
    alt.append(el("div", "db-takas", el("span", "", `${P.s.Data.Item(b.malzeme).Name} ${v}/${TAKAS_ADET}`), t.el));
  }
  if (n) ust.append(el("i", "db-kez", `${n} kez yendin`));
  k.append(ust, alt);
  P.body.el.append(k);
};
PENCERE.boss = function () {
  this.title.text = "Dünya Bossları";
  this.note.text = "";
  this.body.Add(Text("Yenilen boss yarım saat sonra döner. Dövüş başlayınca çevredeki yapay zekâ savaşçılar yardımına gelir.", "text muted"));
  BOSSLAR.forEach((_, i) => kart(this, i));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Harita", "btn", () => this.Go("map")));
};
MENU_EK.push(["ejder_ini", "Dünya Bossları", "boss", (c) => BOSSLAR.some((b, i) => c.Level >= b.ac && c.Level <= b.sv + 12 && bossDurum(c, i).var && !bossSayi(c, i))]);
MENU_SAAT.push(function () {
  const c = this.s.Self, i = BOSSLAR.findLastIndex((b) => c.Level >= b.ac);
  if (i < 0) return;
  const b = BOSSLAR[i], d = bossDurum(c, i);
  this.Satir("ejder_ini", b.ad, d.var ? "Yerinde bekliyor" : `${sureYaz(d.kalan)} sonra uyanır`, Btn("Git", "btn small" + (d.var ? " primary" : ""), () => oyun().$bossaGit(i)));
});
