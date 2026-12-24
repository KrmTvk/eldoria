// ELDORIA 1.13.0: Kızıl Ova. Herkesin herkese karşı olduğu serbest dövüş yeri; dövüştüklerin yapay zekâ oyunculardır.
import { yontem, sar, V, olay, Text, Btn, KOMUT, ETKINLIK, tam, olc } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
import { kadro } from "./oyuncular.js";
import { uz, erGuc } from "./er.js";
import { kart } from "./zindan.js";
import { PLAN } from "./ekplan.js";
const { U, E } = window.eldoria;
const W = E.World.prototype, Y = PLAN.ova;
const SEVIYE = 10, KISI = 9, TAM = 40, ODUL = 5;
const gunNo = () => Math.floor((simdi() + 10800) / 86400);
const yer = (x, z) => V(Y.x + x, Y.z + z);
const kar = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const SERI = { 3: "Üçte üç!", 5: "Durdurulamıyor!", 8: "Ovanın kâbusu!", 12: "Kızıl Ova'nın hâkimi!", 20: "Efsane!" };

/* Kayıt: Ek.ov = [gün, bugün, en iyi seri, toplam] */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const a = JSON.parse(ham.ToString()).ov;
    if (Array.isArray(a)) c.Ek.ov = [0, 1, 2, 3].map((i) => tam(a[i], 0, 1e6));
  } catch {}
  return c;
});
const durum = (c) => { const a = c.Ek.ov ?? [0, 0, 0, 0]; return a[0] === gunNo() ? [...a] : [gunNo(), 0, a[2], a[3]]; };

/* av: serin beşi geçince başına ödül konur, peşine daha güçlü bir ödül avcısı düşer */
W.OvaEr = function (s, p, av = 0) {
  const n = (s.n = (s.n ?? this.rng.Int(0, 60)) + 1), bos = kadro(this.Data).filter((o) => !this.monsters.a.some((m) => m.$er?.o === o && !m.Dead));
  const o = bos[(n * 23) % bos.length], L = p.C.Level;
  let yr = null;
  for (let i = 0; i < 12; i++) { const a = this.rng.Range(0, 6.283), u = this.rng.Range(20, 44); yr = yer(Math.sin(a) * u, Math.cos(a) * u); const d = uz(yr, p.Pos); if (av ? d > 14 && d < 30 : d > 16) break; }
  const guc = Math.max(0.8, Math.min(2, p.Stats.Atk / (14 + 7.2 * Math.min(20, L)) / olc(L)));
  /* Vuruş, karşısındakinin canına ve zırhına göre ayarlanır: her seviyede aynı tehlike */
  const pay = av ? 0.045 + 0.0015 * Math.min(20, av) : 0.028, vur = Math.max(1.1, Math.min(9, (pay * p.MaxHp * (60 + (p.Stats.Def / olc(L)) * 1.6)) / 60 / erGuc(L).vur));
  const m = this.ErKoy(o, { yer: yr, taraf: 10 + (n % 100), sv: Math.max(1, L + (av ? 2 : this.rng.Int(-1, 1))), gor: 13, can: 1.5 * guc * (av ? 1.2 + 0.04 * Math.min(20, av) : 1), vur, xp: 18 + L * 9, sinama: true });
  m.$er.kos = av ? 1 : 0.8;
  m.$er.ic = 1.4 / vur; // kendi aralarındaki dövüşün hızı oyuncunun zırhından etkilenmez
  s.kalan.add(m.Id);
  if (!av) return;
  m.$er.av = p.Id;
  s.av = m.Id;
  this.Emit(olay({ T: "ova", N: -av, S: o.ad, X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
};
ETKINLIK.ova = {
  no: 12, ek: "ova", hak: 99, sabir: 2, elle: true, alan: { x: Y.x, z: Y.z, r: 70 },
  yazi: {
    dalga: () => "Kızıl Ova",
    satir: (d) => `Seri ${Math.floor(d.kalan / 1000)} · Bugün ${d.kalan % 1000}`,
    basla: () => ["Kızıl Ova", "Burada dost yok"],
    gecti: () => ["", ""],
    son: () => ["Ovadan ayrıldın", "Madalyaların seninle"],
  },
  flag: (s, p) => Math.min(99, s.seri?.[p.Id] ?? 0) * 1000 + Math.min(999, durum(p.C)[1]),
  kur(burada, s) {
    s.seri = {};
    for (let i = 0; i < KISI; i++) this.OvaEr(s, burada[0]);
  },
  adim(burada, s) {
    if (s.faz !== "savas" || !burada.length || this.Tick % 20 !== 6) return;
    const er = this.monsters.a.filter((m) => m.$er && m.Sinama && !m.Dead);
    for (const m of er) if (!m.Target && this.Time >= (m.$gez ?? 0)) {
      m.$gez = this.Time + this.rng.Range(8, 16);
      const a = this.rng.Range(0, 6.283), u = this.rng.Range(4, 38);
      m.$er.ev = yer(Math.sin(a) * u, Math.cos(a) * u);
    }
    const p = burada[0], n = s.seri[p.Id] ?? 0;
    if (n >= ODUL && !p.Dead && !er.some((m) => m.$er.av) && this.Time >= (s.avAt ??= this.Time + 2)) (s.avAt = this.Time + 20), this.OvaEr(s, p, n);
    if (er.filter((m) => !m.$er.av).length < KISI && this.Time >= (s.geri ??= this.Time + 3)) (s.geri = this.Time + 3), this.OvaEr(s, burada[0]);
  },
  gecti() { return false; },
  /* Yakında kimse yoksa en yakın dövüşçüye yürü */
  otoYer(s, p) {
    let en = null, u = 1e9;
    for (const m of this.monsters.a) if (m.$er && !m.Dead && uz(m.Pos, p.Pos) < u) (u = uz(m.Pos, p.Pos)), (en = m.Pos);
    return u > 28 ? en : null;
  },
};
yontem(E.World, "KillMonster", function (eski, m) {
  const s = this.sinama, ovada = s?.tur === "ova" && m.$er, kim = ovada ? [...this.players.Values].filter((p) => m.Threat.ContainsKey(p.Id) && m.Threat.get_Item(p.Id) > m.MaxHp * 0.25 && uz(p.Pos, m.Pos) < 30) : [];
  eski(m);
  if (!ovada) return;
  s.kalan.delete(m.Id);
  for (const p of kim) {
    const c = p.C, a = (c.Ek.ov = durum(c)), n = (s.seri[p.Id] = (s.seri[p.Id] ?? 0) + 1), k = (a[1]++ < TAM ? 1 : 0.3) * (m.$er.av ? 2 : 1), L = c.Level;
    a[2] = Math.max(a[2], n);
    a[3]++;
    this.GainHonor(p, Math.round((5 + L * 0.5) * (1 + 0.1 * Math.min(10, n - 1)) * k), 0);
    p.C.Gold = E.World.AddGold(p.C.Gold, Math.round((10 + L * 3) * k));
    this.HealPlayer(p, Math.round(p.MaxHp * 0.08));
    if (n % 5 === 0 && k >= 1) this.Ver(p, n % 10 === 0 ? "efsun_tasi" : "ejder_ozu", n % 10 === 0 ? 1 : 2);
    this.QuestProgress(p, "ova", "");
    this.Emit(olay({ T: "ova", N: n, S: m.Def.Name, R: m.$er.av ? 1 : 0, X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
    p.Touch();
  }
});
yontem(E.World, "Revive", function (eski, p, e) {
  const s = this.sinama;
  if (s?.seri) {
    s.seri[p.Id] = 0;
    s.avAt = undefined;
    for (const m of this.monsters.a) if (m.$er?.av) m.$er.av = 0;
  }
  eski(p, e);
});
/* Ovanın her dövüşçüsü ayrı bir taraftır; ekranda hepsi düşman renginde görünür */
yontem(E.World, "BuildSnapshot", function (eski, p) {
  const s = eski(p);
  for (const e of s.Entities.a) if (e.Kind === 1 && e.Faction > 3) e.Faction = 3;
  return s;
});
KOMUT.ova = function (p) {
  if (p.C.Level < SEVIYE) return this.Fail(p, `Kızıl Ova ${SEVIYE}. seviyede açılır.`);
  this.EtkinligeGir(p, "ova");
  if (this.sinama?.tur !== "ova") return;
  this.Isinla(p, Y.x + Y.giris[0], Y.z + Y.giris[1], 0);
  this.Emit(olay({ T: "ekg", S: "ova", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "ova");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "ova") return eski(o);
  if (o.N < 0) {
    this.hud.Banner("Başına ödül kondu", `${o.S} peşinde`, 2.6);
    this.sound.Play("horn", 1, 0, 0.8);
  } else if (SERI[o.N]) {
    this.hud.Banner(SERI[o.N], `${o.N} kişilik seri`, 2.4);
    this.sound.Play("horn", 0.9, 0, 1 + o.N * 0.02);
  } else this.hud.Toast(o.R ? `Ödül avcısı ${o.S} düştü · iki kat madalya` : `${o.S} düştü${o.N > 1 ? ` · seri ${o.N}` : ""}`, true);
});

/* ---------- Pencere: bugünün en çok devirenleri ---------- */
const bugunku = (veri, c) => {
  const g = gunNo(), t = ((simdi() + 10800) % 86400) / 86400;
  return [...kadro(veri).map((o) => ({ ad: o.ad, n: Math.floor(Math.pow(kar(g * 97 + o.no * 13), 2.2) * 74 * Math.pow(t, 0.8)) })), { ad: c.Name, n: durum(c)[1], ben: true }].sort((a, b) => b.n - a.n || (a.ben ? -1 : 0));
};
PENCERE.ova = function () {
  const c = this.s.Self, a = durum(c), acik = c.Level >= SEVIYE;
  this.title.text = "Kızıl Ova";
  this.note.text = `Bugün ${a[1]} devirme`;
  kart(this, { gorsel: "ova", ad: "Serbest dövüş", sag: "Sv 10+", kapali: !acik, yazi: "Dost yok, kural yok. Serin beşe varınca başına ödül konur, peşine avcı düşer; devirirsen iki kat madalya alırsın. Ölünce serin sıfırlanır, eşyan gitmez.", alt: acik ? `En iyi serin ${a[2]} · toplam ${a[3]}` : `${SEVIYE}. seviyede açılır`, dugme: acik ? Btn("Gir", "btn small primary", () => (this.Close(), this.s.Request("ova", 0, 0, ""))) : null });
  this.body.Add(Text("Bugünün en çok devirenleri", "section"));
  const l = bugunku(this.s.Data, c), ben = l.findIndex((x) => x.ben);
  l.slice(0, 7).concat(ben >= 7 ? [l[ben]] : []).forEach((x) => {
    const d = document.createElement("div");
    d.className = "sira" + (x.ben ? " ben" : "");
    d.append(Object.assign(document.createElement("em"), { textContent: l.indexOf(x) + 1 }), Object.assign(document.createElement("div"), { className: "sira-ad", innerHTML: "<b></b>" }), Object.assign(document.createElement("strong"), { textContent: x.n }));
    d.querySelector("b").textContent = x.ad;
    this.body.el.append(d);
  });
  this.body.Add(Text(`İlk ${TAM} devirme tam madalya verir. Buraya grubunla değil, tek başına girersin. Dövüştüklerin yapay zekâ oyunculardır.`, "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
MENU_EK.push(["ova", "Kızıl Ova", "ova"]);
