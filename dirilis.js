// ELDORIA 1.19.0: düştüğün yerde kalkma, OTO'nun yarıda kalmaması ve oyun kapalıyken süren av.
import { yontem, sar, olay, Btn, KOMUT, AYAR, xpTaban, yeniKademe, kademe, oyun, tam } from "./yenilikler.js";
import { simdi } from "./yasam.js";
import { diyar } from "./diyar.js";
import { A } from "./sade.js";
import { takip } from "./takip.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const gun = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);

/* ---------- Yerinde kalkma: günde üç kez bedava, sonra altınla ---------- */
const BEDAVA = 3;
const hak = (c) => { const k = c.Ek.dr; return k && k[0] === gun() ? k[1] : 0; };
export const kalkBedeli = (c) => (hak(c) < BEDAVA ? 0 : Math.round((20 + c.Level * 14) * Math.min(4, 1 + (hak(c) - BEDAVA) * 0.35)));
/** Etkinlikte, zindanda ve uçarken kendi dirilme kuralı var */
const olur = (w, p) => p.Dead && !w.sinama && !p.$gok && !diyar(p.Pos)?.ek;
KOMUT.kalk = function (p) {
  if (!olur(this, p)) return;
  const c = p.C, b = kalkBedeli(c);
  if (c.Gold < b) return this.Fail(p, "Altının yetmiyor.");
  c.Gold -= b;
  c.Ek.dr = [gun(), hak(c) + 1];
  p.Dead = false;
  p.RefreshStats();
  p.Hp = Math.trunc(p.MaxHp * 0.6);
  p.Mp = Math.trunc(p.MaxMp * 0.6);
  p.SafeUntil = this.Time + 4;
  p.CombatUntil = 0;
  p.Inputs.Clear();
  p.Play(0, this.Time);
  p.Touch();
  this.Emit(olay({ T: "klk", Dst: p.Id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  if (p.$otoydu) (p.$otoydu = false), this.SetAutoHunt(p, true);
};
KOMUT.kalk.olu = true;
/* Düşerken ne yapıyordu? */
yontem(E.World, "HurtPlayer", function (eski, p, ...a) {
  const oto = p.AutoHunt, yasar = !p.Dead;
  eski(p, ...a);
  if (yasar && p.Dead) p.$otoydu = oto;
});
yontem(E.World, "Revive", function (eski, p, e) {
  eski(p, e);
  if (!p.Dead) p.$otoydu = false;
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  try {
    const o = JSON.parse(j.$get$String("ek").ToString()).dr;
    if (c && Array.isArray(o)) c.Ek.dr = [tam(o[0], 0, 1e6), tam(o[1], 0, 99)];
  } catch {}
  return c;
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "klk") return eski(o);
  this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.72, 0.3));
  this.sound.Play("levelup", 0.7, 0, 0.9);
});

/* ---------- Düştün ekranı ---------- */
const D = { gorev: "", at: 0, dus: [] };
/* Kısa sürede üç kez düşüldüyse kendiliğinden kalkıp aynı duvara yürümez */
const agir = () => (D.dus = D.dus.filter((t) => U.Time.unscaledTime - t < 420)).length > 2;
const kalk = () => {
  const s = oyun()?.Session;
  if (!s) return;
  s.Request("kalk", 0, 0, "");
  if (D.gorev) {
    const g = D.gorev;
    D.gorev = "";
    setTimeout(() => oyun()?.Session === s && !s.Latest.Dead && oyun().$goreveGit(g), 500);
  }
};
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const L = s.Latest, w = s.World, p = s.Player;
  if (!L.Dead) return void (D.at = 0);
  if (s.constructor !== E.LocalSession || !p) return;
  const izin = olur(w, p), c = s.Self, b = kalkBedeli(c);
  if (!D.at) {
    D.at = U.Time.unscaledTime;
    D.dus.push(D.at);
    D.gorev = !agir() && (takip.acik || takip.av) ? takip.izle : "";
  }
  if (!this.$kalk) {
    const kap = this.root.Q("btn-respawn").el.parentElement;
    this.$kalk = Btn("Yerinde kalk", "btn primary kalk", kalk);
    kap.insertBefore(this.$kalk.el, this.root.Q("btn-respawn").el);
    this.$kalkNot = Object.assign(document.createElement("p"), { className: "kalk-not" });
    kap.append(this.$kalkNot);
  }
  const koy = this.root.Q("btn-respawn").el;
  koy.classList.add("btn-koy");
  koy.parentElement.classList.toggle("kalk-var", izin);
  this.$kalk.el.style.display = this.$kalkNot.style.display = izin ? "" : "none";
  if (!izin) return;
  const kalan = BEDAVA - hak(c), cok = agir(), oto = A.kalk && !cok && (p.$otoydu || D.gorev) && c.Gold >= b, sn = Math.ceil(D.at + 6 - U.Time.unscaledTime);
  const yaz = `Yerinde kalk${b ? ` · ${b.toLocaleString("tr-TR")} altın` : ""}`;
  if (this.$kalkY !== yaz) this.$kalk.text = this.$kalkY = yaz;
  this.$kalk.SetEnabled(c.Gold >= b);
  const not = cok ? "Burası sana ağır geliyor. Seviye atla, eşyanı güçlendir ya da grup kur." : oto ? `${Math.max(0, sn)} sn sonra kendiliğinden kalkacaksın` : b ? "Yarın yeniden üç bedava hakkın olur" : `Bugün ${kalan} bedava hakkın var`;
  if (this.$kalkNot.textContent !== not) this.$kalkNot.textContent = not;
  if (oto && sn <= 0) (D.at = U.Time.unscaledTime + 3), kalk();
});

/* ---------- Oyun kapalıyken süren av ---------- */
/** Bir saatlik kazanç: OTO'nun birkaç dakikalık verimi kadar. dk: uzak kalınan süre */
export const uzaktaAv = (c, dk) => {
  const saat = Math.min(480, dk) / 60, L = c.Level, seviye = xpTaban(L), avda = 355 * Math.max(0.12, L / 20) ** 1.25;
  const oran = Math.min(0.22, (10.5 * 7.5 * avda) / seviye);
  return { xp: Math.round(seviye * oran * saat), altin: Math.round((40 + L * 17) * 7.5 * saat), av: Math.round(79 * saat), parca: Math.min(4, Math.floor(saat / 1.9)), cevher: Math.round(5 * saat) };
};
export const uzaktaVer = (w, p, dk) => {
  const c = p.C, k = uzaktaAv(c, dk), liste = [];
  const havuz = c.Level < 26 ? yeniKademe(c.Level) : [...kademe(c.Level), ...yeniKademe(c.Level)];
  for (let i = 0; i < k.parca; i++) {
    const d = w.Data.ResolveItem(havuz[w.rng.Int(0, havuz.length - 1)], c.Class), s = d && w.Nitele(new E.ItemStack().$ctor(d, 1, 0), "av"), bos = c.Bag.findIndex((x) => x == null);
    if (!s) continue;
    if (bos < 0) k.altin += s.Def.SellPrice;
    else (c.Bag[bos] = s), liste.push([s.Def.Id, 1]);
  }
  const m = w.Data.Item(c.Level >= 9 ? "dark_ore" : "ruin_stone");
  if (k.cevher && c.AddItem(m, k.cevher, 0)) liste.push([m.Id, k.cevher]);
  c.Kills += k.av;
  return { ...k, liste };
};
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.kalk-not{margin:9px 0 0;text-align:center;font:500 14px/18px 'AlegreyaSans-Medium',sans-serif;color:#d8c39c}
.btn.kalk{margin:0 0 8px;min-width:210px}
.kalk-var .btn-koy{filter:saturate(.25) brightness(.8)}` }));
window.eldoria.uzaktaVer = uzaktaVer; // yasam.js önce yüklenir
