// ELDORIA 1.1.0 Arena: yapay zekâ oyuncularla bire bir maç. Puan kazandıkça ligin yükselir; haftada bir lig sandığı açılır.
//   3.3.0: Savaş Arenası kendi yerinde (yerler.js: stadyum); üçe üç grup düellosu, ayrı puanla. Kayıt: Ek.ag = [puan, galibiyet, mağlubiyet]
import { yontem, sar, olay, Box, Text, Btn, Icon, KOMUT, ETKINLIK, AYAR, TOZ, oyun, tam, xpTaban, olc } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
import { kadro, hal, yzDurum, yzPuan, ILK_PUAN } from "./oyuncular.js";
import { modelAdi } from "./kadin.js";
import { PALET } from "./diyar.js";
import { PLAN } from "./ekplan.js";
import { DENGE_YAZI } from "./pvp_denge.js";
const { U, E, assets } = window.eldoria;
const EFSUN = "efsun_tasi";
const uyelik = (c) => c.Ek.gr ?? []; // grup.js ile aynı; modüllerin sırası değişmesin diye buradan okunur
const erVurus = (L) => (7 + 1.55 * Math.min(20, L)) * olc(L); // er.js: erGuc(L).vur
const SEVIYE = 6;
const TAM = 5; // günde tam ödüllü maç
const SURE = 150;
export const LIG = [["Bronz", 0, "#c98a5a"], ["Gümüş", 1100, "#cfd8e6"], ["Altın", 1300, "#ffd25e"], ["Elmas", 1550, "#8fe3ff"], ["Efsane", 1800, "#ff9a6b"]];
export const ligi = (p) => LIG.reduce((s, l, i) => (p >= l[1] ? i : s), 0);
const gunNo = () => Math.floor((simdi() + 10800) / 86400), haftaNo = () => Math.floor((gunNo() + 3) / 7);

/* ---------- Veri: her sınıftan bir kadın bir erkek dövüşçü ---------- */
const DOVUS = {
  warrior: { behavior: "brute", range: 2.4, interval: 1.6, windup: 0.5, speed: 4.6 },
  zihin: { behavior: "brute", range: 2.8, interval: 1.7, windup: 0.55, speed: 4.5 },
  rune: { behavior: "brute", range: 2.5, interval: 1.4, windup: 0.42, speed: 5, onHit: "burn" },
  ejder: { behavior: "ranged", range: 8.5, interval: 1.6, windup: 0.5, speed: 4.8, shot: "ember", onHit: "burn" },
  ninja: { behavior: "pack", range: 2.2, interval: 1.15, windup: 0.32, speed: 5.9, onHit: "poison" },
  shaman: { behavior: "ranged", range: 8, interval: 1.7, windup: 0.5, speed: 4.8, shot: "ember" },
  mage: { behavior: "ranged", range: 9, interval: 1.75, windup: 0.55, speed: 4.5, shot: "ember", onHit: "burn" },
  archer: { behavior: "ranged", range: 9.5, interval: 1.45, windup: 0.4, speed: 5, shot: "arrow" },
};
const kimlik = (o) => "arena_" + o.sinif.Id + (o.kadin ? "_k" : "");
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const l = JSON.parse(metin["Data/monsters"]), asil = l.find((m) => m.id === "rakip_savasci");
  for (const [s, d] of Object.entries(DOVUS))
    for (const k of ["", "_k"]) l.push({ ...asil, onHit: undefined, shot: undefined, ...d, id: "arena_" + s + k, name: "Rakip", model: s + (k && assets.models[s + k] ? k : ""), level: 12, drops: [], boss: false, faction: undefined, title: undefined, scale: 1 });
  metin["Data/monsters"] = JSON.stringify(l);
};

/* ---------- Kayıt: Ek.a = [puan, galibiyet, mağlubiyet, gün, o günkü maç, sandık haftası, seri, en yüksek puan] ---------- */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const a = JSON.parse(ham.ToString()).a;
    if (Array.isArray(a)) c.Ek.a = [tam(a[0], 0, 4000), tam(a[1], 0, 1e6), tam(a[2], 0, 1e6), tam(a[3], 0, 1e6), tam(a[4], 0, 999), tam(a[5], 0, 1e6), tam(a[6], -999, 999), tam(a[7], 0, 4000)];
    const g = JSON.parse(ham.ToString()).ag;
    if (Array.isArray(g)) c.Ek.ag = [tam(g[0], ILK_PUAN, 4000), tam(g[1], 0, 1e6), tam(g[2], 0, 1e6)];
    /* 1.18'e kadar herkes gücüne göre Efsane Lig'de başlıyordu: az maç yapanın puanı galibiyetlerine göre düzelir */
    const y = c.Ek.a;
    if (y && y[1] + y[2] < 40) y[0] = Math.min(y[0], ILK_PUAN + 45 * y[1]), y[7] = Math.min(y[7], Math.max(y[0], ILK_PUAN + 45 * y[1]));
  } catch {}
  return c;
});
export const arenaDurum = (c) => {
  if (c.Ek.a) return c.Ek.a;
  return [ILK_PUAN, 0, 0, 0, 0, 0, 0, ILK_PUAN];
};
const beklenti = (ben, o) => 1 / (1 + Math.pow(10, (o - ben) / 320));
const kazanc = (ben, o) => Math.max(6, Math.round(52 * (1 - beklenti(ben, o))));
const kayip = (ben, o) => Math.max(4, Math.round(30 * beklenti(ben, o)));
/** Sıradaki üç rakip: biraz altın, dengin, biraz üstün. Her maçtan sonra değişir. */
export const adaylar = (veri, c) => {
  const a = arenaDurum(c), l = kadro(veri).map((o) => ({ o, p: yzPuan(veri, o), u: Math.abs(hal(o).sv - c.Level) })).sort((x, y) => x.u - y.u).slice(0, 26), no = a[1] + a[2] + gunNo() * 3, alinan = new Set();
  return [-70, 15, 110].map((fark, i) => {
    const s = l.filter((x) => !alinan.has(x.o.no)).sort((x, y) => Math.abs(x.p - a[0] - fark) - Math.abs(y.p - a[0] - fark)).slice(0, 4)[(no * 7 + i * 3) % 4];
    alinan.add(s.o.no);
    return { ...s, artar: kazanc(a[0], s.p), duser: kayip(a[0], s.p) };
  }).sort((x, y) => x.p - y.p);
};

/* ---------- Maç ---------- */
ETKINLIK.arena = {
  no: 6, ek: "stadyum", uzak: 60, cek: false, alan: { x: PLAN.stadyum.x, z: PLAN.stadyum.z, r: 22 },
  yazi: {
    dalga: () => "Maç",
    satir: (d, kalan) => `${d.kalan > 1 ? `${d.kalan} rakip` : "Son rakip"} · ${Math.ceil(kalan)} sn`,
    basla: () => ["Dövüş!", "Kırmızı işaretten kaç, boşluk bulunca vur"],
    gecti: () => ["Kazandın!", "Rakibin selam verdi"],
    son: (n, kazandi) => (kazandi ? ["Arena galibi", "Puanın yükseldi"] : ["Maç bitti", "Bu kez olmadı, yeniden dene"]),
  },
  kalanSure(s) { return Math.max(0, (s.basladi ?? this.Time) + (s.grup ? GSURE : SURE) - this.Time); },
  kur(burada, s) {
    if (s.grup) return this.ArenaGrup(burada[0], s);
    const { o, p } = s.rakip, ben = burada[0], h0 = hal(o), h = { ...h0, sv: Math.max(ben.C.Level - 2, Math.min(ben.C.Level + 2, h0.sv)) }, d = yzDurum(this.Data, o, h);
    const lig = Math.max(0, Math.min(1, (p - 950) / 950)); // üst liglerde rakip daha dayanıklı, vuruşu daha sert
    const fark = Math.max(-0.25, Math.min(0.45, (p - arenaDurum(ben.C)[0]) / 700));
    const asil = this.Data.Monster(kimlik(o)), k = Math.max(0, Math.min(1, (h.sv - 6) / 14)); // üst seviyede can çok, vuruş serttir
    s.basladi = this.Time;
    s.dovuscu = this.EtkinlikDusmani(asil, { seviye: h.sv, aci: 0, uzak: 8, ozel: { Hp: Math.round(d.Hp * (2.8 - 1.3 * k) * (1 + fark * 0.6) * (0.85 + 0.5 * lig)), Atk: Math.round(d.Atk * (0.45 + 0.13 * k) * (1 + fark * 0.5) * (0.9 + 0.45 * lig)), Def: Math.round((d.Def * 0.7) / olc(h.sv)), Xp: 0 } });
    return false;
  },
  gecti(burada, s) {
    for (const p of burada) this.ArenaSonuc(p, s, true);
    return false;
  },
  bitti(s, kazanildi) {
    if (!kazanildi) for (const id of s.kimler) if (this.FindPlayer(id)) this.ArenaSonuc(this.FindPlayer(id), s, false);
  },
};
/* ---------- Üçe üç: kaptanın yanında grubundan (yoksa krallığından) iki savaşçı ---------- */
const GSURE = 240;
export const grupDurum = (c) => c.Ek.ag ?? [ILK_PUAN, 0, 0];
/** Üç rakip takım: karşı krallıktan, puanı seninkine yakın üçer savaşçı */
export const takimlar = (veri, c) => {
  const a = grupDurum(c), l = kadro(veri).filter((o) => o.f === 3 - c.Faction.Index).map((o) => ({ o, p: yzPuan(veri, o) })).sort((x, y) => x.p - y.p), no = a[1] + a[2] + gunNo() * 5;
  return [-80, 20, 120].map((fark, i) => {
    const orta = l.reduce((k, x, n) => (Math.abs(x.p - a[0] - fark) < Math.abs(l[k].p - a[0] - fark) ? n : k), 0), b = Math.max(0, Math.min(l.length - 5, orta - 2 + ((no + i) % 2))), t = [l[b], l[b + 2], l[b + 4]], p = Math.round(t.reduce((q, x) => q + x.p, 0) / 3) + (i - 1) * 12;
    return { t, p, artar: kazanc(a[0], p), duser: kayip(a[0], p) };
  });
};
E.World.prototype.ArenaGrup = function (p, s) {
  const L = p.C.Level, { x, z } = ETKINLIK.arena.alan, V2 = (a, b) => new E.Vec2().$ctor(x + a, z + b), guc = Math.max(0.8, Math.min(2, p.Stats.Atk / (14 + 7.2 * Math.min(20, L)) / olc(L)));
  const lig = Math.max(0, Math.min(1, (s.rakip.p - 950) / 950)), vur = Math.max(1, Math.min(8, (0.042 * p.MaxHp * (60 + (p.Stats.Def / olc(L)) * 1.6)) / 60 / erVurus(L)));
  s.basladi = this.Time;
  s.rakip.t.forEach(({ o }, i) => {
    const m = this.ErKoy(o, { yer: V2((i - 1) * 4, 10 + (i === 1 ? 2 : 0)), taraf: 3 - p.Side, sv: L, gor: 60, can: 2.1 * guc * (0.9 + 0.35 * lig), vur: vur * (0.9 + 0.3 * lig), xp: 0, sinama: true, yaw: 180 });
    m.$er.ic = 1.3 / vur;
    s.kalan.add(m.Id);
  });
  const uye = uyelik(p.C).map((no) => kadro(this.Data)[no]).filter(Boolean), yedek = kadro(this.Data).filter((o) => o.f === p.Side && !uye.includes(o)).sort((a, b) => Math.abs(hal(a).sv - L) - Math.abs(hal(b).sv - L));
  s.dost = [...uye, ...yedek.slice(0, 2)].slice(0, 2).map((o, i) => { const m = this.ErKoy(o, { yer: V2(i ? 4 : -4, -11), taraf: p.Side, sv: L, gor: 60, can: 1.15, vur: 0.85, sinama: true, yaw: 0 }); m.$er.dost = true; return m.Id; });
  return false;
};
E.World.prototype.ArenaGrupSonuc = function (p, s, kazandi) {
  s.yazildi = true;
  const c = p.C, L = c.Level, a = (c.Ek.a = [...arenaDurum(c)]), g = (c.Ek.ag = [...grupDurum(c)]);
  if (a[3] !== gunNo()) (a[3] = gunNo()), (a[4] = 0);
  const pay = a[4]++ < TAM ? 1 : 0.3, d = kazandi ? kazanc(g[0], s.rakip.p) : -kayip(g[0], s.rakip.p);
  g[0] = Math.max(800, g[0] + d);
  g[kazandi ? 1 : 2]++;
  if (p.Dead) this.Revive(p, false);
  this.Dinlendir(p, 1, 1);
  this.Odullendir(p, { altin: Math.round((kazandi ? 60 + L * 15 : 18 + L * 4) * pay), xp: Math.round(xpTaban(L) * (kazandi ? 0.045 : 0.015) * pay), seref: Math.round((kazandi ? 30 : 8) * pay), esya: kazandi && pay === 1 && g[1] % 2 === 0 ? [[TOZ, 1]] : [] });
  this.Emit(olay({ T: "arn", N: g[0], Dur: d, Flag: kazandi ? 1 : 0, S: "Üçe üç", Dst: 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.$arenadan = this.Time + 3;
};
E.World.prototype.ArenaSonuc = function (p, s, kazandi) {
  if (!s.rakip || s.yazildi) return;
  if (s.grup) return this.ArenaGrupSonuc(p, s, kazandi);
  s.yazildi = true;
  const c = p.C, a = (c.Ek.a = [...arenaDurum(c)]), L = c.Level;
  if (a[3] !== gunNo()) (a[3] = gunNo()), (a[4] = 0);
  const pay = a[4]++ < TAM ? 1 : 0.3, d = kazandi ? kazanc(a[0], s.rakip.p) : -kayip(a[0], s.rakip.p);
  a[0] = Math.max(800, a[0] + d);
  a[7] = Math.max(a[7], a[0]);
  a[kazandi ? 1 : 2]++;
  a[6] = kazandi ? Math.max(1, a[6] + 1) : Math.min(-1, a[6] - 1);
  if (p.Dead) this.Revive(p, false);
  this.Dinlendir(p, 1, 1);
  this.Odullendir(p, {
    altin: Math.round((kazandi ? 40 + L * 11 : 12 + L * 3) * pay),
    xp: Math.round(xpTaban(L) * (kazandi ? 0.03 : 0.01) * pay),
    seref: Math.round((kazandi ? 20 : 5) * pay),
    esya: kazandi && pay === 1 && a[1] % 3 === 0 ? [[TOZ, 1]] : [],
  });
  this.Emit(olay({ T: "arn", N: a[0], Dur: d, Flag: kazandi ? 1 : 0, S: s.rakip.o.ad, Dst: Math.max(0, a[6]), X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.$arenadan = this.Time + 3;
};
/** N 0-2: sıradaki rakiplerden birine meydan oku. */
KOMUT.arn = function (p, k) {
  if (p.C.Level < SEVIYE) return this.Fail(p, `Arena ${SEVIYE}. seviyede açılır.`);
  if (this.sinama) return this.Fail(p, "Şu an başka bir mücadele sürüyor, bitmesini bekle.");
  const grup = k.S === "grup", r = (grup ? takimlar : adaylar)(this.Data, p.C)[k.N];
  if (!r) return;
  p.$arenaDonus = p.Pos.$c();
  this.EtkinligeGir(p, "arena");
  if (this.sinama?.tur !== "arena") return;
  this.sinama.rakip = r;
  this.sinama.sonra = this.Time + 5;
  this.sinama.grup = grup;
  this.Emit(olay({ T: "ekg", S: "stadyum", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  if (grup) return void this.Toast(p, `Rakip takım: ${r.t.map((x) => x.o.ad).join(", ")}`, 1);
  const id = kimlik(r.o), m = this.Data.Monster(id);
  m.Name = r.o.ad;
  modelAdi(r.o.sinif, r.o.kadin);
  PALET.set(id, ["fire", "ice", "shadow"][r.o.f]);
  this.Toast(p, `Rakibin ${r.o.ad}, ${r.p} puan`, 1);
};
/** Haftalık lig sandığı: ligin ne kadar yüksekse o kadar dolu. */
KOMUT.ars = function (p) {
  const c = p.C, a = (c.Ek.a = [...arenaDurum(c)]), l = ligi(a[0]);
  if (a[1] + a[2] === 0) return this.Fail(p, "Önce bir arena maçı yap.");
  if (a[5] === haftaNo()) return this.Fail(p, "Bu haftanın sandığını açtın.");
  a[5] = haftaNo();
  this.Odullendir(p, { altin: 200 + l * 260 + c.Level * 20, xp: 0, seref: 40 + l * 40, esya: [[TOZ, 2 + l * 2], [EFSUN, 1 + l]] });
  this.Toast(p, `${LIG[l][0]} lig sandığı açıldı`, 1);
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "arn");
/* Arenada ölüm yok: son darbede maç biter. Rakip bir kez iksir içer. */
yontem(E.World, "HurtPlayer", function (eski, p, n, kim, tur) {
  if (this.sinama?.tur !== "arena" || p.Dead || n < p.Hp || this.Time < p.SafeUntil || p.Get(5)) return eski(p, n, kim, tur);
  p.SafeUntil = this.Time + 3;
  p.Hp = Math.max(1, Math.round(p.MaxHp * 0.25));
  /* Üçe üçte takımın ayaktaysa bir kez yeniden kalkarsın */
  const s = this.sinama;
  if (s.grup && !s.nefes && s.dost?.some((i) => { const m = this.FindMonster(i); return m && !m.Dead; })) {
    s.nefes = true;
    p.Hp = Math.round(p.MaxHp * 0.6);
    this.Isinla(p, ETKINLIK.arena.alan.x, ETKINLIK.arena.alan.z - 15, 0);
    return void this.Toast(p, "İkinci nefes! Bir daha düşersen maç biter", 0);
  }
  this.SinamaBitir(false);
});
yontem(E.World, "Step", function (eski) {
  eski();
  const s = this.sinama;
  if (s?.tur === "arena" && s.grup && s.faz === "savas" && this.Time - s.basladi > GSURE) {
    const say = (l) => l.filter((i) => { const m = this.FindMonster(i); return m && !m.Dead; }).length;
    this.SinamaBitir(say(s.dost ?? []) + 1 > s.kalan.size);
  } else if (s?.tur === "arena" && s.dovuscu && s.faz === "savas") {
    const m = s.dovuscu;
    if (!s.icti && !m.Dead && m.Hp < m.MaxHp * 0.38) {
      s.icti = true;
      m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * 0.16));
      this.Emit(olay({ T: "heal", Src: m.Id, Dst: m.Id, N: Math.round(m.MaxHp * 0.16), X: m.Pos.X, Z: m.Pos.Z }));
      for (const id of s.kimler) this.FindPlayer(id) && this.Toast(this.FindPlayer(id), `${s.rakip.o.ad} iksir içti!`, 0);
    }
    if (this.Time - s.basladi > SURE) {
      for (const id of s.kimler) this.FindPlayer(id) && this.Toast(this.FindPlayer(id), "Süre doldu", 0);
      this.SinamaBitir(false);
    }
  }
  for (const p of this.players.Values)
    if (p.$arenadan && this.Time > p.$arenadan) {
      p.$arenadan = 0;
      const y = p.$arenaDonus;
      if (y && !this.sinama) {
        if (p.Dead) this.Revive(p, false);
        this.Isinla(p, y.X, y.Z, 0);
      }
      p.$arenaDonus = null;
    }
});

/* ---------- Ekran ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "arn") return eski(o);
  const l = ligi(o.N), once = ligi(o.N - o.Dur), h = this.hud;
  h.Banner(o.Flag ? "Galibiyet!" : "Mağlubiyet", `${o.S} · ${o.Dur > 0 ? "+" : ""}${o.Dur} puan · ${o.N}`, 3.4);
  if (l > once) h.Toast(`${LIG[l][0]} lige yükseldin!`, true);
  else if (o.Dst >= 3) h.Toast(`${o.Dst} maçtır yenilmiyorsun`, true);
  if (o.Flag) this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.8, 0.35));
  this.sound.Play(o.Flag ? "levelup" : "horn", 0.9, 0, o.Flag ? 1 : 0.7);
});
const grupEkran = (P, c, a, g) => {
  const l = ligi(g[0]), sonraki = LIG[l + 1], rozet = document.createElement("div"), y = document.createElement("div"), uye = uyelik(c).length;
  rozet.className = "lig";
  rozet.style.setProperty("--lig", LIG[l][2]);
  y.innerHTML = `<b>${LIG[l][0]} takım</b><span>${g[0]} puan${sonraki ? ` · ${sonraki[0]} lige ${sonraki[1] - g[0]} puan` : ""}</span><i><u style="width:${Math.round(Math.max(0, Math.min(1, sonraki ? (g[0] - LIG[l][1]) / (sonraki[1] - LIG[l][1]) : 1)) * 100)}%"></u></i>`;
  rozet.append(Icon("grup", "lig-ikon").el, y);
  P.body.el.append(rozet);
  P.body.Add(Text(uye ? `Yanında grubundan ${Math.min(2, uye)} kişi dövüşür.` : "Grubun yoksa krallığından iki savaşçı yanına gelir.", "text muted"));
  P.body.Add(Text("Rakip takımı seç", "section"));
  takimlar(P.s.Data, c).forEach((t, i) => {
    P.body.Add(Box("item-row yoldas-satir", [Box("ar-yuzler", t.t.map(({ o }) => Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "bas-ikon"))), Box("item-row-body", [Text(t.t.map(({ o }) => o.ad).join(", "), "item-row-title"), Text(`${t.p} puan · +${t.artar} / −${t.duser}`, "item-row-sub")]), Btn("Dövüş", "btn small primary", () => (P.Close(), P.s.Request("arn", 0, i, "grup")))]));
  });
  const kalan = Math.max(0, TAM - (a[3] === gunNo() ? a[4] : 0));
  P.body.Add(Text(kalan ? `Bugün tam ödüllü ${kalan} maçın kaldı (bire bir ile ortak).` : "Bugünün tam ödülleri bitti. Puan için dövüşmeye devam edebilirsin.", "text muted"));
  P.body.Add(Text("Rakipler ve takım arkadaşların yapay zekâ oyunculardır. Takımın ayaktaysa bir kez yeniden kalkarsın.", "text muted"));
  P.body.Add(Text(DENGE_YAZI, "text muted"));
  P.foot.Add(Btn("Grup", "btn", () => P.Go("grup")));
  P.foot.Add(Btn("Harita", "btn", () => P.Go("map")));
};
document.head.append(Object.assign(document.createElement("style"), { textContent: ".ar-resim { height: 92px; background: center 62%/cover; box-shadow: inset 0 0 0 1px #4a3524, inset 0 -30px 30px -18px #120d10; margin-bottom: 8px; } @media (max-height: 480px) { .ar-resim { height: 56px; } } .ar-yuzler { display: flex; flex-direction: row; flex: 0 0 auto; margin-right: 8px; } .ar-yuzler > * { width: 42px; height: 42px; margin: 0; } .ar-yuzler > * + * { margin-left: -13px; }" }));
PENCERE.arena = function () {
  const c = this.s.Self, a = arenaDurum(c), l = ligi(a[0]), sonraki = LIG[l + 1];
  const grup = this.$arGrup === true, g = grupDurum(c);
  this.title.text = "Savaş Arenası";
  const kac = grup ? g : a;
  this.note.text = kac[1] + kac[2] ? `${kac[1]} galibiyet` : "";
  if (c.Level < SEVIYE) {
    this.body.Add(Text(`Arena ${SEVIYE}. seviyede açılır. Yapay zekâ oyuncularla bire bir dövüşür, ligde yükselirsin.`, "text"));
    this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
    return;
  }
  const rs = document.createElement("div");
  rs.className = "ar-resim";
  rs.style.backgroundImage = `url(${new URL("./assets/ui/yer_stadyum.webp", import.meta.url).href})`;
  this.body.el.append(rs);
  const sek = document.createElement("div");
  sek.className = "dh-sekme";
  for (const [v, ad] of [[false, "Bire bir"], [true, "Üçe üç"]]) {
    const b = Object.assign(document.createElement("button"), { type: "button", className: grup === v ? "on" : "", textContent: ad });
    b.addEventListener("click", () => { if (grup !== v) (this.$arGrup = v), this.Rebuild(); });
    sek.append(b);
  }
  this.body.el.append(sek);
  if (grup) return grupEkran(this, c, a, g);
  const rozet = document.createElement("div");
  rozet.className = "lig";
  rozet.style.setProperty("--lig", LIG[l][2]);
  rozet.append(Icon("arena", "lig-ikon").el);
  const y = document.createElement("div");
  const oran = sonraki ? (a[0] - LIG[l][1]) / (sonraki[1] - LIG[l][1]) : 1;
  y.innerHTML = `<b>${LIG[l][0]} lig</b><span>${a[0]} puan${sonraki ? ` · ${sonraki[0]} lige ${sonraki[1] - a[0]} puan` : ""}</span><i><u style="width:${Math.round(Math.max(0, Math.min(1, oran)) * 100)}%"></u></i>`;
  rozet.append(y);
  this.body.el.append(rozet);
  this.body.Add(Text("Rakibini seç", "section"));
  adaylar(this.s.Data, c).forEach((r, i) => {
    const h = hal(r.o);
    this.body.Add(Box("item-row yoldas-satir", [Icon(window.eldoria.yuz(r.o.sinif.Id, r.o.kadin), "bas-ikon"), Box("item-row-body", [Text(r.o.ad, "item-row-title"), Text(`Sv ${h.sv} ${r.o.sinif.Name} · ${r.p} puan`, "item-row-sub"), Text(`Kazanırsan +${r.artar}, kaybedersen −${r.duser}`, "item-row-sub")]), Btn("Dövüş", "btn small primary", () => (this.Close(), this.s.Request("arn", 0, i, "")))]));
  });
  const kalan = Math.max(0, TAM - (a[3] === gunNo() ? a[4] : 0)), acik = a[5] !== haftaNo() && a[1] + a[2] > 0;
  this.body.Add(Text(kalan ? `Bugün tam ödüllü ${kalan} maçın kaldı.` : "Bugünün tam ödülleri bitti. Puan için dövüşmeye devam edebilirsin.", "text muted"));
  this.Satir("chest", "Haftalık lig sandığı", a[5] === haftaNo() ? "Bu haftakini açtın" : `${LIG[l][0]} sandığı: altın, Krallık Madalyası, Kadim Kristal ve efsun taşı`, acik ? Btn("Aç", "btn small primary", () => this.s.Request("ars", 0, 1, "")) : Text("", "text"));
  this.body.Add(Text("Rakiplerin yapay zekâ oyunculardır. Arenada ölmezsin, son darbede maç biter.", "text muted"));
  this.body.Add(Text(DENGE_YAZI, "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Sıralama", "btn", () => ((this.$olcu = "arena"), this.Go("siralama"))));
};
MENU_EK.push(["arena", "Arena", "arena", (c) => c.Level >= SEVIYE && c.Ek.a && c.Ek.a[1] + c.Ek.a[2] > 0 && c.Ek.a[5] !== haftaNo()]);
