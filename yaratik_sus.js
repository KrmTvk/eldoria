// ELDORIA 3.4.0: her yaratığın kendi görünümü. Aynı gövdeden gelenler boynuz, zırh, kristal, maske, sancak gibi parçalarla birbirinden ayrılır.
//   Parçalar tools/sus_model.py'den gelir (sk_*), iskeletin kemiğine takılır ve onunla oynar. SUS: kimlik → "parça@yer*boy[:x,y,z dönüş]" listesi.
import { yontem } from "./yenilikler.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;

/* Takılma yerleri: [kemik, x, y, z, boy, x dönüşü]; gövdenin duruş ölçüsünde, yaratık +z'ye bakar. İki noktalı yerler çift takılır */
const INSAN = { bas: [["head", 0, 1.79, -0.01, 1]], yuz: [["head", 0, 1.625, 0.075, 1]], omuz: [["chest", 0, 1.465, 0, 1]], omuzlar: [["chest", 0.225, 1.5, 0, 0.62], ["chest", -0.225, 1.5, 0, 0.62]], sirt: [["chest", 0, 1.36, 0, 1]], bel: [["hips", 0, 1.02, 0, 1]], gogus: [["chest", 0, 1.32, 0.02, 1]] };
const DEV = { bas: [["head", 0, 2.92, 0.06, 2]], yuz: [["head", 0, 2.66, 0.34, 1.75]], omuz: [["chest", 0, 2.36, 0, 2.7]], burc: [["chest", 0, 2.42, 0, 1]], omuzlar: [["chest", 0.6, 2.5, -0.02, 1.7], ["chest", -0.6, 2.5, -0.02, 1.7]], sirt: [["chest", 0, 2.05, -0.18, 1.7]], bel: [["hips", 0, 1.4, 0, 1.7]], gogus: [["chest", 0, 1.95, 0.05, 2.4]] };
const DORT = { bas: [["head", 0, 1.1, 0.55, 1.15]], yuz: [["head", 0, 1.1, 0.66, 1.0, -52]], kafa: [["head", 0, 1.0, 0.62, 1.12]], sirt: [["chest", 0, 0.94, -0.06, 1]], boyun: [["neck", 0, 0.84, 0.4, 1, 46]], sagri: [["body", 0, 0.92, -0.42, 1]] };
const SEKIZ = { bas: [["head", 0, 0.8, 0.38, 1.2]], yuz: [["head", 0, 0.66, 0.56, 1.1]], sirt: [["body", 0, 0.88, 0, 1.3]], karin: [["abd", 0, 1.02, -0.52, 1.5]] };
const EJDER = { bas: [["head", 0, 4.31, 3.46, 3.6]], sirt: [["chest", 0, 3.0, 0.35, 4.6]], sagri: [["body", 0, 2.8, -1.2, 4]] };
const AILE = { guardian: DEV, agac: DEV, yeti: DEV, wolf: DORT, tazi: DORT, ayi: DORT, kaplan: DORT, aslan: DORT, golge_parsi: DORT, kertenkele: DORT, boar: DORT, spider: SEKIZ, akrep: SEKIZ, bocek: SEKIZ, yengec: SEKIZ, goz: SEKIZ, bitki: SEKIZ, dragon: EJDER };
/* Gövdesi ötekilerden ayrılanlar: yer → [y, z, boy eki] */
const DUZELT = {
  boar: { sirt: [-0.06, 0, 1], bas: [-0.22, -0.02, 1], boyun: [-0.16, 0, 1.2] }, ayi: { sirt: [0.14, 0, 1.25], boyun: [0.02, 0, 1.35], bas: [0.02, 0.02, 1.2] }, aslan: { boyun: [0, 0, 1.35], bas: [0.1, 0, 1.25] }, kertenkele: { sirt: [-0.02, 0, 1], bas: [-0.12, 0.04, 1] },
  akrep: { karin: [-0.12, 0.16, 0.9] }, bocek: { karin: [0.04, 0.1, 0.9] }, yengec: { sirt: [-0.06, -0.05, 1.1] }, bitki: { bas: [0.62, -0.2, 1.1] }, agac: { bas: [0.2, -0.05, 1.1] },
  orc: { bas: [0.03, 0, 1.1], omuz: [0.02, 0, 1.18], omuzlar: [0.03, 0, 1.2] }, minotor: { omuz: [0.04, 0, 1.2], omuzlar: [0.05, 0, 1.2], yuz: [0.02, 0.05, 1.1] }, arachna: { omuzlar: [0, 0, 1.1] },
};

export const SUS = {
  /* Yeşilova */ bz_haydut: "yaprak@omuz", bz_orumcek: "yosun@karin", bz_okcu: "post@omuz", bz_suru: "diken@sirt", bz_ayi: "ok@sirt*1.1", bz_muhafiz: "omuzdiken@omuz balta@sirt", bz_reis: "skirmizi@sirt kolye@omuz", bz_han: "agaccik@omuzlar*.8 yosun@omuz", lb_harkon: "zincir@gogus*1.02 zincir@bel*1.12 geri@bas*1.1 omuzdiken@omuz",
  /* Kuzey Geçidi */ ay_kurt: "buz@sirt buz@sagri*.8", ay_sirtlan: "maske@yuz diken@sirt", ay_nobetci: "post@omuz geyik@bas*.8", ay_orumcek: "kaya@karin*1.1", ay_muhafiz: "mazgal@burc", ay_bey: "omuzkafa@omuz ssiyah@sirt", ay_dev: "koc@bas yosun@omuz", ay_bekci: "buz@omuzlar buz@bas*.7", ay_han: "geri@bas*1.1 ssiyah@sirt", ay_kral: "tackemik@bas*1.2 sutun@burc",
  /* Gümüşhisar */ gm_akrep: "kaya@karin kmavi@sirt*.6", gm_tazi: "plaka@sirt tasma@boyun", gm_iskelet: "omuzdiken@omuz", gm_hortlak: "zincir@omuz", gm_okcu: "smavi@sirt", gm_kule: "kitaplar@bel dik@bas", gm_muhafiz: "balta@sirt omuzdiken@omuz", gm_golem: "kmavi@omuzlar", gm_sovalye: "dik@bas skirmizi@sirt", gm_bey: "halekara@sirt*1.15",
  /* Ayaz Dağları */ bu_kurt: "kmavi@sirt kmavi@sagri*.8", bu_kaplan: "tasma@boyun buz@sirt*.9", bu_orumcek: "buz@karin", bu_saman: "geyik@bas post@omuz", bu_ana: "kmavi@omuzlar", bu_dev: "post@omuz koc@bas", bu_yeti: "koc@bas*1.15", bu_golem: "buz@omuzlar*1.2 kmavi@bas*.6", bu_nobetci: "buz@omuzlar dik@bas", bu_ejder: "buz@sirt buz@sagri*.8",
  /* Güneş Tacı */ ta_akrep: "gunesdisk@karin*.5", ta_muhafiz: "halealtin@sirt", ta_aslan: "gunesdisk@sirt*.75 tac@bas", ta_rahip: "maskealtin@yuz", ta_okcu: "ciftkilic@sirt tac@bas", ta_bekci: "gunesdisk@sirt", ta_golem: "sutun@burc maskealtin@yuz", ta_olu: "tac@bas halealtin@sirt*.8", ta_savasci: "skirmizi@sirt dik@bas", ta_rahipbasi: "halealtin@sirt*1.35 kitaplar@bel",
  /* Kraliyet Harabeleri */ ha_piyade: "ok@sirt zincir@omuz", ha_tazi: "zincir@boyun tasma@boyun", ha_okcu: "maske@yuz", ha_hayalet: "halekara@sirt", ha_katip: "kitaplar@bel maske@yuz", ha_sovalye: "omuzkafa@omuz geri@bas", ha_gargoyl: "kanat@sirt*1.25 geri@bas", ha_muhafiz: "smor@sirt dik@bas", ha_el: "omuzdiken@omuz ssiyah@sirt", ha_kral: "tackemik@bas*1.1 halekara@sirt*1.2",
  /* Karaçalık */ kc_goblin: "maske@yuz", kc_akrep: "kmor@karin*.7", kc_suru: "kaburga@sirt geri@bas*.8", kc_orumcek: "gozler@bas kmor@karin", kc_agac: "mantar@omuzlar", kc_cadi: "geyik@bas fener@sirt", kc_ana: "geyik@bas*1.5 mantar@omuzlar*1.2",
  /* Kırık Taç Havzası */ kt_er: "zincir@omuz ok@sirt", kt_tazi: "kaburga@sirt", kt_okcu: "kolye@omuz", kt_yagmaci: "omuzkafa@omuz", kt_muhafiz: "ciftkilic@sirt", kt_sancak: "ssiyah@sirt geri@bas", kt_golem: "sutun@burc yosun@omuz", kt_parali: "balta@sirt kolye@omuz", kt_zulmet: "kanat@sirt dik@bas", kt_general: "tackemik@bas smor@sirt",
  /* Kanlı Vadi */ kv_tazi: "diken@sirt tasma@boyun", kv_akrep: "kkizil@karin*.8", kv_savasci: "omuzkafa@omuz skirmizi@sirt", kv_minotor: "zincir@omuz", kv_buyucu: "maske@yuz bantbuyu@bel*.7", kv_sampiyon: "omuzdiken@omuz tac@bas*1.2", kv_golem: "kkizil@omuzlar", kv_orumcek: "yumurta@karin gozler@bas", kv_sovalye: "dik@bas ciftkilic@sirt", kv_gorath: "omuzkafa@omuz halekara@sirt*1.1",
  /* Lanetli Orman */ lo_kurt: "geyik@bas*.9 yosun@sirt*.9", lo_pars: "gozler@bas", lo_bocek: "mantar@karin", lo_avci: "yaprak@omuz", lo_cicek: "kmor@sirt*.7", lo_avcibasi: "geyik@bas post@omuz", lo_agac: "fener@sirt yosun@omuz", lo_cadi: "geri@bas kitaplar@bel", lo_golge: "halekara@sirt bantbuyu@bel*.8", lo_velzhar: "geyik@bas*1.6 kmor@omuzlar*1.3",
  /* Kızıl Çoraklık */ kz_tazi: "lav@sirt lav@sagri*.8", kz_muhafiz: "omuzdiken@omuz skirmizi@sirt", kz_akrep: "lav@karin", kz_rahip: "halekara@sirt maskealtin@yuz", kz_okcu: "kkizil@omuzlar*.8", kz_cellat: "maske@yuz*1.1 balta@sirt", kz_golem: "lav@omuzlar", kz_olu: "lav@omuzlar", kz_komutan: "dik@bas halealtin@sirt", kz_surtal: "lav@omuzlar*1.3 dik@bas*1.3",
  /* Ejderha Tahtı */ et_muhafiz: "omuzdiken@omuz", et_okcu: "kanat@sirt*.75", et_sovalye: "geri@bas smor@sirt", et_rahip: "bantbuyu@bel*.75 halekara@sirt*.8", et_savasci: "ciftkilic@sirt", et_obsidyen: "kmor@omuzlar", et_taht: "kanat@sirt dik@bas", et_general: "ssiyah@sirt omuzkafa@omuz", et_kul: "kkizil@sirt kkizil@sagri*.8",
  /* Sisli Sınır */ ss_kurt: "maske@yuz", ss_bocek: "yosun@karin", ss_kacak: "fener@sirt", ss_hayalet: "zincir@omuz", ss_orumcek: "kmavi@karin", ss_yuzbasi: "ssiyah@sirt ok@omuz", ss_agac: "kolye@omuz*.8", ss_trol: "geri@bas*1.2 kolye@omuz", ss_cadi: "geri@bas bantbuyu@bel*.7", ss_nerath: "tackemik@bas*1.05",
  /* Kayıp Krallık */ kk_yengec: "deniz@sirt", kk_asker: "deniz@omuzlar", kk_tazi: "tasma@boyun tac@bas*1.1", kk_hayalet: "tac@bas", kk_okcu: "smavi@sirt deniz@omuzlar*.7", kk_sovalye: "smavi@sirt:0,0,-16 smor@sirt:0,0,16", kk_golem: "sutun@burc yosun@omuz", kk_sarmasik: "deniz@sirt*.7", kk_golge: "tac@bas*1.1 halekara@sirt",
  /* Ejderha Vadisi */ ev_kertenkele: "diken@sirt", ev_akrep: "kaya@karin*.7", ev_avci: "omuzkafa@omuz kolye@omuz", ev_pars: "ok@sirt", ev_ana: "yumurta@sirt*1.1 dik@bas", ev_golem: "kaburga@gogus:90,0,0 geri@bas", ev_rahip: "tackemik@bas fener@sirt", ev_muhafiz: "ssiyah@sirt balta@sirt", yy_bork: "lav@sirt*.9 lav@sagri*.7",
  /* Kadim Tapınak */ km_akrep: "maskealtin@bas*.9", km_mumya: "zincir@omuz", km_bocek: "gunesdisk@karin*.45", km_cakal: "tac@bas*1.1 tasma@boyun", km_okcu: "halealtin@sirt*.85", km_golem: "gunesdisk@sirt*1.1", km_buyucu: "tac@bas bantbuyu@bel*.75", km_aslan: "maskealtin@yuz*1.35 plaka@sirt*1.1", km_muhafiz: "halealtin@sirt omuzdiken@omuz",
  /* Mühür Yarığı */ my_tazi: "kmor@sirt kmor@sagri*.8", my_orumcek: "gozler@bas*1.2 kmor@karin", my_yanki: "bantbuyu@bel*.8", my_kirici: "halekara@sirt kmor@omuzlar*.8", my_muhafiz: "kmor@omuzlar smor@sirt", my_savasci: "kanat@sirt geri@bas", my_dev: "bantbuyu@gogus*.75 kmor@omuzlar", my_ana: "tackemik@bas kmor@omuzlar",
  /* Zindanlar: Kurt Mağarası, Kırık Kule */ kr_kurt: "buz@sirt*.8", kr_sirtlan: "kaburga@sirt", kr_ayi: "buz@sirt*1.1 ok@sagri", kr_gumusdis: "tackemik@bas*.95 buz@sirt buz@sagri*.8", ku_muhafiz: "kmavi@omuzlar*.7 smavi@sirt", ku_cirak: "kitaplar@bel", ku_ruh: "kitaplar@bel*1.1", ku_gargoyl: "kanat@sirt*1.2 dik@bas", ku_suret: "bantbuyu@bel*.8", ku_meldor: "kitaplar@bel*1.15 halealtin@sirt*1.2 tac@bas",
  /* Kadim Tapınak, Ejderha Kalbi Odası */ tp_nobetci: "balta@sirt maskealtin@yuz", tp_akrep: "gunesdisk@karin*.45", tp_rahip: "gunesdisk@sirt*.6", tp_aslan: "kaya@sirt*.8 plaka@sirt", tp_sfenks: "sfenksbas@kafa kanat@sirt*1.5 gunesdisk@sagri*.6", ka_muhafiz: "kkizil@omuzlar*.8 geri@bas", ka_golem: "kkizil@omuzlar*1.1", ka_eldrakh: "kkizil@sirt*1.1 kkizil@sagri*.9 tac@bas*.8",
  /* Örümcek Yuvası, Lanetli Mahzen, Ejderha Yuvası */ zn_avci: "yosun@karin", zn_tukuren: "mantar@karin", zn_muhafiz: "yumurta@karin kkizil@sirt*.5", mz_iskelet: "omuzdiken@omuz", mz_muhafiz: "zincir@omuz fener@sirt", mz_sovalye: "dik@bas smor@sirt", zn_bekci: "lav@omuzlar", zn_sovalye: "omuzkafa@omuz skirmizi@sirt",
  /* Karanlık Taht, Mühür Yarığı */ uc_golge: "kmor@omuzlar*.7", uc_avci: "geri@bas halekara@sirt*.8", uc_sovalye: "kanat@sirt*.9 geri@bas", mu_muhafiz: "halealtin@sirt kmor@omuzlar*.7", mu_yaratik: "kmor@sirt kmor@sagri*.7", mu_koruyucu: "kmor@omuzlar bantbuyu@gogus*.7",
  /* Akınlar */ ak_golge: "kmor@sirt*.9 kmor@sagri*.7", ak_pyrrax: "lav@sirt lav@sagri*.8 dik@bas*.7", ak_glasir: "buz@sirt*1.15 buz@sagri*.9 geri@bas*.7", ak_umbrael: "kmor@sirt*1.2 kmor@sagri tackemik@bas*.62", ak_muhafiz: "kmavi@omuzlar*.8 mazgal@burc", ak_kol: "yosun@omuz kmavi@omuzlar*1.1", ak_barhun: "agaccik@burc yosun@omuz kaya@sirt*1.2 koc@bas*1.2",
};

const DER = Math.PI / 180;
const coz = new Map();
const oku = (model, id) => {
  const k = model + "|" + id;
  if (coz.has(k)) return coz.get(k);
  const yerler = AILE[model] ?? INSAN, dz = DUZELT[model] ?? {}, l = [];
  for (const s of (SUS[id] ?? "").split(" ").filter(Boolean)) {
    const [, ad, yer, boy, don] = /^(\w+)@(\w+)(?:\*([\d.]+))?(?::([-\d.,]+))?$/.exec(s) ?? [];
    const [rx, ry, rz] = (don ?? "0,0,0").split(",").map(Number), z = dz[yer] ?? [0, 0, 1];
    for (const [kemik, x, y, zz, b, eg = 0] of yerler[yer] ?? []) {
      const m = new T.Matrix4().compose(new T.Vector3(x, y + z[0], zz + z[1]), new T.Quaternion().setFromEuler(new T.Euler((rx + eg) * DER, ry * DER, rz * DER)), new T.Vector3().setScalar(b * z[2] * (boy ? +boy : 1)));
      l.push({ ad: "sk_" + ad, kemik, m });
    }
  }
  coz.set(k, l);
  return l;
};
export const susTak = (o, model, id) => {
  const l = oku(model, id);
  if (!l.length) return null;
  let deri = null;
  o.traverse((x) => { if (x.isSkinnedMesh && !deri) deri = x; });
  if (!deri) return null;
  const { bones, boneInverses } = deri.skeleton, cikan = [];
  for (const { ad, kemik, m } of l) {
    const i = bones.findIndex((b) => b.name === kemik), parca = assets.models[ad]?.parts;
    if (i < 0 || !parca) continue;
    for (const p of parca) {
      const q = new T.Mesh(p.geometry, p.glow ? assets.material("Glow_neutral").$m : assets.material("Palette_neutral").$m);
      q.matrixAutoUpdate = false;
      q.matrix.multiplyMatrices(boneInverses[i], m);
      q.castShadow = !p.glow;
      q.receiveShadow = !p.glow;
      bones[i].add(q);
      cikan.push(q);
    }
  }
  return cikan;
};
/* Gövdenin dokusu inmeden parça takılmaz: havada boynuz kalmasın */
const dokusu = (ad) => { const k = "Insan/" + ad + "_r"; return !assets.urls[k] || !!R.texture(k, { flip: false }).image?.width; };
const sok = (v) => { for (const q of v.$sus ?? []) q.removeFromParent(); v.$sus = null; v.$susId = undefined; };
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const M = this.session.Data.Monsters.a, ben = this.session.SelfPos, uzak = E.GameSettings.Quality === 0 ? 20 : 42;
  this.$susT = (this.$susT ?? 0) + 1;
  for (const g of this.Views.a) {
    if (g.Snap.Kind !== 1) continue;
    const d = M[g.Snap.Def], id = d.Id.startsWith("nd_") ? d.Id.slice(3) : d.Id;
    if (!SUS[id]) continue;
    const v = this.Find(g.Snap.Id);
    if (!v || U.$dead(v)) continue;
    if (v.$susId !== id) {
      if (assets.models[d.Model]?.$yok || !assets.models.sk_dik || assets.models.sk_dik.$yok || !dokusu(d.Model)) continue;
      sok(v);
      v.$susId = id;
      v.$sus = susTak(v.gameObject.$o, d.Model, id);
      v.$susGor = true;
    }
    if (v.$sus && this.$susT % 12 === 0) {
      const gor = Math.hypot(g.Pos.X - ben.X, g.Pos.Z - ben.Z) < uzak;
      if (gor !== v.$susGor) { v.$susGor = gor; for (const q of v.$sus) q.visible = gor; }
    }
  }
});
yontem(E.WorldRenderer, "Park", (eski, v) => {
  if (!U.$dead(v) && v.$susId) sok(v);
  eski(v);
});
window.eldoria.$sus = { SUS, susTak, coz };
