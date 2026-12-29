// ELDORIA 3.3.0: PVP dengesi. İki krallığın savaşçıları karşı karşıya geldiğinde hasar, savunma, iyileştirme ve kontrol ayrı ölçülür.
//   Kural iki taraf için aynıdır: vuruş hafifler, zırh daha çok tutar, iksir ve şifa azalır, sersemletme yarı sürer ve ardından kısa bir bağışıklık verir.
import { yontem, olc, ETKINLIK } from "./yenilikler.js";
const { E } = window.eldoria;
export const DENGE = { hasar: 0.82, savunma: 1.25, sifa: 0.6, kontrol: 0.5, bagisik: 4 };
/** Pencerelerde görünen tek satırlık açıklama */
export const DENGE_YAZI = "PVP dengesi: hasar %18 az, savunma %25 çok, iyileştirme %40 az, sersemletme yarı süre.";
const SURE = 6; // son karşılıklı vuruştan sonra kaç saniye PVP sayılır
/** Karşısındaki bir oyuncu ya da asker mi (yaratık değil) */
export const savasci = (h) => !!h && (h instanceof E.Player || (!!h.$er && !h.$er.lider) || /^(arena_|kale_(bey|yuzbasi|muhafiz)|(ice|shadow)_(soldier|captain))/.test(h.Def?.Id ?? ""));
const zirh = (def) => (100 + def) / (100 + def * DENGE.savunma);

yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  if (!p || !savasci(m) || !(p instanceof E.Player)) return eski(p, m, n, i);
  p.$pvpAt = m.$pvpAt = this.Time;
  return eski(p, m, Math.max(1, Math.round(n * DENGE.hasar * zirh(m.Def.Def / olc(m.Def.Level)))), i);
});
yontem(E.World, "DamagePlayer", function (eski, p, m, guc) {
  if (!savasci(m)) return eski(p, m, guc);
  p.$pvpAt = m.$pvpAt = this.Time;
  const s = p.Stats, d = s?.Def;
  if (s) s.Def = d * DENGE.savunma;
  try {
    return eski(p, m, guc * DENGE.hasar);
  } finally {
    if (s && p.Stats === s) s.Def = d;
  }
});
export const pvpde = (w, p) => w.Time - (p.$pvpAt ?? -99) < SURE;
yontem(E.World, "HealPlayer", function (eski, p, n, ...a) {
  return eski(p, pvpde(this, p) ? Math.max(1, Math.round(n * DENGE.sifa)) : n, ...a);
});
/* Sersemletme (0) ve yavaşlatma (1): yarı sürer; sersemleyen dört saniye yeniden sersemletilemez */
const kisalt = (w, h, sn) => {
  if (w.Time < (h.$bagisik ?? 0)) return 0;
  const n = sn * DENGE.kontrol;
  h.$bagisik = w.Time + n + DENGE.bagisik;
  return n;
};
yontem(E.World, "AddStatus", function (eski, h, tur, sn, ...a) {
  if (tur > 1 || !(pvpde(this, h) && savasci(h))) return eski(h, tur, sn, ...a);
  if (tur === 1) return eski(h, tur, sn * DENGE.kontrol, ...a);
  const n = kisalt(this, h, sn);
  if (n > 0) return eski(h, tur, n, ...a);
});
yontem(E.World, "StunMonster", function (eski, m, sn, ...a) {
  if (!savasci(m)) return eski(m, sn, ...a);
  const n = kisalt(this, m, sn);
  if (n > 0) return eski(m, n, ...a);
});
/* Savaş bitince dinlenme tam sayılır */
yontem(E.World, "Dinlendir", function (eski, p, ...a) {
  p.$pvpAt = -99;
  eski(p, ...a);
});
/* Büyük savaşlarda (etkinliğin kamp(p) bilgisi varsa) düşen, beş saniye sonra kendi kampında kalkar */
const DUS = 5;
yontem(E.World, "Revive", function (eski, p, ...a) {
  const s = this.sinama, kamp = p.Dead && s?.faz === "savas" && s.kimler.has(p.Id) && ETKINLIK[s.tur]?.kamp;
  eski(p, ...a);
  if (!kamp || p.Dead) return;
  const [y, yaw] = kamp(p);
  this.Isinla(p, y.X, y.Z, yaw);
  p.SafeUntil = this.Time + 3;
});
yontem(E.World, "Step", function (eski, ...a) {
  eski(...a);
  const s = this.sinama, kamp = s && s.faz === "savas" && ETKINLIK[s.tur]?.kamp;
  if (!kamp || this.Tick % 5) return;
  for (const id of s.kimler) {
    const p = this.FindPlayer(id);
    if (!p?.Dead) { if (p) p.$dusAt = 0; continue; }
    if (!p.$dusAt) {
      p.$dusAt = this.Time + DUS;
      p.$dusOto = p.$otoydu === true;
      this.Toast(p, `${DUS} saniye sonra kampında kalkarsın`, 0);
    } else if (this.Time >= p.$dusAt) {
      p.$dusAt = 0;
      this.Revive(p, false);
      if (p.$dusOto) p.AutoHunt = true;
    }
  }
});
