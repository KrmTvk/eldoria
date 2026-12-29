// ELDORIA 1.15.0: görev takibi. Göreve dokununca karakter oraya yürür (gerekirse diyar değiştirir), varınca işe başlar;
// görev bitince teslim edeceği kişiye kendiliğinden gider. Çubuğa dokunmak ya da göreve yeniden dokunmak durdurur.
import { yontem, Text, Btn, KOMUT, buyruklar, oyun, V } from "./yenilikler.js";
import { DIYARLAR, KENTLER, KAPILAR, diyar, acikMi, gecNo, kentBul, kampi } from "./diyar.js";
import { A } from "./sade.js";
const { U, E } = window.eldoria;
const GR = E.GameRoot.prototype;
const an = () => U.Time.unscaledTime;
const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* ---------- Durum ---------- */
const SIFIR = { izle: "", acik: false, yol: null, git: 0, teslim: null, el: -9, hazir: new Set(), ilk: true, bos: 0, sonYer: null, is: null, sonra: 0, guc: 0, patron: "", pusu: -99, kos: 0, iksir: 0, teslimde: "", av: false, elde: "", oturum: null };
const T = { ...SIFIR };
export const takip = T;
const patronMu = (veri, q) => q?.ObjectiveType === "kill" && veri.Monster(q.Target).Boss;
/** Pencere, zindan, uçuş ya da balık sürerken kendiliğinden yürünmez. */
const ekte = (p) => { const d = diyar(p); return !!d?.ek && d.id !== "liman"; }; // liman bir mücadele yeri değildir
const mesgul = (o) => {
  const s = o.Session;
  return !s?.InWorld || s.Latest.Dead || o.Panels.Open || !!o.Hud.$sinama || !!o.Hud.$balik || ekte(s.SelfPos) || !!window.eldoria.havada?.(s);
};
const dur = () => Object.assign(T, { acik: false, yol: null, git: 0 });

/* Oyuncunun seçtiği görev izlenir; o bitince zincirin devamı */
yontem(E.Character, "Tracked", function (eski, veri, yeni) {
  if (T.izle && oyun()?.Session?.Self === this)
    for (let q = veri.Quest(T.izle), n = 0; q && n < 4; n++, q = q.Next ? veri.Quest(q.Next) : null) {
      if (this.Quests.ContainsKey(q.Id)) return (yeni.v = false), q;
      if (this.CanAccept(veri, q)) return (yeni.v = true), q;
      if (!this.Completed.Contains(q.Id)) break;
    }
  const q = eski(veri, yeni);
  if (!yeni.v) return q;
  const l = uygunlar(veri, this);
  if (l.length) return l[0];
  /* Yalnız çok alt seviyenin işleri kaldıysa ok seni geri götürmesin, avlan */
  if (this.Level - q.MinLevel > UZAK_SV) return (yeni.v = false), null;
  return q;
});
const UZAK_SV = 9;
/** Alınabilecek görevler: seviyene en yakın olan önde, ana hikâye eşitlikte önce gelir. */
export const uygunlar = (veri, c, hepsi) =>
  veri.Quests.a
    .filter((q) => q.Faction === c.Faction.Index && !q.Repeat && !c.Quests.ContainsKey(q.Id) && (hepsi || c.Level - q.MinLevel <= UZAK_SV) && c.CanAccept(veri, q))
    .map((q, i) => [q, i, Math.max(0, c.Level - q.MinLevel - (/_[yxz]/.test(q.Id) ? 0 : 5))])
    .sort((x, y) => x[2] - y[2] || x[1] - y[1])
    .map((x) => x[0]);
const izlenen = (s) => {
  const y = {}, q = s.Self.Tracked(s.Data, y);
  return { q, yeni: !!y.v };
};

/* ---------- Göreve git ---------- */
/** id verilirse o görev izlenir, verilmezse ekrandaki görev. */
GR.$goreveGit = function (id) {
  const s = this.Session;
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || ekte(s.SelfPos)) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  if (id) T.izle = id;
  this.StopRoute();
  T.yol = null;
  T.teslim = null;
  this.WalkToGoal();
};
yontem(E.GameRoot, "WalkToGoal", function (eski) {
  const s = this.Session;
  /* Yoldayken yeniden dokunmak durdurur */
  if (this.route != null || T.yol) return this.StopRoute(), dur(), this.Hud.Toast("Durdun", true);
  const { q } = izlenen(s), tur = this.GoalType();
  Object.assign(T, { acik: true, av: false, git: 0, izle: q?.Id ?? "", bos: an(), sonYer: null, is: () => this.WalkToGoal() });
  if (tur === "power") {
    this.tips.Did("route");
    s.Request("sk", s.Latest.TargetId, 4, "");
    T.guc = an() + 1.4;
    return;
  }
  eski();
});
/* Toplama işi: malzeme, görevin geçtiği bölgedeki yaratıktan aranır; motor başka haritadaki en yakın sürüye götürüyordu */
const TOPLA = { ice_s03: "bz_domuz" };
yontem(E.GameRoot, "Goal", function (eski, t) {
  const s = this.Session, c = s?.InWorld ? s.Self : null, q = c?.Tracked(s.Data, {}), id = q && TOPLA[q.Id];
  /* Zindan işi: kapısı kendi bölgendeyse oraya; kapıya varınca zindanın penceresi açılır */
  if (q?.ObjectiveType === "zindan" && c.Quests.ContainsKey(q.Id) && !c.QuestReady(q)) {
    const no = window.eldoria.$zindanNo?.(q.Target), k = KAPILAR.find((x) => x.g.zindan === no && (!x.d.k || x.d.k === c.Faction.Index));
    t.v = null;
    return k ? V(k.x, k.z) : null;
  }
  if (!id || !c.Quests.ContainsKey(q.Id) || c.QuestReady(q)) return eski(t);
  let en = null, u = 1e9;
  for (const h of s.Data.Zone.Spawns.a) if (h.MonsterId === id) { const k = uz(h.Center, s.SelfPos); if (k < u) (u = k), (en = h); }
  t.v = null;
  return en ? en.Center.$c() : eski(t);
});
/* Varınca: patron göreviyse OTO patrona da vurur */
yontem(E.GameRoot, "Arrive", function (eski, is) {
  if (is === "gok") return void this.Session.Request("auto", 0, 1, "");
  eski(is === "patron" ? "kill" : is);
  const s = this.Session;
  /* Sancak taşında beklerken gelen askerlere karşı koysun */
  if (is === "capture") {
    s.Request("auto", 0, 1, "");
    const l = s.Data.Zone.Stones.a;
    let y = 0;
    for (let i = 1; i < l.length; i++) if (uz(l[i].Pos, s.SelfPos) < uz(l[y].Pos, s.SelfPos)) y = i;
    s.Request("tsb", 0, y, "");
  }
  const { q, yeni } = izlenen(s), id = is === "patron" ? T.patron : is === "kill" && !yeni && patronMu(s.Data, q) ? q.Target : "";
  T.bos = an();
  if (id) s.Request("avp", 0, 0, id);
});
/* Hedef başka diyardaysa oraya geçer, sonra yürür */
yontem(E.GameRoot, "WalkTo", function (eski, hedef, npc) {
  const s = this.Session, a = diyar(hedef), b = s?.InWorld ? diyar(s.SelfPos) : a;
  if (!T.acik || !T.is || a === b || a?.ek || b?.ek) return eski(hedef, npc);
  if (!acikMi(s.Self, a)) return dur(), void this.Hud.Toast(s.Self.Level < a.ac ? `${a.ad} ${a.ac}. seviyede açılır` : `${a.ad} karşı krallığın toprağı`, false);
  T.yol = { a, son: an() + 70, dene: 0 };
  this.Hud.Toast(s.Latest.InCombat ? "Savaş bitince yola çıkacaksın" : a ? `${a.ad} yolundasın` : "Krallığına dönüyorsun", true);
});
/* "Görevi al" deyince yola çıkar */
yontem(E.LocalSession, "Request", function (eski, t, ...a) {
  if (t === "qacc" && A.takip) (T.izle = a[2]), (T.git = an() + 0.45);
  if (t === "qturn") T.teslimde = oyun().Panels.npc?.Id ?? "";
  /* Yinelenen görev teslim edilince sıra yeniden hikâyeye gelir */
  if (t === "qturn" && this.Data.Quest(a[2])?.Repeat) T.izle = "";
  return eski(t, ...a);
});

/* Yolda saldırıya uğrayınca dövüşmek için durulur; teslime giderken ya da üst üste durulduysa koşmaya devam edilir */
yontem(E.GameRoot, "Ambush", function (eski) {
  const s = this.Session, n = an();
  if (this.route != null && T.acik) {
    const { q, yeni } = izlenen(s);
    if ((q && !yeni && s.Self.QuestReady(q)) || n < T.kos) {
      const L = s.Latest;
      if (L.Hp < L.MaxHp * 0.45 && L.PotionCd < 0.05 && n > T.iksir && s.Self.CountOf("health_potion") > 0) (T.iksir = n + 1), s.Request("use", 0, -1, "hp");
      return;
    }
  }
  const once = this.resume;
  eski();
  if (!once && this.resume) {
    if (n - T.pusu < 35) T.kos = n + 30;
    T.pusu = n;
  }
});

/* ---------- Günün buyrukları ve patronlar ---------- */
const enYakin = (veri, c, yer, kosul) => {
  const burada = diyar(yer);
  let en = null, u = 1e9;
  for (const h of veri.Zone.Spawns.a) {
    if (!kosul(veri.Monster(h.MonsterId), h) || diyar(h.Center)?.ek || !acikMi(c, diyar(h.Center))) continue;
    const k = uz(h.Center, yer) + (diyar(h.Center) === burada ? 0 : 5000);
    if (k < u) (u = k), (en = h);
  }
  return en;
};
/** i: buyruğun sırası */
GR.$buyrugaGit = function (i) {
  const s = this.Session, c = s?.Self, b = c && buyruklar(s.Data, c)[i];
  if (!b || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(T, { acik: true, yol: null, git: 0, teslim: null, bos: an(), sonYer: null, is: () => this.$buyrugaGit(i) });
  const L = c.Level, yer = s.SelfPos;
  if (b.tip === "guc") return s.Request("sk", s.Latest.TargetId, 4, ""), dur(), void this.Hud.Toast("Krallık gücün hazır oldukça sağ üstteki düğmeye bas", true);
  if (b.tip === "dalga") return dur(), void s.Request("sina", 0, 1, "");
  let hedef = null, is = "kill";
  if (b.tip === "tas") (hedef = this.WarGoal(true, yer)), (is = "capture");
  else if (b.tip === "asker") (hedef = this.WarGoal(false, yer)), (is = "soldier");
  else if (b.tip === "hedef") hedef = enYakin(s.Data, c, yer, (m) => m.Id === b.hedef)?.Center;
  else if (b.tip === "patron") {
    const l = s.Data.Zone.Spawns.a.filter((h) => { const m = s.Data.Monster(h.MonsterId), d = diyar(h.Center); return m.Boss && m.Faction < 0 && m.Level <= L + 1 && !d?.ek && acikMi(c, d) && window.eldoria.$bossVar?.(c, m.Id) !== false; });
    const ust = Math.max(...l.map((h) => s.Data.Monster(h.MonsterId).Level)), h = l.filter((x) => s.Data.Monster(x.MonsterId).Level >= ust - 3).sort((x, y) => uz(x.Center, yer) - uz(y.Center, yer))[0];
    if (h) (hedef = h.Center), (is = "patron"), (T.patron = h.MonsterId);
  } else hedef = this.Prey(c, yer);
  if (!hedef) return dur(), void this.Hud.Toast("Buraya şimdi gidilemiyor", false);
  this.WalkTo(hedef, null);
  if (T.yol) return;
  this.routeAct = is;
  if (this.route == null && uz(hedef, s.SelfPos) < 4) this.Arrive(is);
};

/** Haritanın herhangi bir noktasına: başka bölgedeyse önce oraya geçer, sonra yürür */
GR.$yereGit = function (x, z) {
  const s = this.Session;
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(T, { acik: true, yol: null, git: 0, teslim: null, bos: an(), sonYer: null, is: () => this.$yereGit(x, z) });
  this.WalkTo(V(x, z), null);
  if (!T.yol) dur();
};

/* ---------- Görev yokken: seviyene uygun av yeri ----------
   Eskiden uzaklık baskın çıkıyor, yirmi dördüncü seviyede bile yanındaki zayıf sürüye gönderiyordu. */
const avYeri = (veri, c, yer) => {
  const burada = diyar(yer);
  let en = null, u = -1e9;
  for (const h of veri.Zone.Spawns.a) {
    const m = veri.Monster(h.MonsterId), d = diyar(h.Center);
    /* Kanlı Sınır'ın sürüleri 25. seviyeden sonra av yeridir */
    if (m.Boss || h.Count < 2 || m.Faction >= 0 || m.Level > c.Level + 1 || d?.ek || !acikMi(c, d) || (!d && veri.Zone.Influence(c.Faction.Index, h.Center) < 0.4 && !(m.Id.startsWith("ks_") && c.Level >= 25))) continue;
    /* Kendi krallığının bölgeleri önce gelir; eski sınır topraklarına ancak orada yer yoksa. Bulunduğun bölge uzak köşesinden bile öteki bölgeden yakındır: iki harita arasında gidip gelinmez */
    const k = m.Level * 40 - (m.Level > c.Level ? 55 : 0) - (d === burada ? Math.min(66, uz(h.Center, yer) * 0.4) + uz(h.Center, yer) * 0.01 : 70) + (d?.k === c.Faction.Index ? 130 : 0) - (!d && KENTLER.some((q) => q.f === c.Faction.Index) ? 160 : 0);
    if (k > u) (u = k), (en = h);
  }
  return en;
};
yontem(E.GameRoot, "Prey", function (eski, c, yer) {
  const h = avYeri(this.Data, c, yer);
  return h ? h.Center.$c() : eski(c, yer);
});
yontem(E.Hud, "Track", function (eski, s) {
  eski(s);
  const c = s.Self;
  if (izlenen(s).q) return;
  let q = null;
  for (const x of s.Data.Quests.a) if (x.Faction === c.Faction.Index && !x.Repeat && !c.Completed.Contains(x.Id) && x.MinLevel > c.Level && (!q || x.MinLevel < q.MinLevel)) q = x;
  const h = avYeri(s.Data, c, s.SelfPos), d = h && diyar(h.Center);
  this.trackTitle.text = q ? `Yeni görev ${q.MinLevel}. seviyede` : "Bütün görevler bitti";
  this.trackText.text = h ? `Sana uygun av: ${d ? d.ad : h.MonsterId.startsWith("ks_") ? "Kanlı Sınır" : s.Data.Monster(h.MonsterId).Name}` : "Cephe seni bekliyor";
});

/* ---------- Her karede ---------- */
yontem(E.GameRoot, "Update", function (eski) {
  const yolda = this.route != null; // yolun kesildiği karede hız kalır, onu elle yürüme sanma
  eski();
  const s = this.Session, n = an();
  if (!s?.InWorld) return;
  if (T.oturum !== s) Object.assign(T, SIFIR, { hazir: new Set(), oturum: s });
  /* Elle yürüyen oyuncunun işine karışılmaz */
  if (!yolda && this.route == null && (this.moveWorld.x || this.moveWorld.y)) {
    T.el = n;
    if (T.teslim) T.teslim.elle = (T.teslim.elle ?? 0) + U.Time.unscaledDeltaTime;
    if (T.acik || T.yol || T.git) dur();
  }
  if (n < T.sonra) return;
  T.sonra = n + 0.2;
  adim(this, s, n);
});
/** Bulunulan haritada kaçılacak yer: bölgede kamp, ana haritada kendi güvenli bölgen; zaten oradaysa yok */
const siginak = (s) => {
  const p = s.SelfPos, d = diyar(p);
  if (d) { const K = kampi(d), h = V(d.x + K.x, d.z + K.z); return uz(h, p) > 6 ? h : null; }
  if (d !== null) return null;
  const l = s.Data.Zone.SafeZones.a.filter((q) => q.Faction === s.Self.Faction.Index && diyar(q.Center) === null).sort((a, b) => uz(a.Center, p) - uz(b.Center, p))[0];
  return l && uz(l.Center, p) > 6 ? l.Center.$c() : null;
};
const adim = (o, s, n) => {
  const c = s.Self, veri = s.Data, L = s.Latest;
  if (L.Dead) return void (dur(), (T.teslim = null));
  /* Biten görev: ganimet toplanınca teslime */
  for (const [id] of [...c.Quests].map((x) => [x.Key])) {
    const q = veri.Quest(id), h = !!q && q.ObjectiveType !== "talk" && c.QuestReady(q);
    if (!h) T.hazir.delete(id);
    else if (!T.hazir.has(id)) {
      T.hazir.add(id);
      if (!T.ilk && A.takip) {
        T.teslim = { id, t: n + 0.9, son: n + 60 };
        /* Sınama görevi OTO ile bitince meydanda sonsuza kadar kalma */
        if (o.Hud.$sinama && q.ObjectiveType === "trial" && L.AutoHunt) (T.cikis = n + 1.6), o.Hud.Toast("Görev bitti, meydandan çıkıyorsun", true);
        else if (o.Hud.$sinama) o.Hud.Toast("Görev bitti, çıkınca teslime gideceksin", true);
      }
    }
  }
  T.ilk = false;
  if (T.cikis && n > T.cikis) (T.cikis = 0), o.Hud.$sinama && s.Request("sina", 0, 2, "");
  if (T.teslim) {
    const { id, t, son, elle } = T.teslim;
    if (!c.Quests.ContainsKey(id) || n > son || elle > 4) T.teslim = null;
    else if (mesgul(o)) (T.teslim.t = Math.max(t, n + 1.2)), (T.teslim.son = n + 60); // mücadele ya da pencere bitince
    else if (n >= t && n - T.el > 1.1) {
      const ganimet = L.Entities.a.some((e) => e.Kind === 3 && uz(e, s.SelfPos) < 10);
      if (!ganimet || n > t + 6) {
        const q = veri.Quest(id);
        T.teslim = null;
        T.izle = id;
        T.yol = null;
        o.StopRoute();
        o.Hud.Toast(`Görev bitti, ${veri.Npc(q.TurnIn).Name} seni bekliyor`, true);
        o.WalkToGoal();
      }
    }
  }
  /* Zincir kendiliğinden ilerlediyse (konuşmadan biten av gibi) sıradaki adıma da kendiliğinden geçer */
  {
    const { q, yeni } = izlenen(s), id = q && !yeni ? q.Id : "";
    if (id && T.elde && T.elde !== id && T.acik && A.takip && !T.git && !T.teslim && c.Completed.Contains(T.elde)) {
      if (L.AutoHunt) s.Request("auto", 0, 0, "");
      (T.izle = id), (T.git = n + 1.6);
    }
    if (id) T.elde = id;
  }
  /* Yeni alınan görev */
  if (T.git && n >= T.git) {
    if (n > T.git + 20) T.git = 0;
    else if (!mesgul(o) && n - T.el > 0.4) {
      T.git = 0;
      o.StopRoute();
      T.yol = null;
      /* Sancak gücünü oyuncu kendi eliyle denesin; göreve dokunursa karakter yapar */
      if (o.GoalType() === "power") o.Hud.Toast("Vuruşun üstündeki en üst düğmeye bas", true);
      else o.WalkToGoal();
    }
  }
  /* Diyar yolculuğu */
  if (T.yol) {
    const y = T.yol;
    if (n > y.son) dur(), L.InCombat && !L.AutoHunt && s.Request("auto", 0, 1, "");
    else if (diyar(s.SelfPos) === y.a) {
      if (!y.vardi) (y.vardi = n + 0.5), o.StopRoute();
      else if (n > y.vardi && !mesgul(o)) (T.yol = null), T.is?.();
    } else if (n > y.dene && !o.Panels.Open) {
      y.dene = n + 1.4;
      if (!L.InCombat) s.Request("gec", 0, gecNo(y.a, s.Self.Faction.Index), "");
      else {
        /* Sürünün ortasında dövüş hiç bitmez: avı bırakır, güvenli yere doğru koşar; peşindekiler kopunca geçer. Kopmuyorlarsa dönüp dövüşür */
        y.kac ??= n;
        if (n - y.kac > 24) y.kac = n;
        const kacis = n - y.kac < 13 && siginak(s);
        if (!kacis) return void (L.AutoHunt || (o.StopRoute(), s.Request("auto", 0, 1, "")));
        if (L.AutoHunt) s.Request("auto", 0, 0, "");
        T.kos = n + 6;
        if (o.route == null) o.WalkTo(kacis, null);
      }
    }
    return;
  }
  /* Sancak gücü bir nedenle çıkmadıysa söyle */
  if (T.guc && n > T.guc) {
    T.guc = 0;
    if (o.GoalType() === "power") o.Hud.Toast("Krallık gücün: vuruşun üstündeki en üst düğme", true);
  }
  /* Beklediğin sancak taşı artık senin krallığınınsa sıradaki taşa geç */
  if (T.acik && o.route == null && o.GoalType() === "capture") {
    const taslar = L.Stones, ben = c.Faction.Index;
    let y = 0;
    for (let i = 1; i < taslar.length; i++) if (uz(veri.Zone.Stones.a[i].Pos, s.SelfPos) < uz(veri.Zone.Stones.a[y].Pos, s.SelfPos)) y = i;
    if (taslar[y].Owner === ben && uz(veri.Zone.Stones.a[y].Pos, s.SelfPos) < 14 && [...taslar].some((t) => t.Owner !== ben)) {
      T.tas = (T.tas ?? 0) + 1;
      if (T.tas > 10 && !mesgul(o)) {
        T.tas = 0;
        o.Hud.Toast("Bu taş zaten senin krallığının, ötekine gidiyorsun", true);
        o.WalkTo(o.WarGoal(true, s.SelfPos), null);
        o.routeAct = "capture";
      }
    } else T.tas = 0;
  }
  if (T.acik && L.AutoHunt && o.route == null) {
    const { q, yeni } = izlenen(s), tur = o.GoalType();
    /* Seviye için avlanırken beklenen görev açıldı */
    if (!q) T.av = true;
    else if (T.av && yeni && A.takip && !mesgul(o)) return void ((T.av = false), o.Hud.Toast(`Yeni görev: ${q.Name}`, true), o.WalkToGoal());
    /* Aranan yaratık burada kalmadıysa başka bir sürüye */
    if (yeni || !q || (tur !== "kill" && tur !== "collect")) return;
    const uygun = (m) => (tur === "kill" ? m.Id === q.Target : m.DropsItem(q.Target));
    if (o.world.Views.a.some((v) => v.Snap.Kind === 1 && v.Snap.Anim !== 7 && uz(v.Pos, s.SelfPos) < 26 && uygun(veri.Monsters.a[v.Snap.Def]))) T.bos = n;
    else if (n - T.bos > 7 && !L.InCombat) {
      T.bos = n;
      const burada = diyar(s.SelfPos), h = veri.Zone.Spawns.a.filter((x) => uygun(veri.Monster(x.MonsterId)) && diyar(x.Center) === burada && uz(x.Center, s.SelfPos) > 16 && x !== T.sonYer && veri.Monster(x.MonsterId).Level <= c.Level + 3).sort((x, y) => uz(x.Center, s.SelfPos) - uz(y.Center, s.SelfPos))[0];
      if (h) (T.sonYer = h), o.WalkTo(h.Center, null), (o.routeAct = tur);
    }
  }
};
yontem(E.GameRoot, "Leave", function (eski, ...a) {
  Object.assign(T, SIFIR, { hazir: new Set() });
  return eski(...a);
});

/* ---------- Dünya: OTO, gidilen patrona ve buyruğun yaratığına öncelik verir ---------- */
KOMUT.avp = function (p, k) {
  p.$patron = p.AutoHunt ? String(k.S ?? "").slice(0, 40) : "";
};
KOMUT.tsb = function (p, k) {
  p.$tas = p.AutoHunt && this.stones.a[k.N] ? k.N : null;
};
yontem(E.World, "SetAutoHunt", function (eski, p, ac) {
  p.$patron = "";
  p.$tas = null;
  eski(p, ac);
});
yontem(E.World, "StepAutoHunt", function (eski, p) {
  let b = null;
  /* Sancak görevinde dövüşürken taştan uzaklaşma: uzaktan vuran sınıflar da taşın dibinde durur */
  if (p.$tas != null && !this.sinama && this.Time <= p.AutoUntil) {
    const t = this.stones.a[p.$tas], u = t ? uz(t.Place.Pos, p.Pos) : 99;
    if (!t || t.Owner === p.Side || u > 40) p.$tas = null;
    else if (u > 6 && p.Hp > p.MaxHp * 0.35) {
      E.World.ClearIntent(p);
      p.AutoMove = true;
      this.WalkTo(p, t.Place.Pos, p.Speed, 0.42, 3.6);
      return;
    }
  }
  /* Süren olayın öncelikli hedefi (ortak_yarik.js) */
  if (p.$oncelik && !this.sinama && this.Time <= p.AutoUntil) {
    const m = this.FindMonster(p.$oncelik);
    if (m && !m.Dead && this.CanHit(p, m)) b = m;
  }
  if (!b && this.Time <= p.AutoUntil) {
    if (this.sinama) {
      /* Sınama ve kulede patron tek başına kalınca OTO ona da vurur (ek yerlerin kendi kuralı var) */
      if (!diyar(p.Pos)?.ek) {
        const t = this.Target(p, p.Target), olur = (m) => m.Sinama && !m.Dead && this.CanHit(p, m);
        if (t instanceof E.Monster && olur(t) && uz(t.Pos, p.Pos) < 60) b = t.Def.Boss ? this.NearestMonster(p.Pos, 9, (m) => olur(m) && !m.Def.Boss && m.Target === p.Id) ?? t : t;
        else b = this.NearestMonster(p.Pos, 12, (m) => olur(m) && !m.Def.Boss && m.Target === p.Id) ?? this.NearestMonster(p.Pos, 60, (m) => olur(m) && !m.Def.Boss) ?? this.NearestMonster(p.Pos, 60, olur);
      }
    } else if (p.$patron) b = this.NearestMonster(p.Pos, 32, (m) => m.Def.Id === p.$patron && !m.Dead);
  }
  if (!b) return eski(p);
  if (p.Hp < p.MaxHp * 0.5 && this.Time >= p.PotionReady && p.C.Bag.some((x) => x?.Def.Heal > 0)) this.UseItem(p, -1, "hp");
  p.Target = b.Id;
  if (p.IntentSkill < 0 && this.AutoSkill(p, b)) return;
  if (p.IntentTarget !== b.Id || this.Time > p.IntentUntil - 1) (p.IntentTarget = b.Id), (p.IntentSkill = -1), (p.IntentUntil = this.Time + 4);
});
yontem(E.World, "Wanted", function (eski, p, m) {
  if (eski(p, m)) return true;
  const g = p.C.Ek.g;
  return !!g && buyruklar(this.Data, p.C).some((b, i) => b.tip === "hedef" && b.hedef === m.Def.Id && g.a[i] < b.n);
});

/* ---------- Ekrandaki görev kutusu ---------- */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const t = this.tracker.el;
  t.classList.add("takipli");
  t.append(Object.assign(document.createElement("i"), { className: "takip-ok" }));
  return this;
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const o = oyun(), git = (T.acik && o.route != null) || !!T.yol, hz = !git && T.hazir.size > 0 && T.hazir.has(izlenen(s).q?.Id);
  const k = git ? "gidiyor" : hz ? "hazir" : "";
  if (this.$takipK === k) return;
  this.$takipK = k;
  const l = this.tracker.el.classList;
  l.toggle("gidiyor", k === "gidiyor");
  l.toggle("hazir", k === "hazir");
  document.querySelector(".hud").classList.toggle("yolda", k === "gidiyor");
});

/* Az önce teslim ettiğin kişide işin bittiyse sıradaki görev tek dokunuş uzakta */
yontem(E.Panels, "OpenNpc", function (eski, n) {
  T.teslimde = "";
  eski(n);
});
yontem(E.Panels, "Npc", function (eski) {
  eski();
  const s = this.s, c = s.Self, kisi = this.npc.Id;
  if (T.teslimde !== kisi || s.Data.Quests.a.some((x) => x.TurnIn === kisi && c.QuestReady(x))) return;
  const { q, yeni } = izlenen(s);
  if (!q || q.Repeat || (yeni ? q.Giver : c.QuestReady(q) ? q.TurnIn : "") === kisi) return;
  for (const b of this.foot.el.querySelectorAll(".btn.primary")) b.classList.remove("primary");
  this.foot.Add(Btn("Sıradaki görev", "btn primary", () => oyun().$goreveGit(q.Id)));
});

/* ---------- Görevler penceresi: her satır dokununca gider ---------- */
const simge = (veri, c, q) => {
  switch (q.ObjectiveType) {
    case "kill": return window.eldoria.canavarYuz(veri.Monster(q.Target));
    case "collect": return veri.Item(q.Target)?.Icon ?? "ore";
    case "open": return "chest";
    case "power": return veri.Skills.get_Item(c.Faction.Power)?.Icon ?? "power_fire";
    case "upgrade": return "ors";
    case "capture": return "stone";
    case "soldier": return "sword";
    case "spec": return "person";
    case "trial": return "whirl";
    case "zindan": return "kalp_kristali";
    default: return "sohbet";
  }
};
E.Panels.prototype.Quests = function () {
  const s = this.s, c = s.Self, veri = s.Data, hepsi = veri.Quests.a.filter((q) => q.Faction === c.Faction.Index), P = this;
  const ana = hepsi.filter((q) => !q.Repeat);
  this.title.text = "Görevler";
  this.note.text = `${ana.filter((q) => c.Completed.Contains(q.Id)).length}/${ana.length}`;
  const bolum = (ad) => this.body.Add(Text(ad, "section" + (this.body.el.children.length ? "" : " first")));
  /** Dokunulan bir satır. d: {ikon, ad, alt, oran, sayi, dugme, sinif, git} */
  const kart = (d) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "grv " + (d.sinif ?? "");
    const y = document.createElement("div");
    y.className = "grv-ic";
    y.append(Object.assign(document.createElement("b"), { textContent: d.ad }), Object.assign(document.createElement("span"), { textContent: d.alt }));
    if (d.oran !== undefined) {
      const k = document.createElement("i");
      k.append(Object.assign(document.createElement("u")));
      k.firstChild.style.width = Math.round(Math.min(1, d.oran) * 100) + "%";
      y.append(k);
    }
    b.append(E.UiRoot.Icon(d.ikon, "grv-ikon").el, y);
    if (d.dugme) b.append(Object.assign(document.createElement("em"), { textContent: d.dugme }));
    if (d.git) b.addEventListener("click", () => (P.Clicked?.(), d.git()));
    else b.disabled = true;
    this.body.el.append(b);
  };
  const git = (q) => () => oyun().$goreveGit(q.Id);
  const izl = izlenen(s).q;
  const suren = hepsi.filter((q) => c.Quests.ContainsKey(q.Id)).sort((x, y) => (y === izl) - (x === izl) || c.QuestReady(y) - c.QuestReady(x));
  bolum("Süren görevler");
  if (!suren.length) this.body.Add(Text("Etkin görevin yok. Aşağıdaki görevlerden birine dokun, seni verecek kişiye götüreyim.", "text muted"));
  for (const q of suren) {
    const hz = c.QuestReady(q), n = c.QuestCount(q), kisi = veri.Npc(q.TurnIn).Name;
    kart({ ikon: simge(veri, c, q), ad: q.Name, alt: hz ? (q.ObjectiveType === "talk" ? q.Label : `${kisi} ödülünü verecek`) : `${q.Label}  ${n}/${q.Count}`, oran: hz ? 1 : n / Math.max(1, q.Count), dugme: hz && q.ObjectiveType !== "talk" ? "Teslim et" : "Git", sinif: (hz && q.ObjectiveType !== "talk" ? "hazir" : "") + (q === izl ? " izlenen" : ""), git: git(q) });
    if (q === izl || suren.length < 3) this.body.Add(Text(hz ? q.Done || q.Text : q.Text, "text muted grv-yazi"));
  }
  const butun = [...uygunlar(veri, c, true), ...hepsi.filter((q) => q.Repeat && c.CanAccept(veri, q))];
  const yeni = this.$butunGorev ? butun : butun.slice(0, 5);
  this.$butunGorev = false;
  if (yeni.length) bolum("Seni bekleyen görevler");
  for (const q of yeni) { const k = veri.Npc(q.Giver), d = diyar(veri.Zone.Npcs.Find((x) => x.NpcId === q.Giver)?.Pos ?? s.SelfPos); kart({ ikon: simge(veri, c, q), ad: q.Name, alt: `${k.Name}, ${d ? d.ad : k.Title}${q.Repeat ? " · yinelenir" : ""}`, dugme: "Git", git: git(q) }); }
  if (yeni.length < butun.length) this.body.Add(Btn(`Hepsini göster (${butun.length})`, "btn small", () => ((this.$butunGorev = true), this.OpenQuests())));
  const g = c.Ek.g;
  if (g) {
    const l = buyruklar(veri, c);
    if (l.some((b, i) => !g.o[i])) bolum("Günün buyrukları");
    l.forEach((b, i) => { if (!g.o[i]) { const hz = g.a[i] >= b.n; kart({ ikon: b.ikon, ad: b.ad, alt: hz ? "Bitti, ödülünü al" : `${this.Num(g.a[i])}/${this.Num(b.n)}`, oran: g.a[i] / b.n, dugme: hz ? "Ödül" : b.tip === "dalga" ? "Gir" : "Git", sinif: hz ? "hazir" : "", git: hz ? () => (this.s.Request("gun", 0, i, ""), this.Rebuild()) : () => oyun().$buyrugaGit(i) }); } });
  }
  const sira = ana.filter((q) => !c.Completed.Contains(q.Id) && !c.Quests.ContainsKey(q.Id) && !c.CanAccept(veri, q) && c.Level < q.MinLevel && !ana.some((x) => x.Next === q.Id && !c.Completed.Contains(x.Id))).slice(0, 2);
  if (sira.length) bolum("Sırada");
  for (const q of sira) kart({ ikon: simge(veri, c, q), ad: q.Name, alt: `${q.MinLevel}. seviyede açılır`, sinif: "kapali" });
  const biten = ana.filter((q) => c.Completed.Contains(q.Id));
  if (biten.length) bolum("Tamamlanan"), this.body.Add(Text(biten.map((q) => q.Name).join(", "), "text muted"));
};

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.hud.yolda .interact{display:none}
.tracker.takipli{padding-right:36px!important;min-height:36px}
.takip-ok{position:absolute;right:5px;top:50%;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:radial-gradient(circle at 50% 30%,#8d5f26,#3b210d 78%);box-shadow:0 0 0 1px #000,0 0 0 2px #d9a950,0 1px 4px #000}
.takip-ok::before{content:"";position:absolute;left:9px;top:6px;width:9px;height:12px;background:#fff0c8;clip-path:polygon(0 0,100% 50%,0 100%)}
.tracker.gidiyor .takip-ok{background:radial-gradient(circle at 50% 30%,#4f9a6a,#12402a 78%);animation:takip 1.1s ease-in-out infinite}
.tracker.gidiyor .takip-ok::before{left:7px;top:7px;width:10px;height:10px;clip-path:none;background:linear-gradient(90deg,#eafff0 0 34%,#0000 34% 66%,#eafff0 66%)}
.tracker.hazir{box-shadow:inset 3px 0 0 #ffd977,0 0 12px #ffb84a66}
.tracker.hazir .takip-ok{background:radial-gradient(circle at 50% 30%,#ffcf6a,#a86a14 78%);animation:takip 1.1s ease-in-out infinite}
@keyframes takip{50%{box-shadow:0 0 0 1px #000,0 0 0 2px #ffe3a0,0 0 11px #ffcf6a}}
.grv{display:flex;flex-direction:row;align-items:center;gap:9px;width:100%;min-height:56px;margin:0 0 6px;padding:5px 7px 5px 6px;border:0;border-radius:2px;background:linear-gradient(#2c2125,#150f12);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2caa;text-align:left;font:inherit;color:inherit}
.grv:active{filter:brightness(1.3)}
.grv.izlenen{box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #d9a950}
.grv.hazir{background:linear-gradient(#4a3413,#22150a);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #ffd977,0 0 10px #ffb84a40}
.grv.kapali{opacity:.62}
.grv-ikon{flex:0 0 42px;width:42px;height:42px;border-radius:50%;background-position:center;background-size:contain;background-repeat:no-repeat}
.grv-ic{flex:1 1 auto;min-width:0}
.grv-ic b{display:block;font:15px/18px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe6b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.grv-ic span{display:block;font:13px/16px 'AlegreyaSans-Medium',sans-serif;color:#cdbfa4}
.grv-ic i{display:block;height:6px;margin-top:4px;border-radius:2px;background:#0a0707;box-shadow:0 0 0 1px #000,0 0 0 1.5px #5b4226;overflow:hidden}
.grv-ic u{display:block;height:100%;background:linear-gradient(#ffd777,#a8691a)}
.grv em{flex:0 0 auto;min-width:46px;padding:0 10px;height:32px;border-radius:2px;background:linear-gradient(#c08a38,#6e4316);box-shadow:0 0 0 1px #000,0 0 0 2px #e6bd70;font:14px/32px 'AlegreyaSans-ExtraBold',sans-serif;color:#fff8e2;text-align:center;text-shadow:0 1px 1px #000a}
.grv.hazir em{background:linear-gradient(#ffe08a,#c98a22);color:#3a2206;text-shadow:none}
.grv-yazi{margin:-1px 4px 9px!important}
` }));

/* Üç taş da zaten senin krallığınınsa sancak görevi beklemesin: taşın başında 12 saniye nöbet tutmak yeter */
yontem(E.World, "StepWar", function (eski) {
  eski();
  if (this.Tick % 20) return;
  for (const p of this.players.Values) {
    if (p.Dead) continue;
    let var_ = false;
    for (const x of p.C.Quests) if (this.Data.Quest(x.Key)?.ObjectiveType === "capture" && !p.C.QuestReady(this.Data.Quest(x.Key))) var_ = true;
    const hepsi = var_ && this.stones.a.every((t) => t.Owner === p.Side), yakin = hepsi && this.stones.a.some((t) => uz(t.Place.Pos, p.Pos) < 9);
    p.$nobet = yakin ? (p.$nobet ?? 0) + 1 : 0;
    if (p.$nobet >= 12) (p.$nobet = 0), this.QuestProgress(p, "capture", ""), this.Toast(p, "Savaş taşını korudun", 1);
  }
});
