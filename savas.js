// ELDORIA 2.0.0: Kanlı Sınır savaşının iki taraflı göstergesi, haritadaki savaş satırları, cepheye giriş seviyesi.
import { yontem, Text, tasiGuc } from "./yenilikler.js";
import { KRALLIK } from "./krallik.js";
const { E } = window.eldoria;
export const SINIR_SV = 25;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const TARAF = [["ice", 1], ["shadow", 2]];

/* ---------- Ekrandaki gösterge: Valtheria | taşlar ve süre | Drakonia ---------- */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const w = this.war.el, taslar = this.stones[0].el.parentElement;
  w.classList.add("sv-gosterge");
  this.warScore[0].el.style.display = "none";
  w.replaceChildren(el("div", "sv-taraf ice", el("i", "sc-arma ice"), this.warScore[1].el), el("div", "sv-orta", taslar, this.warTime.el), el("div", "sv-taraf shadow", this.warScore[2].el, el("i", "sc-arma shadow")), this.warScore[0].el);
  return this;
});
/* Taşların sırası batıdan doğuya olsun */
yontem(E.Hud, "War", function (eski, s) {
  eski(s);
  const f = s.Self?.Faction?.Index;
  if (this.$svTaraf !== f) (this.$svTaraf = f), this.war.el.classList.toggle("biz-ice", f === 1), this.war.el.classList.toggle("biz-shadow", f === 2);
});

/* ---------- Harita penceresindeki savaş bölümü ---------- */
E.Panels.prototype.WarLines = function () {
  const t = this.s.Latest;
  if (!t) return;
  const veri = this.s.Data, B = this.body.el;
  this.body.Add(Text("Kanlı Sınır savaşı", "section"));
  const p = TARAF.map(([, i]) => t.WarScore[i]), top = Math.max(1, p[0] + p[1]);
  B.append(el("div", "sv-skor",
    ...TARAF.map(([k, i], n) => el("div", "sv-yan " + k, el("i", "sc-arma " + k), el("b", "", KRALLIK[k].ad), el("span", "", this.Num(p[n]) + " puan"))),
    Object.assign(el("div", "sv-cubuk", el("u")), {}),
  ));
  B.lastElementChild.querySelector("u").style.width = `${p[0] + p[1] ? Math.round((p[0] / top) * 100) : 50}%`;
  const l = el("div", "sv-taslar");
  for (let i = 0; i < 3; i++) {
    const s = t.Stones[i], k = TARAF.find(([, n]) => n === s.Owner)?.[0];
    l.append(el("div", "sv-tas " + (k ?? "bos"), el("b", "", veri.Zone.Stones.a[i].Name), el("span", "", s.Contested ? "Çekişmeli" : k ? KRALLIK[k].ad : "Sahipsiz")));
  }
  B.append(l);
  this.body.Add(Text(`Tur ${Math.trunc(t.WarLeft / 60) + 1} dakika içinde bitiyor. Bir taşın yanında durursan krallığın onu ele geçirir. Her taş bütün krallığına %3 saldırı ve %5 deneyim verir. ${SINIR_SV}. seviyeden sonra katıl; askerleri yapay zekâ yönetir.`, "text muted"));
};
/* Haritada güneyin eski başkenti gösterilmez */
yontem(E.Panels, "Map", function (eski) {
  const z = this.s.Data.Zone.SafeZones, a = z.a;
  z.a = a.filter((x) => x.Center.Z > -2000);
  try {
    eski();
  } finally {
    z.a = a;
  }
});

/* ---------- Tehlikeli toprak: seviyesi yetmeyen kahraman Kanlı Sınır'a girerken uyarılır ---------- */
yontem(E.GameRoot, "Update", function (eski) {
  eski();
  const s = this.Session, c = s?.InWorld ? s.Self : null;
  if (!c || c.Level >= SINIR_SV) return;
  const ad = s.Data.Zone.RegionName(s.SelfPos), ic = /^Kanlı /.test(ad);
  if (ic && !this.$sinirda) this.Hud.Toast(`Burası Kanlı Sınır. ${SINIR_SV}. seviyeden önce tehlikeli.`, false);
  this.$sinirda = ic;
});


/* ---------- Cephe askerleri kahramanla birlikte güçlenir: 28. seviyeden Kanlı Sınır'ın tavanı 50'ye ---------- */
const ASKER = [["ice_soldier", 0], ["shadow_soldier", 0], ["ice_captain", 4], ["shadow_captain", 4]], TABAN = {};
const askerSeviye = (veri, L) => {
  for (const [id, ek] of ASKER) {
    const d = veri.Monster(id);
    if (!d) continue;
    const t = (TABAN[id] ??= { Level: d.Level, Hp: d.Hp, Atk: d.Atk, Def: d.Def, Xp: d.Xp }), lv = Math.max(t.Level, Math.min(50, L) + ek);
    if (d.Level === lv) continue;
    const g = tasiGuc(t.Level, lv);
    Object.assign(d, { Level: lv, Hp: Math.round(t.Hp * g.hp), Atk: Math.round(t.Atk * g.atk), Def: Math.round(t.Def * g.def), Xp: Math.round(t.Xp * g.xp) });
  }
};
yontem(E.World, "AddPlayer", function (eski, c) {
  askerSeviye(this.Data, c.Level);
  return eski(c);
});
yontem(E.World, "GainXp", function (eski, p, ...a) {
  const L = p.C.Level, r = eski(p, ...a);
  if (p.C.Level !== L) askerSeviye(this.Data, p.C.Level);
  return r;
});
