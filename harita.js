// ELDORIA 3.3.0: dört dünyanın haritası: Valtheria, Drakonia, ortak dünya, PVP dünyası. Yere dokununca bilgisi açılır, "Git" deyince yola çıkılır.
import { yontem, Btn, V, oyun } from "./yenilikler.js";
import { sureYaz } from "./yasam.js";
import { DIYARLAR, EKYER, KENTLER, diyar, kentBul, svAralik, acikMi, evde_, gecNo } from "./diyar.js";
import { KRALLIK } from "./krallik.js";
import { BOSSLAR, bossDurum } from "./dunya_boss.js";
import { SINIR_SV } from "./savas.js";
import { takip } from "./takip.js";
const { U, E } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };

/* Belgedeki dört dünya: iki krallık, ortak dünya ve PVP dünyası. Her birinin kendi haritası var (gorsel/krallik_harita.py) */
const YER = { kor: [33, 73.6], batak: [67, 64.4], yayla: [33, 52.6], col: [67, 42.2], gok: [42, 23.4] };
const VAL_YER = { bozkir: [33, 70.6], ayaz: [73.5, 67.6], gumus: [27, 50.4], buz: [73.5, 42.4], tac: [26.5, 28.2], harabe: [66, 20.2] };
const DRA_YER = { kuf: [67, 70.6], gunes: [26.5, 67.6], kanli: [73, 50.4], lanet: [26.5, 42.4], kizil: [73.5, 28.2], taht: [34, 20.2] };
const DUNYALAR = [["valtheria", "Valtheria"], ["drakonia", "Drakonia"], ["ortak", "Ortak Dünya"], ["pvp", "PVP"]];
const ANA = [
  { id: "asteron", w: "valtheria", x: 50, y: 87.4, ad: "Taçkent", k: 1, f: 1, yazi: "Valtheria'nın başkenti. Kraliyet kalesi, Oyuncu Pazarı, zanaat ustaları, lonca ve görev merkezi, depo ve ışınlanma noktası." },
  { id: "noxar", w: "drakonia", x: 50, y: 87.4, ad: "Noxar", k: 2, f: 2, yazi: "Drakonia'nın karanlık başkenti. Karanlık Kale, Oyuncu Pazarı, ustalar, lonca merkezi, görev komutanlığı, depo ve ışınlanma noktası." },
  { id: "sinir", w: "pvp", x: 50, y: 61.5, ad: "Kanlı Sınır", sv: [25, 50], f: 0, ac: 1, yazi: "Krallıklar arası açık alan mücadelesi. Üç Kan Taşı'nı tut, karşı krallığın askerlerini durdur." },
  { id: "stadyum", w: "pvp", x: 23.5, y: 42.4, ad: "Savaş Arenası", ac: 6, pencere: "arena", yazi: "Bire bir ve üçe üç düellolar. Kazandıkça ligin yükselir, haftada bir lig sandığı açılır." },
  { id: "kirik", w: "pvp", x: 50, y: 23.4, ad: "Kırık Taht", ac: 15, pencere: "taht", yazi: "Loncalar yarılmış tahtın çevresindeki mühürler için savaşır. Kazanan lonca bölge hâkimiyetinden daha çok pay alır." },
  { id: "kale", w: "pvp", x: 76.5, y: 42.4, ad: "Kuşatma Alanı", ac: 12, pencere: "kale", yazi: "Kara Hisar'ın önündeki büyük savaş alanı. Lonca kuşatması ve krallık savaşı burada yapılır." },
  { id: "ova", w: "pvp", x: 24, y: 87.4, ad: "Kızıl Ova", ac: 10, pencere: "ova", yazi: "Serbest dövüş. Dost yok, seri yaptıkça başına ödül konur." },
  { id: "kopru", w: "pvp", x: 76, y: 87.4, ad: "Kızıl Köprü", ac: 8, pencere: "kopru", yazi: "Altıya altı köprü savaşı. Her saat başı yirmi dakika açık kalır." },
];
const NOKTA = [...ANA, ...DIYARLAR.filter((d) => VAL_YER[d.id] || DRA_YER[d.id] || YER[d.id]).map((d) => { const [x, y] = VAL_YER[d.id] ?? DRA_YER[d.id] ?? YER[d.id]; return { id: d.id, w: d.k === 1 ? "valtheria" : d.k === 2 ? "drakonia" : "ortak", x, y, ad: d.ad, sv: d.sv, k: d.k, ac: d.ac, d, yazi: d.yazi + "." }; }), { id: "liman", w: "ortak", x: 74, y: 88.6, get ad() { return EKYER.find((d) => d.id === "liman").ad; }, liman: true, yazi: "Deniz keşfinin, balıkçılığın ve gemi görevlerinin merkezi. Donmayan tek koy; burada kimse kimseye saldırmaz." }];
const BOSS_YER = [[12.5, 43.6], [89, 56], [64, 13.6], [12.5, 64.4], [89, 32.6]]; // dunya_boss.js sırasıyla: Ignar, Morvax, Azhur, Nerath, Zaruk
const dunyasi = (id) => NOKTA.find((n) => n.id === id)?.w ?? (BOSSLAR.some((b) => b.yer === id || "boss_" + b.id === id) ? "ortak" : null);

/** Dünyadaki bir noktanın haritadaki bölgesi */
const bolge = (s, p) => {
  const d = diyar(p);
  if (d) return d.ek ? (d.id === "liman" ? "liman" : null) : d.id;
  const kent = kentBul(p);
  if (kent) return ANA[kent.f - 1].id;
  const z = s.Data.Zone, i = [0, 1, 2].map((f) => z.Influence(f, p)), en = i.indexOf(Math.max(...i));
  return i[en] < 0.25 || KENTLER.some((k) => k.f === en) ? "sinir" : ["sinir", "asteron", "noxar"][en]; // başkenti taşınan krallığın eski köşesi sınırdan sayılır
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
  const v = s.Data, idler = n.d ? n.d.canavar.map((c) => c[0]) : KENTLER.some((k) => k.f === n.f) ? [] : [...new Set(v.Zone.Spawns.a.filter((h) => !diyar(h.Center) && v.Zone.Influence(n.f, h.Center) > 0.4).map((h) => h.MonsterId))];
  return idler.map((i) => v.Monster(i)).filter((m) => m && !m.Boss && m.Faction < 0 && (n.d || (n.f ? m.Level <= 12 : m.Level > 20))).sort((a, b) => a.Level - b.Level);
};
const durum = (c, n) => {
  const L = c.Level;
  if (n.liman) return ["uygun", "Barış bölgesi"];
  if (n.k && n.k !== c.Faction.Index) return ["dusman", `${KRALLIK[n.k === 1 ? "ice" : "shadow"].ad} toprağı`];
  if (n.ac && L < n.ac) return ["kilitli", `${n.ac}. seviyede açılır`];
  if (n.pencere) return ["zor", "PVP alanı"];
  if (!n.sv) return ["uygun", "Güvenli bölge"];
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
  const kentli = KENTLER.some((k) => k.f === s.Self.Faction.Index);
  if (n.pencere) return P.Go(n.pencere);
  if (n.liman) s.Request("sfr", 0, 4, "");
  else if (n.d) s.Request("gec", 0, i, "");
  else if (n.id === "sinir") { if (!kentli || diyar(s.SelfPos) === null) return oyun().$sinirGit(); s.Request("gec", 0, -1, ""); }
  else s.Request(diyar(s.SelfPos) || kentli ? "gec" : "trav", 0, 0, "");
  P.Close();
};

/* ================================================================ Çizim */
const kart = (P, n, su) => {
  const s = P.s, c = s.Self, [k, yazi] = durum(c, n), burada = su === n.id;
  const olur = k !== "dusman" && k !== "kilitli" && !burada, b = Btn(burada ? "Buradasın" : n.pencere ? "Aç" : "Git", "btn" + (olur ? " primary" : ""), () => git(P, n));
  b.SetEnabled(olur);
  const K = el("div", "dh-kart", el("div", "dh-bas", el("b", "", n.ad), n.sv ? el("em", "", svAralik(n.sv)) : ""), el("div", "dh-alt", el("span", "dh-durum " + k, burada && k !== "zor" ? "Şu an buradasın" : yazi), b.el), el("p", "", n.yazi));
  if (!n.liman && !n.pencere) {
    const l = el("div", "dh-yaratik");
    for (const m of yaratiklar(s, n)) l.append(el("span", ["", "guclu", "elit", "elit", "elit"][m.Tur ?? 0], m.Name, el("i", "", String(m.Level))));
    if (n.d && !n.d.dunya) { const m = s.Data.Monster(n.d.dev[0]); l.append(el("span", "elit", `${m.Name}${/Elit/.test(m.Title) ? "" : " · boss"}`, el("i", "", String(m.Level)))); }
    K.append(l);
  }
  for (const f of window.eldoria.$haritaEk ?? []) {
    const x = f(n, c);
    if (x) K.append(el("div", "dh-ek", el("div", "", el("b", "", x[0]), el("span", "", x[1])), Btn("Git", "btn small", () => (P.Close(), x[2]())).el));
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
  const suan = bolge(s, s.SelfPos), hedef = gorevBolge(s);
  if (sek === "dunya" && P.$hrDunyaA !== P.$acilis) (P.$hrDunyaA = P.$acilis), (P.$hrDunya = dunyasi(hedef) ?? dunyasi(suan) ?? DUNYALAR[c.Faction.Index - 1][0]);
  for (const [id, ad] of [["bolge", "Bulunduğun yer"], ["dunya", "Dünya"]]) {
    const b = el("button", sek === id ? "on" : "", ad);
    b.type = "button";
    b.addEventListener("click", () => { if (P.$hrSekme !== id) (P.$hrSekme = id), (P.body.scrollOffset = U.Vector2.zero.$c()), P.Rebuild(); });
    cubuk.append(b);
  }
  B.append(cubuk);
  if (sek !== "dunya") return false;
  const dc = el("div", "dh-dunya"), dn = P.$hrDunya;
  for (const [id, ad] of DUNYALAR) {
    const b = el("button", dn === id ? "on" : "", ad);
    b.type = "button";
    b.addEventListener("click", () => { if (P.$hrDunya !== id) (P.$hrDunya = id), (P.$hrSecili = null), P.Rebuild(); });
    dc.append(b);
  }
  B.append(dc);
  P.nextMap = U.Time.unscaledTime + 1e6;
  P.title.text = "Harita";
  const su = suan, gv = hedef, buDunya = NOKTA.filter((n) => n.w === dn);
  P.note.text = NOKTA.find((n) => n.id === su)?.ad ?? DIYARLAR.find((d) => d.id === su)?.ad ?? s.Data.Zone.RegionName(s.SelfPos);
  if (!P.$hrSecili || P.$hrOturum !== P.$acilis) (P.$hrSecili = buDunya.some((n) => n.id === gv) ? gv : buDunya.some((n) => n.id === su) ? su : (buDunya.filter((n) => n.sv && c.Level >= n.sv[0]).at(-1) ?? buDunya[0]).id), (P.$hrOturum = P.$acilis);
  const harita = el("div", "dh-harita"), govde = el("div", "dh-govde", harita), yan = el("div", "dh-yan");
  harita.style.backgroundImage = `url("${new URL(`./assets/ui/harita_${dn}.webp`, import.meta.url).href}")`;
  const sec = (id) => {
    P.$hrSecili = id;
    for (const x of harita.children) x.classList.toggle("secili", x.dataset.id === id);
    yan.replaceChildren();
    const i = BOSSLAR.findIndex((b) => "boss_" + b.id === id), n = NOKTA.find((x) => x.id === id);
    yan.append(i >= 0 ? bossKart(P, i) : kart(P, n, su));
  };
  for (const n of buDunya) {
    const olay = (window.eldoria.$haritaEk ?? []).some((f) => f(n, c));
    const [k] = durum(c, n), b = el("button", `dh-nokta ${olay ? "olay " : ""}${k}${n.id === su ? " burada" : ""}${n.id === gv ? " gorev" : ""}`, el("b", "", n.ad), n.sv ? el("i", "", n.sv.join("–")) : "");
    b.type = "button";
    b.dataset.id = n.id;
    b.style.left = n.x + "%";
    b.style.top = n.y + "%";
    b.addEventListener("click", () => sec(n.id));
    harita.append(b);
  }
  if (dn === "ortak") BOSSLAR.forEach((b, i) => {
    const d = bossDurum(c, i), r = el("i", ""), p = el("button", `dh-boss${c.Level < b.ac ? " kilitli" : d.var ? "" : " uyuyor"}${gv === b.yer ? " gorev" : ""}`, r, el("b", "", b.ad));
    r.style.backgroundImage = `url("${new URL(`./assets/ui/${b.resim}_k.webp`, import.meta.url).href}")`;
    p.type = "button";
    p.dataset.id = "boss_" + b.id;
    [p.style.left, p.style.top] = BOSS_YER[i].map((x) => x + "%");
    p.addEventListener("click", () => sec("boss_" + b.id));
    harita.append(p);
  });
  govde.append(yan);
  B.append(govde);
  sec(dn === "ortak" && gv && !NOKTA.some((n) => n.id === gv) && BOSSLAR.some((b) => b.yer === gv) && P.$hrIlk !== P.$acilis ? "boss_" + BOSSLAR.find((b) => b.yer === gv).id : P.$hrSecili);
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
