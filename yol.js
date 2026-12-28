// ELDORIA 3.0.0: dört karakter, sekiz gelişim yolu (tasarım V2.0, 4. bölüm).
//   Varkhan (Savaşçı), Nyrak (Ninja), Azrakar (Sura), Elyndra (Şaman). Her yol motorda ayrı bir sınıftır; iç kimlikler eski kayıtlar bozulmasın diye korunur:
//   warrior, zihin | ninja, archer | rune, mage | ejder, shaman. Eski Kuzgun (raven) kaydı Nyrak'ın uzak dövüş yoluna taşınır.
//   Görüntüler yol_efekt.js, beceriler yetenek.js, duruşlar hareket.js, modeller insan/yollar.py.
import { yontem } from "./yenilikler.js";
const { E } = window.eldoria;

export const KARAKTER = {
  varkhan: { ad: "Varkhan", tur: "Savaşçı", yol: ["warrior", "zihin"], soz: "Savaşı başlatan da bitiren de o.", yazi: "Kılıcın ustası. Bedeniyle ezer ya da iç enerjisini çeliğe işleyip uzaktan biçer." },
  nyrak: { ad: "Nyrak", tur: "Ninja", yol: ["ninja", "archer"], soz: "Gölge ondan önce varır.", yazi: "Gölgenin savaşçısı. Çift bıçakla dibinde biter ya da yayıyla hiç görünmeden vurur." },
  azrakar: { ad: "Azrakar", tur: "Sura", yol: ["rune", "mage"], soz: "Karanlığı taşır, ona boyun eğmez.", yazi: "Karanlık gücün taşıyıcısı. Kılıcını büyüyle besler ya da kara büyüyle toprağı yakar." },
  elyndra: { ad: "Elyndra", tur: "Şaman", yol: ["ejder", "shaman"], soz: "Eski ruhlar onun sesiyle konuşur.", yazi: "Kadim ruhların sesi. Ejderhanın gücünü çağırır ya da yaraları sarıp göğü indirir." },
};
export const YOL = {
  warrior: { ad: "Bedensel Savaşçı", kisa: "Bedensel", oz: "Kılıç, fiziksel baskı", rol: ["Yakın dövüş", "Fiziksel baskı", "Hızlı vuruş"], silah: "Kılıç, kalkan ve balta", yazi: "Yakın mesafe savaşının uzmanı. Kılıcıyla hızlı ve ağır vurur, düşmanına nefes aldırmaz." },
  zihin: { ad: "Zihinsel Savaşçı", kisa: "Zihinsel", oz: "İç enerji, alan hasarı", rol: ["İç enerji", "Alan hasarı", "Savunma ve kontrol"], silah: "Büyük kılıç", yazi: "İç enerjisini kılıcına işler. Mesafeden biçen dalgalar yollar, alanı ezer, kendini demirden bir iradeyle korur." },
  ninja: { ad: "Yakın Dövüş Ninja", kisa: "Yakın Dövüş", oz: "Çift bıçak, gizlenme", rol: ["Çift bıçak", "Gizlenme", "Zehir"], silah: "Hançer ve çift bıçak", yazi: "Görünmeden yaklaşır, iki bıçakla art arda vurur, yarasına zehir bırakır. Yakalanmadan gider." },
  archer: { ad: "Uzak Dövüş Ninja", kisa: "Uzak Dövüş", oz: "Yay, tuzak", rol: ["Yay", "Tuzak", "Hedef kontrolü"], silah: "Yay", yazi: "Yayıyla en uzaktan o vurur. Tuzak kurar, hedefini yavaşlatır, yanına kimseyi yaklaştırmaz." },
  rune: { ad: "Büyülü Silah Sura", kisa: "Büyülü Silah", oz: "Büyülü kılıç, zırh sökme", rol: ["Yakın dövüş", "Büyülü silah", "Savunma kırma"], silah: "Rün kılıcı", yazi: "Kılıcının üstündeki rünler büyüyle yanar. Dibinde dövüşür, zırhı söker, ruhunu emer." },
  mage: { ad: "Kara Büyü Sura", kisa: "Kara Büyü", oz: "Kara büyü, ateş", rol: ["Kara büyü", "Ateş", "Alan hasarı"], silah: "Kara asa", yazi: "Karanlık enerjiyi ve ateşi uzaktan yönetir. Tek büyüyle bütün bir sürüyü yakar." },
  ejder: { ad: "Ejderha Gücü", kisa: "Ejderha Gücü", oz: "Ejder alevi, yansıtma", rol: ["Ejderha saldırısı", "Kritik desteği", "Yansıtma"], silah: "Ejder asası", yazi: "Kadim ejderlerin nefesini çağırır. Kritik gücünü artırır, pullarıyla darbeyi vurana geri yollar." },
  shaman: { ad: "İyileştirme Gücü", kisa: "İyileştirme", oz: "Şifa, arındırma, şimşek", rol: ["Grup iyileştirme", "Arındırma", "Şimşek"], silah: "Ruh asası", yazi: "Grubunu iyileştirir, zehri ve laneti siler, rüzgârla hızlandırır. Kızınca şimşek indirir." },
};
/** Sekiz yolun sırası: listeler, yapay zekâ oyuncular ve kayıt bu sırayı kullanır */
export const YOL_SIRA = Object.values(KARAKTER).flatMap((k) => k.yol);
export const karakterNo = (id) => Object.keys(KARAKTER).find((k) => KARAKTER[k].yol.includes(id)) ?? "varkhan";
export const karakteri = (id) => KARAKTER[karakterNo(id)];
/** Aynı karakterin öteki yolu */
export const otekiYol = (id) => karakteri(id).yol.find((x) => x !== id);
/* Hikâyesi ve yoldaşı hangi eski sınıfınki */
const KOK = { zihin: "warrior", rune: "raven", ejder: "shaman" };
const PET = { warrior: "warrior", zihin: "warrior", ninja: "ninja", archer: "ninja", rune: "mage", mage: "mage", ejder: "raven", shaman: "raven" };
for (const [ad, al] of Object.entries({
  Kok() { return KOK[this.Id] ?? this.Id; },
  Pet() { return PET[this.Id] ?? this.Id; },
  Karakter() { return karakteri(this.Id); },
  Yol() { return YOL[this.Id] ?? { ad: this.Name, kisa: this.Name }; },
})) Object.defineProperty(E.ClassDef.prototype, ad, { get: al, configurable: true });

/* ================================================================ Veri: üç yeni yol */
const sinif = (id, name, o) => ({ id, name, role: "", desc: YOL[id].yazi, model: id, ...o });
const SINIFLAR = [
  sinif("zihin", "Varkhan", { hp: 142, hpPerLevel: 23.5, mp: 62, mpPerLevel: 6.4, atk: 12.2, atkPerLevel: 2.45, def: 5, defPerLevel: 1.45, crit: 0.07, range: 2.6, interval: 1.28, speed: 5.4, hitDelay: 0.34, starter: "zihin_1", skills: ["enerji_kilici", "uc_yarik", "demir_irade"],
    specs: [{ id: "irade", name: "İrade", desc: "Savunma +%10.", skill: "agir_hava", def: 0.1 }, { id: "enerji", name: "Enerji", desc: "Saldırı +%6.", skill: "ic_guc", atk: 0.06 }] }),
  sinif("rune", "Azrakar", { hp: 132, hpPerLevel: 22, mp: 72, mpPerLevel: 7.4, atk: 12.4, atkPerLevel: 2.5, def: 4.4, defPerLevel: 1.25, crit: 0.09, range: 2.4, interval: 1.12, speed: 5.6, hitDelay: 0.28, starter: "rune_1", skills: ["run_kesisi", "zirh_sokumu", "runlu_kilic"],
    specs: [{ id: "run", name: "Rün", desc: "Saldırı +%6.", skill: "karanlik_hamle", atk: 0.06 }, { id: "ruh", name: "Ruh", desc: "Can +%8.", skill: "ruh_emen", hp: 0.08 }] }),
  sinif("ejder", "Elyndra", { projectile: "ember", hp: 126, hpPerLevel: 21, mp: 82, mpPerLevel: 8.4, atk: 11.8, atkPerLevel: 2.35, def: 4.2, defPerLevel: 1.15, crit: 0.09, range: 8.6, interval: 1.34, speed: 5.5, hitDelay: 0.34, starter: "ejder_1", skills: ["ejder_alevi", "ejder_pencesi", "ejder_gozu"],
    specs: [{ id: "alev", name: "Alev", desc: "Saldırı +%6.", skill: "ejder_pulu", atk: 0.06 }, { id: "pul", name: "Pul", desc: "Savunma +%10.", skill: "kanat_vurusu", def: 0.1 }] }),
];
const silah = (cls, icon) => (id, name, level, rarity, price, atk, crit, desc, ek = {}) => ({ id, name, type: "weapon", cls, level, rarity, price, icon, atk, ...(crit ? { crit } : {}), ...ek, desc });
const Z = silah("zihin", "sword"), R = silah("rune", "sword"), J = silah("ejder", "staff");
const SILAHLAR = [
  Z("zihin_1", "Talim Büyük Kılıcı", 1, "common", 12, 3, 0, "Ağır, küt ve dürüst. İki el ister."),
  Z("zihin_2", "Değirmenci Kılıcı", 3, "rare", 70, 8, 0.01, "Bir değirmen taşının demirinden dövülmüş."),
  Z("zihin_3", "Ay Yarığı", 6, "epic", 210, 14, 0.03, "Oluğunda mavi bir çizgi var. Sen susunca parlar."),
  Z("zihin_4", "Sessiz Dağ", 10, "epic", 620, 24, 0.04, "Kaldırması zor, durdurması daha zor."),
  Z("zihin_5", "Ejder Omurgası", 15, "legendary", 1700, 38, 0.06, "Vorath'ın soyundan bir omurga, çelikle kaplı."),
  R("rune_1", "Çizik Kılıç", 1, "common", 12, 3, 0, "Üstündeki çizikler bir gün rün olacak."),
  R("rune_2", "Köz Rünü", 3, "rare", 70, 7, 0.02, "İlk rün. Yanıyor ama seni değil."),
  R("rune_3", "Buz Rünü", 6, "epic", 210, 13, 0.04, "Namlusuna dokunan parmak uyuşur."),
  R("rune_4", "Gece Rünü", 10, "epic", 620, 22, 0.05, "Dişleri kendiliğinden bilenir."),
  R("rune_5", "Ejder Rünü", 15, "legendary", 1700, 36, 0.08, "Rünleri ejder kanıyla çizilmiş, hiç kurumamış."),
  J("ejder_1", "Pençe Asa", 1, "common", 12, 3, 0, "Ucunda küçük bir sürüngen pençesi var.", { mp: 6 }),
  J("ejder_2", "Tunç Ejder", 3, "rare", 70, 7, 0.01, "Tunç başı güneşte ısınır, gece soğumaz.", { mp: 12 }),
  J("ejder_3", "Derin Ejder", 6, "epic", 210, 13, 0.03, "Pulları suya değince renk değiştirir.", { mp: 20 }),
  J("ejder_4", "Alacakaranlık Ejderi", 10, "epic", 620, 22, 0.05, "Kanatları açılınca rüzgâr yön değiştirir.", { mp: 30 }),
  J("ejder_5", "Sarmal Ejder", 15, "legendary", 1700, 35, 0.07, "Asaya sarılmış uyuyor. Uyandırma.", { mp: 42 }),
];
/* Yeni sınıfların motorun beklediği ilk becerileri; asıl sayılar yetenek.js'te */
const YER_TUTAN = ["enerji_kilici", "uc_yarik", "demir_irade", "agir_hava", "ic_guc", "run_kesisi", "zirh_sokumu", "runlu_kilic", "karanlik_hamle", "ruh_emen", "ejder_alevi", "ejder_pencesi", "ejder_gozu", "ejder_pulu", "kanat_vurusu"];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const ekle = (ad, l) => (metin["Data/" + ad] = JSON.stringify([...JSON.parse(metin["Data/" + ad]), ...l]));
  ekle("classes", SINIFLAR);
  ekle("skills", YER_TUTAN.map((id, i) => ({ id, cls: ["zihin", "rune", "ejder"][Math.floor(i / 5)], name: id, level: 1, mp: 10, cooldown: 8, range: 0, radius: 3, power: 1, type: "nova", status: "", statusDur: 0, statusVal: 0, icon: id, desc: "" })));
  ekle("items", SILAHLAR);
};

/* ================================================================ Eski Kuzgun kaydı */
const RV = { raven_1: "hunting_bow", raven_2: "yew_bow", raven_3: "wind_bow", raven_4: "falcon_bow", raven_5: "dragon_string", gok_arbalet: "gok_yay" };
const cevirKimlik = (v) => {
  const [id, ...n] = v.split("~"), y = RV[id] ?? id.replace(/^(k\d\d|ef)(_ikinci)?_raven$/, "$1$2_archer");
  return y === id ? v : [y, ...n].join("~");
};
const gez = (o) => (typeof o === "string" ? cevirKimlik(o) : Array.isArray(o) ? o.map(gez) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, gez(v)])) : o);
/** Kuzgun kaydını yerinde çevirir; çevirdiyse true */
export const kuzgunTasi = (o) => {
  if (o.class !== "raven") return false;
  o.class = "archer";
  for (const a of ["bag", "equip", "depo"]) if (o[a]) o[a] = gez(o[a]);
  return true;
};


/* Karakter penceresinde yolun adı: "Krallık" satırının üstüne girer */
yontem(E.Panels, "Rebuild", function (eski) {
  eski();
  if (this.kind !== "char") return;
  const s = [...this.body.el.children].find((e) => e.firstElementChild?.textContent === "Krallık");
  if (!s) return;
  const y = s.cloneNode(true);
  y.firstElementChild.textContent = "Gelişim yolu";
  y.lastElementChild.textContent = this.s.Self.Class.Yol.ad;
  s.before(y);
});
