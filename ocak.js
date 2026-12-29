// ELDORIA 2.3.0: Zindan ocağı. Zindanların malzemesinden ekipman ve Efsane Parçası dövülür; ürün her zaman en zayıf yuvana göre seçilir.
import { sar, olay, Text, Btn, Icon, KOMUT } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { ZINDAN, SIRALI, ZIRH, TAKI, zayif, silahId } from "./zindan.js";
import { el, sayi } from "./cuzdan.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const kademe = (L, l) => l.filter((n) => n <= L).pop();
const TAM_TAKI = TAKI.map((x) => x);
/* z: zindan sırası; al: malzemeler; k: üretilebilecek kademeler; ver(c, kademe): eşya kimliği; nit: nadirlik */
export const TARIF = [
  { z: 0, ad: "İpek işi zırh", yazi: "En zayıf zırh parçana Nadir bir karşılık", al: [["orumcek_ipegi", 6]], altin: 1200, k: [14, 19], ver: (c, k) => zayif(c, "k" + k, ZIRH), nit: "~n" },
  { z: 0, ad: "Zehirli silah", yazi: "Sınıfının Nadir silahı, ağzı Arachna'dan", al: [["zehir_agzi", 3], ["orumcek_ipegi", 2]], altin: 1800, k: [14, 19], ver: (c, k) => silahId(k), nit: "~n" },
  { z: 1, ad: "Kadim metalden silah", yazi: "Sınıfının Destansı silahı", al: [["kadim_metal", 6]], altin: 6500, k: [30, 40], ver: (c, k) => silahId(k), nit: "~d" },
  { z: 1, ad: "Kadim metalden ikinci ekipman", yazi: "Sınıfının Destansı ikinci ekipmanı", al: [["kadim_metal", 5]], altin: 5500, k: [30, 40], ver: (c, k) => `k${k}_ikinci`, nit: "~d" },
  { z: 2, ad: "Ejderha silahı", yazi: "Pul ve kristalle dövülmüş Destansı silah", al: [["ejderha_pulu", 6], ["ates_kristali", 2]], altin: 16000, k: [40, 50], ver: (c, k) => silahId(k), nit: "~d" },
  { z: 2, ad: "Efsane Parçası", yazi: "Kristalin içindeki nefes ayrılır", al: [["ates_kristali", 3]], altin: 3000, esya: ["efsane_parcasi", 1] },
  { z: 3, ad: "Karanlık zırh", yazi: "En zayıf zırh parçana Destansı bir karşılık", al: [["karanlik_plaka", 5]], altin: 24000, k: [60, 70], ver: (c, k) => zayif(c, "k" + k, ZIRH), nit: "~d" },
  { z: 3, ad: "Gölge takı", yazi: "En zayıf takına Destansı bir karşılık", al: [["golge_ozu", 5]], altin: 24000, k: [60, 70], ver: (c, k) => zayif(c, "k" + k, TAM_TAKI), nit: "~d" },
  { z: 4, ad: "Kadim silah", yazi: "Mühür taşından dövülmüş Destansı silah", al: [["muhur_parcasi", 8]], altin: 60000, k: [80, 90], ver: (c, k) => silahId(k), nit: "~d" },
  { z: 5, ad: "Ay taşlı zırh", yazi: "En zayıf zırh parçana Nadir bir karşılık", al: [["ay_tasi", 5], ["yaban_postu", 4]], altin: 700, k: [9, 14, 19], ver: (c, k) => zayif(c, "k" + String(k).padStart(2, "0"), ZIRH), nit: "~n" },
  { z: 6, ad: "Rünlü silah", yazi: "Sınıfının Nadir silahı", al: [["run_parcasi", 6]], altin: 2600, k: [19, 30], ver: (c, k) => silahId(k), nit: "~n" },
  { z: 6, ad: "Rünlü takı", yazi: "En zayıf takına Nadir bir karşılık", al: [["run_parcasi", 5], ["lanetli_bez", 3]], altin: 2400, k: [19, 30], ver: (c, k) => zayif(c, "k" + k, TAM_TAKI), nit: "~n" },
  { z: 7, ad: "Zamansız takı", yazi: "En zayıf takına Destansı bir karşılık", al: [["zaman_kumu", 6]], altin: 34000, k: [70, 80], ver: (c, k) => zayif(c, "k" + k, TAM_TAKI), nit: "~d" },
  { z: 7, ad: "Güneş zırhı", yazi: "En zayıf zırh parçana Destansı bir karşılık", al: [["zaman_kumu", 5], ["isik_ozu", 3]], altin: 34000, k: [70, 80], ver: (c, k) => zayif(c, "k" + k, ZIRH), nit: "~d" },
  { z: 8, ad: "Kalpten dövülmüş silah", yazi: "Sınıfının en üst Destansı silahı", al: [["kalp_kristali", 6], ["kor_ozu", 4]], altin: 90000, k: [90], ver: (c, k) => silahId(k), nit: "~d" },
  { z: 8, ad: "Efsane Parçası ×6", yazi: "Kalbin gücü parçalara ayrılır", al: [["kalp_kristali", 4]], altin: 30000, esya: ["efsane_parcasi", 6] },
  { z: 4, ad: "Efsane Parçası ×4", yazi: "Mührün gücü parçalara ayrılır", al: [["muhur_parcasi", 5]], altin: 20000, esya: ["efsane_parcasi", 4] },
];
const urun = (c, t) => { if (t.esya) return t.esya[0]; const k = kademe(c.Level, t.k); return k ? t.ver(c, k) + t.nit : null; };
const eksik = (c, t) => t.al.some(([id, n]) => c.CountOf(id) < n);
KOMUT.ock = function (p, k) {
  const t = TARIF[k.N], c = p.C, id = t && urun(c, t);
  if (!t) return;
  if (!id) return this.Fail(p, `${t.k[0]}. seviyede dövülür.`);
  if (eksik(c, t)) return this.Fail(p, "Malzemen eksik.");
  if (c.Gold < t.altin) return this.Fail(p, "Altının yetmiyor.");
  if (t.esya ? !c.CanAdd(this.Data.Item(id), t.esya[1]) : !c.Bag.includes(null)) return this.Fail(p, "Çantanda yer aç.");
  for (const [m, n] of t.al) c.RemoveItem(m, n);
  c.Gold -= t.altin;
  this.Ver(p, id, t.esya?.[1] ?? 1);
  this.Emit(olay({ T: "ock", S: this.Data.ResolveItem(id, c.Class).Id, OnlyFor: p.Id }));
  p.Touch();
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "ock");
sar(E.WorldRenderer.prototype, "Handle", function (eski, o) {
  if (o.T !== "ock") return eski.call(this, o);
  this.hud.Toast(`${this.session.Data.Item(o.S).Name} dövüldü`, true);
  this.sound.Play("upgrade", 0.9, 0, 0.9);
  setTimeout(() => this.sound.Play("levelup", 0.6, 0, 1.2), 420);
});
PENCERE.ocak = function () {
  const c = this.s.Self, D = this.s.Data, B = this.body.el;
  this.title.text = "Zindan ocağı";
  this.note.text = `${sayi(c.Gold)} altın`;
  [...SIRALI, [ZINDAN[0], 0]].forEach(([z, i]) => {
    const l = TARIF.map((t, no) => [t, no]).filter(([t]) => t.z === i), var_ = l.some(([t]) => t.al.some(([id]) => c.CountOf(id) > 0));
    if (c.Level < z.sv[0] && !var_) return;
    B.append(el("div", "section", z.ad));
    for (const [t, no] of l) {
      const id = urun(c, t), d = id ? D.ResolveItem(id, c.Class) : null, yok = !d || eksik(c, t) || c.Gold < t.altin, k = el("div", "oc-kart" + (yok ? "" : " hazir")), m = el("div", "oc-mal");
      for (const [mid, n] of t.al) { const x = D.Item(mid), v = c.CountOf(mid); m.append(el("span", v >= n ? "tamam" : "", Icon(x.Icon, "oc-kucuk").el, `${v}/${n}`)); }
      m.append(el("span", c.Gold >= t.altin ? "tamam" : "", Icon("coin", "oc-kucuk").el, sayi(t.altin)));
      const b = Btn(d ? "Döv" : `Sv ${t.k[0]}`, "btn small" + (yok ? "" : " primary"), () => this.s.Request("ock", 0, no, ""));
      b.SetEnabled(!yok);
      const ik = Icon(d?.Icon ?? "ors", "oc-ikon").el;
      if (d) ik.style.boxShadow = `inset 0 0 0 2px ${d.Rarity.Color}`;
      k.append(ik, el("div", "oc-govde", el("b", "", t.ad), el("span", "", d ? d.Name : t.yazi), m), b.el);
      B.append(k);
    }
  });
  this.body.Add(Text("Malzemeler zindanlardan çıkar. Ekipman, senin en zayıf yuvana ve seviyene göre dövülür; özellikleri zarla gelir.", "text muted"));
  this.foot.Add(Btn("Zindanlar", "btn", () => this.Go("zindan")));
};
MENU_EK.push(["ocak", "Zindan ocağı", "ocak", (c) => TARIF.some((t) => t.al.some(([id]) => c.CountOf(id) > 0) && !eksik(c, t) && c.Gold >= t.altin && !!urun(c, t))]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.oc-kart { display: flex; align-items: center; gap: 10px; padding: 7px 9px; margin: 0 0 6px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; }
.oc-kart.hazir { box-shadow: inset 0 0 0 1px #c08a3c; }
.oc-ikon { width: 48px; height: 48px; flex: 0 0 48px; position: static; background-color: #0c080b; background-size: contain; background-position: center; background-repeat: no-repeat; }
.oc-govde { flex: 1; min-width: 0; }
.oc-govde b { display: block; font: 15px/1.2 'AlegreyaSans-ExtraBold'; color: #f2e3c4; }
.oc-govde > span { display: block; font-size: 12.5px; line-height: 1.25; color: #a89679; }
.oc-mal { display: flex; flex-wrap: wrap; gap: 4px 9px; margin-top: 4px; }
.oc-mal span { display: flex; align-items: center; gap: 3px; font: 12.5px/1 'AlegreyaSans-ExtraBold'; color: #d9765a; }
.oc-mal span.tamam { color: #9fe0a0; }
.oc-kucuk { width: 19px; height: 19px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }` }));
