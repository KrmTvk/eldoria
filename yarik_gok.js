// ELDORIA 2.0.0: Mühür Yarığı'nın göğü. Bulutların arasında açılmış mor yarık, çevresinde dönen mühür parçaları.
import { oyun, yontem } from "./yenilikler.js";
import { diyar } from "./diyar.js";
const { E, U, R } = window.eldoria;
const T = R.THREE;
let m = null, g = null;
const YON = new T.Vector3(0.1, 0.4, 1).normalize(); // kamptan bakınca Azhur'un meydanının üstünde
const kur = () => {
  m = new T.Mesh(new T.SphereGeometry(780, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uT: { value: 0 }, uSis: { value: new T.Color() }, uYon: { value: YON } },
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
    fragmentShader: `varying vec3 vD; uniform float uT; uniform vec3 uSis, uYon;
float h( vec2 p ){ return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float n( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1., 0. ) ), f.x ), mix( h( i + vec2( 0., 1. ) ), h( i + 1. ), f.x ), f.y ); }
float fb( vec2 p ){ return n( p ) * .5 + n( p * 2.1 + 3.7 ) * .28 + n( p * 4.3 + 9.1 ) * .15 + n( p * 9.1 + 1.3 ) * .07; }
float orta( float y ){ return ( n( vec2( y * 5.2, 1.7 ) ) - .5 ) * .20 + ( n( vec2( y * 15., 8.2 ) ) - .5 ) * .055 + ( n( vec2( y * 41., 3.1 ) ) - .5 ) * .016; }
void main(){
  vec3 d = normalize( vD ), yan = normalize( cross( vec3( 0., 1., 0. ), uYon ) ), ust = cross( uYon, yan );
  float y = clamp( d.y, 0., 1. ), on = dot( d, uYon );
  vec2 q = on > 0. ? vec2( dot( d, yan ), dot( d, ust ) ) / max( on, .2 ) : vec2( 9. );
  float r = length( q * vec2( 1., .55 ) );
  vec3 c = mix( vec3( .20, .13, .36 ), vec3( .070, .045, .165 ), smoothstep( .0, .28, y ) );
  c = mix( c, vec3( .018, .012, .050 ), smoothstep( .2, .85, y ) );
  /* yarığa doğru çekilen bulutsu */
  float ac = atan( q.y, q.x ) * .5, wo = smoothstep( .04, .42, on ); vec2 b = vec2( ac * 2.6 + r * 1.6 - uT * .006, r * 3.2 + uT * .012 ), b2 = d.xz * 3.;
  float bu = mix( smoothstep( .36, .80, fb( b2 * 1.5 ) ), smoothstep( .36, .80, fb( b * 1.5 ) ), wo ) * smoothstep( .0, .12, y );
  c += mix( vec3( .20, .07, .42 ), vec3( .06, .16, .46 ), mix( n( b2 * .8 + 4. ), n( b * .8 + 4. ), wo ) ) * bu * ( .35 + 1.1 * exp( - r * 2.1 ) );
  c += vec3( .42, .14, .80 ) * exp( - r * 3.1 ) * .55;
  /* yıldızlar */
  vec3 s = d * 110., k = floor( s ); float z = fract( sin( dot( k, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
  c += vec3( .86, .82, 1. ) * step( .982, z ) * smoothstep( .28, 0., length( fract( s ) - .5 ) ) * smoothstep( .05, .3, y ) * ( 1. - bu * .8 ) * .85;
  /* yarık: kırık kenarlı, içi akan ışık */
  float boy = smoothstep( -.42, -.16, q.y ) * ( 1. - smoothstep( .42, .92, q.y ) ), cx = orta( q.y ), gen = ( .012 + .078 * pow( boy, 1.5 ) * ( .62 + .38 * sin( q.y * 7.3 + 1.2 ) ) ) * step( .001, boy );
  float dx = abs( q.x - cx ) - gen * ( .84 + .5 * n( vec2( q.y * 23., 2. ) ) );
  float ic = smoothstep( .004, -.010, dx ) * boy, kenar = exp( - max( dx, 0. ) * 17. ) * boy, ince = exp( - abs( dx ) * 150. ) * boy;
  float ak = fb( vec2( q.x * 14. + 2., q.y * 5. - uT * .16 ) ), nab = .86 + .14 * sin( uT * .9 );
  c += vec3( .62, .20, 1. ) * kenar * .95 * nab;
  c = mix( c, mix( vec3( .26, .05, .62 ), vec3( .96, .74, 1. ), smoothstep( .28, .78, ak ) ) * ( 1.05 + .3 * nab ), ic );
  c += vec3( 1., .82, 1. ) * ince * .9;
  /* dallanan ince çatlaklar */
  for( int i = 0; i < 5; i++ ){ float f = float( i ), yo = mod( f, 2. ) * 2. - 1., y0 = -.16 + f * .15, t = ( q.x - orta( y0 ) ) * yo; float ey = y0 + t * ( .55 - f * .22 ) + ( n( vec2( t * 21., f * 7. ) ) - .5 ) * .085; float bo = .26 + .10 * h( vec2( f, 3. ) );
    float u = smoothstep( .0, .03, t ) * ( 1. - smoothstep( bo * .5, bo, t ) ); c += vec3( .74, .36, 1. ) * ( exp( - abs( q.y - ey ) * 170. ) * 1.1 + exp( - abs( q.y - ey ) * 26. ) * .22 ) * u * nab; }
  c = mix( c, uSis, smoothstep( .09, -.02, d.y ) * .82 );
  gl_FragColor = vec4( c, 1. ); }`,
  }));
  m.renderOrder = -9;
  m.frustumCulled = false;
  R.scene.add(m);
  /* Yarığın çevresinde ağır ağır dönen mühür parçaları */
  g = new T.Group();
  const mal = new T.MeshStandardMaterial({ color: 0x6d6488, roughness: 0.72, metalness: 0.15, emissive: 0x2a1250, emissiveIntensity: 0.7, flatShading: true });
  for (let i = 0; i < 26; i++) {
    const q = new T.IcosahedronGeometry(1, 0), p = q.attributes.position, a = Math.sin(i * 91.7) * 43758.5, z = a - Math.floor(a);
    for (let j = 0; j < p.count; j++) { const t = 0.72 + 0.5 * Math.abs(Math.sin(p.getX(j) * 12.9 + p.getY(j) * 78.2 + p.getZ(j) * 37.7 + i)); p.setXYZ(j, p.getX(j) * t, p.getY(j) * t * 1.7, p.getZ(j) * t * 0.7); }
    q.computeVertexNormals();
    const o = new T.Mesh(q, mal), w = (i / 26) * 6.2832 + z, u = 34 + z * 46;
    o.position.set(Math.cos(w) * u, Math.sin(w) * u * 0.8, (z - 0.5) * 40);
    o.scale.setScalar(2 + z * 6);
    o.rotation.set(z * 6, w, z * 3);
    o.userData = { w, u, h: 0.02 + 0.03 * z, d: 0.1 + z * 0.3 };
    o.frustumCulled = false;
    g.add(o);
  }
  R.scene.add(g);
};
yontem(E.Atmosphere, "Tick", function (eski, yer, ...a) {
  eski(yer, ...a);
  if (!oyun()?.Session?.InWorld || !diyar(yer)?.yarikGok) return void (m && (m.visible = g.visible = false));
  if (!m) kur();
  m.visible = true;
  g.visible = E.GameSettings.Quality > 0;
  const u = m.material.uniforms, f = U.RenderSettings.fogColor, t = (u.uT.value = U.Time.time % 5000);
  u.uSis.value.setRGB(f.r, f.g, f.b);
  if (g.visible) for (const o of g.children) { const k = o.userData, w = k.w + t * k.h; o.position.x = Math.cos(w) * k.u; o.position.y = Math.sin(w) * k.u * 0.8; o.rotation.y = w * 2; o.rotation.x += 0.0016 * k.d; }
});
R.hooks.push(() => {
  if (!m?.visible) return;
  m.position.copy(R.camera.position);
  g.position.copy(R.camera.position).addScaledVector(YON, 300);
  g.lookAt(R.camera.position);
});
