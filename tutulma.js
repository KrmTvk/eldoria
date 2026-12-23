// ELDORIA 1.18.0: Kara Güneş'in göğü: hiç bitmeyen tutulma.
import { yontem, oyun } from "./yenilikler.js";
import { diyar } from "./diyar.js";
const { E, U, R } = window.eldoria;
const T = R.THREE;
let m = null;
const kur = () => {
  m = new T.Mesh(new T.SphereGeometry(780, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uT: { value: 0 }, uSis: { value: new T.Color() }, uYon: { value: new T.Vector3(-0.27, 0.155, 0.95).normalize() } },
    vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
    fragmentShader: `varying vec3 vD; uniform float uT; uniform vec3 uSis, uYon;
float h( vec2 p ){ return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float n( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1., 0. ) ), f.x ), mix( h( i + vec2( 0., 1. ) ), h( i + 1. ), f.x ), f.y ); }
void main(){
  vec3 d = normalize( vD ), yan = normalize( cross( vec3( 0., 1., 0. ), uYon ) ), ust = cross( uYon, yan );
  float y = clamp( d.y, 0., 1. ), on = dot( d, uYon ), R = .088;
  vec2 q = vec2( dot( d, yan ), dot( d, ust ) );
  float r = on > 0. ? length( q ) : 2., a = atan( q.y, q.x );
  vec3 c = mix( vec3( .30, .115, .075 ), vec3( .105, .040, .062 ), smoothstep( .0, .20, y ) );
  c = mix( c, vec3( .016, .011, .026 ), smoothstep( .12, .75, y ) );
  c += vec3( .60, .20, .07 ) * exp( - r * 4.8 ) * .62;
  /* tutulmanın altından yanan bulut şeritleri */
  vec2 b = d.xz / ( y + .16 ) * 1.15 + vec2( uT * .004, uT * .0016 );
  float bu = n( b * 1.7 ) * .55 + n( b * 4.1 + 7. ) * .3 + n( b * 9.3 + 3. ) * .15;
  bu = smoothstep( .44, .82, bu ) * smoothstep( .0, .10, y );
  c = mix( c, vec3( .055, .024, .034 ) + vec3( .85, .32, .12 ) * exp( - r * 5.2 ) * .55, bu * .72 );
  /* yıldızlar */
  vec3 g = d * 105., k = floor( g ); float z = fract( sin( dot( k, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
  c += vec3( 1., .82, .66 ) * step( .984, z ) * smoothstep( .26, 0., length( fract( g ) - .5 ) ) * smoothstep( .1, .35, y ) * ( 1. - bu ) * .7;
  /* tutulma: taç, hale, kara yuvarlak */
  float e = max( r - R, 0. ), isin = .55 + .7 * n( vec2( a * 3.1 + 9., uT * .06 ) ) * n( vec2( a * 9.2, 4. + uT * .1 ) ) + .25 * n( vec2( a * 25., uT * .18 ) );
  float tac = exp( - e * 40. ) * 1.15 + exp( - e * 12. ) * .62 * isin;
  c += mix( vec3( 1., .42, .13 ), vec3( 1., .88, .68 ), exp( - e * 30. ) ) * tac;
  c += vec3( 1., .95, .84 ) * smoothstep( .0065, 0., abs( r - R ) ) * ( .55 + .9 * smoothstep( .1, 1., cos( a - .9 ) ) );
  c = mix( c, vec3( .010, .007, .012 ), smoothstep( R + .0012, R - .0022, r ) );
  c = mix( c, uSis, smoothstep( .07, -.02, d.y ) * .85 );
  gl_FragColor = vec4( c, 1. ); }`,
  }));
  m.renderOrder = -9;
  m.frustumCulled = false;
  R.scene.add(m);
};
yontem(E.Atmosphere, "Tick", function (eski, yer, ...a) {
  eski(yer, ...a);
  if (!oyun()?.Session?.InWorld || !diyar(yer)?.tutulma) return void (m && (m.visible = false));
  if (!m) kur();
  m.visible = true;
  const u = m.material.uniforms, f = U.RenderSettings.fogColor;
  u.uT.value = U.Time.time % 5000;
  u.uSis.value.setRGB(f.r, f.g, f.b);
});
R.hooks.push(() => m?.visible && m.position.copy(R.camera.position));
