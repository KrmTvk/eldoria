// ELDORIA 2.2.0: Beceriler penceresi, karakter sayfasındaki özet, beceri düğmelerinin kademe işaretleri.
import { yontem, Text, Btn, Icon, oyun } from "./yenilikler.js";
import { PENCERE } from "./yasam.js";
import { KITAP } from "./gelisim.js";
import { BECERI, BECERI_SIRA, PASIF, PASIF_TAVAN, KITAP_TAVAN, UZMANLIK, yt, bosPuan, toplamPuan, harcanan, engel, pasifEngel, ucret, kademeSv, sifirUcret, kademeli, dagit, yuvaSira, yuvaNo, OZEL_SV, SV_TAVAN, seviyeYazi } from "./yetenek.js";
const { E } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const S = { sekme: "k", acik: 0 };
const sayi = (n) => n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
/* Bir beceri ya da pasif yükseltilebiliyorsa menüde işaret yanar (puanlar kendiliğinden dağılıyorsa yanmaz) */
window.eldoria.$becHazir = (c) => {
  if (c.CountOf(KITAP) > 0 && yt(c).b < KITAP_TAVAN) return true;
  if (yt(c).o || bosPuan(c) < 1) return false;
  for (let i = 0; i < 6; i++) if (!engel(c, i)) return true;
  return [0, 1, 2].some((i) => !pasifEngel(c, i));
};
window.eldoria.$becDagit = (c) => dagit(c);

const elmas = (r) => { const k = el("span", "yk-elmas"); for (let i = 1; i <= SV_TAVAN; i++) k.append(el("i", (i <= r ? (r === SV_TAVAN ? "tam" : "var") : "") + (OZEL_SV.includes(i) ? " oz" : ""))); return k; };
const yenile = (P) => setTimeout(() => P.Kind === "beceri" && P.Rebuild(), 110);
const iste = (P, s, n) => (P.s.Request("ytk", 0, n, s), yenile(P));
const beceriKarti = (P, i) => {
  const c = P.s.Self, y = yt(c), b = BECERI[BECERI_SIRA[c.Class.Id][i]], r = y.k[i], acik = c.Level >= b.sv, s = kademeli(P.s.Data, b.id, r), ne = engel(c, i), gen = S.acik === i;
  const K = el("div", "yk-kart" + (acik ? "" : " kapali") + (gen ? " genis" : ""));
  const bas = el("button", "yk-bas", Icon(s.Icon, "yk-ikon").el, el("div", "yk-ad", el("b", "", b.ad), acik ? elmas(r) : el("small", "", `${b.sv}. seviyede açılır`), el("span", "", b.yazi)));
  bas.type = "button";
  bas.addEventListener("click", () => ((S.acik = gen ? -1 : i), P.Rebuild()));
  K.append(bas);
  if (gen) {
    const l = el("ol", "yk-kademe");
    /* Yalnız özellik getiren seviyeler yazılır; aradakiler tek satırda toplanır */
    for (const n of [1, ...OZEL_SV]) l.append(el("li", (n <= r && acik ? "var" : n === r + 1 ? "simdi" : "") + (n === SV_TAVAN ? " usta" : ""), el("em", "", String(n)), el("span", "", (n === SV_TAVAN ? "Ustalık: " : "") + seviyeYazi(b, n))));
    l.append(el("li", "ara", el("em", "", "+"), el("span", "", `Aradaki her seviye: ${seviyeYazi(b, 3).toLocaleLowerCase("tr")}`)));
    K.append(l, el("p", "yk-bilgi", `${s.Mp} mana · ${sayi(s.Cooldown)} saniye bekleme` + (s.Range > 0 ? ` · ${sayi(s.Range)} m` : s.Radius > 0 ? ` · ${sayi(s.Radius)} m çevre` : "")));
  }
  if (acik && r < SV_TAVAN && (gen || !ne)) {
    const d = Btn(ne && !/puan/.test(ne) ? `Seviye ${r + 1}: ${ne}` : `Seviye ${r + 1} · ${ucret(r + 1)} puan`, "btn small" + (ne ? "" : " primary"), () => iste(P, "k", i));
    d.SetEnabled(!ne);
    K.append(el("div", "yk-alt", d.el));
  } else if (gen && r === SV_TAVAN) K.append(el("div", "yk-alt", el("small", "yk-usta", "Bu beceride ustalaştın")));
  return K;
};
const pasifKarti = (P, i) => {
  const c = P.s.Self, [ad, ikon, , yazi] = PASIF[c.Class.Id][i], r = yt(c).p[i], ne = pasifEngel(c, i), b = Btn(ne && !/puan/.test(ne) ? ne : "+1", "btn small" + (ne ? "" : " primary"), () => iste(P, "p", i)), dolu = el("i", "");
  b.SetEnabled(!ne);
  dolu.style.width = (r / PASIF_TAVAN) * 100 + "%";
  return el("div", "yk-kart pasif", el("div", "yk-bas", Icon(ikon, "yk-ikon").el, el("div", "yk-ad", el("b", "", ad), el("div", "yk-cubuk", dolu, el("em", "", `${r}/${PASIF_TAVAN}`)), el("span", "", `Kademe başına: ${yazi}`))), el("div", "yk-alt", b.el));
};
PENCERE.beceri = function () {
  const c = this.s.Self, y = yt(c), bos = bosPuan(c), n = c.CountOf(KITAP), B = this.body.el;
  this.title.text = "Beceriler";
  this.note.text = bos ? `${bos} puan` : "";
  const sek = el("div", "dh-sekme");
  for (const [k, ad] of [["k", "Beceriler"], ["p", "Pasifler"]]) {
    const d = el("button", S.sekme === k ? "on" : "", ad);
    d.type = "button";
    d.addEventListener("click", () => ((S.sekme = k), this.Rebuild()));
    sek.append(d);
  }
  B.append(sek);
  B.append(el("div", "yk-puan", el("b", "", String(bos)), el("span", "", el("strong", "", "Beceri puanı"), el("small", "", y.o ? "Yeni puanlar kendiliğinden dağılıyor" : `Puanlarını sen veriyorsun · toplam ${toplamPuan(c)}`)), (() => { const d = Btn(y.o ? "Oto: açık" : "Oto: kapalı", "btn small" + (y.o ? " primary" : ""), () => iste(this, "a", 0)); d.el.title = "Puanların nasıl dağılacağı"; return d.el; })()));
  if (S.sekme === "k") for (let i = 0; i < 6; i++) B.append(beceriKarti(this, i));
  else {
    this.body.Add(Text(`Uzmanlığın: ${UZMANLIK[c.Class.Id]}`, "text gold"));
    for (let i = 0; i < 3; i++) B.append(pasifKarti(this, i));
  }
  if (n || y.b) {
    const d = Btn("Oku", "btn small" + (n && y.b < KITAP_TAVAN ? " primary" : ""), () => (this.s.Request("kit", 0, 0, ""), yenile(this)));
    d.SetEnabled(n > 0 && y.b < KITAP_TAVAN);
    this.Satir("beceri_kitabi", `Beceri Kitabı ×${n}`, `Her kitap bir puan verir · ${y.b}/${KITAP_TAVAN} okundu`, d);
  }
  const g = c.SkillAt(this.s.Data, 4);
  if (S.sekme === "k" && g) this.Satir(g.Icon, `Krallık gücü: ${g.Name}`, g.Desc, null);
  if (harcanan(y)) {
    const u = sifirUcret(c), d = Btn(`Sıfırla · ${this.Num(u)} altın`, "btn", () => iste(this, "s", 0));
    d.SetEnabled(c.Gold >= u);
    this.foot.Add(d);
  }
  if (!y.o && bos) this.foot.Add(Btn("Önerileni dağıt", "btn primary", () => iste(this, "o", 0)));
  else this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
/* ---------- Karakter penceresi: uzmanlık seçimi yerine sınıfın uzmanlığı, pasifler ve altı beceri ---------- */
E.Panels.prototype.Specs = function () {
  const c = this.s.Self, y = yt(c);
  this.body.Add(Text("Uzmanlık", "section"));
  this.body.Add(Text(UZMANLIK[c.Class.Id], "text gold"));
  PASIF[c.Class.Id].forEach(([ad], i) => this.body.Add(E.Panels.Stat(ad, `${y.p[i]}/${PASIF_TAVAN}`, "")));
};
E.Panels.prototype.SkillRow = function () {};
yontem(E.Panels, "CharacterPage", function (eski) {
  eski();
  const c = this.s.Self, b = [...this.body.el.children].find((x) => x.classList.contains("section") && x.textContent === "Yetenekler");
  /* Eşya özellikleriyle aynı adlar: saldırının türü, saldırı hızı, element direnci */
  const satir = (ad) => [...this.body.el.querySelectorAll(":scope > .stat-line")].find((x) => x.firstChild.textContent === ad), g = c.ComputeStats(), yuzde = (n) => "%" + sayi(n * 100);
  const sal = satir("Saldırı"), krt = satir("Kritik");
  if (sal) sal.firstChild.textContent = /^(mage|shaman|ejder)$/.test(c.Class.Id) ? "Büyü saldırısı" : "Fiziksel saldırı";
  if (krt) {
    krt.firstChild.textContent = "Kritik vuruş";
    krt.after(E.Panels.Stat("Saldırı hızı", "+" + yuzde(g.AtkHiz ?? 0), "").el, E.Panels.Stat("Element direnci", yuzde(g.Diren ?? 0), "").el);
  }
  if (!b) return;
  b.textContent = "Beceriler";
  const k = el("div", "yk-ozet");
  BECERI_SIRA[c.Class.Id].forEach((id, i) => { const q = BECERI[id], s = kademeli(this.s.Data, id, yt(c).k[i]); k.append(el("div", c.Level >= q.sv ? "" : "kapali", Icon(s.Icon, "yk-ikon").el, el("b", "", q.ad), c.Level >= q.sv ? elmas(yt(c).k[i]) : el("small", "", `Sv ${q.sv}`))); });
  b.after(k, Btn("Becerileri aç", "btn small yk-ac", () => this.Go("beceri")).el);
});
/* ---------- Düğmelerin üstü: açılan beceri ve kademe değişince simgeler yenilenir ---------- */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  const k = s.Self ? yt(s.Self).k.join() + s.Self.Class.Id : "";
  if (this.$ykK !== k) (this.$ykK = k), (this.skillKey = null);
  eski(s, ...a);
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "ytk") return eski(o);
  const h = this.hud, c = this.session.Self;
  if (o.S === "yeni") return h.Banner("Becerilerin yenilendi", `${toplamPuan(c)} puanın dağıtıldı. Menü, Beceriler'den değiştirebilirsin`, 5);
  const usta = o.S === "k" && o.Flag === SV_TAVAN, ad = o.S === "k" ? BECERI[BECERI_SIRA[c.Class.Id][o.N]].ad : PASIF[c.Class.Id][o.N][0];
  this.sound.Play("levelup", usta ? 0.9 : 0.5, 0, usta ? 1 : 1.3);
  h.Toast(usta ? `${ad}: ustalaştın` : `${ad} seviye ${o.Flag}`, true);
});
void oyun; void yuvaSira; void yuvaNo; void kademeSv;
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yk-puan{display:flex;align-items:center;gap:11px;margin:0 0 9px;padding:8px 11px;background:linear-gradient(#2d2010,#15100a);box-shadow:0 0 0 1px #000,0 0 0 2px #a8763f,0 0 0 3px #000}
.yk-puan>b{min-width:42px;font:400 30px/1 'Cinzel-Bold',serif;color:#ffd98a;text-align:center;text-shadow:0 2px 4px #000}
.yk-puan>span{flex:1;min-width:0}.yk-puan strong{display:block;font:400 16px/1.15 'AlegreyaSans-ExtraBold',sans-serif;color:#ffeec4}
.yk-puan small{display:block;margin-top:2px;font:400 13.5px/1.2 'AlegreyaSans-Medium',sans-serif;color:#cbb996}
.yk-puan .btn{margin:0;min-width:0}
.yk-kart{margin:0 0 8px;background:linear-gradient(#241a18,#130e10);box-shadow:0 0 0 1px #000,0 0 0 2px #6b4b2c,0 0 0 3px #000}
.yk-kart.genis{box-shadow:0 0 0 1px #000,0 0 0 2px #d8a648,0 0 0 3px #000}
.yk-bas{display:flex;align-items:flex-start;gap:11px;width:100%;margin:0;padding:9px 10px;border:0;background:none;text-align:left;color:inherit}
.yk-ikon{flex:none;width:54px;height:54px;border-radius:50%;background:center/cover no-repeat;box-shadow:0 0 0 1.5px #a8763f,0 0 0 3px #0a0709}
.yk-ad{flex:1;min-width:0}
.yk-ad>b{display:block;font:400 17px/1.15 'AlegreyaSans-ExtraBold',sans-serif;color:#ffeec4}
.yk-ad>span:last-child{display:block;margin-top:4px;font:400 14.5px/1.25 'AlegreyaSans-Medium',sans-serif;color:#d3c5a8;text-wrap:pretty}
.yk-ad>small{display:block;margin-top:3px;font:400 13.5px/1 'AlegreyaSans-ExtraBold',sans-serif;color:#ff9d86}
.yk-kart.kapali .yk-ikon,.yk-ozet .kapali .yk-ikon{filter:grayscale(1) brightness(.5)}
.yk-elmas{display:flex;align-items:center;gap:4px;margin:6px 0 2px 1px}
.yk-elmas i{width:9px;height:5px;background:#1a1214;box-shadow:0 0 0 1px #6b4b2c}
.yk-elmas i.oz{width:8px;height:8px;margin:0 1px;transform:rotate(45deg)}
.yk-elmas i.var{background:linear-gradient(135deg,#ffe6a8,#c98a28);box-shadow:0 0 0 1px #3a240f}
.yk-elmas i.tam{background:linear-gradient(135deg,#fff,#7fd0ff 45%,#6a4cff);box-shadow:0 0 0 1px #2a1f5a,0 0 7px #8fb4ff}
.yk-kademe{list-style:none;margin:0;padding:2px 11px 4px}
.yk-kademe li{display:flex;gap:9px;align-items:baseline;padding:4px 0;font:400 14.5px/1.25 'AlegreyaSans-Medium',sans-serif;color:#9d8f78;border-top:1px solid #ffffff10}
.yk-kademe em{flex:none;width:20px;font:400 14px/1 'AlegreyaSans-ExtraBold',sans-serif;color:#7d705c;text-align:center}
.yk-kademe .var{color:#efe2c4}.yk-kademe .var em{color:#ffd98a}
.yk-kademe .simdi{color:#cfe6ff}.yk-kademe .simdi em{color:#9ccbff}
.yk-kademe span{flex:1;min-width:0;white-space:normal;text-wrap:pretty}
.yk-kademe .usta.var{color:#cfe0ff}
.yk-bilgi{margin:0;padding:5px 12px 9px;font:400 13.5px/1.2 'AlegreyaSans-Medium',sans-serif;color:#a99570}
.yk-alt{display:flex;justify-content:flex-end;padding:0 10px 9px}.yk-alt .btn{margin:0;min-width:126px}
.yk-usta{font:400 14px/1.2 'AlegreyaSans-ExtraBold',sans-serif;color:#a8c8ff}
.yk-cubuk{position:relative;height:15px;margin:6px 0 2px;background:#0c090b;box-shadow:0 0 0 1px #6b4b2c}
.yk-cubuk i{display:block;height:100%;background:linear-gradient(#ffd98a,#a86a1e)}
.yk-cubuk em{position:absolute;inset:0;text-align:center;font:400 12.5px/15px 'AlegreyaSans-ExtraBold',sans-serif;color:#fff;text-shadow:0 0 3px #000,0 1px 1px #000}
.yk-kart.pasif{display:flex;align-items:center}.yk-kart.pasif .yk-bas{flex:1;min-width:0;align-items:center}.yk-kart.pasif .yk-alt{padding:0 10px 0 0}.yk-kart.pasif .btn{min-width:58px}
.yk-ozet{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:2px 0 9px}
.yk-ozet>div{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 4px;background:linear-gradient(#241a18,#130e10);box-shadow:inset 0 0 0 1px #5b4226}
.yk-ozet b{font:400 13.5px/1.1 'AlegreyaSans-ExtraBold',sans-serif;color:#efe2c4;text-align:center;min-height:30px;display:flex;align-items:center}
.yk-ozet small{font:400 13px/1 'AlegreyaSans-ExtraBold',sans-serif;color:#ff9d86}
.yk-ozet .yk-elmas{margin:0;gap:2px}.yk-ozet .yk-elmas i{width:5px;height:4px}.yk-ozet .yk-elmas i.oz{width:5px;height:5px;margin:0 1px}
.yk-kademe .ara{color:#a99570}
.yk-ac{margin:0 0 8px!important}` }));
