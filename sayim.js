// ELDORIA 3.6.0: yapılan işlerin tek sayım noktası. Görev panosu, sezon, ortak dünya görevi ve karakter yolu buradan dinler.
//   say(dünya, oyuncu, tür, hedef, adet) · türler: kill, boss, zindan, zindan_zor, akin, istila, savunma, etkinlik, topla, fish, uret, arena, savas, beceri, buyruk, sefer
import { yontem, KOMUT } from "./yenilikler.js";
const { E } = window.eldoria;
const DINLE = [];
export const dinle = (f) => DINLE.push(f);
export const say = (w, p, tur, hedef = "", n = 1) => { for (const f of DINLE) f(w, p, tur, hedef, n); };
/* Krallık bossu, köy baskını, köprü, ortak yarık, kale, bölge karakolu, nadir yaratık: hepsi "etkinlik" de sayılır */
const ETKINLIK_TUR = new Set(["ortak", "bolge", "kale", "kopru", "nadir", "trial", "ova", "yanki"]);
yontem(E.World, "QuestProgress", function (eski, p, tur, hedef) {
  eski(p, tur, hedef);
  if (tur === "zindan_zor" && !hedef) return;
  if (tur === "istila") return say(this, p, hedef), say(this, p, "etkinlik", hedef);
  say(this, p, tur, hedef);
  if (tur === "kill" && this.Data.Monster(hedef)?.Boss) say(this, p, "boss", hedef);
  if (tur === "soldier") say(this, p, "savas", hedef);
  if (ETKINLIK_TUR.has(tur)) say(this, p, "etkinlik", tur);
});
yontem(E.World, "Emit", function (eski, o) {
  const p = o.OnlyFor && (o.T === "otl" || o.T === "mdn" || o.T === "mur") ? this.FindPlayer(o.OnlyFor) : null;
  if (p) say(this, p, o.T === "mur" ? "uret" : "topla", o.S ?? "", o.T === "mur" ? Math.max(1, o.N) : 1);
  return eski(o);
});
yontem(E.World, "ArenaSonuc", function (eski, p, s, kazandi) { const r = eski(p, s, kazandi); if (kazandi) say(this, p, "arena"), say(this, p, "savas"); return r; });
yontem(E.World, "UseSkill", function (eski, p, i, h) { const once = p.SkillReady[i]; eski(p, i, h); if (p.SkillReady[i] !== once) say(this, p, "beceri", String(i)); });
const gun = KOMUT.gun;
KOMUT.gun = function (p, k) { const g = p.C.Ek.g, once = g?.o?.[k.N]; gun.call(this, p, k); if (p.C.Ek.g?.o?.[k.N] && !once) say(this, p, "buyruk", String(k.N)); };
