// ELDORIA 2.0.0: Kuzgun sınıfı (Drakonia). Karanlık enerjiyle güçlendirilmiş arbalet.
// Görüntüler kuzgun_efekt.js, duruşlar hareket.js, silah ve başlık biçimleri assets/takim/raven içindedir.
// İç kimlik "raven": "kuzgun" adı yoldaş kuşun modelindedir.
import { yontem, V, olay } from "./yenilikler.js";
const { E } = window.eldoria;
const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* ---------- Veri ---------- */
const SINIF = {
  id: "raven",
  name: "Kuzgun",
  role: "Uzak saldırı, hızlı atış",
  desc: "Karanlık enerjiyle güçlendirilmiş özel bir arbalet kullanır. Hızlı atışları ve ölümcül isabetleriyle tanınır.",
  model: "raven",
  projectile: "civata",
  hp: 122,
  hpPerLevel: 19.5,
  mp: 72,
  mpPerLevel: 7.2,
  atk: 11.4,
  atkPerLevel: 2.3,
  def: 3.6,
  defPerLevel: 1,
  crit: 0.13,
  range: 10.5,
  interval: 1.02,
  speed: 5.7,
  hitDelay: 0.2,
  starter: "raven_1",
  skills: ["kara_ok", "cifte_atis", "kuzgun_yagmuru"],
  specs: [
    { id: "delici", name: "Zırh Delen", desc: "Saldırı +%8, kritik gücü +%25. Cıvatası zırh tanımaz.", skill: "delici_civata", atk: 0.08, critPower: 0.25 },
    { id: "nisanci", name: "Karanlık Göz", desc: "Kritik +%5, hız +%6, can +%8. Karanlık Nişan'la her vuruşu ölümcüldür.", skill: "karanlik_nisan", crit: 0.05, speed: 0.06, hp: 0.08 },
  ],
};
const yetenek = (o) => ({ cls: "raven", radius: 0, range: 0, status: "", statusDur: 0, statusVal: 0, icon: o.id, ...o });
const YETENEKLER = [
  yetenek({ id: "kara_ok", name: "Kara Ok", level: 1, mp: 10, cooldown: 5, range: 12, power: 2.0, type: "bolt", desc: "Karanlık enerjiyle dolu tek ve güçlü bir atış." }),
  yetenek({ id: "cifte_atis", name: "Çifte Atış", level: 3, mp: 13, cooldown: 7, range: 11.5, power: 1.25, type: "bolt", desc: "Göz açıp kapayıncaya kadar iki cıvata birden yollarsın." }),
  yetenek({ id: "kuzgun_yagmuru", name: "Kuzgun Yağmuru", level: 5, mp: 23, cooldown: 14, range: 11.5, radius: 3.8, power: 1.3, type: "aoe", status: "slow", statusDur: 2.5, statusVal: 0.35, desc: "Göğe yolladığın cıvatalar kuzgun olup hedefin çevresine iner ve yavaşlatır." }),
  yetenek({ id: "delici_civata", name: "Delici Cıvata", level: 10, mp: 26, cooldown: 12, range: 14, power: 2.6, type: "bolt", desc: "Savunmayı aşar: hedefin zırhı neredeyse hiç işe yaramaz. Yolundakileri de deler." }),
  yetenek({ id: "karanlik_nisan", name: "Karanlık Nişan", level: 10, mp: 22, cooldown: 24, power: 0, type: "buff", status: "warcry", statusDur: 9, statusVal: 0.06, desc: "Dokuz saniye boyunca kritik şansın %20, kritik hasarın %60 artar." }),
];
/* İlk altı kademenin silahları; gerisi nitelik.js'te */
const arbalet = (id, name, level, rarity, price, atk, crit, desc) => ({ id, name, type: "weapon", cls: "raven", level, rarity, price, icon: "raven_1", atk, ...(crit ? { crit } : {}), desc });
const ARBALETLER = [
  arbalet("raven_1", "Gece Arbaleti", 1, "common", 12, 3, 0, "Kundağı çizik, kirişi sağlam. Noxar'da her çırağın ilk silahı."),
  arbalet("raven_2", "Kemik Arbalet", 3, "rare", 70, 7, 0.02, "Kolları kemikten. Gerilince inler."),
  arbalet("raven_3", "Kara Tüy", 6, "epic", 210, 13, 0.04, "Kolunda kuzgun tüyleri var; rüzgârda kendiliğinden kabarır."),
  arbalet("raven_4", "Gümüş Gaga", 10, "epic", 620, 22, 0.06, "Ucundaki gümüş kuzgun, hedefini sahibinden önce görür."),
  arbalet("raven_5", "Gecenin Hükmü", 15, "legendary", 1700, 35, 0.09, "Mor bir fısıltıyla kurulur. Attığı cıvata ses çıkarmaz."),
];

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const ekle = (ad, l) => (metin["Data/" + ad] = JSON.stringify([...JSON.parse(metin["Data/" + ad]), ...l]));
  ekle("classes", [SINIF]);
  ekle("skills", YETENEKLER);
  ekle("items", ARBALETLER);
};

void V;
