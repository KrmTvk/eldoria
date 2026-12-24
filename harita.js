// ELDORIA 2.0.0: dünya haritası. On bölge, dünya bosslarının inleri ve liman tek resimde; dokununca bilgisi açılır, "Git" deyince yola çıkılır.
import { yontem, Btn, V, oyun } from "./yenilikler.js";
import { sureYaz } from "./yasam.js";
import { DIYARLAR, EKYER, diyar, svAralik, acikMi } from "./diyar.js";
import { KRALLIK } from "./krallik.js";
import { BOSSLAR, bossDurum } from "./dunya_boss.js";
import { SINIR_SV } from "./savas.js";
import { takip } from "./takip.js";
const { U, E } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };

/* Resimdeki yerleri (yüzde): bölgenin adı simge yapısının altında durur */
const YER = { ayaz: [20, 20.6], bozkir: [23.5, 59.6], kuf: [79, 59.4], gunes: [80, 21], gok: [50, 28], col: [23.5, 85], kor: [76.5, 85.6] };
const ANA = [
  { id: "asteron", x: 21.5, y: 39.4, ad: "Asteron", sv: [1, 10], k: 1, f: 1, yazi: "Valtheria'nın güvenli merkezi. Pazar, demirci, görev verenler, depo ve eğitim alanı bulunur." },
  { id: "noxar", x: 78.5, y: 39.4, ad: "Noxar", sv: [1, 10], k: 2, f: 2, yazi: "Drakonia'nın merkezi. Karanlık pazar, silah ustası, zırh ustası ve görev alanları." },
  { id: "sinir", x: 50, y: 49.6, ad: "Kanlı Sınır", sv: [25, 50], f: 0, ac: 1, yazi: "İki krallığın karşılaştığı savaş bölgesi. Savaş görevleri, kaynaklar ve bölge hâkimiyeti." },
];
const NOKTA = [...ANA, ...DIYARLAR.filter((d) => YER[d.id]).map((d) => ({ id: d.id, x: YER[d.id][0], y: YER[d.id][1], ad: d.ad, sv: d.sv, k: d.k, ac: d.ac, d, yazi: d.yazi + "." })), { id: "liman", x: 9.4, y: 67.4, get ad() { return EKYER.find((d) => d.id === "liman").ad; }, liman: true, yazi: "Gemiler, tersane, olta ve kumsal. Burada kimse kimseye saldırmaz." }];
const BOSS_YER = [[50, 70.6], [92.4, 9.4], [50, 14.5]];

/** Dünyadaki bir noktanın haritadaki bölgesi */
const bolge = (s, p) => {
  const d = diyar(p);
  if (d) return d.ek ? (d.id === "liman" ? "liman" : null) : d.id;
  const z = s.Data.Zone, i = [0, 1, 2].map((f) => z.Influence(f, p)), en = i.indexOf(Math.max(...i));
  return i[en] < 0.25 ? "sinir" : ["sinir", "asteron", "noxar"][en];
};
/* İzlenen görevin geçtiği bölge */
const gorevBolge = (s) => {
  const y = {}, q = s.Self.Tracked(s.Data, y), Z = s.Data.Zone;
  if (!q) return null;
  const kisi = (id) => Z.Npcs.a.find((n) => n.NpcId === id)?.Pos;
  if (/soldier|capture/.test(q.ObjectiveType) && !y.v && !s.Self.QuestReady(q)) return "sinir";
  const p = y.v ? kisi(q.Giver) : s.Self.QuestReady(q) || q.ObjectiveType === "talk" ? kisi(q.TurnIn) : q.ObjectiveType === "open" ? Z.Objects.a.find((o) => o.Id === q.Target)?.Pos : Z.Spawns.a.filter((h) => h.MonsterId === q.Target).sort((a, b) => E.Vec2.Distance(a.Center, s.SelfPos) - E.Vec2.Distance(b.Center, s.SelfPos))[0]?.Center;
  return p ? bolge(s, p) : null;
};
/* Bölgenin yaratıkları, veriden */
const yaratiklar = (s, n) => {
  const v = s.Data, idler = n.d ? n.d.canavar.map((c) => c[0]) : [...new Set(v.Zone.Spawns.a.filter((h) => !diyar(h.Center) && v.Zone.Influence(n.f, h.Center) > 0.4).map((h) => h.MonsterId))];
  return idler.map((i) => v.Monster(i)).filter((m) => m && !m.Boss && m.Faction < 0 && (n.d || (n.f ? m.Level <= 12 : m.Level > 20))).sort((a, b) => a.Level - b.Level);
};
const durum = (c, n) => {
  const L = c.Level;
  if (n.liman) return ["uygun", "Barış bölgesi"];
  if (n.k && n.k !== c.Faction.Index) return ["dusman", `${KRALLIK[n.k === 1 ? "ice" : "shadow"].ad} toprağı`];
  if (n.ac && L < n.ac) return ["kilitli", `${n.ac}. seviyede açılır`];
  return L < n.sv[0] - 1 ? ["zor", "Tehlikeli"] : L > n.sv[1] + 1 ? ["kolay", "Senin için kolay"] : ["uygun", "Sana göre"];
};

/* ================================================================ Yola çıkma */
const GR = E.GameRoot.prototype;
GR.$sinirGit = function () {
  const s = this.Session, n = U.Time.unscaledTime;
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: n, sonYer: null, is: () => this.$sinirGit() });
  this.WalkTo(V(0, -62), null);
};
const git = (P, n) => {
  const s = P.s, i = n.d ? DIYARLAR.indexOf(n.d) + 1 : 0;
  if (n.liman) s.Request("sfr", 0, 4, "");
  else if (n.d) s.Request("gec", 0, i, "");
  else if (n.id === "sinir") return oyun().$sinirGit();
  else s.Request(diyar(s.SelfPos) ? "gec" : "trav", 0, 0, "");
  P.Close();
};

/* ================================================================ Çizim */
const kart = (P, n, su) => {
  const s = P.s, c = s.Self, [k, yazi] = durum(c, n), burada = su === n.id;
  const olur = k !== "dusman" && k !== "kilitli" && !burada, b = Btn(burada ? "Buradasın" : "Git", "btn" + (olur ? " primary" : ""), () => git(P, n));
  b.SetEnabled(olur);
  const K = el("div", "dh-kart", el("div", "dh-bas", el("b", "", n.ad), n.sv ? el("em", "", svAralik(n.sv)) : ""), el("div", "dh-alt", el("span", "dh-durum " + k, burada && k !== "zor" ? "Şu an buradasın" : yazi), b.el), el("p", "", n.yazi));
  if (!n.liman) {
    const l = el("div", "dh-yaratik");
    for (const m of yaratiklar(s, n)) l.append(el("span", ["", "guclu", "elit", "elit", "elit"][m.Tur ?? 0], m.Name, el("i", "", String(m.Level))));
    if (n.d && !n.d.dunya) { const m = s.Data.Monster(n.d.dev[0]); l.append(el("span", "elit", `${m.Name}${/Elit/.test(m.Title) ? "" : " · boss"}`, el("i", "", String(m.Level)))); }
    K.append(l);
  }
  if (n.id === "sinir" && c.Level < SINIR_SV) K.append(el("p", "dh-uyari", `Savaş ${SINIR_SV}. seviyeye göre. Ondan önce tek başına gidersen geri dönemeyebilirsin.`));
  return K;
};
const bossKart = (P, i) => {
  const c = P.s.Self, b = BOSSLAR[i], d = bossDurum(c, i), acik = c.Level >= b.ac;
  const g = Btn("Git", "btn" + (acik && d.var ? " primary" : ""), () => oyun().$bossaGit(i));
  g.SetEnabled(acik);
  return el("div", "dh-kart boss",
    el("div", "dh-bas", el("b", "", b.ad), el("em", "", "Sv " + b.sv)),
    el("div", "dh-alt", el("span", "dh-durum " + (!acik ? "kilitli" : d.var ? "zor" : "kolay"), !acik ? `${b.ac}. seviyede açılır` : d.var ? "Yerinde bekliyor" : `${sureYaz(d.kalan)} sonra uyanır`), g.el),
    el("p", "", `${b.unvan}. ${b.yazi}`), el("p", "dh-dusen", "Düşürür: " + b.dusen));
};
/** Harita penceresinin Dünya sekmesi. Bölge sekmesi seçiliyse yalnız sekmeleri koyar ve false döner. */
const dunya = (P) => {
  const s = P.s, c = s.Self, B = P.body.el, sek = (P.$hrSekme ??= "dunya");
  const cubuk = el("div", "dh-sekme");
  for (const [id, ad] of [["dunya", "Dünya"], ["bolge", "Bulunduğun yer"]]) {
    const b = el("button", sek === id ? "on" : "", ad);
    b.type = "button";
    b.addEventListener("click", () => { if (P.$hrSekme !== id) (P.$hrSekme = id), (P.body.scrollOffset = U.Vector2.zero.$c()), P.Rebuild(); });
    cubuk.append(b);
  }
  B.append(cubuk);
  if (sek !== "dunya") return false;
  P.nextMap = U.Time.unscaledTime + 1e6;
  P.title.text = "Harita";
  const su = bolge(s, s.SelfPos), gv = gorevBolge(s);
  P.note.text = NOKTA.find((n) => n.id === su)?.ad ?? DIYARLAR.find((d) => d.id === su)?.ad ?? s.Data.Zone.RegionName(s.SelfPos);
  if (!P.$hrSecili || P.$hrOturum !== P.$acilis) (P.$hrSecili = gv && NOKTA.some((n) => n.id === gv) ? gv : NOKTA.some((n) => n.id === su) ? su : "sinir"), (P.$hrOturum = P.$acilis);
  const harita = el("div", "dh-harita"), govde = el("div", "dh-govde", harita), yan = el("div", "dh-yan");
  harita.style.backgroundImage = `url("${new URL("./assets/ui/dunya.webp", import.meta.url).href}")`;
  const sec = (id) => {
    P.$hrSecili = id;
    for (const x of harita.children) x.classList.toggle("secili", x.dataset.id === id);
    yan.replaceChildren();
    const i = BOSSLAR.findIndex((b) => "boss_" + b.id === id), n = NOKTA.find((x) => x.id === id);
    yan.append(i >= 0 ? bossKart(P, i) : kart(P, n, su));
  };
  for (const n of NOKTA) {
    const [k] = durum(c, n), b = el("button", `dh-nokta ${k}${n.id === su ? " burada" : ""}${n.id === gv ? " gorev" : ""}`, el("b", "", n.ad), n.sv ? el("i", "", n.sv.join("–")) : "");
    b.type = "button";
    b.dataset.id = n.id;
    b.style.left = n.x + "%";
    b.style.top = n.y + "%";
    b.addEventListener("click", () => sec(n.id));
    harita.append(b);
  }
  BOSSLAR.forEach((b, i) => {
    const d = bossDurum(c, i), r = el("i", ""), p = el("button", `dh-boss${c.Level < b.ac ? " kilitli" : d.var ? "" : " uyuyor"}${gv === b.yer ? " gorev" : ""}${su === b.yer && i < 2 ? " burada" : ""}`, r, el("b", "", b.ad));
    r.style.backgroundImage = `url("${new URL(`./assets/ui/${b.resim}_k.webp`, import.meta.url).href}")`;
    p.type = "button";
    p.dataset.id = "boss_" + b.id;
    [p.style.left, p.style.top] = BOSS_YER[i].map((x) => x + "%");
    p.addEventListener("click", () => sec("boss_" + b.id));
    harita.append(p);
  });
  govde.append(yan);
  B.append(govde);
  sec(gv && !NOKTA.some((n) => n.id === gv) && BOSSLAR.some((b) => b.yer === gv) && P.$hrIlk !== P.$acilis ? "boss_" + BOSSLAR.find((b) => b.yer === gv).id : P.$hrSecili);
  P.$hrIlk = P.$acilis;
  if (!s.Online) P.WarLines();
  P.foot.Add(Btn("Dünya bossları", "btn", () => P.Go("boss")));
  P.foot.Add(Btn("Başkente dön", "btn primary", () => git(P, ANA[c.Faction.Index - 1])));
  return true;
};
yontem(E.Panels, "Map", function (eski) {
  if (diyar(this.s.SelfPos)?.ek || !dunya(this)) eski();
});
/* Pencere her açılışında seçim yenilenir */
yontem(E.Panels, "Begin", function (eski, k, ...a) {
  if (k === "map") this.$acilis = (this.$acilis ?? 0) + 1;
  eski(k, ...a);
  // Yan tutulan telefonda harita pencereye sığmaz: seçili yer görünür dursun
  const B = this.body?.el, s = k === "map" ? B?.querySelector(".dh-harita>.secili") : null;
  if (s && innerWidth > innerHeight) B.scrollTop = Math.max(0, s.parentNode.offsetTop - B.offsetTop + s.offsetTop - B.clientHeight * 0.5);
});
/* Eski kayıt karşı krallığın toprağında ya da seviyesinin yetmediği bir bölgede kaldıysa kahraman başkentinde uyanır */
yontem(E.World, "AddPlayer", function (eski, c) {
  const p = eski(c), d = diyar(p.Pos);
  if (d && !d.ek && !acikMi(c, d)) {
    const ev = this.Zone.Home(c.Faction.Index);
    p.Pos = ev.Spawn.$c();
    p.Yaw = ev.SpawnYaw;
  }
  return p;
});
