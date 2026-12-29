// ELDORIA 3.1.0: büyük bölgelerin ve başkentlerin ortak motoru. Yükseklik ızgarası, çarpışma, yol bulma, zemin ağı.
//   Plan sayıları bolge_plan.js'te (gorsel/bolge_plan.py ve gorsel/kent_plan.py yazar). Koordinatlar yerin merkezine göre metre.
import { PLANLAR } from "./bolge_plan.js";
const { U, E, R } = window.eldoria;
const T = R.THREE;
const HN = 161, HUCRE = 8, NOKTA = 1; // yükseklik ızgarası; çarpışma hücresi (m); yol ızgarası (m)
export { PLANLAR };

const ac = (y) => {
  const s = atob(y.b), h = new Float32Array(s.length);
  for (let i = 0; i < h.length; i++) h[i] = y.a + y.k * s.charCodeAt(i);
  return h;
};
/** Çemberin ya da dönük kutunun (x,z) noktasına r payla değip değmediği */
const deger = (c, x, z, r) => {
  const i = x - c.X, s = z - c.Z, a = c.Bound + r;
  if (i * i + s * s >= a * a) return false;
  if (!c.Box) return true;
  const l = Math.abs(i * c.Cos - s * c.Sin) - c.HalfX, m = Math.abs(i * c.Sin + s * c.Cos) - c.HalfZ;
  return Math.max(l, 0) ** 2 + Math.max(m, 0) ** 2 < r * r;
};

export class Yer {
  /** id: bolge_plan'daki ad; x,z: dünyadaki merkez; sinir: (açı) => yarıçap ya da plandaki 48 değer */
  constructor(id, x, z, sinir) {
    this.id = id; this.x = x; this.z = z;
    this.plan = PLANLAR[id];
    this.yari = this.plan.yari;
    this.adim = (2 * this.yari) / (HN - 1);
    this.$sinir = sinir ?? null;
    this.enUzak = sinir ? this.plan.r + 4 : Math.max(...this.plan.sinir);
  }
  get h() { return (this.$h ??= ac(this.plan.yuk)); }
  /** O yöndeki yürünebilir yarıçap */
  kenar(x, z) {
    if (this.$sinir) return this.$sinir(x, z);
    const s = this.plan.sinir, t = ((Math.atan2(x, z) / 6.283185307 + 1) % 1) * 48, i = Math.floor(t), f = t - i;
    return s[i % 48] * (1 - f) + s[(i + 1) % 48] * f;
  }
  /** Izgaradaki yükseklik (zemin ağıyla aynı) */
  zemin(x, z) {
    const u = Math.max(0, Math.min(HN - 1.001, (x + this.yari) / this.adim)), v = Math.max(0, Math.min(HN - 1.001, (z + this.yari) / this.adim));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, h = this.h, k = j * HN + i;
    return a > b ? h[k] + (h[k + 1] - h[k]) * a + (h[k + HN + 1] - h[k + 1]) * b : h[k] + (h[k + HN + 1] - h[k + HN]) * a + (h[k + HN] - h[k]) * b;
  }
  /** Üstünde yürünen yükseklik: köprüde tabliye */
  yuk(x, z) {
    const y = this.zemin(x, z);
    for (const [, kx, kz, yaw, L, en, h] of this.plan.kopru ?? []) {
      const dx = x - kx, dz = z - kz;
      if (dx * dx + dz * dz > (L + 3) ** 2) continue;
      const a = (yaw * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), t = Math.abs(dx * s + dz * c), n = Math.abs(dx * c - dz * s);
      if (t < L + 1.6 && n < en + 0.5) return Math.max(y, h * (1 - (Math.max(0, t) / (L + 1.6)) ** 2) + 0.06);
    }
    return y;
  }
  /* ---------- Çarpışma ---------- */
  engelleriKur(zone) {
    const l = zone.colliders.a.filter((c) => Math.abs(c.X - this.x) < this.yari + 6 && Math.abs(c.Z - this.z) < this.yari + 6);
    for (const [x, z, r] of this.plan.engel ?? []) l.push({ X: x + this.x, Z: z + this.z, Radius: r, Bound: r, Box: false });
    const n = (this.$n = Math.ceil((2 * this.yari) / HUCRE) + 2), g = (this.$g = Array(n * n));
    const h = (v) => Math.max(0, Math.min(n - 1, Math.floor((v + this.yari) / HUCRE) + 1));
    for (const c of l) {
      const b = c.Bound + 1.8, x = c.X - this.x, z = c.Z - this.z;
      for (let j = h(z - b); j <= h(z + b); j++) for (let i = h(x - b); i <= h(x + b); i++) (g[j * n + i] ??= []).push(c);
    }
    this.$l = l;
    return l;
  }
  $hucre(x, z) {
    const n = this.$n, i = Math.floor((x + this.yari) / HUCRE) + 1, j = Math.floor((z + this.yari) / HUCRE) + 1;
    return i < 0 || j < 0 || i >= n || j >= n ? undefined : this.$g[j * n + i];
  }
  coz(zone, t, e) {
    if (!this.$g) this.engelleriKur(zone);
    t = t.$c();
    const tut = { get v() { return t; }, set v(x) { t = x; } };
    for (let i = 0; i < 3; i++) {
      let s = false;
      const l = this.$hucre(t.X - this.x, t.Z - this.z);
      if (l) for (const c of l) if (E.Zone.Push(c, tut, e)) s = true;
      if (!s) break;
    }
    const x = t.X - this.x, z = t.Z - this.z, u = Math.hypot(x, z), r = this.kenar(x, z);
    return u > r ? new E.Vec2().$ctor(this.x + (x * r) / u, this.z + (z * r) / u) : t;
  }
  /* ---------- Yol: ızgarada A*, sonra düz çizgilere indirilir ---------- */
  $yolKur(zone) {
    if (!this.$g) this.engelleriKur(zone);
    const n = (this.$yn = Math.round((2 * this.yari) / NOKTA) + 1), d = (this.$dolu = new Uint8Array(n * n)), e = 0.55, Y = this.yari;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * NOKTA - Y, z = j * NOKTA - Y, u = x * x + z * z; if (u > 6400 && u > (this.kenar(x, z) - 0.4) ** 2) d[j * n + i] = 1; }
    for (const c of this.$l) {
      const x = c.X - this.x + Y, z = c.Z - this.z + Y, b = c.Bound + e;
      for (let j = Math.max(0, Math.ceil(z - b)); j <= Math.min(n - 1, z + b); j++) for (let i = Math.max(0, Math.ceil(x - b)); i <= Math.min(n - 1, x + b); i++) if (deger(c, i - Y + this.x, j - Y + this.z, e)) d[j * n + i] = 1;
    }
    this.$mal = new Float32Array(n * n); this.$on = new Int32Array(n * n); this.$iz = new Int32Array(n * n); this.$tur = 0;
  }
  $bos(x, z) { // en yakın açık nokta
    const n = this.$yn, ci = Math.round(x + this.yari), cj = Math.round(z + this.yari);
    for (let r = 0; r < 9; r++) {
      let en = 1e9, s = -1;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        const a = ci + i, b = cj + j;
        if (a < 0 || b < 0 || a >= n || b >= n || this.$dolu[b * n + a]) continue;
        const u = (a - this.yari - x) ** 2 + (b - this.yari - z) ** 2;
        if (u < en) (en = u), (s = b * n + a);
      }
      if (s >= 0) return s;
    }
    return -1;
  }
  $gorur(a, b) { // ızgarada engelsiz doğru
    const n = this.$yn, x0 = a % n, y0 = (a / n) | 0, x1 = b % n, y1 = (b / n) | 0, k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let i = 1; i < k; i++) { const x = x0 + ((x1 - x0) * i) / k, y = y0 + ((y1 - y0) * i) / k; if (this.$dolu[Math.round(y) * n + Math.round(x)]) return false; }
    return true;
  }
  /** Dünya noktalarıyla: ara duraklar (Vec2 listesi) ya da null */
  yol(zone, a, b) {
    if (!this.$dolu) this.$yolKur(zone);
    const n = this.$yn, bas = this.$bos(a.X - this.x, a.Z - this.z);
    let son = this.$bos(b.X - this.x, b.Z - this.z), kiyi = false;
    if (bas < 0 || son < 0) return null;
    const { $dolu: D, $mal: M, $on: O, $iz: Z } = this, acik = ++this.$tur * 2, kapali = acik + 1, sx = son % n, sy = (son / n) | 0;
    const kalan = (k) => { const x = Math.abs((k % n) - sx), y = Math.abs(((k / n) | 0) - sy); return x > y ? x + 0.4142 * y : y + 0.4142 * x; };
    const K = [], N = [];
    const it = (k, d) => { let i = N.length; K.push(k); N.push(d); for (; i > 0; ) { const p = (i - 1) >> 1; if (K[p] <= k) break; (K[i] = K[p]), (N[i] = N[p]), (i = p); } (K[i] = k), (N[i] = d); };
    const cek = () => { const t = N[0], k = K.pop(), d = N.pop(), e = N.length; if (e) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= e) break; if (c + 1 < e && K[c + 1] < K[c]) c++; if (K[c] >= k) break; (K[i] = K[c]), (N[i] = N[c]), (i = c); } (K[i] = k), (N[i] = d); } return t; };
    (M[bas] = 0), (O[bas] = -1), (Z[bas] = acik), it(kalan(bas), bas);
    let bulundu = false;
    while (N.length) {
      const c = cek();
      if (Z[c] === kapali) continue;
      Z[c] = kapali;
      if (c === son) { bulundu = true; break; }
      const x = c % n, y = (c / n) | 0;
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
        if (!p && !q) continue;
        const X = x + p, Y = y + q;
        if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
        const k = Y * n + X;
        if (D[k] || Z[k] === kapali || (p && q && (D[y * n + X] || D[Y * n + x]))) continue;
        const m = M[c] + (p && q ? 1.4142 : 1);
        if (Z[k] === acik && m >= M[k] - 1e-4) continue;
        (M[k] = m), (O[k] = c), (Z[k] = acik), it(m + kalan(k) * 1.001, k);
      }
    }
    if (!bulundu) { // hedef iki eşyanın arasında kalmışsa dibine kadar gidilir
      let u = 17;
      for (let q = -4; q <= 4; q++) for (let p = -4; p <= 4; p++) { const X = sx + p, Y = sy + q, k = Y * n + X, d = p * p + q * q; if (X >= 0 && Y >= 0 && X < n && Y < n && Z[k] === kapali && d < u) (u = d), (son = k), (kiyi = true); }
      if (!kiyi) return null;
    }
    const l = [];
    for (let k = son; k >= 0; k = O[k]) l.push(k);
    l.reverse();
    const o = new U.List();
    for (let i = 0; i < l.length - 1; ) {
      let s = i + 1, ad = Math.min(l.length - 1, i + 60);
      for (; ad > s; ad -= ad - i > 16 ? 6 : 1) if (this.$gorur(l[i], l[ad])) { s = ad; break; }
      o.Add(new E.Vec2().$ctor((l[s] % n) - this.yari + this.x, ((l[s] / n) | 0) - this.yari + this.z));
      i = s;
    }
    const v = zone.Resolve(b, 0.42);
    if (o.Count === 0 || (!kiyi && E.Vec2.Distance(o.a[o.Count - 1], v) > 0.6)) o.Add(v);
    return o;
  }
  /* ---------- Zemin ağı ---------- */
  /** dis(x,z): yürünen yerin dışında eklenen yükseklik (sırtlar) */
  ag(malzeme, dis) {
    const n = HN, P = new Float32Array(n * n * 3), UV = new Float32Array(n * n * 2), I = new Uint32Array((n - 1) * (n - 1) * 6);
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
      const x = i * this.adim - this.yari, z = j * this.adim - this.yari;
      P[k * 3] = -(x + this.x); P[k * 3 + 1] = this.h[k] + (dis ? dis(x, z) : 0); P[k * 3 + 2] = z + this.z;
      UV[k * 2] = i / (n - 1); UV[k * 2 + 1] = j / (n - 1);
    }
    for (let j = 0, t = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I.set([a, a + 1, a + n + 1, a, a + n + 1, a + n], t); t += 6; }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(P, 3));
    g.setAttribute("uv", new T.BufferAttribute(UV, 2));
    g.setIndex(new T.BufferAttribute(I, 1));
    g.computeVertexNormals();
    const m = new T.Mesh(g, malzeme);
    m.receiveShadow = true;
    R.scene.add(m);
    return m;
  }
}
