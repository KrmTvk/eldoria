// ELDORIA 3.6.0: görev panosu. Haftalık görevler, krallığa özel günlük görevler, karaktere özel yol, haftanın zindanları ve ortak dünya görevi tek pencerede.
//   Sayım sayim.js'ten gelir; hepsi kendiliğinden ilerler, ödülü buradan alınır.
//   Kayıt: Ek.gp = { h: [hafta, altı sayaç, ödül bitleri], k: [gün, üç sayaç, ödül bitleri], z: [hafta, üç sayaç, ödül bitleri], y: [adım, sayaç], i: [itibar, alınan basamak], d: [hafta, katkın, ödül bitleri] }
import { sar, olay, tam, yontem, TOZ, Text, Btn, Icon, KOMUT, xpTaban, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { el, sayi, kar, gunNo, haftaNo, haftaKalan, uzunSure } from "./cuzdan.js";
import { ZINDAN, SIRALI, ZORLUK } from "./zindan.js";
import { karakterNo, karakteri } from "./yol.js";
import { sandikNo } from "./tur.js";
import { KRALLIK } from "./krallik.js";
import { takim } from "./gorev.js";
import { dinle } from "./sayim.js";
const { U, E } = window.eldoria;
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi", PARCA = "efsane_parcasi";
export const SEVIYE = 5;
const buyu = (L) => 1 + Math.max(0, L - 20) / 18;

/* ================================================================ Haftalık: [tür, ad, simge, adet, yazı, en az seviye] */
const HAFTA = [
  ["kill", "Büyük Av", "fang", 400, "yaratık yen", 0],
  ["boss", "Baş Avı", "patron", 8, "boss yen", 0],
  ["zindan", "Derinlere", "c_arachna", 6, "zindan bitir", 8],
  ["etkinlik", "Çanlar Çalınca", "ova", 6, "dünya etkinliğinde yer al", 8],
  ["topla", "Dolu Heybe", "orak", 60, "ot ya da cevher topla", 0],
  ["savas", "Kılıç Hakkı", "arena", 20, "savaşçı yen ya da arena maçı kazan", 6],
];
const SANDIK = 5; // haftanın sandığı için biten görev sayısı

/* ================================================================ Krallığa özel günlük görevler: [tür, simge, adet, ad, yazı] · [Valtheria, Drakonia] */
const KRALLIGIN = [
  ["kill", "fang", 60, ["Sınır Devriyesi", "Dün gece iki nöbetçi dönmedi. Yolu temizle, meşaleleri yeniden yakalım."], ["Gece Devriyesi", "Bizim gecemizde bizden başkası dolaşmaz. Yolu temizle."]],
  ["topla", "orak", 10, ["Sarayın Kileri", "Aşçıbaşı kışa hazırlanıyor. Ot, cevher, ne bulursan getir."], ["Ocağın Payı", "Noxar'ın ocakları tok karnına konuşur. Ot, cevher, ne bulursan at."]],
  ["arena", "arena", 2, ["Şövalye Talimi", "Genç şövalyeler tribünde seni izliyor. İki maç kazan, ne göreceklerini sen seç."], ["Kan Meydanı", "Meydan bugün aç. İki maç kazan, adını taşa kazısınlar."]],
  ["zindan", "c_arachna", 1, ["Karanlık Kuyu", "Bir zindandan yine ses geliyor. İn, sustur, çık."], ["Derine İnen", "Yukarıda herkes cesurdur. Bir zindan bitir, derinde de öyle olduğunu göster."]],
  ["uret", "ors", 3, ["Örsün Sesi", "Zanaat mahallesi susarsa şehir de susar. Üç iş çıkar."], ["Kara Çelik", "Ustalar Meydanı'nda örs soğumaz. Üç iş çıkar."]],
  ["etkinlik", "ova", 1, ["Çan Çaldığında", "Çan çalınca herkes bakar, azı koşar. Bir dünya etkinliğinde yer al."], ["Boru Sesi", "Boru bir kez çalar, ikincisi geç kalanlaradır. Bir dünya etkinliğinde yer al."]],
  ["fish", "olta", 6, ["Kralın Sofrası", "Aldric balığı kendi ayıklarmış, inanma. Altı balık tut."], ["Soğuk Su", "Velmora sofrasında gümüş bıçak kullanmaz, taze balık ister. Altı balık tut."]],
  ["boss", "patron", 2, ["Büyük Baş", "Sarayın duvarında iki boş çivi var. İki boss yen."], ["Devin Gölgesi", "Devler gölgelerinden büyük değildir. İki boss yen, ölç."]],
];
const ACIK = { arena: 6, zindan: 8, uret: 10, etkinlik: 8, fish: 1 };
const ITIBAR = [0, 100, 300, 700, 1400, 2600];
export const ITIBAR_AD = { ice: ["Yabancı", "Hemşehri", "Kapı Dostu", "Sarayın Tanıdığı", "Tahtın Güveni", "Krallığın Yüzü"], shadow: ["Yabancı", "Ocak Eşiği", "Gece Dostu", "Kalenin Tanıdığı", "Tahtın Gölgesi", "Karanlığın Yüzü"] };
const itibarSv = (n) => ITIBAR.findLastIndex((x) => n >= x);

/* ================================================================ Karaktere özel yol: [seviye, tür, simge, adet, ad, yazı, ne yapılır] */
const ADIM = [[10, "kill", "fang", 60, "yaratık yen"], [25, "zindan", "c_arachna", 3, "zindan bitir"], [40, "arena", "arena", 5, "arena maçı kazan"], [55, "beceri", "beceri_kitabi", 400, "kez beceri kullan"], [70, "boss", "patron", 15, "boss yen"], [85, "nobet", "savunma", 6, "istila ya da sınır savunmasında dur"]];
const YOLU = {
  varkhan: ["Varkhan'ın Mirası", [
    ["İlk Kılıç", "Bu kılıcı senden önce üç kişi taşıdı, kabzasında üç ayrı elin izi var. Altmış yaratık yen, dördüncü iz seninki olsun."],
    ["Sırt Sırta", "Varkhan tek başına hiç kazanmadı, yalnızca öyle anlatıldı. Üç zindan bitir, arkandakini de çıkar."],
    ["Aynı Boyda", "Yaratık öfkeyle vurur, insan düşünerek. Arenada beş maç kazan."],
    ["Kesmeden Önce", "Kılıç ustası, kesmeden önce durabilen kişidir. Dört yüz kez beceri kullan, durduğun anı bul."],
    ["Devlerin Dizi", "Bir devin yüzüne yetişemezsin. Dizine vur, yüzü sana gelir. On beş boss devir."],
    ["Ocağın Önünde", "Köylüler adını bilmiyor, yalnız önlerinde duran birini hatırlıyor. Altı kez ocağın önünde dur."],
  ]],
  nyrak: ["Nyrak'ın Gölgesi", [
    ["Nefesini Say", "Nefesin duyuluyorsa gölgen işe yaramaz. Altmış yaratık yen, sonuncusu seni hiç duymasın."],
    ["Kapının Arkası", "Nyrak her zindana aynı soruyla girermiş: Nereden çıkarım? Üç zindan bitir, cevabı kapıda bil."],
    ["Bakılmayan Yer", "Herkes ele bakar, sen ayağa bak. Arenada beş maç kazan."],
    ["Elin Hafızası", "Parmak düşünürse geç kalır. Dört yüz kez beceri kullan, gerisini elin hatırlar."],
    ["Büyük Gölge", "Büyüğün gölgesi de büyüktür, içine saklanılır. On beş boss devir."],
    ["Yazılmayan Nöbet", "Sınırı tutanların adı yazılır, ışığı söndürtmeyenlerin yazılmaz. Altı kez yazılmayanlardan ol."],
  ]],
  azrakar: ["Azrakar'ın Yemini", [
    ["İçindeki Misafir", "Karanlık sana misafir gelir, kalıp kalmayacağına sen karar verirsin. Altmış yaratık yen, sözünü dinlesin."],
    ["Bedel", "Her büyü bir şey alır. Üç zindan bitir, senden ne aldığını öğren."],
    ["Karşıdaki Ateş", "Senin gibi yanan birini söndürmek zordur. Arenada beş maç kazan."],
    ["Dört Yüz Söz", "Sözü ezberleme, söz seni ezberlesin. Dört yüz kez beceri kullan."],
    ["Adını Verme", "Bosslar düşerken ad sorar. Azrakar hiç söylemezmiş. On beş boss devir."],
    ["Terazi", "Taşıdığın karanlık bir işe yarasın. Ocağı söndürmeye gelenlerin önüne altı kez geç."],
  ]],
  elyndra: ["Elyndra'nın Sesi", [
    ["İlk Fısıltı", "Ruhlar bağırmaz, av sessizleşince duyulur. Altmış yaratık yen, aradaki sessizliği dinle."],
    ["Kimseyi Bırakma", "Elyndra bir kez birini geride bırakmış, bir daha hiç. Üç zindan bitir."],
    ["Sert Rüzgâr", "Şifa veren el yumruk da olur. Arenada beş maç kazan."],
    ["Dört Yüz Dua", "Dua tekrarla güçlenir. Dört yüz kez beceri kullan."],
    ["Eski Borç", "Devlerin içinde susturulmuş ruhlar var. On beş boss devir, borcu kapat."],
    ["Ateşin Bekçisi", "Ruhlar ocağın çevresinde toplanır. Ocak sönerse gidecek yerleri kalmaz. Altı kez başında dur."],
  ]],
};
export const yolUnvan = Object.fromEntries(Object.entries(YOLU).map(([k, v]) => [k, v[0]]));

/* ================================================================ Ortak dünya görevi: haftada bir, iki krallık yan yana biriktirir. [tür, ad, simge, toplam, yazı, senin payların] */
const DUNYA = [
  ["kill", "Sürüleri İncelt", "fang", 2400000, "Bu yıl sürüler köylere kadar indi. İki krallık da aynı hafta ava çıkıyor.", [80, 220, 420, 700]],
  ["zindan", "Kapıları Kapat", "c_arachna", 36000, "Zindanların kapıları kendiliğinden açılıyor. Birinin inip kapatması gerek.", [1, 3, 6, 10]],
  ["topla", "Kışlık Ambar", "orak", 420000, "Kervan yolları kapandı. Her krallık kendi ambarını dolduruyor.", [10, 30, 60, 100]],
  ["boss", "Büyük Avcılar", "patron", 52000, "Bosslar bu hafta erken uyandı. Kim önce sayacak?", [2, 5, 9, 15]],
];
const PAY = [0.25, 0.5, 0.75, 1];
export const dunyaGorevi = () => DUNYA[haftaNo() % DUNYA.length];
/** Krallığın birikimi (0-1); gerçek katkın üstüne eklenir */
export const dunyaOran = (f, benim = 0) => { const n = haftaNo(), t = 1 - haftaKalan() / 604800, G = dunyaGorevi(); return Math.min(1, Math.pow(t, 0.94) * (0.99 + 0.17 * kar(n * 31 + f * 7)) + 0.012 * Math.sin(t * 40 + f * 2) * (1 - t) * t * 4 + benim / G[3]); };

/* ================================================================ Kayıt */
const bos = () => ({ h: [0, 0, 0, 0, 0, 0, 0, 0], k: [0, 0, 0, 0, 0], z: [0, 0, 0, 0, 0], y: [0, 0], i: [0, 0], d: [0, 0, 0] });
const BOY = { h: 8, k: 5, z: 5, y: 2, i: 2, d: 3 };
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try { const o = JSON.parse(ham.ToString()).gp; if (o) c.Ek.gp = Object.fromEntries(Object.entries(BOY).map(([a, n]) => [a, Array.from({ length: n }, (_, i) => tam(o[a]?.[i], 0, 1e8))])); } catch {}
  return c;
});
/** Süresi dolan bölümleri sıfırlar */
export const gp = (c) => {
  const g = (c.Ek.gp ??= bos()), h = haftaNo(), d = gunNo();
  if (g.h[0] !== h) g.h = [h, 0, 0, 0, 0, 0, 0, 0];
  if (g.z[0] !== h) g.z = [h, 0, 0, 0, 0];
  if (g.d[0] !== h) g.d = [h, 0, 0];
  if (g.k[0] !== d) g.k = [d, 0, 0, 0, 0];
  return g;
};
/** Bugünün üç krallık görevi */
export const krallikGorev = (c) => {
  const l = KRALLIGIN.filter((x) => c.Level >= (ACIK[x[0]] ?? 0)), d = gunNo(), f = c.Faction.Index, r = [];
  const q = l.map((x, i) => [kar(d * 131 + i * 17 + f * 7), x]).sort((a, b) => a[0] - b[0]);
  for (const [, x] of q) if (r.length < 3) r.push({ tur: x[0], ikon: x[1], n: x[0] === "kill" ? Math.round(x[2] * (c.Level < 20 ? 0.6 : 1)) : x[2], ad: x[2 + f][0], yazi: x[2 + f][1] });
  return r;
};
/** Haftanın zindan işleri: seviyene uyan iki zindan ve akın */
export const zindanIsi = (c) => {
  const L = c.Level, l = SIRALI.filter(([z]) => L >= z.sv[0]).slice(-3), h = haftaNo(), r = [];
  if (l.length) { const [z, i] = l[h % l.length]; r.push({ tur: "zindan", id: z.id, i, zor: 0, n: 3, ikon: z.ikon, ad: z.ad, yazi: "Üç kez bitir. Zorluğu önemli değil." }); }
  if (l.length) { const [z, i] = l[(h + 1) % l.length]; r.push({ tur: "zindan_zor", id: z.id, i, zor: 1, n: 1, ikon: z.ikon, ad: `${z.ad} · ${ZORLUK[1]}`, yazi: "Zor ya da Usta hâlini bitir." }); }
  r.push(L >= 40 ? { tur: "akin", id: "", n: 1, ikon: "meclis_nisani", ad: "Haftanın Akını", yazi: "Ejderha Meclisi'ni ya da Barhun'u devir." } : { tur: "zindan", id: "magara", i: 0, zor: 0, n: 1, ikon: ZINDAN[0].ikon, ad: ZINDAN[0].ad, yazi: "Haftalık zindanı bir kez bitir.", sv: ZINDAN[0].sv[0] });
  return r;
};
export const yolAdim = (c) => { const [a, n] = gp(c).y, D = ADIM[a]; if (!D) return null; const [ad, yazi] = YOLU[karakterNo(c.Class.Id)][1][a]; return { no: a, sv: D[0], tur: D[1], ikon: D[2], n: D[3], is: D[4], say: n, ad, yazi }; };
export const haftaBiten = (c) => { const g = gp(c); let n = 0; for (let i = 0; i < HAFTA.length; i++) n += (g.h[7] >> i) & 1; return n; };

dinle((w, p, tur, hedef, n) => {
  const c = p.C;
  if (c.Level < SEVIYE) return;
  const g = gp(c), once = p.$gpHaz ?? 0;
  HAFTA.forEach((x, i) => { if (x[0] === tur && c.Level >= x[5]) g.h[i + 1] = Math.min(x[3], g.h[i + 1] + n); });
  krallikGorev(c).forEach((x, i) => { if (x.tur === tur) g.k[i + 1] = Math.min(x.n, g.k[i + 1] + n); });
  zindanIsi(c).forEach((x, i) => { if (x.tur === tur && (!x.id || x.id === hedef)) g.z[i + 1] = Math.min(x.n, g.z[i + 1] + n); });
  const y = yolAdim(c);
  if (y && c.Level >= y.sv && (y.tur === tur || (y.tur === "nobet" && (tur === "istila" || tur === "savunma")))) g.y[1] = Math.min(y.n, g.y[1] + n);
  if (dunyaGorevi()[0] === tur) g.d[1] += n;
  const s = hazirSay(c);
  p.$gpHaz = s;
  if (s > once && !w.sinama) w.Toast(p, "Görev panosunda ödülün hazır", 1);
});

/* ================================================================ Ödüller */
const haftaOdul = (c) => { const L = c.Level; return { altin: Math.round((300 + L * 70) * buyu(L)), xp: Math.round(xpTaban(L) * 0.16), esya: [[TOZ, 3], [L >= 30 ? EFSUN : "health_potion", L >= 30 ? 1 : 5]] }; };
const sandikOdul = (c) => ({ altin: Math.round((800 + c.Level * 140) * buyu(c.Level)), xp: Math.round(xpTaban(c.Level) * 0.3), seref: 100, esya: [["boss_sandigi_" + (sandikNo(c.Level) + 1), 2], [TOZ, 6], [PARCA, c.Level >= 40 ? 4 : 1], [KITAP, 1]] });
const krallikOdul = (c) => ({ altin: Math.round((90 + c.Level * 26) * buyu(c.Level)), xp: Math.round(xpTaban(c.Level) * 0.045), seref: 30, esya: [[TOZ, 1]] });
const zindanOdul = (c, i) => ({ altin: Math.round((200 + c.Level * 60) * buyu(c.Level)), xp: Math.round(xpTaban(c.Level) * 0.12), esya: [["boss_sandigi_" + (sandikNo(c.Level) + 1), 1], [TOZ, 3 + i], ...(c.Level >= 40 ? [[PARCA, 1 + i]] : [])] });
const itibarOdul = (c, b) => ({ altin: Math.round((400 * b + c.Level * 60 * b) * 1), xp: 0, seref: 60 * b, esya: [[EFSUN, b], [KITAP, 1 + (b >> 1)], ...(b >= 3 ? [[PARCA, b]] : [])] });
const yolOdul = (c, a) => { const T = takim(c.Level); return { altin: Math.round((300 + c.Level * 80) * buyu(c.Level)), xp: Math.round(xpTaban(c.Level) * 0.22), esya: [[(a % 2 ? T[2] : T[0]) + (a < 2 ? "~n" : "~d"), 1], [KITAP, 1 + (a >> 1)], [EFSUN, 1 + (a >> 1)], ...(a === 5 ? [[PARCA, 12]] : [])] }; };
const dunyaOdul = (c, i) => ({ altin: Math.round((150 + c.Level * 40) * (i + 1) * buyu(c.Level)), xp: Math.round(xpTaban(c.Level) * 0.05 * (i + 1)), seref: 25 * (i + 1), esya: [[TOZ, 1 + i], ...(i === 3 ? [["boss_sandigi_" + (sandikNo(c.Level) + 1), 2], [EFSUN, 2]] : [])] });
const dunyaHazir = (c, i) => { const g = gp(c); return !((g.d[2] >> i) & 1) && g.d[1] >= dunyaGorevi()[5][i] && dunyaOran(c.Faction.Index, g.d[1]) >= PAY[i]; };
/** Alınmayı bekleyen ödül sayısı */
export const hazirSay = (c) => {
  if (c.Level < SEVIYE) return 0;
  const g = gp(c), y = yolAdim(c);
  let n = 0;
  HAFTA.forEach((x, i) => (n += c.Level >= x[5] && g.h[i + 1] >= x[3] && !((g.h[7] >> i) & 1)));
  if (haftaBiten(c) >= SANDIK && !((g.h[7] >> 7) & 1)) n++;
  krallikGorev(c).forEach((x, i) => (n += g.k[i + 1] >= x.n && !((g.k[4] >> i) & 1)));
  zindanIsi(c).forEach((x, i) => (n += g.z[i + 1] >= x.n && !((g.z[4] >> i) & 1)));
  if (y && c.Level >= y.sv && y.say >= y.n) n++;
  if (itibarSv(g.i[0]) > g.i[1]) n++;
  for (let i = 0; i < 4; i++) n += dunyaHazir(c, i);
  return n;
};
/** S: h haftalık, s sandık, k krallık, z zindan, y yol, i itibar, d dünya · N: sıra */
KOMUT.gpo = function (p, k) {
  const c = p.C, g = gp(c), i = tam(k.N, 0, 9), al = (l, b) => { if ((l[l.length - 1] >> b) & 1) return false; l[l.length - 1] |= 1 << b; return true; }, ver = (o) => this.Odullendir(p, { seref: 0, ...o });
  if (c.Level < SEVIYE) return;
  let ad = "";
  if (k.S === "h") { const x = HAFTA[i]; if (!x || c.Level < x[5] || g.h[i + 1] < x[3] || !al(g.h, i)) return; ver(haftaOdul(c)); ad = x[1]; }
  else if (k.S === "s") { if (haftaBiten(c) < SANDIK || !al(g.h, 7)) return; ver(sandikOdul(c)); ad = "Haftanın sandığı"; }
  else if (k.S === "k") { const x = krallikGorev(c)[i]; if (!x || g.k[i + 1] < x.n || !al(g.k, i)) return; ver(krallikOdul(c)); g.i[0] += 20; ad = x.ad; }
  else if (k.S === "z") { const x = zindanIsi(c)[i]; if (!x || g.z[i + 1] < x.n || !al(g.z, i)) return; ver(zindanOdul(c, i)); ad = x.ad; }
  else if (k.S === "d") { if (!dunyaHazir(c, i) || !al(g.d, i)) return; ver(dunyaOdul(c, i)); ad = dunyaGorevi()[1]; }
  else if (k.S === "i") { const b = g.i[1] + 1; if (b > itibarSv(g.i[0])) return; g.i[1] = b; ver(itibarOdul(c, b)); p.RefreshStats(); ad = ITIBAR_AD[c.Faction.Id][b]; }
  else if (k.S === "y") { const y = yolAdim(c); if (!y || c.Level < y.sv || y.say < y.n) return; if (c.Bag.every(Boolean)) return this.Fail(p, "Çantanda yer aç."); ver(yolOdul(c, y.no)); g.y = [y.no + 1, 0]; ad = y.ad; }
  else return;
  window.eldoria.$panoAldi?.(this, p, k.S);
  p.$gpHaz = hazirSay(c);
  p.Touch();
  this.Emit(olay({ T: "gpo", S: ad, N: k.S === "y" ? 1 : 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/* Krallık itibarı: her basamak biraz daha çok altın ve deneyim */
(window.eldoria.$ekGuc ??= []).push((c) => { const b = c.Ek.gp?.i[1] ?? 0; return b ? { Altin: b, Xp: b } : null; });
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "gpo");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "gpo") return eski(o);
  this.sound.Play("quest", 0.9, 0, 1);
  if (o.N) this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.85, 0.4));
  this.hud.Toast(`${o.S}: ödülün çantanda`, true);
});

/* ================================================================ Pencere */
const SEKME = ["Haftalık", "Krallık", "Yolun", "Zindan", "Dünya"];
const bolumHazir = (c) => { const g = gp(c), y = yolAdim(c); return [HAFTA.some((x, i) => c.Level >= x[5] && g.h[i + 1] >= x[3] && !((g.h[7] >> i) & 1)) || (haftaBiten(c) >= SANDIK && !((g.h[7] >> 7) & 1)), krallikGorev(c).some((x, i) => g.k[i + 1] >= x.n && !((g.k[4] >> i) & 1)) || itibarSv(g.i[0]) > g.i[1], !!y && c.Level >= y.sv && y.say >= y.n, zindanIsi(c).some((x, i) => g.z[i + 1] >= x.n && !((g.z[4] >> i) & 1)), [0, 1, 2, 3].some((i) => dunyaHazir(c, i))]; };
const NEREYE = { kill: null, boss: "boss", zindan: "zindan", zindan_zor: "zindan", akin: "akin", arena: "arena", savas: "arena", topla: "meslek", uret: "meslek", fish: "balikcilik", etkinlik: "rehber", nobet: "rehber" };
const satir = (P, { ikon, ad, yazi, n, top, alindi, hazir, al, git, kapali }) => {
  const d = el("u"); d.style.width = Math.min(100, (n / top) * 100) + "%";
  const b = alindi ? el("span", "text muted", "Alındı") : hazir ? Btn("Al", "btn small primary", al).el : git ? Btn("Git", "btn small", git).el : null;
  P.body.el.append(el("div", "gp-is" + (alindi ? " bitti" : hazir ? " hazir" : kapali ? " kapali" : ""), Icon(ikon, "gp-ikon").el, el("div", "gp-govde", el("b", "", ad, el("em", "", kapali ? kapali : `${sayi(Math.min(n, top))}/${sayi(top)}`)), el("span", "", yazi), el("i", "bas-cubuk", d)), ...(b ? [b] : [])));
};
const GOVDE = [
  function haftalik(P, c, g, iste) {
    const n = haftaBiten(c), sn = (g.h[7] >> 7) & 1, hz = n >= SANDIK && !sn;
    P.body.el.append(el("div", "gp-bas" + (hz ? " hazir" : ""), Icon("boss_sandigi_" + (sandikNo(c.Level) + 1), "gp-ikon buyuk").el, el("div", "gp-govde", el("b", "", "Haftanın sandığı"), el("span", "", sn ? "Bu haftaki sandığını açtın." : `${SANDIK} görev bitince açılır: ${n}/${SANDIK}`), el("div", "gp-nokta", ...Array.from({ length: SANDIK }, (_, i) => el("i", i < n ? "dolu" : "")))), ...(hz ? [Btn("Aç", "btn small primary", iste("s", 0)).el] : [])));
    HAFTA.forEach(([tur, ad, ikon, top, yazi, sv], i) => satir(P, { ikon, ad, yazi: `${sayi(top)} ${yazi}.`, n: g.h[i + 1], top, alindi: (g.h[7] >> i) & 1, hazir: g.h[i + 1] >= top, al: iste("h", i), git: NEREYE[tur] && c.Level >= sv ? () => P.Go(NEREYE[tur]) : null, kapali: c.Level < sv ? `${sv}. seviye` : "" }));
    P.body.Add(Text(`Her görev altın, deneyim ve Kadim Kristal verir. ${uzunSure(haftaKalan())} sonra yenilenir.`, "text muted"));
  },
  function krallik(P, c, g, iste) {
    const k = c.Faction.Id, K = KRALLIK[k], b = itibarSv(g.i[0]), son = b >= ITIBAR.length - 1, u = el("u"), hz = b > g.i[1];
    u.style.width = (son ? 100 : ((g.i[0] - ITIBAR[b]) / (ITIBAR[b + 1] - ITIBAR[b])) * 100) + "%";
    P.body.el.append(el("div", "gp-bas k-" + k + (hz ? " hazir" : ""), el("div", "sc-arma " + k), el("div", "gp-govde", el("b", "", `${K.ad} itibarı`, el("em", "", ITIBAR_AD[k][g.i[1]])), el("i", "bas-cubuk", u), el("span", "", son ? "En yüksek basamak" : `${sayi(g.i[0])}/${sayi(ITIBAR[b + 1])} · sonraki: ${ITIBAR_AD[k][b + 1]}`)), ...(hz ? [Btn("Al", "btn small primary", iste("i", 0)).el] : [])));
    P.body.Add(Text(`Her basamak: altın +%1, deneyim +%1 ve bir armağan. Şu an +%${g.i[1]}.`, "text muted"));
    P.body.Add(Text("Bugünün işleri", "section"));
    krallikGorev(c).forEach((x, i) => satir(P, { ...x, top: x.n, n: g.k[i + 1], alindi: (g.k[4] >> i) & 1, hazir: g.k[i + 1] >= x.n, al: iste("k", i), git: NEREYE[x.tur] ? () => P.Go(NEREYE[x.tur]) : null }));
    P.body.Add(Text("Her iş 20 itibar, madalya ve altın verir. Gece yarısı yenilenir.", "text muted"));
  },
  function yol(P, c, g, iste) {
    const no = karakterNo(c.Class.Id), K = karakteri(c.Class.Id), Y = YOLU[no], a = g.y[0], y = yolAdim(c);
    P.body.el.append(el("div", "gp-bas", Icon(window.eldoria.yuz(c.Class.Id, !!c.Ek.c), "gp-ikon buyuk yuvarlak").el, el("div", "gp-govde", el("b", "", `${K.ad}'${/a$/.test(K.ad) ? "nın" : "ın"} yolu`), el("span", "", K.soz), el("div", "gp-nokta", ...ADIM.map((_, i) => el("i", i < a ? "dolu" : ""))))));
    Y[1].forEach(([ad, yazi], i) => {
      const [sv, tur, ikon, top, is] = ADIM[i];
      if (i > a + 1) return;
      satir(P, { ikon, ad, yazi: i > a ? "Önceki adım bitince açılır." : yazi, n: i < a ? top : i === a ? g.y[1] : 0, top, alindi: i < a, hazir: i === a && c.Level >= sv && g.y[1] >= top, al: iste("y", 0), git: i === a && c.Level >= sv && NEREYE[tur] ? () => P.Go(NEREYE[tur]) : null, kapali: i > a || c.Level < sv ? `${sv}. seviye` : "" });
    });
    P.body.Add(Text(a >= ADIM.length ? `Yolun sonuna geldin. ${Y[0]} unvanı Başarımlar'da.` : `Altı adım. Her biri sınıfına özel eşya verir, sonuncusu ${Y[0]} unvanını açar.`, "text muted"));
  },
  function zindan(P, c, g, iste) {
    zindanIsi(c).forEach((x, i) => { const kap = c.Level < (x.sv ?? 0); satir(P, { ...x, top: x.n, n: g.z[i + 1], alindi: (g.z[4] >> i) & 1, hazir: g.z[i + 1] >= x.n, al: iste("z", i), kapali: kap ? `${x.sv}. seviye` : "", git: kap ? null : x.tur === "akin" ? () => P.Go("akin") : () => ((P.$zi = x.i), (P.$zz = x.zor), P.Go("zindan1")) }); });
    P.body.Add(Text(`Boss sandığı, Kadim Kristal ve altın verir. ${uzunSure(haftaKalan())} sonra yeni zindanlar gelir.`, "text muted"));
    P.foot.Add(Btn("Zindanlar", "btn", () => P.Go("zindan")));
  },
  function dunya(P, c, g, iste) {
    const G = dunyaGorevi(), f = c.Faction.Index, or = [1, 2].map((k) => dunyaOran(k, k === f ? g.d[1] : 0)), cub = (k) => { const u = el("u", "k" + k); u.style.width = or[k - 1] * 100 + "%"; return el("div", "gp-yaris" + (k === f ? " ben" : ""), el("div", "sc-arma " + (k === 1 ? "ice" : "shadow")), el("div", "", el("b", "", KRALLIK[k === 1 ? "ice" : "shadow"].ad, el("em", "", `%${Math.floor(or[k - 1] * 100)}`)), el("i", "bas-cubuk", u, ...PAY.slice(0, 3).map((o) => { const s = el("s"); s.style.left = o * 100 + "%"; return s; })), el("span", "", `${sayi(or[k - 1] * G[3])}/${sayi(G[3])}`))); };
    P.body.el.append(el("div", "gp-bas", Icon(G[2], "gp-ikon buyuk").el, el("div", "gp-govde", el("b", "", G[1]), el("span", "", G[4]))), cub(1), cub(2));
    P.body.Add(Text(`Senin payın: ${sayi(g.d[1])}`, "text gold"));
    PAY.forEach((o, i) => { const od = dunyaOdul(c, i); satir(P, { ikon: i === 3 ? "chest" : "coin", ad: `Krallığın %${o * 100} toplasın`, yazi: P.Odul ? P.Odul(od) : "", n: Math.min(G[5][i], g.d[1]), top: G[5][i], alindi: (g.d[2] >> i) & 1, hazir: dunyaHazir(c, i), al: iste("d", i) }); });
    P.body.Add(Text(`Krallıkların toplamını yapay zekâ oyuncular da büyütür. ${uzunSure(haftaKalan())} sonra yeni görev gelir.`, "text muted"));
  },
];
PENCERE.gorevpano = function () {
  const c = this.s.Self, no = (this.$gpS ??= 0), B = this.body.el;
  this.title.text = "Görev Panosu";
  this.foot.Add(Btn("Görevler", "btn", () => this.Go("quest")));
  if (c.Level < SEVIYE) return void this.body.Add(Text(`Görev panosu ${SEVIYE}. seviyede açılır.`, "text"));
  const h = bolumHazir(c), cub = el("div", "ln-sekme gp-sekme");
  SEKME.forEach((ad, i) => { const b = el("button", i === no ? "on" : "", ad, ...(h[i] ? [el("i")] : [])); b.type = "button"; b.addEventListener("click", () => ((this.$gpS = i), this.Clicked?.(), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())); cub.append(b); });
  B.append(cub);
  GOVDE[no](this, c, gp(c), (S, N) => () => this.s.Request("gpo", 0, N, S));
};
/* Görevler penceresinden panoya geçilir */
const eskiGorev = E.Panels.prototype.Quests;
E.Panels.prototype.Quests = function () { eskiGorev.call(this); if (this.s.Self.Level < SEVIYE) return; const n = hazirSay(this.s.Self); this.foot.Add(Btn("Görev Panosu" + (n ? ` (${n})` : ""), "btn" + (n ? " primary" : ""), () => this.Go("gorevpano"))); };
MENU_EK.push(["pano", "Görev Panosu", "gorevpano", (c) => hazirSay(c) > 0]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.gp-sekme button { flex: 1 1 18%; position: relative; font-size: 14px; } .gp-sekme button i { position: absolute; right: 4px; top: 4px; width: 8px; height: 8px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ff9a7a, #c21f10 65%); box-shadow: 0 0 0 1px #000; }
.gp-bas, .gp-is { display: flex; align-items: center; gap: 10px; padding: 9px 10px; margin: 0 0 7px; border: 1px solid #4c3823; background: linear-gradient(90deg, #241914d9, #120d0ed9); }
.gp-bas { border-color: #7a5a34; background: linear-gradient(100deg, #3a2616d9, #150f10d9); } .gp-bas.k-ice { background: linear-gradient(100deg, #1b2a4a, #130e10d9 75%); } .gp-bas.k-shadow { background: linear-gradient(100deg, #2e1a3c, #130e10d9 75%); } .gp-bas .sc-arma { width: 50px; height: 50px; flex: 0 0 50px; margin: 0; }
.gp-is.hazir, .gp-bas.hazir { border-color: #d9a94e; background: linear-gradient(90deg, #3a2614, #1a1210); } .gp-is.bitti { opacity: .58; } .gp-is.kapali { opacity: .62; }
.gp-ikon.gp-ikon { width: 42px; height: 42px; flex: 0 0 42px; margin: 0; } .gp-ikon.buyuk.buyuk { width: 56px; height: 56px; flex-basis: 56px; } .gp-ikon.yuvarlak { border-radius: 50%; background-size: cover; box-shadow: 0 0 0 1px #000, 0 0 0 3px #b98a48; }
.gp-govde { flex: 1; min-width: 0; } .gp-govde b { display: flex; justify-content: space-between; gap: 8px; font: 16.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .gp-govde b em { flex: 0 0 auto; font: normal 14.5px/1.4 'AlegreyaSans-ExtraBold'; color: #ffcf6a; } .gp-govde span { display: block; font: 14.5px/1.27 'AlegreyaSans-Medium'; color: #c3b498; } .gp-govde .bas-cubuk { margin-top: 5px; }
:is(.gp-is, .gp-bas, .gp-yaris, .sz-basamak) .bas-cubuk { display: block; height: 6px; overflow: hidden; background: #0b0809; box-shadow: inset 0 0 0 1px #000, 0 0 0 1px #3a2c20; } :is(.gp-is, .gp-bas, .gp-yaris, .sz-basamak) .bas-cubuk u { display: block; height: 100%; background: linear-gradient(90deg, #a8641c, #ffcf6a); }
.gp-nokta { display: flex; gap: 6px; margin-top: 6px; } .gp-nokta i { width: 22px; height: 5px; background: #3a2c20; } .gp-nokta i.dolu { background: linear-gradient(90deg, #d99a35, #ffd57a); }
.gp-yaris { display: flex; align-items: center; gap: 10px; padding: 7px 10px; margin: 0 0 6px; background: #140e0fcc; border: 1px solid #3a2c20; } .gp-yaris.ben { border-color: #8a683a; } .gp-yaris .sc-arma { width: 34px; height: 34px; flex: 0 0 34px; margin: 0; } .gp-yaris > div:last-child { flex: 1; } .gp-yaris b { display: flex; justify-content: space-between; font: 15.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .gp-yaris em { font-style: normal; color: #ffcf6a; } .gp-yaris span { font: 14px 'AlegreyaSans-Medium'; color: #a89a86; }
.gp-yaris .bas-cubuk { position: relative; height: 9px; margin: 4px 0 3px; } .gp-yaris .bas-cubuk u.k1 { background: linear-gradient(90deg, #2f5fb0, #7fb2ff); } .gp-yaris .bas-cubuk u.k2 { background: linear-gradient(90deg, #6a2fa8, #c48aff); } .gp-yaris .bas-cubuk s { position: absolute; top: 0; bottom: 0; width: 1px; background: #0009; }
` }));
