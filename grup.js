// ELDORIA 1.12.0: grup. Yapay zekâ oyunculardan en çok dördü yanına gelir (beş kişilik grup); seninle yürür, dövüşür, yaralanır, seni iyileştirir.
import { yontem, sar, olay, Box, Text, Btn, Icon, Show, KOMUT, oyun, tam } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
import { kadro, hal, sinifNo, soyle } from "./oyuncular.js";
import { ER, uz, erGuc } from "./er.js";
import { modelAdi } from "./kadin.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const SEVIYE = 3, YER = 4;
const EMIR = ["Saldır", "Koru", "Bekle"];
const kar = (n) => {
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  n = Math.imul(n ^ (n >>> 13), 3266489917);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
/* Her sınıf gruba ayrı bir şey katar: savaşçı, büyücü, okçu, ninja, şaman, kuzgun */
/* YOL_SIRA ile aynı sıra */
const UYUM = [["Savunma +%4", { Def: 0.04 }], ["Savunma +%4", { Def: 0.04 }], ["Kritik +%1,5", { Crit: 0.015 }], ["Saldırı +%3", { Atk: 0.03 }], ["Saldırı +%3", { Atk: 0.03 }], ["Mana +%8", { Mp: 0.08 }], ["Kritik +%1,5", { Crit: 0.015 }], ["Can +%4", { Hp: 0.04 }]];
export const uyelik = (c) => c.Ek.gr ?? [];
const uyum = (c) => [...new Set(uyelik(c).map(sinifNo))].map((i) => UYUM[i]);

/* ---------- Kayıt: Ek.gr = [kadro no, ...], Ek.ge = emir ---------- */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString());
    if (Array.isArray(o.gr)) c.Ek.gr = [...new Set(o.gr.map((n) => tam(n, 0, 61)))].slice(0, YER);
    if (o.ge) c.Ek.ge = tam(o.ge, 0, 2);
  } catch {}
  return c;
});
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski();
  if (!this.Ek.gr?.length) return s;
  for (const [, k] of uyum(this)) {
    if (k.Atk) s.Atk = Math.round(s.Atk * (1 + k.Atk));
    if (k.Def) s.Def = Math.round(s.Def * (1 + k.Def));
    if (k.Hp) s.Hp = Math.trunc(s.Hp * (1 + k.Hp));
    if (k.Mp) s.Mp = Math.trunc(s.Mp * (1 + k.Mp));
    if (k.Crit) s.Crit += k.Crit;
  }
  return s;
});

/** Şu an grup arayan altı oyuncu: seviyene yakın, her çeyrek saatte bir değişir. */
export const adaylar = (veri, c) => {
  const t = Math.floor(simdi() / 900), l = kadro(veri).filter((o) => o.f === c.Faction.Index && !uyelik(c).includes(o.no)).map((o) => ({ o, sv: hal(o).sv }));
  l.sort((a, b) => Math.abs(a.sv - c.Level) - Math.abs(b.sv - c.Level) || kar(a.o.no * 7 + t) - kar(b.o.no * 7 + t));
  const havuz = l.slice(0, 18).sort((a, b) => kar(a.o.no * 31 + t * 7) - kar(b.o.no * 31 + t * 7));
  const sec = [];
  const al = (f) => { const i = havuz.findIndex(f); if (i >= 0) sec.push(havuz.splice(i, 1)[0]); };
  al((x) => ER[x.o.sinif.Id].on);
  al((x) => ER[x.o.sinif.Id].tur === "sifa");
  while (sec.length < 6 && havuz.length) sec.push(havuz.shift());
  return sec.map((x) => x.o);
};

/* ---------- Komutlar ---------- */
KOMUT.gdv = function (p, k) {
  const l = uyelik(p.C);
  if (p.C.Level < SEVIYE) return this.Fail(p, `Grup ${SEVIYE}. seviyede açılır.`);
  if (l.length >= YER) return this.Fail(p, "Grubun dolu, önce birini çıkar.");
  if (l.includes(k.N) || !adaylar(this.Data, p.C).some((o) => o.no === k.N)) return this.Fail(p, "Bu oyuncu artık müsait değil.");
  p.C.Ek.gr = [...l, k.N];
  (p.$grupAt ??= {})[k.N] = this.Time + 1;
  p.RefreshStats();
  p.Touch();
};
/** Boş yerleri uygun kişilerle doldurur: önce ön saf, sonra şifacı, sonra güçlü vuranlar. */
KOMUT.gdh = function (p) {
  if (p.C.Level < SEVIYE) return this.Fail(p, `Grup ${SEVIYE}. seviyede açılır.`);
  const l = [...uyelik(p.C)], s = this.Data.Classes.a, a = adaylar(this.Data, p.C);
  const varMi = (f) => l.some((no) => f(s[sinifNo(no)].Id));
  const ekle = (f) => { const o = l.length < YER && a.find((x) => !l.includes(x.no) && f(x.sinif.Id)); if (o) l.push(o.no); };
  if (!varMi((x) => ER[x].on)) ekle((x) => ER[x].on);
  if (!varMi((x) => x === "shaman")) ekle((x) => x === "shaman");
  while (l.length < YER) { const n = l.length; ekle((x) => !ER[x].on && x !== "shaman"); if (l.length === n) ekle(() => true); if (l.length === n) break; }
  if (l.length === uyelik(p.C).length) return;
  l.forEach((no, i) => uyelik(p.C).includes(no) || ((p.$grupAt ??= {})[no] = this.Time + 0.6 + i * 0.7));
  p.C.Ek.gr = l;
  p.RefreshStats();
  p.Touch();
};
KOMUT.gck = function (p, k) {
  if (!uyelik(p.C).includes(k.N)) return;
  p.C.Ek.gr = uyelik(p.C).filter((n) => n !== k.N);
  if (!p.C.Ek.gr.length) delete p.C.Ek.gr;
  this.Emit(olay({ T: "grp", S: "gitti", N: k.N, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.RefreshStats();
  p.Touch();
};
KOMUT.gem = function (p, k) {
  p.C.Ek.ge = tam(k.N, 0, 2);
  for (const g of p.Grup ?? []) { const m = this.FindMonster(g.m); if (m) (m.$er.emir = p.C.Ek.ge), (m.$sec = 0); }
  p.Touch();
};

/* ---------- Yanında tut ---------- */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 10 === 7 && (p.Grup?.length || p.C.Ek.gr?.length)) this.GrupTut(p);
});
W.GrupTut = function (p) {
  const c = p.C, l = uyelik(c), tekBasina = !!p.$gok || ((this.sinama?.tur === "arena" || this.sinama?.tur === "ova") && this.sinama.kimler.has(p.Id));
  p.Grup = (p.Grup ?? []).filter((g) => {
    const m = this.FindMonster(g.m);
    const kal = !tekBasina && l.includes(g.no) && m && !m.Dead && m.ExpireAt > this.Time;
    if (!kal && m) m.ExpireAt = 0;
    if (kal) {
      if (m.Def.Level !== c.Level) this.ErGuc(m, c.Level);
      if (uz(m.Pos, p.Pos) > 26) {
        m.Pos = this.Zone.Resolve(E.Vec2.op_Addition(p.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(p.Yaw + 140 + m.$er.sira * 40), 2.2)), 0.45);
        m.Target = 0;
      }
    }
    return kal;
  });
  if (tekBasina || p.Dead) return;
  l.forEach((no) => {
    if (p.Grup.some((g) => g.no === no) || this.Time < (p.$grupAt?.[no] ?? 0)) return;
    const o = kadro(this.Data)[no], sira = [0, 1, 2, 3].find((i) => !p.Grup.some((g) => g.sira === i)) ?? 0;
    const yer = this.Zone.Resolve(E.Vec2.op_Addition(p.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(p.Yaw + [138, 222, 163, 197][sira]), 2.4)), 0.45);
    const m = this.ErKoy(o, { yer, taraf: p.Side, sv: c.Level, lider: p.Id, sira, yaw: p.Yaw });
    m.$er.emir = c.Ek.ge ?? 0;
    p.Grup.push({ no, m: m.Id, sira });
    if (p.$grupAt?.[no]) this.Emit(olay({ T: "grp", S: "geldi", N: no, X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
    (p.$grupAt ??= {})[no] = 0;
  });
};
W.ErGuc = function (m, sv) {
  const s = m.$er.s, d = m.Def, once = m.Hp / m.MaxHp;
  d.Level = sv;
  const q = erGuc(sv);
  d.Hp = Math.round(q.can * s.can);
  d.Def = Math.round(q.sav * s.sav);
  d.Atk = Math.round(q.vur * s.vur);
  m.MaxHp = d.Hp;
  m.Hp = Math.max(1, Math.round(d.Hp * once));
};
yontem(E.World, "Summon", function (eski, p, y) {
  eski(p, y);
  for (const g of p.Grup ?? []) { const m = this.FindMonster(g.m); if (m && !m.Dead) m.ExpireAt = 1e12; }
});
/* Birlikte avlanmanın karşılığı: her üye için deneyim +%5. Etkinliklerde düşmanlar da kalabalığa göre güçlenir. */
yontem(E.World, "KillMonster", function (eski, m) {
  const once = this.$olen;
  this.$olen = m;
  eski(m);
  this.$olen = once;
});
yontem(E.World, "GainXp", function (eski, p, n) {
  eski(p, this.$olen && p.Grup?.length ? Math.round(n * (1 + 0.05 * p.Grup.length)) : n);
});
yontem(E.World, "EtkinlikDusmani", function (eski, asil, o) {
  const s = this.sinama;
  let n = 0;
  if (s && s.tur !== "arena" && !o.sabit) for (const id of s.kimler) n = Math.max(n, this.FindPlayer(id)?.Grup?.length ?? 0);
  return eski(asil, n ? { ...o, can: (o.can ?? 1) * (1 + 0.24 * n) } : o);
});

/* ---------- Ekran ---------- */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
const SOZ = {
  geldi: (o) => sec(o.sinif.Id === "shaman" ? ["Geldim, iyileştirme bende", "Yaralanırsan yanımda kal"] : ER[o.sinif.Id].on ? ["Geldim, önden ben giderim", "Hazırım, düşmanı üstüme alırım"] : ["Geldim, hazırım", "Arkandayım", "Selam, yola çıkalım", "Hangi yöne gidiyoruz?"]),
  dustu: () => sec(["Düştüm, toparlanıp geliyorum", "Bir nefeslik işim var, devam edin", "Fena vurdu, hemen kalkıyorum"]),
  gitti: () => sec(["Görüşürüz, güzel avdı", "Lazım olursam çağır", "İyi oyunlar"]),
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "grp") return eski(o);
  const k = kadro(this.session.Data)[o.N];
  if (!k) return;
  soyle(this.session, k.ad, SOZ[o.S](k), "grup");
  if (o.S === "geldi") {
    this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(0.5, 0.8, 1));
    this.sound.Play("quest", 0.6, 0, 1.25);
  } else if (o.S === "dustu") this.hud.Toast(`${k.ad} yere düştü`, false);
});
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const el = document.createElement("button");
  el.type = "button";
  el.className = "grup-cerceve hidden";
  el.addEventListener("click", () => {
    const o = oyun();
    if (!o.Session?.InWorld) return;
    o.Panels.Open || o.Menu("menu");
    o.Panels.Go("grup");
  });
  this.root.el.append(el);
  this.$grup = { el, k: "", s: [] };
  return this;
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const g = this.$grup, l = uyelik(s.Self), n = U.Time.unscaledTime;
  const gor = l.length > 0 && !window.eldoria.havada?.(s) && !oyun().Panels.Open;
  g.el.classList.toggle("hidden", !gor);
  if (g.dort !== (gor && l.length > 3)) this.root.el.classList.toggle("dort-yoldas", (g.dort = gor && l.length > 3));
  if (!gor) return;
  const k = l.join();
  if (g.k !== k) {
    g.k = k;
    g.el.innerHTML = "";
    g.s = l.map((no) => {
      const o = kadro(s.Data)[no], d = document.createElement("div");
      d.className = "grup-uye";
      d.append(Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "grup-yuz").el);
      const b = document.createElement("div");
      b.innerHTML = `<b></b><i><u></u></i>`;
      b.querySelector("b").textContent = o.ad;
      d.append(b);
      g.el.append(d);
      return { no, d, dolu: b.querySelector("u"), oran: -1 };
    });
    g.yer = 0;
  }
  if (n > (g.yer ?? 0)) {
    g.yer = n + 0.7;
    const kok = this.root.el.getBoundingClientRect(), oran = kok.width / (this.root.el.offsetWidth || 1) || 1;
    const y = Math.max(118, ...[...this.root.el.querySelectorAll(".tracker, .sinama, .war")].map((t) => { const q = t.getBoundingClientRect(); return q.height && q.left - kok.left < 60 * oran ? (q.bottom - kok.top) / oran : 0; })) + 8;
    if (g.y !== y) g.el.style.top = (g.y = y) + "px";
  }
  for (const x of g.s) {
    const e = s.Latest.Entities.a.find((q) => q.Kind === 1 && s.Data.Monsters.a[q.Def].Id === "er_" + x.no);
    const yat = !e || (e.Anim === 7 && e.Hp <= 1), oran = e ? Math.round((e.Hp / e.MaxHp) * 100) : 0;
    if (x.oran !== oran) x.dolu.style.width = (x.oran = oran) + "%";
    if (x.yat !== yat) x.d.classList.toggle("yerde", (x.yat = yat));
  }
});
PENCERE.grup = function () {
  const c = this.s.Self, l = uyelik(c), D = this.s.Data;
  this.title.text = "Grup";
  this.note.text = `${l.length}/${YER} yoldaş`;
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (c.Level < SEVIYE) return void this.body.Add(Text(`Grup ${SEVIYE}. seviyede açılır. Yapay zekâ oyunculardan dört kişiye kadar seninle dövüşür.`, "text"));
  const satir = (o, alt, dugme) => this.body.Add(Box("item-row yoldas-satir", [Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "bas-ikon"), Box("item-row-body", [Text(o.ad, "item-row-title"), Text(alt, "item-row-sub")]), dugme]));
  if (l.length) {
    this.body.Add(Text("Yoldaşların", "section first"));
    for (const no of l) {
      const o = kadro(D)[no], s = ER[o.sinif.Id];
      modelAdi(o.sinif, o.kadin); // kaplaması önceden insin
      satir(o, `${o.sinif.Name === s.rol ? s.rol : o.sinif.Name + " · " + s.rol} · ${UYUM[sinifNo(no)][0]}`, Btn("Çıkar", "btn small", () => this.s.Request("gck", 0, no, "")));
    }
    const sg = Box("seg", []);
    EMIR.forEach((ad, i) => sg.Add(Btn(ad, "seg-btn" + ((c.Ek.ge ?? 0) === i ? " on" : ""), () => this.s.Request("gem", 0, i, ""))));
    this.body.Add(sg);
    this.body.Add(Text(["Hedefine ve sana saldıranlara vururlar.", "Yalnız sana ya da gruba saldıranlara vururlar.", "Oldukları yerde beklerler."][c.Ek.ge ?? 0] + ` Birlikteyken deneyimin +%${l.length * 5}.`, "text muted"));
  }
  if (l.length < YER) {
    this.body.Add(Text("Grup arayanlar", "section" + (l.length ? "" : " first")));
    for (const o of adaylar(D, c)) satir(o, `Sv ${hal(o).sv} ${o.sinif.Name}${ER[o.sinif.Id].rol === o.sinif.Name ? "" : " · " + ER[o.sinif.Id].rol}: ${ER[o.sinif.Id].yazi.toLocaleLowerCase("tr")}`, Btn("Çağır", "btn small primary", () => this.s.Request("gdv", 0, o.no, "")));
    this.foot.Add(Btn("Hızlı grup kur", "btn primary", () => this.s.Request("gdh", 0, 0, "")));
  }
  this.body.Add(Text("Yanına gelenler yapay zekâ oyunculardır ve senin seviyene uyum sağlar. Düşen yoldaş on dört saniyede ayağa kalkar.", "text muted"));
};
MENU_EK.push(["grup", "Grup", "grup", (c) => c.Level >= SEVIYE && !uyelik(c).length]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.grup-cerceve { position: absolute; left: 10px; top: 190px; display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; border: 0; background: none; pointer-events: auto; z-index: 1; }
.grup-cerceve.hidden { display: none; }
.grup-uye { display: flex; align-items: center; gap: 5px; padding: 2px 6px 2px 2px; border-radius: 15px; background: linear-gradient(90deg, #120c0ee0, #120c0e55); box-shadow: inset 0 0 0 1px #000a; transition: filter .3s; }
.grup-uye.yerde { filter: grayscale(1) brightness(.6); }
/* Dört yoldaş varken satırlar incelir, ekranın ortasına taşmaz */
.dort-yoldas .grup-cerceve { gap: 2px; }
.dort-yoldas .grup-uye { padding: 1px 6px 1px 1px; }
.dort-yoldas .grup-uye .grup-yuz { width: 23px; height: 23px; flex-basis: 23px; }
.portrait .dort-yoldas .toast, .portrait.dort-yoldas .toast { top: 226px; }
.grup-uye .grup-yuz { width: 26px; height: 26px; flex: 0 0 26px; border-radius: 50%; box-shadow: 0 0 0 1.5px #a87a3c, 0 1px 3px #000; background-size: cover; }
.grup-uye > div:last-child { width: 74px; }
.grup-uye b { display: block; font: 800 11px/12px 'AlegreyaSans-ExtraBold', sans-serif; color: #f3e6cb; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 2px #000; }
.grup-uye i { display: block; height: 5px; margin-top: 2px; background: #0a0707; border-radius: 2px; box-shadow: inset 0 0 0 1px #000; overflow: hidden; }
.grup-uye u { display: block; height: 100%; width: 100%; background: linear-gradient(180deg, #e2604a, #97201a); }` }));
