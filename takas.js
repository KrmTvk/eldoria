// ELDORIA 1.13.0: takas ve gönül bağı. Karşındaki kişiler yapay zekâ oyunculardır.
import { modelAdi } from "./kadin.js";
import { yontem, sar, V, olay, Box, Text, Btn, Icon, KOMUT, tam, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, sureYaz, BALIKLAR } from "./yasam.js";
import { kadro, hal, soyle, sancakNo } from "./oyuncular.js";
import { ER } from "./er.js";
import { uyelik } from "./grup.js";
import { diyar } from "./diyar.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const gunNo = () => Math.floor((simdi() + 10800) / 86400);
const kar = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/* ---------- Takas: yarım saatte bir değişen altı teklif ---------- */
/* Alışverişte dolaşan mallar ve takastaki değerleri */
const MAL = [
  ["dark_ore", 10], ["ruin_stone", 7], ["wolf_fang", 5], ["boar_hide", 4], ["kadim_toz", 60], ["efsun_tasi", 150], ["beceri_kitabi", 170], ["ejder_ozu", 48],
  ["cevher_demir", 18], ["cevher_gumus", 45], ["cevher_altin", 110], ["cevher_ay", 260], ["ruh_alp_1", 60], ["ruh_can_1", 60], ["ruh_yirtici_1", 60], ["ruh_avci_1", 60], ["ruh_kaya_1", 60], ["ruh_alp_2", 230], ["ruh_can_2", 230], ["ruh_yirtici_2", 230], ["ruh_avci_2", 230],
  ["kure_kurt", 150], ["kure_iskelet", 170], ["kure_golem", 170], ["health_potion", 9], ["mana_potion", 9],
];
const DEVIR = 1800;
const devir = () => Math.floor(simdi() / DEVIR);
const teklifler = (veri, no, f) => {
  const l = [], bizden = kadro(veri).filter((o) => o.f === f); // düşman krallıkla takas olmaz
  for (let i = 0; l.length < 6 && i < 40; i++) {
    const z = (k) => kar(no * 131 + i * 17 + k * 7), o = bizden[Math.floor(z(1) * bizden.length)], ver = MAL[Math.floor(z(2) * MAL.length)], al = MAL[Math.floor(z(3) * MAL.length)];
    if (ver === al || l.some((t) => t.o === o || (t.ver[0] === ver[0] && t.al[0] === al[0]))) continue;
    const kat = 0.82 + z(4) * 0.36, toplam = Math.max(ver[1], al[1]) * (1 + Math.floor(z(5) * 3));
    const nv = Math.max(1, Math.round(toplam / ver[1])), na = Math.max(1, Math.round((nv * ver[1] * kat) / al[1]));
    if (nv > 40 || na > 40) continue;
    l.push({ o, ver: [ver[0], nv], al: [al[0], na], iyi: (nv * ver[1]) / (na * al[1]) });
  }
  return l;
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString());
    if (Array.isArray(o.tk)) c.Ek.tk = [tam(o.tk[0], 0, 1e8), tam(o.tk[1], 0, 63), tam(o.tk[2], 0, 1e6)];
    if (Array.isArray(o.ev)) { const no = tam(o.ev[0], 0, 61); c.Ek.ev = [no, tam(o.ev[1], 0, 1000), tam(o.ev[2], 0, 1), tam(o.ev[3], 0, 1e6), tam(o.ev[4], 0, 9), tam(o.ev[5], 0, 1e6)]; }
  } catch {}
  return c;
});
const takasDurum = (c) => { const a = c.Ek.tk ?? [0, 0, 0]; return a[0] === devir() ? [...a] : [devir(), 0, a[2]]; };
/** N: teklif sırası, Id: teklifin devri (pencere açıkken değişmiş olabilir) */
KOMUT.tks = function (p, k) {
  const c = p.C, a = takasDurum(c), t = teklifler(this.Data, devir(), c.Faction.Index)[k.N];
  if (!t || k.Id !== devir() % 100000) return this.Fail(p, "Bu teklif az önce kalktı.");
  if (a[1] & (1 << k.N)) return;
  const d = this.Data.Item(t.ver[0]);
  if (!c.CanAdd(d, t.ver[1])) return this.Fail(p, "Çantanda yer yok.");
  if (!c.RemoveItem(...t.al)) return this.Fail(p, `${t.al[1]} ${this.Data.Item(t.al[0]).Name} gerekiyor.`);
  a[1] |= 1 << k.N;
  a[2]++;
  c.Ek.tk = a;
  this.Ver(p, t.ver[0], t.ver[1]);
  this.Emit(olay({ T: "tks", N: t.o.no, OnlyFor: p.Id }));
  p.Touch();
};
const sec = (l) => l[Math.floor(Math.random() * l.length)];
PENCERE.takas = function () {
  const c = this.s.Self, a = takasDurum(c), D = this.s.Data;
  this.title.text = "Takas";
  this.note.text = `${sureYaz(Math.ceil(DEVIR - (simdi() % DEVIR)))} sonra yenilenir`;
  this.body.Add(Text("Altın geçmez, mal mala değişir. Teklifleri yapay zekâ oyuncular verir.", "text muted"));
  teklifler(D, devir(), c.Faction.Index).forEach((t, i) => {
    const v = D.Item(t.ver[0]), al = D.Item(t.al[0]), n = c.CountOf(t.al[0]), bitti = a[1] & (1 << i), olur = n >= t.al[1];
    const d = document.createElement("div");
    d.className = "takas" + (bitti ? " bitti" : "");
    const mal = (q, m, yazi, renk) => { const b = document.createElement("div"); b.className = "takas-mal"; const s = document.createElement("div"); s.className = "takas-kutu"; s.append(Icon(q.Icon, "slot-icon").el, Object.assign(document.createElement("b"), { textContent: m })); b.append(s, Object.assign(document.createElement("span"), { textContent: q.Name }), Object.assign(document.createElement("i"), { textContent: yazi, className: renk })); return b; };
    const bas = document.createElement("div");
    bas.className = "takas-bas";
    bas.append(Icon(window.eldoria.yuz(t.o.sinif.Id, t.o.kadin), "takas-yuz").el, Object.assign(document.createElement("b"), { textContent: t.o.ad }), Object.assign(document.createElement("em"), { textContent: t.iyi > 1.12 ? "kârlı" : t.iyi < 0.92 ? "pahalı" : "dengi dengine" }));
    const b = bitti ? Text("Bitti", "text muted") : Btn("Takas et", "btn small" + (olur ? " primary" : ""), () => this.s.Request("tks", devir() % 100000, i, ""));
    if (!bitti) b.SetEnabled(olur);
    const orta = document.createElement("div");
    orta.className = "takas-orta";
    orta.append(mal(al, t.al[1], `sende ${n}`, olur ? "var" : "yok"), Object.assign(document.createElement("u"), { textContent: "➜" }), mal(v, t.ver[1], "alırsın", ""), b.el);
    d.append(bas, orta);
    this.body.el.append(d);
  });
  this.body.Add(E.Panels.Stat("Yaptığın takas", String(a[2]), ""));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};

/* ---------- Gönül bağı: Ek.ev = [kadro no, sevgi, evli, gün, bugünkü hediye, birlikte av] ---------- */
const NIKAH = 100, TAVAN = 1000, YUZUK = ["cevher_altin", 4], UCRET = 2500;
const SEVER = [["cevher_gumus", "gümüş takı"], [BALIKLAR[0], "balık"], ["ruh_can_1", "ruh taşı"], ["beceri_kitabi", "kitap"], ["cevher_demir", "demir işi"], ["kadim_toz", "kadim kristal"]];
const HUY = ["Sakin, sözünü tutar", "Şakacı, yolu kısaltır", "Cesur, geri adım atmaz", "Meraklı, her taşı kaldırır", "Sabırlı, dinlemeyi bilir", "Neşeli, ateş başında türkü söyler"];
const huy = (o) => HUY[Math.floor(kar(o.no * 41 + 3) * HUY.length)], sever = (o) => SEVER[Math.floor(kar(o.no * 57 + 11) * SEVER.length)];
export const evDurum = (c) => { const a = c.Ek.ev; if (!a) return null; return a[3] === gunNo() ? [...a] : [a[0], a[1], a[2], gunNo(), 0, a[5]]; };
export const esi = (c) => (c.Ek.ev?.[2] ? c.Ek.ev[0] : -1);
const kalpSv = (n) => Math.min(10, Math.floor(n / 100));
const yaninda = (c) => c.Ek.ev && uyelik(c).includes(c.Ek.ev[0]);
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), a = this.Ek.ev;
  if (!a?.[2]) return s;
  const k = (0.02 + 0.004 * kalpSv(a[1])) * (yaninda(this) ? 1 : 0.5);
  s.Hp = Math.trunc(s.Hp * (1 + k));
  s.Atk = Math.round(s.Atk * (1 + k * 0.7));
  return s;
});
W.SevgiEkle = function (p, n) {
  const a = evDurum(p.C);
  if (!a) return;
  const once = kalpSv(a[1]);
  a[1] = Math.min(a[2] ? TAVAN : NIKAH, a[1] + n);
  p.C.Ek.ev = a;
  if (a[2] && kalpSv(a[1]) > once) this.Toast(p, `Gönül bağın ${kalpSv(a[1])}. seviyede`, 1), p.RefreshStats();
  p.Touch();
};
/** N: tanışılacak kişi; -1: bağı bitir */
KOMUT.gnl = function (p, k) {
  const c = p.C;
  if (k.N < 0) {
    if (!c.Ek.ev) return;
    if (c.Ek.ev[2]) { if (c.Gold < 1000) return this.Fail(p, "Altının yetmiyor."); c.Gold -= 1000; }
    delete c.Ek.ev;
    p.RefreshStats();
    return void p.Touch();
  }
  if (c.Level < 12) return this.Fail(p, "Gönül bağı 12. seviyede açılır.");
  if (c.Ek.ev || !kadro(this.Data)[k.N]) return;
  c.Ek.ev = [k.N, 5, 0, gunNo(), 0, 0];
  p.Touch();
  this.Emit(olay({ T: "gnl", S: "tanis", N: k.N, OnlyFor: p.Id }));
};
/** Günde üç hediye: sevdiği şey 12, başka bir şey 4 puan */
KOMUT.gnh = function (p, k) {
  const c = p.C, a = evDurum(c), h = SEVER[k.N];
  if (!a || !h) return;
  if (a[4] >= 3) return this.Fail(p, "Bugünlük bu kadar hediye yeter.");
  if (!c.RemoveItem(h[0], 1)) return this.Fail(p, "Elinde ondan yok.");
  a[4]++;
  c.Ek.ev = a;
  const o = kadro(this.Data)[a[0]], iyi = sever(o)[0] === h[0];
  this.SevgiEkle(p, iyi ? 12 : 4);
  this.Emit(olay({ T: "gnl", S: iyi ? "sevdi" : "aldi", N: a[0], OnlyFor: p.Id }));
};
KOMUT.nkh = function (p) {
  const c = p.C, a = evDurum(c);
  if (!a || a[2]) return;
  if (a[1] < NIKAH) return this.Fail(p, `Önce sevgi ${NIKAH} olmalı.`);
  if (c.Gold < UCRET) return this.Fail(p, "Altının yetmiyor.");
  if (this.sinama || this.Time < p.CombatUntil) return this.Fail(p, "Önce savaşı bitir.");
  if (!c.RemoveItem(...YUZUK)) return this.Fail(p, `${YUZUK[1]} Altın Cevheri gerekiyor.`);
  c.Gold -= UCRET;
  a[2] = 1;
  c.Ek.ev = a;
  const ev = this.Zone.Home(p.Side), m = ev.Center;
  /* Çeşmenin iki tezgâh arasındaki açık yanı: çifte de arkalarındaki kameraya da yer var (köyler 120 derece dönük) */
  const onunde = (a) => [...this.npcs.Values].some((n) => { const x = n.Pos.X - m.X, z = n.Pos.Z - m.Z, u = x * Math.sin(a) + z * Math.cos(a); return u > 6 && u < 17 && Math.abs(x * Math.cos(a) - z * Math.sin(a)) < 2.3; });
  const aci = [90, 82, 98, 75, 105].map((d) => ((p.Side * 120 + d) * Math.PI) / 180).find((a) => !onunde(a)) ?? ((p.Side * 120 + 90) * Math.PI) / 180;
  this.Isinla(p, m.X + Math.sin(aci) * 7.6, m.Z + Math.cos(aci) * 7.6, ((aci * 180) / Math.PI + 180) % 360);
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "gnl", S: "nikah", N: a[0], X: m.X, Z: m.Z, OnlyFor: p.Id }));
};
/* Birlikte avlanmak da bağı güçlendirir */
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  if (tip === "kill" && yaninda(p.C)) {
    const a = (p.C.Ek.ev = evDurum(p.C));
    if (++a[5] % 15 === 0) this.SevgiEkle(p, 1);
  } else if ((tip === "zindan" || tip === "kale" || tip === "kopru") && yaninda(p.C)) this.SevgiEkle(p, 6);
});
yontem(E.World, "GainXp", function (eski, p, n) {
  eski(p, this.$olen && p.C.Ek.ev?.[2] && yaninda(p.C) ? Math.round(n * 1.05) : n);
});
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "gnl" || t === "tks");
/* Eşin seviyen ne olursa olsun grubuna gelir */
const davet = KOMUT.gdv;
KOMUT.gdv = function (p, k) {
  const l = uyelik(p.C);
  if (k.N !== p.C.Ek.ev?.[0] || l.includes(k.N) || l.length >= 3) return davet.call(this, p, k);
  p.C.Ek.gr = [...l, k.N];
  (p.$grupAt ??= {})[k.N] = this.Time + 1;
  p.RefreshStats();
  p.Touch();
};

const SOZ = {
  tanis: (b) => ["Memnun oldum " + b, "Birlikte bir sefere çıkalım mı?"],
  sevdi: () => [sec(["Bunu sevdiğimi nereden bildin?", "Çok teşekkür ederim, en sevdiğim!", "Bunu saklayacağım"])],
  aldi: () => [sec(["Teşekkür ederim, düşünmen yeter", "Sağ ol, işime yarar", "Ne incesin"])],
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "tks") {
    soyle(this.session, kadro(this.session.Data)[o.N].ad, sec(["Güzel takas oldu, bereketini gör", "Anlaştık, yolun açık olsun", "İkimize de yaradı"]));
    this.sound.Play("quest", 0.7, 0, 1.1);
    return;
  }
  if (o.T !== "gnl") return eski(o);
  const s = this.session, k = kadro(s.Data)[o.N];
  if (o.S !== "nikah") {
    for (const m of SOZ[o.S](s.Self.Name)) soyle(s, k.ad, m);
    this.sound.Play("quest", 0.7, 0, 1.2);
    return;
  }
  this.hud.Banner(`${s.Self.Name} ve ${k.ad}`, "Bütün Eldoria şahit olsun", 5);
  this.sound.Play("levelup", 1, 0, 0.8);
  this.$dugun = { t: 0, son: 0, x: o.X, z: o.Z, kim: k, bas: U.Time.unscaledTime };
  const davetli = kadro(s.Data).filter((q) => q !== k);
  for (let i = 0; i < 4; i++) setTimeout(() => this.session === s && soyle(s, davetli[(o.N * 7 + i * 11) % davetli.length].ad, ["Mutluluklar!", "Bir ömür boyu sürsün", "Tebrikler, çok yakıştınız", "Düğün yemeği nerede?"][i]), 1400 + i * 1500);
});
/* Nikâh: çeşmenin çevresinde ışık halkası ve havai fişek */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const d = this.$dugun;
  if (!d) return;
  d.t += dt;
  if (!d.v && d.t > 0.05) {
    const p = this.session.Player?.Pos ?? this.session.SelfPos, v = (d.v = E.Art.Spawn(modelAdi(d.kim.sinif, d.kim.kadin), this.transform).GetComponent(E.EntityVisual)), zone = this.session.Data.Zone;
    v.Setup(1, sancakNo(d.kim.no), U.Color.white);
    const aci = Math.atan2(p.X - d.x, p.Z - d.z), x = p.X + Math.cos(aci) * 1.2, z = p.Z - Math.sin(aci) * 1.2;
    v.transform.position = new U.Vector3(x, zone.Height(x, z), z);
    /* Yarı çeşmeye, yarı eşine dönük */
    v.transform.rotation = U.Quaternion.Euler(0, (Math.atan2(p.X + (d.x - p.X) * 0.16 - x, p.Z + (d.z - p.Z) * 0.16 - z) * 180) / Math.PI, 0);
    this.rig.Snap(((aci * 180) / Math.PI + 180) % 360);
  }
  d.v?.player?.Play("Idle", true, false, 1);
  d.v?.player?.Update(dt);
  /* Kamera alçalır, gökyüzü görünür; sonunda eski yerine döner. Oyuncu kamerayı kendi çevirirse karışmaz */
  if (this.rig.lastLook < d.bas) this.rig.pitch += ((d.t < 13.5 ? 9 : 24) - this.rig.pitch) * (1 - Math.exp(-2 * dt));
  /* Çiftin çevresine süzülen yapraklar */
  const fx = window.eldoria.efekt, p = this.session.SelfPos;
  if (d.t - (d.yap ?? 0) > 0.09 && d.t < 15) {
    d.yap = d.t;
    const a = Math.random() * 6.283, x = p.X + Math.sin(a) * (0.3 + Math.random() * 3), z = p.Z + Math.cos(a) * (0.3 + Math.random() * 3);
    fx.suzulenYaprak(-x, this.session.Data.Zone.Height(x, z) + 2.8 + Math.random(), z, Math.random() < 0.6 ? [1, 0.55, 0.66] : [1, 0.94, 0.86]);
  }
  /* Havai fişek: çeşmenin arkasında, ekranın içinde kalacak yükseklikte */
  if (d.t - d.son > 0.42 && d.t < 14) {
    d.son = d.t;
    const ax = d.x - p.X, az = d.z - p.Z, ab = Math.hypot(ax, az) || 1, ile = Math.random() * 6 - 2, yan = (Math.random() - 0.5) * 11;
    const x = d.x + (ax / ab) * ile + (az / ab) * yan, z = d.z + (az / ab) * ile - (ax / ab) * yan;
    fx.fisek(-x, this.session.Data.Zone.Height(x, z) + 4.6 + Math.random() * 3, z, [[1, 0.62, 0.2], [1, 0.3, 0.42], [0.35, 0.66, 1], [0.45, 1, 0.5], [0.78, 0.42, 1]][Math.floor(Math.random() * 5)]);
    setTimeout(() => this.$dugun === d && this.sound.Play("fire", 0.45, 7, 1.5), 420);
  }
  if (d.t > 18 || diyar(this.session.SelfPos) || Math.hypot(this.session.SelfPos.X - d.x, this.session.SelfPos.Z - d.z) > 40) {
    if (d.v) U.Object.Destroy(d.v.gameObject);
    this.$dugun = null;
  }
});
yontem(E.WorldRenderer, "End", function (eski) {
  if (this.$dugun?.v) U.Object.Destroy(this.$dugun.v.gameObject);
  this.$dugun = null;
  eski();
});

PENCERE.evlilik = function () {
  const c = this.s.Self, a = evDurum(c), D = this.s.Data;
  this.title.text = "Gönül bağı";
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (c.Level < 12) return void this.body.Add(Text("Gönül bağı 12. seviyede açılır. Bir yol arkadaşıyla yakınlaşır, nikâh kıyar, birlikte güçlenirsiniz.", "text"));
  if (!a) {
    this.body.Add(Text("Yakınlaşmak istediğin birini seç. Hediye verdikçe ve birlikte avlandıkça sevginiz artar; yüz olunca nikâh kıyarsınız.", "text"));
    const sg = Box("seg", []);
    for (const [k, ad] of [[undefined, "Herkes"], [true, "Kadın"], [false, "Erkek"]]) sg.Add(Btn(ad, "seg-btn" + (this.$gKim === k ? " on" : ""), () => ((this.$gKim = k), this.Rebuild())));
    this.body.Add(sg);
    const t = gunNo();
    kadro(D).filter((o) => o.f === c.Faction.Index && (this.$gKim === undefined || o.kadin === this.$gKim)).sort((x, y) => kar(x.no * 13 + t) - kar(y.no * 13 + t)).slice(0, 8).forEach((o) => this.body.Add(Box("item-row yoldas-satir", [Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "bas-ikon"), Box("item-row-body", [Text(o.ad, "item-row-title"), Text(`Sv ${hal(o).sv} ${o.sinif.Name} · ${huy(o)}`, "item-row-sub")]), Btn("Tanış", "btn small primary", () => this.s.Request("gnl", 0, o.no, ""))])));
    this.body.Add(Text("Buradaki herkes yapay zekâ oyuncudur. Liste her gün değişir.", "text muted"));
    return;
  }
  const o = kadro(D)[a[0]], sv = kalpSv(a[1]), yan = uyelik(c).includes(o.no);
  this.note.text = a[2] ? "Evli" : "Yakınlaşıyorsunuz";
  modelAdi(o.sinif, o.kadin); // kaplaması önceden insin
  const bas = document.createElement("div");
  bas.className = "gonul";
  bas.append(Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "gonul-yuz").el);
  const y = document.createElement("div"), oran = a[2] ? (a[1] >= TAVAN ? 1 : (a[1] % 100) / 100) : a[1] / NIKAH;
  y.innerHTML = `<b></b><span></span><i><u style="width:${Math.round(oran * 100)}%"></u></i><em></em>`;
  y.querySelector("b").textContent = o.ad;
  y.querySelector("span").textContent = `Sv ${hal(o).sv} ${o.sinif.Name} · ${huy(o)}`;
  y.querySelector("em").textContent = a[2] ? `Bağ seviyesi ${sv}/10` : `Sevgi ${a[1]}/${NIKAH}`;
  bas.append(y);
  this.body.el.append(bas);
  if (a[2]) this.body.Add(Text(`Can +%${((2 + 0.4 * sv) * (yan ? 1 : 0.5)).toFixed(1).replace(".", ",")}, saldırı +%${((2 + 0.4 * sv) * 0.7 * (yan ? 1 : 0.5)).toFixed(1).replace(".", ",")}${yan ? ", av deneyimi +%5" : ". Eşin grubundayken iki katı"}.`, "text gold"));
  if (!yan) this.Satir("grup", "Yanına çağır", uyelik(c).length >= 3 ? "Grubun dolu, birini çıkar" : `${ER[o.sinif.Id].rol} olarak yanında dövüşür`, (() => { const b = Btn("Çağır", "btn small primary", () => this.s.Request("gdv", 0, o.no, "")); b.SetEnabled(uyelik(c).length < 3); return b; })());
  this.body.Add(Text(`Hediye ver · bugün ${3 - a[4]} hakkın var`, "section"));
  SEVER.forEach(([id], i) => {
    const n = c.CountOf(id), d = D.Item(id), iyi = sever(o)[0] === id, b = Btn("Ver", "btn small" + (iyi && n ? " primary" : ""), () => this.s.Request("gnh", 0, i, ""));
    b.SetEnabled(n > 0 && a[4] < 3);
    this.body.Add(this.Row(d, `${d.Name} ×${n}`, iyi ? "En sevdiği · sevgi +12" : "Sevgi +4", b));
  });
  if (!a[2]) {
    const n = c.CountOf(YUZUK[0]), b = Btn("Nikâh kıy", "btn primary", () => (this.Close(), this.s.Request("nkh", 0, 0, "")));
    b.SetEnabled(a[1] >= NIKAH && c.Gold >= UCRET && n >= YUZUK[1]);
    this.foot.Add(b);
    this.body.Add(Text(`Nikâh için sevgi ${NIKAH}, yüzükler için ${YUZUK[1]} Altın Cevheri (sende ${n}) ve ${this.Num(UCRET)} altın gerekir. Tören başkent meydanında olur.`, "text muted"));
  }
  const ay = Btn(this.$ayril ? (a[2] ? "Emin misin? 1.000 altın" : "Emin misin?") : "Bağı bitir", "btn small" + (this.$ayril ? " danger" : ""), () => {
    if (!this.$ayril) return (this.$ayril = true), this.Rebuild();
    this.$ayril = false;
    this.s.Request("gnl", 0, -1, "");
  });
  this.body.Add(ay);
  this.body.Add(Text("Birlikte avlandıkça da sevginiz artar: her 15 avda 1, her zindan ve savaşta 6.", "text muted"));
};
yontem(E.Panels, "Close", function (eski) {
  this.$ayril = false;
  eski();
});
MENU_EK.push(["takas", "Takas", "takas"], ["evlilik", "Evlilik", "evlilik", (c) => c.Ek.ev && !c.Ek.ev[2] && c.Ek.ev[1] >= NIKAH]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.takas { margin: 0 0 8px; padding: 7px 9px 8px; border-radius: 2px; background: linear-gradient(100deg, #4e301f75, #0e0b0fb8 62%); box-shadow: inset 0 0 0 1px #000a, inset 0 0 0 2px #7a532c66; }
.takas.bitti { opacity: .5; filter: grayscale(.8); }
.takas-bas { display: flex; align-items: center; gap: 7px; margin-bottom: 5px; } .takas-yuz { width: 26px; height: 26px; border-radius: 50%; box-shadow: 0 0 0 1.5px #a87a3c; }
.takas-bas b { flex: 1; font: 800 14px/16px 'AlegreyaSans-ExtraBold', sans-serif; color: #f3e6cb; } .takas-bas em { font: 500 12px/14px 'AlegreyaSans-Medium', sans-serif; font-style: normal; color: #cdb27c; }
.takas-orta { display: flex; align-items: center; gap: 7px; } .takas-orta u { text-decoration: none; color: #d9a950; font-size: 17px; } .takas-orta .btn { margin-left: auto; }
.takas-mal { width: 82px; text-align: center; font: 500 11px/13px 'AlegreyaSans-Medium', sans-serif; color: #e2d4b6; } .takas-mal span { display: block; min-height: 26px; } .takas-mal i { font-style: normal; font-size: 10.5px; color: #a99a7c; } .takas-mal i.var { color: #9fd48a; } .takas-mal i.yok { color: #e08a72; }
.takas-kutu { position: relative; width: 44px; height: 44px; margin: 0 auto 2px; background: url('assets/ui/yuva.webp') center/100% 100%; } .takas-kutu .slot-icon { width: 38px; height: 38px; position: absolute; left: 3px; top: 3px; margin: 0; } .takas-kutu b { position: absolute; right: 2px; bottom: 0; font: 800 12px/14px 'AlegreyaSans-ExtraBold', sans-serif; color: #fff; text-shadow: 0 0 3px #000, 0 1px 2px #000; }
.gonul { display: flex; align-items: center; gap: 12px; margin: 2px 0 8px; } .gonul-yuz { width: 74px; height: 74px; border-radius: 50%; box-shadow: 0 0 0 2px #c9974a, 0 0 14px #ff5a7a55, 0 2px 6px #000; flex: 0 0 74px; }
.gonul > div:last-child { flex: 1; } .gonul b { display: block; font: 700 19px/23px 'Cinzel-Bold', serif; color: #ffe3a8; } .gonul span { display: block; font: 500 12.5px/15px 'AlegreyaSans-Medium', sans-serif; color: #d8c8a8; }
.gonul i { display: block; height: 9px; margin: 6px 0 3px; border-radius: 4px; background: #0a0608; box-shadow: inset 0 0 0 1px #000, 0 0 0 1px #6a4a2a; overflow: hidden; } .gonul u { display: block; height: 100%; background: linear-gradient(180deg, #ff9aae, #c22a4c 60%, #7a1430); } .gonul em { font: 800 12px/14px 'AlegreyaSans-ExtraBold', sans-serif; font-style: normal; color: #ffc0cc; }` }));
