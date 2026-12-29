// ELDORIA 3.6.0: sezonlar. Sekiz haftada bir değişir; otuz basamak, sekiz sezon görevi ve o sezona özel kostüm, unvan ve ev sancağı.
//   Puan oynadıkça gelir: buyruklar, görev panosu, zindanlar, akınlar, istilalar, etkinlikler. Satın alınan bir şey yoktur.
//   Kayıt: Ek.sz = { n: sezon, p: puan, a: alınan basamak bitleri, g: [gün, bugünkü puan], q: [sekiz sayaç], o: alınan görev bitleri, k: kazanılan sezon kostümleri (bit), s: sancaklar (bit), u: son basamaklar (bit) }
import { yontem, sar, olay, tam, TOZ, Text, Btn, Icon, KOMUT, xpTaban, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
import { el, sayi, gunNo, uzunSure } from "./cuzdan.js";
import { sandikNo } from "./tur.js";
import { dinle } from "./sayim.js";
const { U, E } = window.eldoria;
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi", PARCA = "efsane_parcasi";
const ILK = 20815, BOY = 56; // 28 Aralık 2026 Pazartesi, sekiz hafta
export const BASAMAK = 30, ADIM = 80, GUNLUK = 140, SEVIYE = 5;
/* [ad, söz, renk, kostümün sırası (donusum.js), unvan] */
export const SEZON = [
  ["Ejderha Nefesi", "Vadideki sırt bu kış iki kez yükseldi. Dagan saymayı bıraktı, dinliyor.", "#e2563a", 21, "Nefesi Duyan"],
  ["Kan Yemini", "Sınırda iki krallığın kanı aynı toprağa akıyor. Toprak ayırt etmiyor.", "#b8243a", 22, "Yeminli"],
  ["Buz Sessizliği", "Ayaz Limanı'ndan sonra ses duyulmuyor. Gidenler, dönünce fısıldıyor.", "#5aa6e6", 23, "Sessiz Kış"],
  ["Sönen Taç", "Güneş Tacı'nın rahipleri bir sabah tapınağı karanlık buldu. Kimse mumu söndürdüğünü söylemedi.", "#e0ab3a", 24, "Taçsız"],
];
export const sezonNo = () => Math.max(0, Math.floor((gunNo() - ILK) / BOY));
export const sezon = (n = sezonNo()) => SEZON[n % SEZON.length];
export const sezonKalan = () => (ILK + (sezonNo() + 1) * BOY) * 86400 - 10800 - simdi();
/* Sezon görevleri: [tür, simge, adet, ad, yazı, puan] */
const GOREV = [
  ["kill", "fang", 5000, "Uzun Kış", "5.000 yaratık yen.", 160],
  ["zindan", "c_arachna", 40, "Kırk Kapı", "40 zindan bitir.", 160],
  ["boss", "patron", 60, "Altmış Baş", "60 boss yen.", 140],
  ["akin", "meclis_nisani", 4, "On Omuz", "4 akın bitir.", 200],
  ["nobet", "savunma", 15, "Ocak Nöbeti", "15 istila ya da sınır savunmasında dur.", 180],
  ["savas", "arena", 150, "Kılıç Hakkı", "150 savaşçı yen ya da arena maçı kazan.", 140],
  ["topla", "orak", 400, "Dolu Ambar", "400 ot ya da cevher topla.", 120],
  ["buyruk", "chest", 80, "Sözünün Eri", "80 buyruk ödülü al.", 160],
];
/* Oynadıkça gelen puan; günlük tavanı vardır. Sezon görevlerinin puanı tavana girmez */
const PUAN = { buyruk: 6, zindan: 8, akin: 40, istila: 14, savunma: 22, etkinlik: 8, boss: 3, arena: 4, uret: 1, topla: 0.4, kill: 0.06, fish: 0.5 };
const PANO = { h: 14, s: 40, k: 10, z: 16, y: 40, d: 12 };

/* ================================================================ Kayıt */
const bos = () => ({ n: sezonNo(), p: 0, a: 0, g: [0, 0], q: GOREV.map(() => 0), o: 0, k: 0, s: 0, u: 0 });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).sz;
    if (o) c.Ek.sz = { n: tam(o.n, 0, 999), p: Math.min(1e5, Math.max(0, +o.p || 0)), a: tam(o.a, 0, 2 ** 30 - 1), g: [tam(o.g?.[0], 0, 1e6), Math.min(1e4, Math.max(0, +o.g?.[1] || 0))], q: GOREV.map((_, i) => tam(o.q?.[i], 0, 1e7)), o: tam(o.o, 0, 255), k: tam(o.k, 0, 15), s: tam(o.s, 0, 15), u: tam(o.u, 0, 15) };
  } catch {}
  return c;
});
export const sz = (c) => { let s = c.Ek.sz; if (!s || s.n !== sezonNo()) s = c.Ek.sz = { ...bos(), k: s?.k ?? 0, s: s?.s ?? 0, u: s?.u ?? 0 }; return s; };
export const basamak = (c) => Math.min(BASAMAK, Math.floor(sz(c).p / ADIM));
/** Ev sancağı ve kostüm koşulları (ev.js, donusum.js) */
window.eldoria.$sezonSancak = (c) => (c.Ek.sz?.s ?? 0) > 0;
window.eldoria.$sezonKostum = (c, i) => ((c.Ek.sz?.k ?? 0) >> i) & 1;
const ekle = (w, p, n, tavanli = true) => {
  const c = p.C, s = sz(c), once = basamak(c);
  if (s.g[0] !== gunNo()) s.g = [gunNo(), 0];
  if (tavanli) (n = Math.min(n, GUNLUK - s.g[1])), (s.g[1] = Math.round((s.g[1] + n) * 100) / 100);
  if (n <= 0) return;
  s.p = Math.round((s.p + n) * 100) / 100;
  const b = basamak(c);
  if (b > once) w.Emit(olay({ T: "szn", S: "basamak", N: b, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id })), p.Touch();
};
dinle((w, p, tur, hedef, n) => {
  if (p.C.Level < SEVIYE) return;
  const s = sz(p.C);
  GOREV.forEach((x, i) => { if (x[0] === tur || (x[0] === "nobet" && (tur === "istila" || tur === "savunma"))) { const o = s.q[i]; s.q[i] = Math.min(x[2], o + n); if (s.q[i] >= x[2] && o < x[2]) w.Toast(p, `Sezon görevi bitti: ${x[3]}`, 1); } });
  /* İstila hem kendi adıyla hem etkinlik olarak sayılır; puanı bir kez verilir */
  if (PUAN[tur] && !(tur === "etkinlik" && (hedef === "istila" || hedef === "savunma"))) ekle(w, p, PUAN[tur] * n);
});
window.eldoria.$panoAldi = (w, p, S) => PANO[S] && ekle(w, p, PANO[S], false);

/* ================================================================ Basamak ödülleri */
/** [simge, yazı, ne verir] · kostüm 20, sancak 10, unvan 30 */
export const odul = (c, b) => {
  const L = c.Level, sn = "boss_sandigi_" + (sandikNo(L) + 1);
  if (b === 10) return { ikon: "guild", ad: "Sezon Sancağı", yazi: "Evinin bahçesine dikilir", ozel: "sancak", altin: 1000 + L * 60 };
  if (b === 20) return { ikon: "kostum", ad: `${sezon()[0]} kostümü`, yazi: "Yalnız bu sezonda kazanılır", ozel: "kostum", altin: 1000 + L * 90 };
  if (b === 30) return { ikon: "kupa", ad: `Unvan: ${sezon()[4]}`, yazi: "Başarımlar'dan seçilir", ozel: "unvan", altin: 3000 + L * 260, esya: [[PARCA, 10], [sn, 3]] };
  const t = b % 6;
  return t === 1 ? { ikon: "coin", ad: `${sayi(300 + L * 70)} altın`, altin: 300 + L * 70 } : t === 2 ? { ikon: TOZ, ad: "4 Kadim Kristal", esya: [[TOZ, 4]] } : t === 3 ? { ikon: EFSUN, ad: "2 Efsun Taşı", esya: [[EFSUN, 2]] } : t === 4 ? { ikon: KITAP, ad: "Beceri Kitabı", esya: [[KITAP, 1]] } : t === 5 ? { ikon: L >= 40 ? PARCA : TOZ, ad: L >= 40 ? "3 Efsane Parçası" : "5 Kadim Kristal", esya: [L >= 40 ? [PARCA, 3] : [TOZ, 5]] } : { ikon: sn, ad: "Boss Sandığı", esya: [[sn, 1]] };
};
const alinmis = (c, b) => (sz(c).a >> (b - 1)) & 1;
export const sezonHazir = (c) => { if (c.Level < SEVIYE) return 0; let n = 0; const s = sz(c), b = basamak(c); for (let i = 1; i <= b; i++) n += !alinmis(c, i); GOREV.forEach((x, i) => (n += s.q[i] >= x[2] && !((s.o >> i) & 1))); return n; };
/** S: b basamak, g görev, h hepsi · N: sıra */
KOMUT.szn = function (p, k) {
  const c = p.C, s = sz(c);
  if (c.Level < SEVIYE) return;
  const ver = (b) => {
    if (b < 1 || b > basamak(c) || alinmis(c, b)) return false;
    const o = odul(c, b);
    s.a |= 1 << (b - 1);
    if (o.ozel === "kostum") s.k |= 1 << (sezonNo() % SEZON.length);
    if (o.ozel === "sancak") s.s |= 1 << (sezonNo() % SEZON.length);
    if (o.ozel === "unvan") s.u |= 1 << (sezonNo() % SEZON.length);
    this.Odullendir(p, { altin: o.altin ?? 0, xp: Math.round(xpTaban(c.Level) * 0.01), esya: o.esya ?? [] });
    return true;
  };
  let n = 0;
  if (k.S === "b") n = +ver(k.N);
  else if (k.S === "h") for (let i = 1; i <= basamak(c); i++) n += ver(i);
  else if (k.S === "g") {
    const x = GOREV[k.N];
    if (!x || s.q[k.N] < x[2] || (s.o >> k.N) & 1) return;
    s.o |= 1 << k.N;
    ekle(this, p, x[5], false);
    n = 1;
  }
  if (!n) return;
  p.Touch();
  this.Emit(olay({ T: "szn", S: "al", N: n, Flag: k.S === "b" && k.N % 10 === 0 ? k.N : 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "szn");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "szn") return eski(o);
  if (o.S === "basamak") return void (this.hud.Toast(`Sezon: ${o.N}. basamak açıldı`, true), this.sound.Play("quest", 0.7, 0, 1.15));
  this.sound.Play(o.Flag ? "levelup" : "loot", 0.9, 0, 1);
  if (o.Flag) this.hud.Banner(odul(this.session.Self, o.Flag).ad, sezon()[0], 3), this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.7, 0.35));
  else this.hud.Toast("Sezon ödülün çantanda", true);
});

/* ================================================================ Pencere */
PENCERE.sezon = function () {
  const c = this.s.Self, S = sezon(), B = this.body.el, no = (this.$szS ??= 0);
  this.title.text = "Sezon";
  this.note.text = `${uzunSure(sezonKalan())} kaldı`;
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (c.Level < SEVIYE) return void this.body.Add(Text(`Sezon ${SEVIYE}. seviyede açılır.`, "text"));
  const s = sz(c), b = basamak(c), u = el("u"), son = b >= BASAMAK;
  u.style.width = (son ? 100 : ((s.p % ADIM) / ADIM) * 100) + "%";
  const bas = el("div", "sz-bas", el("em", "", `${sezonNo() + 1}. sezon`), el("b", "", S[0]), el("p", "", S[1]), el("div", "sz-basamak", el("strong", "", b), el("div", "", el("span", "", son ? "En üst basamak" : `Sonraki basamak ${Math.floor(s.p % ADIM)}/${ADIM}`), el("i", "bas-cubuk", u), el("small", "", `Bugün ${Math.floor(s.g[0] === gunNo() ? s.g[1] : 0)}/${GUNLUK} puan`))));
  bas.style.setProperty("--sz", S[2]);
  B.append(bas);
  const cub = el("div", "ln-sekme gp-sekme"), gh = GOREV.some((x, i) => s.q[i] >= x[2] && !((s.o >> i) & 1)), bh = Array.from({ length: b }, (_, i) => i + 1).some((i) => !alinmis(c, i));
  [["Basamaklar", bh], ["Sezon görevleri", gh]].forEach(([ad, h], i) => { const d = el("button", i === no ? "on" : "", ad, ...(h ? [el("i")] : [])); d.type = "button"; d.addEventListener("click", () => ((this.$szS = i), this.Clicked?.(), this.Rebuild())); cub.append(d); });
  B.append(cub);
  if (no === 0) {
    const l = el("div", "sz-liste");
    for (let i = 1; i <= BASAMAK; i++) {
      const o = odul(c, i), al = alinmis(c, i), hz = !al && i <= b, d = el("div", "sz-od" + (o.ozel ? " ozel" : "") + (al ? " alindi" : hz ? " hazir" : i > b ? " kilitli" : ""), el("i", "sz-no", i), Icon(this.s.Data.Items.ContainsKey?.(o.ikon) ? this.s.Data.Item(o.ikon).Icon : o.ikon, "sz-ikon").el, el("div", "", el("b", "", o.ad), ...(o.yazi ? [el("span", "", o.yazi)] : [])));
      if (hz) d.append(Btn("Al", "btn small primary", () => this.s.Request("szn", 0, i, "b")).el);
      else if (al) d.append(el("span", "sz-tm", "Alındı"));
      l.append(d);
    }
    B.append(l);
    if (Array.from({ length: b }, (_, i) => i + 1).filter((i) => !alinmis(c, i)).length > 1) this.foot.Add(Btn("Hepsini al", "btn primary", () => this.s.Request("szn", 0, 0, "h")));
    requestAnimationFrame(() => { if (this.$szK === no) return; this.$szK = no; const x = l.querySelector(".hazir") ?? l.children[Math.min(BASAMAK - 1, b)]; if (x && b > 2) B.scrollTop = x.offsetTop - B.clientHeight * 0.45; });
  } else {
    GOREV.forEach(([, ikon, top, ad, yazi, puan], i) => {
      const n = s.q[i], al = (s.o >> i) & 1, hz = !al && n >= top, w = el("u");
      w.style.width = Math.min(100, (n / top) * 100) + "%";
      B.append(el("div", "gp-is" + (al ? " bitti" : hz ? " hazir" : ""), Icon(ikon, "gp-ikon").el, el("div", "gp-govde", el("b", "", ad, el("em", "", `${sayi(n)}/${sayi(top)}`)), el("span", "", `${yazi} ${puan} puan.`), el("i", "bas-cubuk", w)), ...(al ? [el("span", "text muted", "Alındı")] : hz ? [Btn("Al", "btn small primary", () => this.s.Request("szn", 0, i, "g")).el] : [])));
    });
  }
  this.body.Add(Text("Puan; buyruk, görev panosu, zindan, akın, istila ve etkinliklerden gelir. Günlük tavana sezon görevleri ve pano ödülleri girmez.", "text muted"));
};
MENU_EK.push(["sezon", "Sezon", "sezon", (c) => sezonHazir(c) > 0]);
(window.eldoria.$profilEk ??= []).push((P, c, st) => c.Level >= SEVIYE && st("Sezon", `${sezon()[0]} · ${basamak(c)}. basamak`));
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.sz-bas { position: relative; padding: 13px 14px 12px; margin: 0 0 9px; border: 1px solid var(--sz); background: radial-gradient(120% 130% at 85% 0, color-mix(in srgb, var(--sz) 42%, #0000), #0000 62%), linear-gradient(100deg, #1c1213, #120d0f); } .sz-bas em { font: normal 14.5px 'AlegreyaSans-ExtraBold'; color: #e6cfa2; } .sz-bas > b { display: block; font: 25px/1.15 'Cinzel-Bold'; color: #ffe8bf; } .sz-bas p { margin: 4px 0 9px; font: 15px/1.32 'AlegreyaSans-Medium'; color: #d3c3a6; }
.sz-basamak { display: flex; align-items: center; gap: 12px; } .sz-basamak strong { min-width: 46px; height: 46px; display: grid; place-items: center; font: 23px 'Cinzel-Bold'; color: #ffe8bf; border: 1px solid #c99c55; background: #1a1112; transform: none; } .sz-basamak > div { flex: 1; } .sz-basamak span { font: 15px 'AlegreyaSans-ExtraBold'; color: #ffd98a; } .sz-basamak small { font: 14px 'AlegreyaSans-Medium'; color: #a89a86; } .sz-basamak .bas-cubuk { margin: 3px 0; }
.sz-liste { display: flex; flex-direction: column; gap: 5px; } .sz-od { display: flex; align-items: center; gap: 10px; padding: 6px 9px; border: 1px solid #3a2c20; background: #150f10d9; } .sz-od.hazir { border-color: #d9a94e; background: linear-gradient(90deg, #3a2614, #1a1210); } .sz-od.alindi { opacity: .55; } .sz-od.kilitli .sz-ikon { filter: brightness(.62) saturate(.6); } .sz-od.ozel { border-color: #a8793c; background: linear-gradient(90deg, #35203a88, #1a1210); }
.sz-no { flex: 0 0 26px; text-align: center; font: normal 16px 'AlegreyaSans-ExtraBold'; color: #c9a868; } .sz-ikon.sz-ikon { width: 38px; height: 38px; flex: 0 0 38px; margin: 0; } .sz-od > div:not(.btn, .sz-ikon) { flex: 1; min-width: 0; } .sz-od > .btn { flex: 0 0 auto; } .sz-od b { display: block; font: 16px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .sz-od span { font: 14px/1.25 'AlegreyaSans-Medium'; color: #b7a88f; } .sz-od .sz-tm { color: #9fdc7c; }
` }));
