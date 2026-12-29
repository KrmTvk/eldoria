// ELDORIA 3.6.0: kişisel ev. Üç kademeli ev, bahçede on yedi eşya yeri, kendi depon, boss vitrini, yoldaşların dolaştığı köşe ve misafirler.
//   Bahçe dünyada ayrı bir yerdedir (ekplan.js "ev"); eşyalar, yoldaşlar, vitrin ve misafirler yalnız görüntüdür, eşyanın engeli harekete eklenir.
//   Kayıt: Ek.kn = { s: kademe, m: [alınan eşya bitleri], y: [her yerdeki eşya + 1], t: [vitrindeki boss sırası + 1], z: dinlenme sonu, r: sonraki dinlenme, g: [misafir no], h: [gün, armağan bitleri] } · kendi deposu: evdepo
import { yontem, sar, olay, tam, V, TOZ, Text, Btn, Icon, Box, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz, DEFTER, YOLDASLAR, yoldasKur, yoldasOyna, yoldasSil } from "./yasam.js";
import { petKur, petOyna, petSil } from "./yoldas.js";
import { diyar, EKYER } from "./diyar.js";
import { PLAN } from "./ekplan.js";
import { EVLER, YUVA, VITRIN, PET_YERI, ESYA } from "./ev_yer.js";
import { kadro, hal, yzIsik, soyle } from "./oyuncular.js";
import { modelAdi } from "./kadin.js";
import { isikVer } from "./nostalji.js";
import { yuru } from "./sehir.js";
import { ZINDAN, zindanSayi } from "./zindan.js";
import { bitenBolum } from "./gorev.js";
import { cevrimici, ar } from "./arkadas.js";
import { el, sayi, gunNo, kar } from "./cuzdan.js";
import { kesik } from "./kamera.js";
const { U, E, assets } = window.eldoria;
const W = E.World.prototype, P0 = PLAN.ev, YER = EKYER.find((d) => d.id === "ev");
const uz = (a, b, c, d) => Math.hypot(a - c, b - d);
const evde = (p) => Math.abs(p.X - P0.x) < 100 && Math.abs(p.Z - P0.z) < 100;
export const kn = (c) => c.Ek.kn;
const alinmis = (k, i) => ((k.m[Math.floor(i / 30)] ?? 0) >> i % 30) & 1;
const sonYemek = 28800, DINLENME = 3600;

/* ================================================================ Kayıt */
const bos = () => ({ s: 0, m: [0, 0], y: YUVA.map(() => 0), t: [0, 0, 0, 0], z: 0, r: 0, g: [], h: [0, 0] });
Object.defineProperty(E.Character.prototype, "EvDepo", { get() { return (this.$evdepo ??= []); } });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).kn;
    if (o?.s) {
      const n = tam(o.s, 1, 3);
      c.Ek.kn = { s: n, m: [0, 1].map((i) => tam(o.m?.[i], 0, 2 ** 30 - 1)), y: YUVA.map((_, i) => tam(o.y?.[i], 0, ESYA.length)), t: VITRIN.map((_, i) => tam(o.t?.[i], 0, 999)), z: tam(o.z, 0, 4e9), r: tam(o.r, 0, 4e9), g: (Array.isArray(o.g) ? o.g : []).slice(0, 5).map((x) => tam(x, 0, 61)), h: [tam(o.h?.[0], 0, 1e6), tam(o.h?.[1], 0, 2 ** 30)] };
      const d = j.$get$String("evdepo");
      if (!d.IsNull) for (let i = 0; i < EVLER[n].depo; i++) c.EvDepo[i] = E.Character.StackFrom(veri, d.$get$Int32(i));
    }
  } catch {}
  return c;
});
yontem(E.Character, "ToJson", function (eski) {
  const j = eski();
  if (!this.$evdepo?.some(Boolean)) return j;
  const l = E.Json.Arr();
  for (let i = 0; i < EVLER[kn(this)?.s ?? 1].depo; i++) l.Add$Json(E.Character.StackJson(this.EvDepo[i] ?? null));
  return j.Set$String$Json("evdepo", l);
});
/* Dinlenmiş savaşçı bir saat daha çok öğrenir */
(window.eldoria.$ekGuc ??= []).push((c) => ((c.Ek.kn?.z ?? 0) > simdi() ? { Xp: 8 } : null));

/* ================================================================ Koşullar */
const kosulTamam = (c, e) => {
  const k = e[7];
  return !k || (k[0] === "zindan" ? zindanSayi(c, k[1]) >= k[2] : k[0] === "tas" ? (c.Ek.sn?.y[0] ?? 0) >= k[1] : k[0] === "bolum" ? bitenBolum(c) >= k[1] : k[0] === "sezon" ? !!window.eldoria.$sezonSancak?.(c) : false);
};
const kosulYaz = (e) => { const k = e[7]; return k[0] === "zindan" ? `${ZINDAN[k[1]].ad}: ${k[2]} kez bitir` : k[0] === "tas" ? `${k[1]} savaş taşı al` : k[0] === "bolum" ? "Hikâyenin yedi bölümünü bitir" : `Sezonun ${k[1]}. basamağı`; };
/** Vitrine konabilecek bosslar: defterde en az bir kez yendiklerin */
const bosslar = (veri, c) => DEFTER.map((id, i) => ({ i, id, d: veri.Monster(id), n: c.Ek.d?.[i] ?? 0 })).filter((x) => x.d?.Boss && x.n > 0);

/* ================================================================ Komutlar */
const engelKur = (w, c) => {
  const k = kn(c), l = [], d = (x, z, r) => l.push(Object.assign(new E.Zone_Collider(), { X: P0.x + x, Z: P0.z + z, Radius: r, Bound: r }));
  l.push(...w.Zone.colliders.a.filter((q) => uz(q.X, q.Z, P0.x, P0.z) < 120));
  if (k) {
    const e = EVLER[k.s], [a, b] = e.engel;
    l.push(Object.assign(new E.Zone_Collider(), { X: P0.x + e.yer[0], Z: P0.z + e.yer[1], Cos: 1, Sin: 0, HalfX: a, HalfZ: b, Box: true, Bound: Math.hypot(a, b) }));
    YUVA.forEach(([x, z], i) => { const q = ESYA[k.y[i] - 1]; if (q) d(x, z, q[6]); });
    VITRIN.forEach(([x, z], i) => k.t[i] && d(x, z, 0.9));
  }
  YER.$engel = l;
};
/** S: al, buyut, git, koy:<yer>:<eşya+1>, esya:<sıra>, vit:<yer>:<boss+1>, din, davet:<no>, yolla:<no>, dkoy:<göz>, dal:<göz> */
KOMUT.evk = function (p, k) {
  const c = p.C, [is, a, b] = String(k.S).split(":"), x = +a || 0, y = +b || 0;
  let q = kn(c);
  if (is === "al" || is === "buyut") {
    const s = is === "al" ? 1 : (q?.s ?? 0) + 1, e = EVLER[s];
    if (!e || (is === "al" ? q : !q)) return;
    if (c.Level < e.sv) return this.Fail(p, `${e.ad} için ${e.sv}. seviye gerekir.`);
    if (c.Gold < e.altin) return this.Fail(p, "Altının yetmiyor.");
    if (Object.entries(e.mal).some(([id, n]) => c.CountOf(id) < n)) return this.Fail(p, "Malzemen eksik.");
    c.Gold -= e.altin;
    for (const [id, n] of Object.entries(e.mal)) c.RemoveItem(id, n);
    if (!q) q = c.Ek.kn = bos();
    q.s = s;
    if (evde(p.Pos)) engelKur(this, c);
    this.Emit(olay({ T: "evk", S: is, N: s, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    return p.Touch();
  }
  if (!q) return;
  if (is === "git") {
    if (evde(p.Pos) || p.Dead) return;
    if (this.sinama || diyar(p.Pos)?.ek) return this.Fail(p, "Önce buradaki mücadeleyi bitir.");
    if (this.Time < p.CombatUntil) return this.Fail(p, "Dövüşürken eve gidilmez.");
    engelKur(this, c);
    this.Isinla(p, P0.x + P0.giris[0], P0.z + P0.giris[1], 0);
    this.Emit(olay({ T: "ekg", S: "ev", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    /* Misafirler günde bir kez eli boş gelmez */
    if (q.h[0] !== gunNo()) q.h = [gunNo(), 0];
    let n = 0;
    q.g = q.g.filter((no) => cevrimici(kadro(this.Data)[no]));
    q.g.forEach((no, i) => { if (!((q.h[1] >> i) & 1)) (q.h[1] |= 1 << i), n++; });
    if (n) this.Ver(p, TOZ, n), this.Ver(p, "ot_adacayi", n * 2), this.Toast(p, `Misafirlerin eli boş gelmedi: ${n} Kadim Kristal, ${n * 2} Mor Adaçayı`, 1);
  } else if (is === "esya") {
    const e = ESYA[x];
    if (!e || alinmis(q, x)) return;
    if (!kosulTamam(c, e)) return this.Fail(p, kosulYaz(e) + ".");
    if (c.Gold < e[4]) return this.Fail(p, "Altının yetmiyor.");
    c.Gold -= e[4];
    q.m[Math.floor(x / 30)] |= 1 << x % 30;
    this.Emit(olay({ T: "evk", S: "esya", N: x, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  } else if (is === "koy") {
    const yv = YUVA[x], e = ESYA[y - 1];
    if (!yv || yv[4] > q.s || (y && (!e || !alinmis(q, y - 1) || e[3] > yv[3]))) return;
    q.y[x] = y;
    engelKur(this, c);
    if (evde(p.Pos)) p.Pos = this.Zone.Resolve(p.Pos, 0.42);
  } else if (is === "vit") {
    if (!VITRIN[x] || VITRIN[x][3] > q.s) return;
    if (y && !bosslar(this.Data, c).some((z) => z.i === y - 1)) return;
    if (y) q.t = q.t.map((t) => (t === y ? 0 : t));
    q.t[x] = y;
    engelKur(this, c);
  } else if (is === "din") {
    const t = Math.floor(simdi());
    if (!evde(p.Pos)) return this.Fail(p, "Dinlenmek için evinde olmalısın.");
    if (t < q.r) return this.Fail(p, `${sureYaz(q.r - t)} sonra yeniden dinlenebilirsin.`);
    q.z = t + DINLENME;
    q.r = t + sonYemek;
    p.RefreshStats();
    p.Hp = p.MaxHp;
    p.Mp = p.MaxMp;
    this.Emit(olay({ T: "evk", S: "din", N: 1, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  } else if (is === "davet") {
    const o = kadro(this.Data)[x];
    if (!o || q.g.includes(x) || !ar(c).d.includes(x)) return;
    if (!cevrimici(o)) return this.Fail(p, `${o.ad} şu an çevrimdışı.`);
    if (q.g.length >= EVLER[q.s].misafir) return this.Fail(p, `Bu evde en çok ${EVLER[q.s].misafir} misafir ağırlanır.`);
    q.g.push(x);
    this.Toast(p, `${o.ad} evine geliyor`, 1);
  } else if (is === "yolla") q.g = q.g.filter((n) => n !== x);
  else if (is === "dkoy" || is === "dal") {
    if (!evde(p.Pos) && !this.Zone.InSafeZone(p.Pos)) return this.Fail(p, "Ev depon evinde ya da başkentte açılır.");
    const n = EVLER[q.s].depo, D = c.EvDepo;
    while (D.length < n) D.push(null);
    const [A, B] = is === "dal" ? [D, c.Bag] : [c.Bag, D], s = A[x];
    if (!s) return;
    if (s.Def.Stack > 1) for (const z of B) if (z && z.Def === s.Def && z.Plus === s.Plus && s.Count > 0) { const t = Math.min(s.Count, z.Def.Stack - z.Count); (z.Count += t), (s.Count -= t); }
    if (s.Count > 0) { const i = B.findIndex((z) => z == null); if (i < 0) return p.Touch(), this.Fail(p, is === "dal" ? "Çantan dolu." : "Ev depon dolu."); B[i] = s; }
    A[x] = null;
  } else return;
  p.Touch();
};
/* Kapıdan yürüyüp çıkılır; misafiri çevrimdışı olan bahçede kalmaz */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 10 !== 4 || !evde(p.Pos)) return;
  if (!kn(p.C)) return KOMUT.zcik.call(this, p);
  if (!YER.$engel || YER.$evK !== this) (YER.$evK = this), engelKur(this, p.C);
  if (p.Pos.Z - P0.z < -29.5) KOMUT.zcik.call(this, p);
});
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "evk");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "evk") return eski(o);
  const y = this.fx.Ground(V(o.X, o.Z));
  if (o.S === "al" || o.S === "buyut") {
    this.fx.Column(y, new U.Color(1, 0.8, 0.45));
    this.hud.Banner(EVLER[o.N].ad, o.S === "al" ? "Artık bir evin var" : "Evin büyüdü", 3.4);
    this.sound.Play("levelup", 1, 0, 0.9);
  } else if (o.S === "din") this.hud.Banner("Dinlendin", "Bir saat boyunca deneyim +%8", 3), this.sound.Play("buff", 0.9, 0, 0.9);
  else this.hud.Toast(`${ESYA[o.N][1]} artık senin`, true), this.sound.Play("loot", 0.8, 0, 1);
});

/* ================================================================ Bahçenin görüntüsü */
const G = { w: null, ak: "", l: [], c: [], ust: null };
const temizle = () => {
  for (const x of G.l) U.$dead?.(x) || U.Object.Destroy(x);
  for (const k of G.c) k.sil();
  G.l = []; G.c = []; G.ak = "";
};
const PAL = ["fire", "ice", "shadow", "neutral"], YAP = {};
/** Rengini verir; ağaç ve saksıların dal kartları yaprak dokusunu kullanır */
export const boya = (g, ad, f) => {
  E.Art.Paint(g.GetComponentsInChildren(U.Renderer), f);
  const l = assets.models[ad]?.parts?.filter((q) => q.yap).map((q) => q.geometry.attributes.position.count);
  if (l?.length) g.$o.traverse((x) => { if (x.isMesh && l.includes(x.geometry.attributes.position.count)) x.material = YAP[ad + f] ??= globalThis.$doku.yaprak(PAL[f], null, ad); });
};
/** Kamerayla kahraman arasına girince seyrelsin (kamera.js) */
export const seyrelt = (o) => o.traverse((x) => { if (x.isMesh && x.material && !Array.isArray(x.material) && !x.material.$yaprak) x.material = kesik(x.material); });
const dik = (w, ad, x, z, yon, s, f, yk = 0) => {
  if (!assets.models[ad]) return null;
  const g = assets.spawn(ad, w.transform), X = P0.x + x, Z = P0.z + z;
  g.transform.position = new U.Vector3(X, w.session.Data.Zone.Height(X, Z) + yk, Z);
  g.transform.rotation = U.Quaternion.Euler(0, yon, 0);
  g.transform.localScale = new U.Vector3(s, s, s);
  boya(g, ad, f);
  seyrelt(g.$o);
  G.l.push(g);
  return g;
};
/** Bahçede dolaşan canlı: yoldaş ya da misafir */
const gezen = (w, { merkez, yari, hiz, yuk = 0, cevir = 0, oyna, sil, go, ad }) => {
  const bosluk = (x, z) => !(G.engel ?? []).some((q) => uz(x, z, q[0], q[1]) < q[2] + 1);
  const nokta = () => { for (let i = 0; ; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * yari, x = merkez[0] + Math.sin(a) * r, z = merkez[1] + Math.cos(a) * r; if (bosluk(x, z) || i > 14) return [x, z]; } };
  const [ix, iz] = nokta(), k = { x: ix, z: iz, yaw: Math.random() * 360, bekle: Math.random() * 3, hx: 0, hz: 0, sil: () => (sil(), ad?.remove()) };
  k.hx = k.x; k.hz = k.z;
  k.adim = (dt, zone, engel) => {
    const dx = k.hx - k.x, dz = k.hz - k.z, u = Math.hypot(dx, dz);
    let kosar = false;
    if ((k.bekle -= dt) <= 0) {
      if (u < 0.3) { [k.hx, k.hz] = nokta(); if (Math.random() < 0.6) k.bekle = 2 + Math.random() * 6; }
      else {
        const s = Math.min(u, hiz * dt), nx = k.x + (dx / u) * s, nz = k.z + (dz / u) * s;
        if (engel.some((q) => uz(nx, nz, q[0], q[1]) < q[2] + 0.5 && uz(nx, nz, q[0], q[1]) < uz(k.x, k.z, q[0], q[1]))) (k.hx = k.x), (k.hz = k.z), (k.bekle = 0.6);
        else (k.x = nx), (k.z = nz), (kosar = true), (k.yaw += U.Mathf.DeltaAngle(k.yaw, (Math.atan2(dx, dz) * 180) / Math.PI) * (1 - Math.exp(-7 * dt)));
      }
    }
    const X = P0.x + k.x, Z = P0.z + k.z, Y = zone.Height(X, Z) + (typeof yuk === "function" ? yuk() : yuk);
    const t = go().transform;
    t.position = new U.Vector3(X, Y, Z);
    t.rotation = U.Quaternion.Euler(typeof cevir === "function" ? cevir(kosar) : cevir, k.yaw, 0);
    oyna(dt, kosar);
    if (ad) {
      const q = w.rig?.Camera?.WorldToViewportPoint(new U.Vector3(X, Y + 2.25, Z)), g = q && q.z > 1 && q.x > 0.03 && q.x < 0.97 && q.y > 0.12 && q.y < 0.95 && !oyun().Panels.Open;
      if (g) ad.style.transform = `translate(-50%,-100%) translate(${(q.x * 100).toFixed(2)}vw,${((1 - q.y) * U.Screen.height).toFixed(1)}px)`;
      if (k.g !== g) ad.style.display = (k.g = g) ? "" : "none";
    }
  };
  G.c.push(k);
};
const heykel = (w, d, x, z, yon) => {
  const v = E.Art.Spawn(d.Model, w.transform)?.GetComponent(E.EntityVisual);
  if (!v) return;
  const kut = window.eldoria.$kutu?.(d.Model), boy = Math.min(0.5, 1.5 / Math.max(1, kut ?? 3)), X = P0.x + x, Z = P0.z + z;
  v.Setup(boy, 3, new U.Color(0.92, 0.66, 0.34));
  v.transform.position = new U.Vector3(X, w.session.Data.Zone.Height(X, Z) + 0.92, Z);
  v.transform.rotation = U.Quaternion.Euler(0, yon, 0);
  v.player?.Play("Idle", true, true, 1);
  v.player?.Update(0.2);
  G.l.push(v.gameObject);
};
const SOZ = ["Bahçen güzel olmuş", "Şu taraf biraz boş, bir ağaç koysan", "Ateşin başı iyi geldi", "Vitrindekini tek başına mı devirdin?", "Yoldaşların beni kokladı, sevdiler galiba", "Bir dahakine ben de bir fıçı getiririm"];
const kur = (w, c) => {
  temizle();
  const k = kn(c), f = c.Faction.Index, D = w.session.Data, e = EVLER[k.s];
  G.engel = [[e.yer[0], e.yer[1], Math.max(...e.engel) + 0.8], ...YUVA.map(([x, z], i) => { const q = ESYA[k.y[i] - 1]; return q ? [x, z, q[6]] : null; }).filter(Boolean), ...VITRIN.filter((v) => v[3] <= k.s).map(([x, z]) => [x, z, 1])];
  dik(w, e.model, e.yer[0], e.yer[1], 0, e.s, f);
  YUVA.forEach(([x, z, yon], i) => { const q = ESYA[k.y[i] - 1]; if (q) dik(w, q[2], x, z, yon + 180 + (q[8] ?? 0), q[5], q[0] === "kiraz" || q[0] === "mese" ? 1 : f); });
  VITRIN.forEach(([x, z, yon, s], i) => { if (s > k.s) return; kaide(w, x, z); const d = k.t[i] && D.Monster(DEFTER[k.t[i] - 1]); if (d) heykel(w, d, x, z, yon); });
  /* Yoldaş köşesi: kazanılan küçük dostlar ve evde bekleyen sınıf yoldaşı */
  const sahip = c.Ek.y?.[0] ?? 0, yanda = window.eldoria.$petVar?.(c) ? 0 : c.Ek.y?.[1] ?? 0;
  YOLDASLAR.forEach((d, i) => { if (!d || !(sahip & (1 << i)) || yanda === i) return; const q = yoldasKur(i, w.transform, f), g = q.d.ucar; gezen(w, { merkez: PET_YERI, yari: PET_YERI[2], hiz: 1.5, yuk: g ? () => 1.1 + Math.sin(U.Time.time * 2.2 + i) * 0.18 : 0, cevir: d.model === "baykus" ? 20 : 0, go: () => q.v.gameObject, oyna: (dt, kos) => yoldasOyna(q, dt, kos), sil: () => yoldasSil(q) }); });
  if (c.Ek.pt?.as && !window.eldoria.$petVar?.(c)) { const q = petKur(c.Class.Pet, c.Ek.pt.gs || c.Ek.pt.as, c.Ek.pt.g, f, w.transform), g = q.d.ucar; gezen(w, { merkez: PET_YERI, yari: PET_YERI[2], hiz: 1.7, yuk: g ? () => g * 0.7 + (q.salla ?? 0) : 0, go: () => q.go, oyna: (dt, kos) => petOyna(q, dt, kos), sil: () => petSil(q) }); }
  for (const no of k.g) {
    const o = kadro(D)[no];
    if (!cevrimici(o)) continue;
    const v = E.Art.Spawn(modelAdi(o.sinif, o.kadin), w.transform).GetComponent(E.EntityVisual), ad = el("div", "gezgin-ad", el("b", "", o.ad), el("span", "", "Sv " + hal(o).sv));
    v.Setup(1, o.f, U.Color.white);
    isikVer(v, yzIsik(o));
    v.GetComponentInChildren(U.Renderer).$giysi?.(window.eldoria.svRengi(["fire", "ice", "shadow"][o.f], hal(o).sv, o.no % 5 < 2));
    yuru(v);
    w.hud.world.el.append(ad);
    gezen(w, { merkez: [0, -4], yari: 13, hiz: 1.45, go: () => v.gameObject, ad, oyna: (dt, kos) => (v.player?.Play(kos ? "Run" : "Idle", true, false, kos ? 0.42 : 1), v.player?.Update(dt)), sil: () => U.Object.Destroy(v.gameObject) });
  }
};
/* Vitrinin taş kaidesi */
const T = window.eldoria.R.THREE;
let KAIDE = null;
const kaide = (w, x, z) => {
  KAIDE ??= [new T.CylinderGeometry(0.78, 0.94, 0.9, 8), new T.MeshStandardMaterial({ color: 0x857d72, roughness: 0.95, metalness: 0 }), new T.CylinderGeometry(0.9, 0.86, 0.12, 8), new T.MeshStandardMaterial({ color: 0x6b6259, roughness: 0.9, metalness: 0 })];
  const X = P0.x + x, Z = P0.z + z, y = w.session.Data.Zone.Height(X, Z), g = new T.Group(), a = new T.Mesh(KAIDE[0], KAIDE[1]), b = new T.Mesh(KAIDE[2], KAIDE[3]);
  a.position.y = 0.42; b.position.y = 0.88;
  a.castShadow = a.receiveShadow = b.receiveShadow = true;
  g.add(a, b);
  g.position.set(-X, y, Z);
  window.eldoria.R.scene.add(g);
  G.c.push({ adim() {}, sil: () => window.eldoria.R.scene.remove(g) });
};
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, c = s.Self, var_ = !!kn(c) && evde(s.SelfPos);
  if (!var_) { if (G.w) temizle(), (G.w = null); return; }
  const k = kn(c), ak = JSON.stringify([k.s, k.y, k.t, k.g.filter((n) => cevrimici(kadro(s.Data)[n])), c.Ek.y?.[0], c.Ek.y?.[1], !!window.eldoria.$petVar?.(c), c.Ek.pt?.as]);
  if (G.w !== this || G.ak !== ak) {
    G.w = this;
    kur(this, c);
    G.ak = ak;
    G.soz = U.Time.unscaledTime + 6;
  }
  for (const q of G.c) q.adim(dt, s.Data.Zone, G.engel);
  if (k.g.length && U.Time.unscaledTime > (G.soz ?? 0)) { G.soz = U.Time.unscaledTime + 38 + Math.random() * 40; const l = k.g.map((n) => kadro(s.Data)[n]).filter(cevrimici); if (l.length && !E.GameSettings.$sessiz) soyle(s, l[Math.floor(Math.random() * l.length)].ad, SOZ[Math.floor(Math.random() * SOZ.length)], "genel"); }
});
yontem(E.WorldRenderer, "End", function (eski) { temizle(); G.w = null; eski(); });
/* Evdeyken üstte düzenleme düğmesi */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const g = evde(s.SelfPos) && !!kn(s.Self);
  if (!this.$evDug) { if (!g) return; this.$evDug = Btn("Evi düzenle", "btn small ev-dug", () => oyun().Menu("ev")); this.root.el.append(this.$evDug.el); }
  if (this.$evG !== g) this.$evDug.el.style.display = (this.$evG = g) ? "" : "none";
});

/* ================================================================ Pencere */
const SEKME = ["Ev", "Eşya", "Vitrin", "Depo", "Misafir"], BOY = ["Küçük", "Orta", "Büyük"];
const malYaz = (D, m) => Object.entries(m).map(([id, n]) => `${n} ${D.Item(id).Name}`).join(", ");
/* Eşyaların küçük resimleri tek dosyada, altı sütun (tools/ev_resim.mjs) */
const LEVHA = new URL("./assets/ui/ev_esya.webp", import.meta.url).href;
const resim = (e) => { const d = el("i", "ev-ikon"), i = ESYA.indexOf(e); d.style.background = `url("${LEVHA}") ${(i % 6) * 20}% ${Math.floor(i / 6) * 25}% / 600% 500%`; return d; };
const kare = (e, alt, sag, sinif = "") => el("div", "ev-satir" + sinif, resim(e), el("div", "ev-govde", el("b", "", e[1]), el("span", "", alt)), ...(sag ? [sag.el ?? sag] : []));
const BOLUM = [
  function ev(P, c, k, iste) {
    const D = P.s.Data, B = P.body.el, e = EVLER[k?.s ?? 0], n = EVLER[(k?.s ?? 0) + 1], burada = evde(P.s.SelfPos);
    if (!k) {
      P.body.Add(Text("Kendine ait bir bahçe: eşya koy, yenip geldiğin bossları sergile, yoldaşların dolaşsın, arkadaşlarını çağır. Kendi deposu da var.", "text"));
    } else {
      B.append(el("div", "ev-bas", el("b", "", e.ad), el("span", "", `${k.y.filter(Boolean).length}/${YUVA.filter((y) => y[4] <= k.s).length} yer dolu · ${e.depo} göz depo · ${e.misafir} misafir`)));
      const t = Math.floor(simdi()), din = k.z > t;
      const b = Btn(din ? sureYaz(k.z - t) : t < k.r ? sureYaz(k.r - t) : "Dinlen", "btn small" + (!din && t >= k.r && burada ? " primary" : ""), iste("din"));
      b.SetEnabled(!din && t >= k.r && burada);
      B.append(el("div", "ev-satir", Icon("ay", "ev-ikon2").el, el("div", "ev-govde", el("b", "", "Ateşin başında dinlen"), el("span", "", din ? "Dinlenmişsin: deneyim +%8" : "Canın dolar, bir saat deneyim +%8. Sekiz saatte bir.")), b.el));
    }
    if (n) {
      P.body.Add(Text(k ? "Sıradaki kademe" : "İlk evin", "section"));
      const mal = Object.entries(n.mal), tm = c.Gold >= n.altin && c.Level >= n.sv && mal.every(([id, a]) => c.CountOf(id) >= a), b = Btn(k ? "Büyüt" : "Satın al", "btn small" + (tm ? " primary" : ""), iste(k ? "buyut" : "al"));
      b.SetEnabled(tm);
      B.append(el("div", "ev-satir yeni", el("div", "ev-govde", el("b", "", n.ad), el("span", "", `${n.depo} göz depo · ${n.misafir} misafir · ${YUVA.filter((y) => y[4] <= (k?.s ?? 0) + 1).length} eşya yeri`), el("em", c.Gold >= n.altin ? "ok" : "", `${sayi(n.altin)} altın`), ...(c.Level < n.sv ? [el("em", "", `${n.sv}. seviye`)] : []), ...mal.map(([id, a]) => el("em", c.CountOf(id) >= a ? "ok" : "", `${D.Item(id).Name} ${sayi(Math.min(a, c.CountOf(id)))}/${a}`))), b.el));
    } else P.body.Add(Text("Evin en büyük hâlinde.", "text muted"));
    if (k) P.foot.Add(burada ? Btn("Çık", "btn primary", () => (P.Close(), P.s.Request("zcik", 0, 0, ""))) : Btn("Eve git", "btn primary", () => (P.Close(), P.s.Request("evk", 0, 0, "git"))));
  },
  function esya(P, c, k, iste) {
    const B = P.body.el, sec = P.$evY;
    if (sec != null) {
      const y = YUVA[sec], simdiki = k.y[sec];
      P.body.Add(Text(`${y[5]} · ${BOY[y[3]].toLocaleLowerCase("tr")} yer`, "section first"));
      if (simdiki) B.append(kare(ESYA[simdiki - 1], "Şu an burada", Btn("Kaldır", "btn small", () => ((P.$evY = null), iste(`koy:${sec}:0`)()))));
      const l = ESYA.map((e, i) => [e, i]).filter(([e, i]) => e[3] <= y[3] && i !== simdiki - 1).sort((a, b) => alinmis(k, b[1]) - alinmis(k, a[1]) || b[0][3] - a[0][3] || a[0][4] - b[0][4]);
      for (const [e, i] of l) {
        const al = alinmis(k, i), ok = kosulTamam(c, e);
        const b = al ? Btn("Koy", "btn small primary", () => ((P.$evY = null), iste(`koy:${sec}:${i + 1}`)())) : Btn(e[4] ? sayi(e[4]) : "Al", "btn small altinli" + (ok && c.Gold >= e[4] ? " primary" : ""), iste(`esya:${i}`));
        if (!al) b.SetEnabled(ok && c.Gold >= e[4]);
        B.append(kare(e, al ? BOY[e[3]] : e[7] && !ok ? kosulYaz(e) : `${BOY[e[3]]} · bir kez al, istediğin yere koy`, b, al ? "" : " yok"));
      }
      P.foot.Add(Btn("Yerler", "btn primary", () => ((P.$evY = null), P.Rebuild())));
      return;
    }
    P.body.Add(Text("Bir yere dokun, oraya ne koyacağını seç. Aldığın eşyayı birden çok yere koyabilirsin.", "text muted"));
    YUVA.forEach((y, i) => {
      const acik = y[4] <= k.s, e = ESYA[k.y[i] - 1], d = el("button", "ev-yuva" + (acik ? "" : " kapali"), e ? resim(e) : el("i", "ev-ikon bos", acik ? "+" : ""), el("div", "ev-govde", el("b", "", y[5]), el("span", "", !acik ? `${EVLER[y[4]].ad} ile açılır` : e ? e[1] : `Boş · ${BOY[y[3]].toLocaleLowerCase("tr")}`)));
      d.type = "button";
      if (acik) d.addEventListener("click", () => ((P.$evY = i), P.Clicked?.(), (P.body.scrollOffset = U.Vector2.zero.$c()), P.Rebuild()));
      B.append(d);
    });
  },
  function vitrin(P, c, k, iste) {
    const D = P.s.Data, B = P.body.el, l = bosslar(D, c);
    P.body.Add(Text("Yendiğin bossların heykeli bahçede durur. Gelen herkes görür.", "text muted"));
    if (P.$evV != null) {
      const v = P.$evV;
      P.body.Add(Text(`${v + 1}. kaide`, "section first"));
      if (k.t[v]) B.append(el("div", "ev-satir", el("div", "ev-govde", el("b", "", "Kaideyi boşalt")), Btn("Boşalt", "btn small", () => ((P.$evV = null), iste(`vit:${v}:0`)())).el));
      for (const x of l) B.append(el("div", "ev-satir", Icon(window.eldoria.canavarYuz(x.d), "ev-ikon2").el, el("div", "ev-govde", el("b", "", x.d.Name), el("span", "", `${x.n} kez yendin`)), Btn(k.t.includes(x.i + 1) ? "Taşı" : "Koy", "btn small primary", () => ((P.$evV = null), iste(`vit:${v}:${x.i + 1}`)())).el));
      if (!l.length) P.body.Add(Text("Henüz yendiğin boss yok.", "text"));
      P.foot.Add(Btn("Kaideler", "btn primary", () => ((P.$evV = null), P.Rebuild())));
      return;
    }
    VITRIN.forEach((y, i) => {
      const acik = y[3] <= k.s, d = k.t[i] ? D.Monster(DEFTER[k.t[i] - 1]) : null, b = el("button", "ev-yuva" + (acik ? "" : " kapali"), d ? Icon(window.eldoria.canavarYuz(d), "ev-ikon2").el : el("i", "ev-ikon bos", acik ? "+" : ""), el("div", "ev-govde", el("b", "", `${i + 1}. kaide`), el("span", "", !acik ? `${EVLER[y[3]].ad} ile açılır` : d ? d.Name : "Boş")));
      b.type = "button";
      if (acik) b.addEventListener("click", () => ((P.$evV = i), P.Clicked?.(), P.Rebuild()));
      B.append(b);
    });
  },
  function depo(P, c, k, iste) {
    const n = EVLER[k.s].depo, D = c.EvDepo, acik = evde(P.s.SelfPos) || P.s.Data.Zone.InSafeZone(P.s.SelfPos);
    P.body.Add(Text(acik ? "Dokunduğun eşya karşı tarafa geçer." : "Ev depon evinde ya da başkentte açılır.", "text muted"));
    const kutu = (a, is, top) => { const w = Box("wrap", []); for (let i = 0; i < top; i++) { const s = a[i] ?? null; w.Add(P.Slot(s, false, null, () => s && acik && P.s.Request("evk", 0, 0, `${is}:${i}`))); } P.body.Add(w); };
    P.body.Add(Text(`Ev deposu ${D.filter(Boolean).length}/${n}`, "section"));
    kutu(D, "dal", n);
    P.body.Add(Text(`Çanta ${c.Bag.filter(Boolean).length}/${c.Bag.length}`, "section"));
    kutu(c.Bag, "dkoy", c.Bag.length);
  },
  function misafir(P, c, k, iste) {
    const K = kadro(P.s.Data), B = P.body.el, l = ar(c).d.map((n) => K[n]).sort((a, b) => cevrimici(b) - cevrimici(a)), en = EVLER[k.s].misafir;
    P.body.Add(Text(`Aynı anda ${en} arkadaşın bahçende dolaşabilir. Günde bir kez küçük bir armağan getirirler.`, "text muted"));
    if (!l.length) return void (P.body.Add(Text("Önce arkadaş ekle: Menü, Arkadaşlar.", "text")), P.foot.Add(Btn("Arkadaşlar", "btn primary", () => P.Go("arkadas"))));
    for (const o of l) {
      const ic = k.g.includes(o.no), on = cevrimici(o), b = ic ? Btn("Uğurla", "btn small", iste("yolla:" + o.no)) : on ? Btn("Davet et", "btn small" + (k.g.length < en ? " primary" : ""), iste("davet:" + o.no)) : null;
      B.append(el("div", "ar-satir" + (on ? "" : " yok"), Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "ar-yuz f" + o.f).el, el("div", "ar-govde", el("b", "", o.ad, el("i", on ? "on" : "")), el("span", "", ic ? (on ? "Bahçende" : "Çevrimdışı, dönünce gelir") : on ? `Sv ${hal(o).sv} ${o.sinif.Name}` : "Çevrimdışı")), ...(b ? [b.el] : [])));
    }
    P.body.Add(Text("Arkadaşların yapay zekâ oyunculardır.", "text muted"));
  },
];
PENCERE.ev = function () {
  const c = this.s.Self, k = kn(c), no = k ? (this.$evS ??= 0) : 0, B = this.body.el;
  this.title.text = "Evim";
  this.note.text = k ? EVLER[k.s].ad : "";
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (k) {
    const cub = el("div", "ln-sekme gp-sekme");
    SEKME.forEach((ad, i) => { const b = el("button", i === no ? "on" : "", ad); b.type = "button"; b.addEventListener("click", () => ((this.$evS = i), (this.$evY = this.$evV = null), this.Clicked?.(), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())); cub.append(b); });
    B.append(cub);
  }
  BOLUM[no](this, c, k, (S) => () => this.s.Request("evk", 0, 0, S));
};
MENU_EK.push(["ev", "Evim", "ev", (c) => c.Level >= EVLER[1].sv && !kn(c) && c.Gold >= EVLER[1].altin]);
/* Profilden eve davet; kendi profilinde evin yazar */
(window.eldoria.$profilDugme ??= []).push((P, c, o, ekle) => { const k = kn(c); if (k && ar(c).d.includes(o.no) && cevrimici(o) && !k.g.includes(o.no) && k.g.length < EVLER[k.s].misafir) ekle("Eve davet et", "", () => P.s.Request("evk", 0, 0, "davet:" + o.no)); });
(window.eldoria.$profilEk ??= []).push((P, c, st) => st("Ev", kn(c) ? EVLER[kn(c).s].ad : "Yok"));
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ev-dug { position: absolute; left: 50%; top: 156px; transform: translateX(-50%); z-index: 3; } .landscape .ev-dug { top: 118px; left: calc(50% + 120px); }
.ev-bas { padding: 10px 12px; margin: 0 0 8px; border: 1px solid #7a5a34; background: linear-gradient(100deg, #3a2616d9, #150f10d9); } .ev-bas b { display: block; font: 21px/1.2 'Cinzel-Bold'; color: #ffe2ab; } .ev-bas span { font: 14.5px/1.3 'AlegreyaSans-Medium'; color: #c9b998; }
.ev-satir, .ev-yuva { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; margin: 0 0 6px; text-align: left; border: 1px solid #4c3823; background: linear-gradient(90deg, #241914d9, #120d0ed9); color: #f0e0c0; } .ev-satir.yok .ev-ikon { filter: grayscale(.8) brightness(.7); } .ev-yuva.kapali { opacity: .5; } .ev-yuva:active { border-color: #d9a94e; }
.ev-ikon, .ev-ikon2.ev-ikon2 { width: 48px; height: 48px; flex: 0 0 48px; margin: 0; background-size: contain; background-position: center; background-repeat: no-repeat; } .ev-ikon.bos { display: grid; place-items: center; border: 1px dashed #6b5335; font: normal 26px 'AlegreyaSans-Medium'; color: #a08556; }
.ev-govde { flex: 1; min-width: 0; } .ev-govde b { display: block; font: 16.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .ev-govde span { display: block; font: 14.5px/1.27 'AlegreyaSans-Medium'; color: #bdae95; } .ev-govde em { display: inline-block; margin: 3px 10px 0 0; font: normal 14.5px 'AlegreyaSans-ExtraBold'; color: #e0705a; } .ev-govde em.ok { color: #9fdc7c; }
` }));
