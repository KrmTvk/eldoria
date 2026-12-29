// ELDORIA 3.6.0: özel hikâye etkinliği, Kalbin Yankıları.
//   Üç günde bir krallığının bir bölgesinde Kalbin kırıldığı geceden kalma bir ses uyanır. Dinle, peşine düşen yaratığı durdur, sesin son sözünü sen seç.
//   Sekiz ses vardır, sırayla döner; dinlenenler Hikâye penceresinde yeniden okunur.
//   Kayıt: Ek.yn = [biten dönem, dinlenen sesler (bit), toplam, bekçisi yenilen dönem, seçimler (bit)]
import { yontem, sar, V, olay, tam, TOZ, Btn, oyun, KOMUT, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_SAAT, simdi, sureYaz } from "./yasam.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { sahne, sahneOynat, secimSor, sonra } from "./sahne.js";
import { BASARIM } from "./unvan.js";
import { takip } from "./takip.js";
import { FX } from "./efekt.js";
import { el } from "./cuzdan.js";
import { koy, kopya } from "./istila.js";
import { YANKI, YANKI_YER } from "./yanki_metin.js";
const { U, E } = window.eldoria;
const W = E.World.prototype, uz = E.Vec2.Distance, DEVIR = 259200, SV = 10;
export const ykZaman = () => { const t = window.eldoria.$ykSaat ?? simdi(); return { no: Math.floor(t / DEVIR), kalan: DEVIR - (t % DEVIR) }; };
const kaydi = (c) => (c.Ek.yn ??= [0, 0, 0, 0, 0]);
/** Bu dönem uyanan ses, bölgesi ve durumu */
export const ykDurum = (c) => {
  const l = DIYARLAR.filter((d) => d.k === c.Faction.Index && c.Level >= Math.max(SV, d.ac ?? 0) && YANKI_YER[d.id]).sort((a, b) => a.sv[0] - b.sv[0]);
  if (!l.length || c.Level < SV) return null;
  const z = ykZaman(), d = l[(z.no * 5 + 2) % l.length], [x, y] = YANKI_YER[d.id];
  return { z, d, i: z.no % YANKI.length, yer: V(d.x + x, d.z + y), bitti: (c.Ek.yn?.[0] ?? 0) >= z.no, secim: c.Ek.yn?.[3] === z.no };
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), { id: "yk_ses", name: "Yankı", title: "Dinlemek için yaklaş", model: "hayalet", tint: [1.1, 1.32, 1.75], level: 1, hp: 1000, atk: 0, def: 0, xp: 0, gold: [0, 0], speed: 0, aggro: 0, leash: 60, behavior: "pet", range: 1, interval: 9, windup: 1, radius: 0.5, respawn: 1e9, scale: 1.25, drops: [] }]);
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try { const o = JSON.parse(ham.ToString()).yn; if (Array.isArray(o)) c.Ek.yn = [0, 1, 2, 3, 4].map((i) => tam(o[i], 0, 4e9)); } catch {}
  return c;
});
BASARIM.push(["Sekiz Ses", "Kalbin sekiz yankısını da dinle", "hikaye", (c) => { let n = 0; for (let m = c.Ek.yn?.[1] ?? 0; m; m >>= 1) n += m & 1; return n; }, YANKI.length, 40000, 20, "Kalbin Dinleyicisi"]);

/* ================================================================ Dünya */
const sil = (w, f) => w.monsters.RemoveAll((k) => { if (!k.$yk || !f(k)) return false; w.monsterById.Remove(k.Id); return true; });
const yolla = (w, p, S, n = 0, y = p.Pos, ad = "") => w.Emit(olay({ T: "yki", S, N: n, Txt: ad, X: y.X, Z: y.Z, OnlyFor: p.Id }));
/* OTO bir olaya katılınca (karakol, istila, gök taşı) kendi av yerini unutmaz: olay bitince oraya döner */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  if (!p.$olayAt) p.$avYeri = p.AutoAnchor.$c();
  eski(p);
  if (!p.$olayAt || this.Time - p.$olayAt < 4) return;
  p.$olayAt = 0;
  if (p.$avYeri && uz(p.$avYeri, p.Pos) < 90) p.AutoAnchor = p.$avYeri.$c();
});
yontem(E.World, "SetAutoHunt", function (eski, p, ac) { if (ac) p.$olayAt = 0; eski(p, ac); });
/* Kilitli olan (Yankı, bölge sancağı, kapalı yarık) vurulmaz: OTO ve yetenekler onu hedef seçip yanında beklemez */
yontem(E.World, "NearestMonster", function (eski, yer, r, f) { return eski(yer, r, (m) => !m.$kilit && (!f || f(m))); });
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  if (this.Tick % 20 !== 7 || this.sinama) return;
  for (const p of this.players.Values) {
    const o = diyar(p.Pos) ? ykDurum(p.C) : null, yakin = !!o && diyar(p.Pos) === o.d && !o.bitti && uz(p.Pos, o.yer) < 70, S = p.$ykS;
    if (S && (!yakin || S.no !== o.z.no)) { S.uzak ??= this.Time; if (this.Time - S.uzak > 8 || !o || S.no !== o.z.no) sil(this, (k) => k.$yk === p.Id), (p.$ykS = null); continue; }
    if (!yakin) continue;
    if (!S) {
      const y = this.Zone.Resolve(o.yer, 0.6), m = koy(this, kopya(this.Data.Monster("yk_ses"), { Level: Math.max(1, p.C.Level), Faction: p.Side }), y, 0.05);
      Object.assign(m, { $yk: p.Id, $sabit: true, $kilit: true, Pos: y.$c(), Home: y.$c(), Yaw: E.Vec2.op_Subtraction(p.Pos, y).Yaw });
      p.$ykS = { no: o.z.no, m, y, faz: o.secim ? "secim" : "ses", b: null };
      continue;
    }
    S.uzak = undefined;
    S.m.Hp = S.m.MaxHp;
    if (uz(p.Pos, S.y) < 12 && !p.Dead) S.m.Yaw = E.Vec2.op_Subtraction(p.Pos, S.y).Yaw;
    /* Bekçi kaçtıysa ya da düştüysen baştan */
    if (S.faz === "bekci" && !S.b?.Dead && (!S.b || uz(S.b.Pos, S.y) > 60) && this.Time > S.at + 4) (S.faz = "ses"), sil(this, (k) => k === S.b), yolla(this, p, "bastan");
  }
  if (this.monsters.a.some((k) => k.$yk && k.Dead && this.Time >= k.StateUntil)) sil(this, (k) => k.Dead && this.Time >= k.StateUntil);
});
yontem(E.World, "KillMonster", function (eski, m, ...a) {
  eski(m, ...a);
  const p = m.$yk && this.FindPlayer(m.$yk), S = p?.$ykS;
  if (!S || S.b !== m || S.faz !== "bekci") return;
  S.faz = "secim";
  kaydi(p.C)[3] = S.no;
  p.Touch();
  yolla(this, p, "yenildi", 0, S.y);
});
KOMUT.yki = function (p, k) {
  const S = p.$ykS, c = p.C, o = ykDurum(c);
  if (!S || !o || o.bitti || S.no !== o.z.no || p.Dead || uz(p.Pos, S.y) > 26) return;
  if (S.faz === "ses" && !k.N) {
    const l = o.d.canavar.filter((x) => x[7]), a = this.Data.Monster(l[S.no % l.length][0]), L = c.Level, kt = L / Math.max(1, a.Level), g = kt > 1 ? Math.pow(kt, 1.35) : Math.max(0.55, kt);
    const m = koy(this, kopya(a, { Level: L, Hp: Math.round(a.Hp * g * (L > 30 ? Math.pow(30 / L, 0.45) : 1) * 1.5), Atk: Math.round(a.Atk * g * 0.95), Def: Math.round(a.Def * g), Aggro: 40, Leash: 60 }), E.Vec2.op_Addition(S.y, E.Vec2.op_Multiply(E.Vec2.FromYaw(E.Vec2.op_Subtraction(p.Pos, S.y).Yaw + 150), 8)), 0.4);
    Object.assign(m, { $yk: p.Id, Awake: true, Target: p.Id });
    this.Emit(olay({ T: "smn", Src: m.Id, Dst: m.Id, X: m.Pos.X, Z: m.Pos.Z }));
    Object.assign(S, { faz: "bekci", b: m, at: this.Time });
    return yolla(this, p, "bekci", 0, m.Pos, a.Name);
  }
  if (S.faz !== "secim" || (k.N !== 1 && k.N !== 2)) return;
  const e = kaydi(c), L = c.Level, xp = k.N === 1;
  e[0] = S.no;
  if (!((e[1] >> o.i) & 1)) (e[1] |= 1 << o.i), (e[4] = xp ? e[4] & ~(1 << o.i) : e[4] | (1 << o.i));
  e[2]++;
  this.Odullendir(p, { altin: Math.round((450 + L * 62) * (xp ? 0.7 : 1.5)), xp: Math.round(xpTaban(L) * 0.12 * (xp ? 1.5 : 0.7)), seref: 50, esya: [[TOZ, 3], ["efsun_tasi", 1]] });
  this.QuestProgress(p, "yanki", String(o.i));
  S.m.$ykGit = this.Time;
  p.Touch();
  yolla(this, p, "son", k.N, S.y);
  sil(this, (x) => x.$yk === p.Id && x !== S.b);
  p.$ykS = null;
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "yki");

/* ================================================================ Dinleme */
const bul = (kim) => {
  const s = oyun().Session, p = kim === "ben" && oyun().world.Find(s.PlayerId ?? s.Latest.SelfId)?.transform.position;
  if (p) return { x: p.x, z: p.z, yaw: s.Latest.Yaw };
  const v = kim === "y" && oyun().world.Views.a.find((v) => v.Snap.Kind === 1 && s.Data.Monsters.a[v.Snap.Def].Id === "yk_ses");
  return v ? { x: v.Pos.X, z: v.Pos.Z, yaw: 0, boy: 1.25 } : null; // sahne oyun koordinatıyla çalışır
};
/* Anlatım çekimi: oyuncu ile ses aynı karede, kamera kayaya ve ağaca girmeyen yandan bakar */
let yerSon = null, bekci = false;
const cekim = (sira = 0) => {
  const b = bul("ben"), y = bul("y") ?? yerSon, Z = oyun().Data.Zone;
  if (!b) return undefined;
  const h = y ?? b, x = b.x * 0.42 + h.x * 0.58, z = b.z * 0.42 + h.z * 0.58, yon = y ? (Math.atan2(h.x - b.x, h.z - b.z) * 180) / Math.PI : b.yaw, d = 6.8, taban = Z.Height(x, z);
  let en = null, enP = 1e9;
  [24, -24, 32, -32, 15, -15, 156, -156, 48, -48].forEach((k, i) => { // dik ekran dar: ikisi de sığsın diye omuz üstünden
    const a = ((yon + k) * Math.PI) / 180;
    let p = i * 0.4;
    for (let r = 1.5; r <= d + 1; r += 0.8) { const q = V(x - Math.sin(a) * r, z - Math.cos(a) * r), c = Z.Resolve(q, 0.55); p += uz(q, c) > 0.1 ? 6 : 0; p += Math.max(0, Z.Height(q.X, q.Z) - taban - 0.5 - r * 0.1) * 5; }
    if (p < enP) (enP = p), (en = yon + k);
  });
  return { x, z, h: 1.35, yaw: en + sira * 5, pitch: 7, d: d - sira * 0.7, fov: 46, gizle: false };
};
const satirla = (i, l) => l.map(([k, yazi], n) => (k ? { kim: "y", ad: "Yankı", unvan: YANKI[i][1], yazi } : { kim: "", ad: "", unvan: "", yazi, kam: cekim(n % 2) }));
const sor = () => {
  const o = oyun(), s = o?.Session, d = s && ykDurum(s.Self);
  if (!d || d.bitti || !d.secim || sahne.acik || sahne.perde || s.Latest.Dead || !bul("y")) return;
  if (o.Panels.Open) o.Panels.Close();
  o.StopRoute();
  const y = YANKI[d.i];
  yerSon = bul("y");
  secimSor({ baslik: y[3], sec: [[y[4][0], "Daha çok deneyim"], [y[5][0], "Daha çok altın"]], bul, bak: yerSon && { x: yerSon.x, z: yerSon.z, h: 1 }, kam: cekim(), son: (i) => s.Request("yki", 0, i + 1, "") });
};
yontem(E.GameRoot, "FindInteraction", function (eski) {
  eski();
  const s = this.Session;
  if (bekci || this.Panels.Open || this.interactKind || s.Latest.Dead || s.Latest.InCombat || sahne.acik) return;
  const o = ykDurum(s.Self);
  if (o && !o.bitti && uz(s.SelfPos, o.yer) < 6 && bul("y")) this.interactKind = "yk";
});
yontem(E.GameRoot, "Interact", function (eski) {
  if (this.interactKind !== "yk") return eski();
  const s = this.Session, o = ykDurum(s.Self);
  if (!o || o.bitti || sahne.acik) return;
  this.StopRoute();
  if (o.secim) return sor();
  yerSon = bul("y");
  sahneOynat({ satir: satirla(o.i, YANKI[o.i][2]), bul, bak: null, son: () => s.Request("yki", 0, 0, "") });
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  if (oyun().interactKind === "yk") (a[4] = "Yankıyı dinle"), (a[5] = "hikaye");
  eski(s, ...a);
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "yki") return eski(o);
  const yer = V(o.X, o.Z), s = this.session;
  bekci = o.S === "bekci";
  if (o.S === "bastan") return;
  if (o.S === "bekci") return this.hud.Banner(o.Txt || "Bekçi", "Sesi duyan yalnız sen değildin", 3), this.sound.Play("horn", 0.6, 0, 0.8), void this.fx.Column(this.fx.Ground(yer), new U.Color(1, 0.45, 0.25));
  if (o.S === "yenildi") return void sonra(1.4, sor);
  const d = ykDurum(s.Self), y = YANKI[d?.i ?? 0];
  this.fx.Column(this.fx.Ground(yer), new U.Color(1, 0.82, 0.45));
  this.sound.Play("levelup", 0.7, 0, 0.8);
  let n = 0;
  for (let m = s.Self.Ek.yn?.[1] ?? 0; m; m >>= 1) n += m & 1;
  sahneOynat({ satir: satirla(d?.i ?? 0, y[3 + o.N][1]), bul, bak: null, son: () => this.hud.Banner(y[0], `Yankı hikâyene yazıldı · ${Math.max(1, n)}/${YANKI.length}`, 3.4) });
});
/* Çevresinde altın kıvılcımlar döner */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  if (E.GameSettings.Quality === 0 || U.Time.time < (this.$ykIsik ?? 0)) return;
  this.$ykIsik = U.Time.time + 0.09;
  const v = this.Views.a.find((v) => v.Snap.Kind === 1 && this.session.Data.Monsters.a[v.Snap.Def].Id === "yk_ses");
  if (!v) return;
  const a = Math.random() * 6.28, r = FX.ara(0.6, 1.5), x = -v.Pos.X, z = v.Pos.Z, y = FX.yuk(x, z);
  FX.zerre(FX.S.isilti, x + Math.cos(a) * r, y + FX.ara(0.1, 0.8), z + Math.sin(a) * r, { ...FX.renkli([1, 0.78, 0.4], 1.1), vx: -Math.sin(a) * 0.5, vz: Math.cos(a) * 0.5, vy: FX.ara(0.5, 1.1), om: 1.7, b0: 0.14, b1: 0.03, gi: 0.25, ci: 0.5 });
});

/* ================================================================ Yol, saat, harita */
E.GameRoot.prototype.$yankiyaGit = function () {
  const s = this.Session, o = s && ykDurum(s.Self);
  if (!o || o.bitti || !s.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: U.Time.unscaledTime, sonYer: null, is: () => this.$yankiyaGit(), patron: null });
  this.WalkTo(V(o.yer.X, o.yer.Z - 3), null);
};
MENU_SAAT.push(function () {
  const o = ykDurum(this.s.Self);
  if (o) this.Satir("hikaye", "Kalbin Yankısı", o.bitti ? `Dinledin · ${sureYaz(o.z.kalan)} sonra yenisi` : `${YANKI[o.i][0]} · ${o.d.ad}, ${sureYaz(o.z.kalan)}`, o.bitti ? null : Btn("Git", "btn small primary", () => oyun().$yankiyaGit()));
});
(window.eldoria.$haritaEk ??= []).push((n, c) => { const o = ykDurum(c); return !o || o.bitti || o.d.id !== n.id ? null : ["Kalbin Yankısı", YANKI[o.i][0], () => oyun().$yankiyaGit()]; });
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const o = ykDurum(s.Self), acik = !!o && !o.bitti && !this.$sinama && diyar(s.SelfPos) === o.d;
  if (!this.$ykIsaret) { if (!acik) return; this.$ykIsaret = el("i", "yk-isaret"); this.mapImage.el.parentElement.append(this.$ykIsaret); }
  const i = this.$ykIsaret;
  if (i.$a !== acik) (i.$a = acik), (i.style.display = acik ? "" : "none");
  if (!acik) return;
  const x = (o.yer.X - s.SelfPos.X) * 1.35, y = -(o.yer.Z - s.SelfPos.Z) * 1.35, u = Math.hypot(x, y), n = u > 36 ? 36 / u : 1;
  i.style.transform = `translate(${(44 + x * n - 5).toFixed(1)}px, ${(44 + y * n - 5).toFixed(1)}px) rotate(45deg)`;
  if (this.$ykSoz !== o.z.no) (this.$ykSoz = o.z.no), this.Toast(`Bir ses uyandı: ${YANKI[o.i][0]}`, true);
});

/* ================================================================ Hikâye penceresi: dinlenen sesler */
const eskiHikaye = PENCERE.hikaye;
PENCERE.hikaye = function () {
  const c = this.s.Self, B = this.body.el, ac = (i) => ((this.$hkOku = i), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild());
  if (typeof this.$hkOku === "string") {
    const i = +this.$hkOku.slice(1), y = YANKI[i], b = ((c.Ek.yn?.[4] ?? 0) >> i) & 1;
    this.title.text = y[0];
    this.note.text = "Kalbin Yankısı";
    for (const [k, yazi] of [...y[2], ["", y[3]], ...y[4 + b][1]]) B.append(k ? el("p", "hk-soz", el("b", "", "Yankı"), " " + yazi) : el("p", "hk-anlat", yazi));
    this.foot.Add(Btn("Geri", "btn", () => ac(undefined)));
    return;
  }
  eskiHikaye.call(this);
  if (this.$hkOku !== undefined || c.Level < SV) return;
  const m = c.Ek.yn?.[1] ?? 0, o = ykDurum(c), yemin = B.querySelector(".sn-yemin"), l = [el("h4", "hk-yer", "Kalbin Yankıları", el("span", "", "Kırıldığı geceden kalan sekiz ses"))];
  let sessiz = 0;
  YANKI.forEach((y, i) => {
    const var_ = (m >> i) & 1, simdi_ = o && o.i === i && !o.bitti;
    if (!var_ && !simdi_) return void sessiz++;
    const r = el("button", "hk-bolum" + (var_ ? " biten" : " simdi"), el("i", "", var_ ? "✓" : "!"), el("div", "", el("b", "", y[0]), el("span", "", var_ ? y[1] : `${o.d.ad} seni bekliyor`)));
    r.type = "button";
    r.append(el("em", "", var_ ? "Oku" : "Git"));
    r.addEventListener("click", () => (var_ ? ac("y" + i) : oyun().$yankiyaGit()));
    l.push(r);
  });
  if (sessiz) l.push(el("p", "hk-anlat", `${sessiz} ses daha uyanmayı bekliyor.`));
  yemin ? yemin.before(...l) : B.append(...l);
};
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yk-isaret { position: absolute; left: 0; top: 0; width: 10px; height: 10px; z-index: 3; pointer-events: none; background: #ffe3a0; border: 2px solid #b8791f; box-shadow: 0 0 0 1px #000, 0 0 6px 1px rgba(255,205,110,.8); }
` }));
