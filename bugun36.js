// ELDORIA 3.6.0: Rehber'in "Bugün" listesine yeni sistemlerin satırları, bunların sohbet konuları ve cevapları.
import { oyun } from "./yenilikler.js";
import { simdi, sureYaz } from "./yasam.js";
import { BUGUN } from "./bugun.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { hazirSay, haftaBiten } from "./gorev_pano.js";
import { sz, sezon, sezonHazir, GUNLUK } from "./sezon.js";
import { CANLI, isDurum } from "./istila.js";
import { ykDurum } from "./yanki.js";
import { YANKI } from "./yanki_metin.js";
import { kn } from "./ev.js";
const gunNo = () => Math.floor((simdi() + 10800) / 86400);

BUGUN.push(
  (c) => { if (c.Level < 5) return null; const n = hazirSay(c), h = haftaBiten(c); return ["pano", "Görev Panosu", n ? `${n} ödül seni bekliyor` : `Bu hafta ${h}/6 görev`, !n && h >= 6, "gorevpano"]; },
  (c) => { if (c.Level < 5) return null; const s = sz(c), p = s.g[0] === gunNo() ? Math.floor(s.g[1]) : 0, n = sezonHazir(c); return ["sezon", sezon()[0], n ? `${n} sezon ödülü seni bekliyor` : `Bugün ${p}/${GUNLUK} sezon puanı`, !n && p >= GUNLUK, "sezon"]; },
  ...CANLI.slice(0, 2).map((o, i) => (c) => { const d = isDurum(c, i); return d && (d.z.acik || d.bitti) && [o.ikon, o.ad, d.bitti ? "Bunu bitirdin" : `${d.d.ad} · açık, ${sureYaz(d.z.kalan)}`, d.bitti, () => oyun().$istilayaGit(i)]; }),
  (c) => { const o = ykDurum(c); return o && ["hikaye", "Kalbin Yankısı", o.bitti ? `Dinledin · ${sureYaz(o.z.kalan)} sonra yenisi` : `${YANKI[o.i][0]} · ${o.d.ad}`, o.bitti, () => oyun().$yankiyaGit()]; },
  (c) => { const k = kn(c); if (!k) return null; const n = (k.r ?? 0) - simdi(); return ["ev", "Evinde dinlen", n > 0 ? `${sureYaz(n)} sonra yeniden` : "Bir saat deneyim +%8", n > 0, "ev"]; },
);

/* ---------- Sohbet ---------- */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Ocağa yürüyorlar, gelen var mı?", sec(["İki dakika, yoldayım", "Geçen sefer üç yıldızla bitirdik", "Reisi önce indirin, ocağı o söndürüyor"])],
  () => ["Sınır savunmasında ocağın dibinden ayrılmayın", sec(["Ben hep kovalarken kaçırıyorum", "Komutan son dalgada, ona sakla"])],
  () => ["Dün gece Yeşilova tarafında davul sesi duydum", sec(["Yankıdır o, git dinle", "Ben de fırın kokusu almıştım, baca yoktu", "Üç günde bir yenisi uyanıyor"])],
  () => ["Evime çeşme koydum, bütün gün başında oturuyorum", sec(["Misafir kabul ediyor musun?", "Ben kitaplık aldım, okuyan yok", "Kiraz ağacının altına bank koy, tamamdır"])],
  () => ["Sezon kostümüne üç basamak kaldı", sec(["Akına gir, kırk puan veriyor", "Ben günlük tavanı hep dolduruyorum", "Yakışır"])],
  () => ["Kalbi geri mi verdiniz, iki tahta mı?", sec(["İnsanlara verdim, pişman değilim", "Ben sahibine verdim, rüzgâr üç gün sustu", "Hâlâ karar veremedim"])],
  () => ["Haftalık panoda ne kaldı?", sec(["Bir tek zindanlar", "Sandığı açtım bile", "Krallık görevlerini unutma, itibar oradan"])],
  () => ["Koleksiyonda tek parça eksik", sec(["Hangisi?", "Benim de Derin Sular'da biri eksik", "Son parça hep en geç düşer"])],
);
CEVAP.unshift(
  [/istila|ocak|savunma/, () => ["Yaratık istilası kırk dakikada bir, sınır savunması iki saatte bir. Yeri Menü'nün Saatler bölümünde yazar", "Ocağa varan onu söndürür, önce ona yakın olanı indir"]],
  [/sezon/, () => [`Bu sezonun adı ${sezon()[0]}. Oynadıkça puan geliyor, yirminci basamakta kostümü var`]],
  [/pano|haftalık görev|itibar/, () => ["Görev Panosu Menü'nün Dünya bölümünde. Krallık görevleri itibar kazandırır, itibar da küçük bir güç verir"]],
  [/\bev(im|in|e|de|i)?\b|mobilya|çeşme|konak/, () => ["İlk evini 20. seviyede alabilirsin, Menü'de Evim'e bak", "Evde dinlenince bir saat fazla deneyim geliyor"]],
  [/arkadaş|mesaj|engelle|şikayet|şikâyet/, () => ["Sohbette birinin adına dokun, profilinden arkadaş ekler ya da engellersin"]],
  [/koleksiyon/, () => ["Bir kez elde ettiğin eşya koleksiyona yazılır, harcasan da silinmez. Yarısı dolunca gücü başlar"]],
  [/yankı|yanki|kalbin sesi/, () => ["Kalbin Yankısı üç günde bir uyanır. Yanına gidip dinle, peşine düşen yaratığı durdur"]],
  [/grup ara|parti|grup bul/, () => ["Grup penceresinde Grup Bul var, seviyene uygun olanları gösterir"]],
);
