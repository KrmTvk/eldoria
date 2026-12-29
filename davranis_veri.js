// ELDORIA 3.4.0: her yaratığın dövüşü. Yetenekler ve vuruşlar; Yaratık Kitabı da buradan okur.
//   "yetenek.öge:değer …|vuruşlar" · öge: kor buz zehir golge kan ruh altin toprak ok
/* Yaratık Kitabı'nda okunan kısa sözler */
export const YETENEK_YAZI = {
  atla: "Üstüne sıçrar", suru: "Canı azalınca sürüsünü çağırır", vurkac: "Vurup geri kaçar", hamle: "Uzaktan hızla üstüne koşar", ag: "Ağ atıp yavaşlatır",
  gom: "Toprağa girip altından çıkar", iyi: "Yaralı yoldaşını iyileştirir", yavru: "Yanına yardımcı çağırır", gerisic: "Yaklaşınca geri sıçrar", kudur: "Canı azalınca kudurur",
  emer: "Vurdukça can emer", isinla: "Bir anda arkana geçer", kaya: "Kaya fırlatır", yer: "Yeri boydan boya yarar", carp: "Yere çarpıp sersemletir", diken: "Dikenlenir, vuranı yaralar",
  kabuk: "Kabuğuna çekilir, az hasar alır", sancak: "Yanındakileri coşturur", tuzak: "Yere tuzak bırakır", seri: "Art arda üç atış yapar", kasirga: "Silahını çevirerek üstüne yürür",
  bol: "Canı azalınca ikiye bölünür", cek: "Seni kendine çeker", kalkan: "Kalkanını kaldırıp karşılık verir", lanet: "Lanetler, canın azar azar gider", dondur: "Ayağını yere dondurur",
  "tukur.zehir": "Zehir püskürtür", "tukur.buz": "Buz püskürtür", "tukur.kor": "Kor püskürtür", "tukur.golge": "Gölge püskürtür",
  "soluk.kor": "Ateş üfler", "soluk.buz": "Buz üfler", "soluk.golge": "Gölge ışını yollar", "soluk.kum": "Kum fırtınası üfler", "soluk.simsek": "Şimşek üfler",
  "patlar.zehir": "Ölünce zehir saçar", "patlar.kor": "Ölünce alev alır", "patlar.toprak": "Ölünce parçalanıp savrulur", "patlar.altin": "Ölünce ışıkla patlar", "patlar.golge": "Ölünce karanlık saçar", "patlar.buz": "Ölünce buz saçar",
  "halka.kor": "Çevresine alev halkası açar", "halka.buz": "Çevresine buz halkası açar", "halka.zehir": "Çevresine zehir halkası açar", "halka.golge": "Çevresine gölge halkası açar", "halka.altin": "Çevresine ışık halkası açar", "halka.toprak": "Çevresinde yeri oynatır", "halka.simsek": "Çevresine şimşek halkası açar",
  "yagmur.ok": "Ok yağdırır", "yagmur.buz": "Buz yağdırır", "yagmur.kor": "Ateş yağdırır", "yagmur.golge": "Gölge yağdırır", "yagmur.altin": "Işık yağdırır", "yagmur.kan": "Kan yağdırır", "yagmur.toprak": "Taş yağdırır", "yagmur.simsek": "Şimşek yağdırır",
  "iz.kor": "Bastığı yeri yakar", "iz.zehir": "Ardında zehir bırakır",
};
export const KIM = {
  /* Yeşilova */
  bz_kurt: "atla suru|agh", bz_domuz: "kudur|agd", bz_haydut: "tuzak vurkac|abe", bz_orumcek: "ag|abc", bz_okcu: "gerisic|abd", bz_suru: "suru atla kudur|gch", bz_ayi: "carp kudur|afc", bz_muhafiz: "kasirga|abd", bz_reis: "sancak hamle tuzak|aeh", bz_han: "kaya yer carp|agh",
  /* Kuzey Geçidi */
  ay_kurt: "tukur.buz suru|ghe", ay_sirtlan: "emer vurkac|abd", ay_nobetci: "seri|bcd", ay_orumcek: "ag kabuk|bce", ay_muhafiz: "kabuk carp|bcg", ay_bey: "sancak kasirga hamle|bfh", ay_dev: "kaya carp|bcf", ay_bekci: "halka.buz|agd", ay_han: "hamle kalkan yer|ceg", ay_kral: "yer yagmur.toprak kabuk carp|chf",
  /* Gümüşhisar */
  gm_akrep: "ag diken|ade", gm_tazi: "hamle kabuk|gbe", gm_iskelet: "kalkan|acd", gm_hortlak: "emer lanet|bdg", gm_okcu: "seri yagmur.ok|acd", gm_kule: "kalkan sancak yer|adg", gm_muhafiz: "kalkan carp|bce", gm_golem: "halka.altin kabuk|bfh", gm_sovalye: "hamle kasirga kudur|dfh", gm_bey: "sancak yavru:gm_iskelet kasirga yer|abd",
  /* Ayaz Dağları */
  bu_kurt: "tukur.buz suru|ahd", bu_kaplan: "atla dondur|acf", bu_orumcek: "dondur ag|bcf", bu_saman: "iyi yagmur.buz|abg", bu_ana: "yavru:bu_orumcek halka.buz ag|abf", bu_dev: "carp kaya|acf", bu_yeti: "carp kudur|acf", bu_golem: "halka.buz kabuk|adh", bu_nobetci: "kalkan dondur hamle|bcg", bu_ejder: "soluk.buz yagmur.buz dondur halka.buz|abd",
  /* Taç Tapınağı */
  ta_akrep: "ag tukur.kor|acf", ta_muhafiz: "kalkan iyi|ade", ta_aslan: "atla sancak|abf", ta_rahip: "iyi halka.altin|abf", ta_okcu: "seri yagmur.kor|bdf", ta_bekci: "yer kabuk halka.altin|cgh", ta_golem: "patlar.altin carp|abf", ta_olu: "kudur kasirga|bdf", ta_savasci: "hamle kasirga sancak|cfh", ta_rahipbasi: "halka.altin yagmur.altin iyi lanet|bef",
  /* Harabe Krallık */
  ha_piyade: "kalkan lanet|ach", ha_tazi: "emer suru|bge", ha_okcu: "yagmur.golge gerisic|acf", ha_hayalet: "isinla bol|bch", ha_katip: "lanet tuzak|acf", ha_sovalye: "hamle emer|aeh", ha_gargoyl: "atla kabuk|dch", ha_muhafiz: "kalkan sancak yer|beg", ha_el: "cek kasirga lanet|abd", ha_kral: "yavru:ha_piyade lanet yer kasirga|abd",
  /* Karagöl */
  kc_kurt: "isinla|abh", kc_bocek: "patlar.zehir|abe", kc_goblin: "tuzak|bcg", kc_sarmasik: "cek|ace", kc_akrep: "tukur.zehir|abe", kc_suru: "suru isinla kudur|dgh", kc_orumcek: "ag patlar.zehir|abd", kc_agac: "cek iyi|abc", kc_cadi: "lanet yavru:kc_orumcek halka.golge|abf", kc_ana: "cek yavru:kc_sarmasik yer halka.zehir|acf",
  /* Kuzey Mezarlığı */
  kt_er: "kalkan|abe", kt_tazi: "atla emer|ace", kt_okcu: "yagmur.ok|abd", kt_yagmaci: "vurkac kudur|bdh", kt_muhafiz: "kalkan hamle|abg", kt_sancak: "sancak iyi yer|acg", kt_golem: "patlar.toprak kaya|cdg", kt_parali: "kasirga kudur|acd", kt_zulmet: "isinla kasirga lanet|cdf", kt_general: "sancak hamle kasirga yer|bfh",
  /* Kanlı Vadi */
  kv_tazi: "atla emer|bce", kv_akrep: "tukur.zehir gom|ace", kv_savasci: "kasirga|bde", kv_minotor: "hamle carp|abc", kv_buyucu: "lanet yagmur.kan|bcd", kv_sampiyon: "hamle kasirga kudur|acd", kv_golem: "emer carp|bde", kv_orumcek: "ag emer|bde", kv_sovalye: "emer kalkan yer|cdg", kv_gorath: "hamle yer kasirga emer|adf",
  /* Lanetli Orman */
  lo_kurt: "isinla suru|bdh", lo_pars: "isinla vurkac|bcd", lo_bocek: "patlar.zehir tukur.zehir|abf", lo_avci: "tuzak seri|acd", lo_cicek: "cek yavru:lo_bocek|acf", lo_avcibasi: "isinla tuzak kasirga|cef", lo_agac: "cek iyi|bcf", lo_cadi: "lanet iyi|bcd", lo_golge: "bol halka.golge isinla|bce", lo_velzhar: "cek yavru:lo_cicek yer halka.zehir|abf",
  /* Kızıl Çöl */
  kz_tazi: "soluk.kor atla|acd", kz_muhafiz: "kalkan iz.kor|bdh", kz_akrep: "gom iz.kor|bcf", kz_rahip: "yagmur.kor iyi|acd", kz_okcu: "gerisic yagmur.kor|bce", kz_cellat: "carp kasirga hamle|bcf", kz_golem: "patlar.kor iz.kor|bcf", kz_olu: "kudur patlar.kor|aef", kz_komutan: "sancak hamle yer|aeg", kz_surtal: "yer yagmur.kor iz.kor carp|cfh",
  /* Ejder Tahtı */
  et_yavru: "soluk.kor atla|abe", et_muhafiz: "kalkan soluk.kor|abe", et_okcu: "seri tuzak|bdf", et_sovalye: "hamle lanet|bch", et_rahip: "yagmur.kor iyi|bcd", et_savasci: "atla kasirga|bcd", et_obsidyen: "kabuk patlar.golge|afh", et_taht: "kalkan hamle kasirga|bdf", et_general: "sancak soluk.kor yer|adf", et_kul: "soluk.golge yagmur.kor yavru:et_yavru halka.golge|acd",
  /* Sis Bataklığı */
  ss_kurt: "isinla suru|ace", ss_bocek: "tukur.zehir patlar.zehir|bce", ss_kacak: "gerisic tuzak|acf", ss_hayalet: "bol|abf", ss_orumcek: "ag gom|bcd", ss_yuzbasi: "sancak kalkan hamle|adh", ss_agac: "cek diken|ace", ss_trol: "kaya kudur|bdf", ss_cadi: "lanet halka.zehir iyi|acf", ss_nerath: "|abf",
  /* Batık Saray */
  kk_yengec: "kabuk cek|abe", kk_asker: "kalkan lanet|bfg", kk_tazi: "suru isinla|bde", kk_hayalet: "emer isinla|abc", kk_okcu: "yagmur.buz|bcf", kk_sovalye: "kalkan kasirga sancak|abh", kk_golem: "halka.toprak kabuk|acg", kk_sarmasik: "cek tukur.zehir|bce", kk_golge: "bol lanet halka.golge|abd", bt_ana: "|abd",
  /* Ejder Vadisi */
  ev_yavru: "soluk.kor|abc", ev_kertenkele: "kabuk|abd", ev_akrep: "tukur.zehir gom|bcd", ev_avci: "tuzak gerisic|abf", ev_pars: "atla vurkac|ade", ev_ana: "yavru:ev_kertenkele soluk.kor diken|abd", ev_golem: "kaya patlar.toprak|acd", ev_rahip: "iyi yagmur.kor|cdf", ev_muhafiz: "hamle kasirga soluk.kor|acd", yy_bork: "|abd",
  /* Kum Mezarları */
  km_akrep: "gom tukur.zehir|abd", km_mumya: "lanet cek|abf", km_bocek: "patlar.zehir gom|acd", km_cakal: "suru atla|bcd", km_okcu: "seri gerisic|cdf", km_golem: "gom carp|abd", km_buyucu: "halka.altin isinla|bdf", km_aslan: "atla kudur yer|bce", km_muhafiz: "lanet bol cek|acd", km_zaruk: "|abd",
  /* Fırtına Yarığı */
  my_goz: "soluk.golge|abf", my_tazi: "isinla atla|abf", my_orumcek: "ag cek|aef", my_yanki: "bol yagmur.golge|bcf", my_kirici: "halka.golge isinla|acd", my_muhafiz: "kalkan yer|cdh", my_savasci: "hamle kasirga|abf", my_dev: "kaya cek halka.golge|bdf", my_ana: "yavru:my_orumcek ag yagmur.golge|acd", gk_ejder: "|abd",
  /* Kanlı Sınır */
  ks_sirtlan: "vurkac|abe", ks_firari: "kalkan|abc", ks_okcu: "gerisic|bcd", ks_yagmaci: "kasirga|acd", ks_hortlak: "lanet|bcd", ks_golem: "emer|abd", ks_avci: "tuzak isinla|bdh",
  /* Örümcek Yuvası (haftalık) */
  zn_yavru: "atla|ab", zn_avci: "ag gom|abc", zn_tukuren: "tukur.zehir|abe", zn_muhafiz: "carp yavru:zn_yavru|acd", zn_bingoz: "|abd",
  /* Lanetli Mahzen */
  mz_iskelet: "kalkan|abf", mz_muhafiz: "lanet|abd", mz_sovalye: "hamle carp|aeg", mz_vordak: "|abd",
  /* Ejderha Yuvası */
  zn_ejdercik: "soluk.kor|abc", zn_bekci: "halka.kor|acf", zn_sovalye: "atla kasirga|cef", zn_zifir: "|abd",
  /* Karanlık Taht */
  uc_golge: "isinla|abh", uc_avci: "seri|bdf", uc_sovalye: "kalkan emer|bfh", uc_yansi: "isinla|abd", uc_morvax: "|abd",
  /* Mühür Yarığı */
  mu_muhafiz: "yer|bfg", mu_yaratik: "atla patlar.golge|agh", mu_koruyucu: "halka.golge kaya|bcd", mu_azhur: "|abd",
  /* Akınlar */
  ak_yavru: "soluk.kor|abd", ak_golge: "isinla patlar.golge|abd", ak_pyrrax: "soluk.kor|abd", ak_glasir: "soluk.buz|abd", ak_umbrael: "soluk.golge|acd", ak_muhafiz: "carp kabuk|bfh", ak_kol: "kaya yer|bdh", ak_barhun: "yer|bfg", lb_harkon: "carp kaya yer|bdg",
};
/* Adı geçmeyenler (eski topraklar, derbeder elitler): iskeletine göre */
export const SOYDAN = { wolf: "atla suru|agh", tazi: "atla|abe", boar: "kudur|abg", spider: "ag|abd", akrep: "tukur.zehir|abe", bocek: "patlar.zehir|abf", guardian: "carp|agh", orc: "kasirga|abd", goblin: "vurkac|abe", skeleton: "kalkan|abd", captain: "hamle|abh", scout: "seri|abd", archer: "seri|abd", mage: "halka.golge|abf", shaman: "iyi|abf", shaman_k: "lanet|abf", kaplan: "atla vurkac|abd", aslan: "atla|abf", golge_parsi: "isinla|abd", mumya: "lanet|abd", kertenkele: "kabuk|abd", goz: "soluk.golge|abf", dragon: "|abd" };
