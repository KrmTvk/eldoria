// ELDORIA 3.6.0: Ejderha Kalbi'nin son kararı ve güçlerin ortak toplamı.
//   Yedinci bölüm bitince oyuncu Kalbin nerede atacağını seçer. Seçim bir kez yapılır; bir unvan, küçük bir güç ve hikâyenin son sahnesini bırakır.
//   Kayıt: Ek.kh = seçimin sırası (1-3)
import { yontem, sar, olay, tam, Btn, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE } from "./yasam.js";
import { secimSor, sahneOynat, sahne, sonra } from "./sahne.js";
import { KARAR } from "./bolum7.js";
import { bolumBitti } from "./gorev.js";
import { gucYaz } from "./set.js";
import { BASARIM } from "./unvan.js";
import { ZINDAN } from "./zindan.js";
const { U, E } = window.eldoria;

window.eldoria.$zindanNo = (id) => ZINDAN.findIndex((z) => z.id === id);

/* ================================================================ Ek güçler: iksir, son karar, koleksiyonlar, itibar aynı toplama katılır (set.js) */
const GUC = (window.eldoria.$ekGuc ??= []);
const iksir = window.eldoria.$iksirGuc;
window.eldoria.$iksirGuc = (c) => {
  let t = null;
  for (const f of [iksir, ...GUC]) { const g = f?.(c); if (g) { t ??= {}; for (const k in g) t[k] = Math.round(((t[k] ?? 0) + g[k]) * 100) / 100; } }
  return t;
};
GUC.push((c) => KARAR[(c.Ek.kh ?? 0) - 1]?.[3]);

/* ================================================================ Karar */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try { const n = tam(JSON.parse(ham.ToString()).kh, 0, 3); if (n) c.Ek.kh = n; } catch {}
  return c;
});
export const kararVar = (c) => bolumBitti(c, 7) && !c.Ek.kh;
KOMUT.krr = function (p, k) {
  const c = p.C;
  if (!kararVar(c) || !KARAR[k.N - 1]) return;
  c.Ek.kh = k.N;
  p.RefreshStats();
  const no = BASARIM.findIndex((b) => b[7] === KARAR[k.N - 1][4]);
  if (no >= 0) KOMUT.bsr.call(this, p, { N: no }), (c.Ek.v = no + 1);
  p.Touch();
  this.Emit(olay({ T: "krr", N: k.N, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
const bul = (kim) => {
  const s = oyun().Session, p = kim === "ben" && oyun().world.Find(s.PlayerId ?? s.Latest.SelfId)?.transform.position;
  return p ? { x: p.x, z: p.z, yaw: s.Latest.Yaw } : null;
};
export const kararSor = () => {
  const o = oyun(), s = o?.Session, c = s?.Self;
  if (!c || !kararVar(c) || sahne.acik || s.Latest.Dead) return;
  if (o.Panels.Open) o.Panels.Close();
  o.StopRoute();
  secimSor({ baslik: "Kalp nerede atacak? Bu kararı bir kez vereceksin.", sec: KARAR.map((k) => [k[1], `${k[2]} ${gucYaz(k[3])}.`]), bul, bak: null, son: (i) => s.Request("krr", 0, i + 1, "") });
};
window.eldoria.$kalpKarar = kararSor;
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "krr") return eski(o);
  const K = KARAR[o.N - 1];
  this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.42, 0.3));
  this.sound.Play("levelup", 1, 0, 0.72);
  sonra(1.2, () => sahneOynat({ satir: K[5].map((yazi) => ({ kim: "", ad: "", unvan: "", yazi })), bul, bak: null, son: () => oyun().Hud.Banner(K[4], "Unvanın ve gücün seninle", 4) }));
});
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "krr");

/* Hikâye penceresinde: karar bekliyorsa düğmesi, verildiyse sonu yeniden okunur */
const eskiHikaye = PENCERE.hikaye;
PENCERE.hikaye = function () {
  eskiHikaye.call(this);
  const c = this.s.Self, B = this.body.el;
  if (this.$hkOku === undefined) { if (kararVar(c)) B.querySelector(".hk-kapak")?.after(Btn("Kalbin kararını ver", "btn primary hk-devam", () => (this.Close(), sonra(0.2, kararSor))).el); return; }
  const K = this.$hkOku === 6 && KARAR[(c.Ek.kh ?? 0) - 1];
  if (!K) return;
  const p = (sinif, ...i) => { const e = document.createElement(sinif === "hk-yer" ? "h4" : "p"); e.className = sinif; e.append(...i); return e; };
  B.append(p("hk-yer", K[1]), ...K[5].map((y) => p("hk-anlat", y)));
};
