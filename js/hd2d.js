// The Battle Royale's 3D view: the island as a lit diorama under the game's own 2D sprites and effects.
//
// index.html loads this module with import() only while 3D VIEW is on (Settings), and draws the 2D view if it fails.
// The world is stretched by S = sqrt(2) up and north-south, so an orthographic camera tilted 45 degrees (3D CAMERA
// TOP-DOWN) puts ground and height on the screen exactly where the 2D renderer does, and effects, telegraphs,
// nameplates and the HUD, still drawn on the 2D canvas over this one, line up with everything in 3D. The tilted camera
// (the default) is a narrow perspective one on the same 45 degrees; the 2D layer is then drawn zoomed out and warped
// onto the ground by a CSS homography (render() returns it, and its inverse for the pointer), so it still lines up.
// Trees and buildings between you and the camera dither away around you (cutF), and since 1.96.0 around the four rivals or
// Pokemon nearest the middle of the screen too.
//
// What is 3D: the ground (the 2D renderer's own baked chunks), the sea sunk below the land with earth banks under the
// shore, every building (walls, a pitched roof, its sign), scenery and every trainer and Pokemon as lit sprite cards
// that cast real shadows and stand in the shade of trees, the airship, a sun with soft shadows, drifting cloud shade,
// bloom, tilt-shift blur and a colour grade.
//
// Ripped models replace the stand-ins: assets/models/models.json lists glTF files (tools/models/import_models.py
// converts The Models Resource's .dae and .obj files) and which buildings, scenery and airship they stand in for.
//
// Three.js (MIT) comes from a vendored bundle that tools/three_bundle.mjs builds from exactly the names imported here.
import {
  WebGLRenderer, Scene, OrthographicCamera, PerspectiveCamera, Color, Vector2, Vector3, Vector4, Matrix4,
  HemisphereLight, DirectionalLight, Mesh, Group, PlaneGeometry, BoxGeometry, RingGeometry,
  SphereGeometry, CylinderGeometry, BufferGeometry, BufferAttribute, Float32BufferAttribute,
  MeshLambertMaterial, MeshBasicMaterial, MeshDepthMaterial, Texture, CanvasTexture, DataTexture,
  RGBAFormat, UnsignedByteType, NearestFilter, SRGBColorSpace, RGBADepthPacking, DoubleSide,
  GreaterDepth, PCFShadowMap, Box3,
  EffectComposer, RenderPass, UnrealBloomPass, ShaderPass, OutputPass, GLTFLoader, mergeGeometries
} from '../assets/vendor/three/three.hd2d.min.js';

const S = Math.SQRT2, WD = 5; // the stretch, and how far (px) the sea sits below the land
// TILTED camera: a perspective one at the same 45 degrees, FOV degrees tall. Far ground shrinks to (1 - tan(FOV/2)) of the
// scale at the centre and near ground grows to 1/(1 + tan(FOV/2)), so the 2D layer is drawn zoomed out by TILT_K (it then
// covers all the ground on screen) and index.html warps it onto the ground with the CSS transform render() returns.
const FOV = 22, TANH = Math.tan(FOV * Math.PI / 360);
export const TILT_K = 1 - TANH;

export function create(G) {
  // G: the game's island helpers, from index.html (hdLoad)
  const TT = G.TT, CH = G.CH, CB = G.CB, NCH = G.NCH, TW = CB + 2;
  const canvas = document.createElement('canvas'); canvas.id = 'cv3';
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;image-rendering:pixelated';
  const R = new WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  R.setPixelRatio(1); R.outputColorSpace = SRGBColorSpace; R.shadowMap.enabled = true;
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, 1, 9000), pcam = new PerspectiveCamera(FOV, 1, 10, 20000);
  const U = { time: { value: 0 }, cut: { value: new Vector4() }, cutZ: { value: 1 }, cuts: { value: [new Vector4(), new Vector4(), new Vector4(), new Vector4()] }, wv: { value: null }, wvR: { value: new Vector4() }, gs: { value: [new Vector4(), new Vector4(), new Vector4(), new Vector4()] } }; // shared: the clock, where you are on screen (for the see-through cutout), and the ripples (index.html's reactive water: its pixels, and where they lie)
  let W = 0, H = 0, hi = !G.lowEnd, comp = null, passes = null, lost = false;
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (G.onLost) G.onLost(false); });
  canvas.addEventListener('webglcontextrestored', function () { lost = false; if (comp) { comp.dispose(); comp = null; } reset(); if (G.onLost) G.onLost(true); }); // (three re-uploads what it had; the chunks are built again)

  // ----- light: a warm late-morning sun from the south-west (shadows fall up and to the right), a sky/ground fill -----
  const hemi = new HemisphereLight(0xd8ecff, 0x7a7048, 1.55), sun = new DirectionalLight(0xfff0d8, 2.35);
  const sunDir = new Vector3(-0.62, 1.05, 0.62).normalize(); // toward the sun
  sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.8; sun.shadow.camera.near = 10; sun.shadow.camera.far = 6000;
  scene.add(hemi, sun, sun.target); scene.background = new Color('#2a5a9c');
  const setShadow = function () { const n = hi ? 2048 : 1024; if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } sun.shadow.radius = hi ? 2.5 : 1; R.shadowMap.type = PCFShadowMap; R.shadowMap.needsUpdate = true; };
  setShadow();

  // ----- shader pieces -----
  const CLOUD = 'float hdN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}\n' +
    'float hdCloud(vec2 w,float t){vec2 p=w*0.0016+vec2(t*0.006,t*0.0035);return smoothstep(0.52,0.78,hdN(p)*0.65+hdN(p*2.3)*0.35);}\n';
  // ground shocks (index.html's big hits): up to four rings (x, y, radius, strength px) running out through the ground, an ellipse 0.7 as tall as wide
  const GSF = 'uniform vec4 uGs[4];\n' +
    'vec3 hdGs(vec2 w){vec3 o=vec3(0.0);for(int i=0;i<4;i++){vec4 s=uGs[i];if(s.w<1.0)continue;float a=floor(s.w+0.5),f=min(1.0,s.w/3.0);' +
    'float e=length(vec2(w.x-s.x,(w.y-s.y)/0.7))-s.z,e2=length(vec2(w.x-s.x,(w.y+a-s.y)/0.7))-s.z;' +
    'if(abs(e2)<8.0){o.y+=a;o.z+=0.05*f;}else if(abs(e)<8.0)o.z-=0.4*f;}return o;}\n'; // (the ground lifted in a band, as the 2D view draws it: where to sample from, and the face of the ridge in shadow)
  const GSV = 'uniform vec4 uGs[4];\n' +
    'float hdGsLift(vec2 w){float h=0.0;for(int i=0;i<4;i++){vec4 s=uGs[i];if(s.w<=0.0)continue;vec2 q=vec2(w.x-s.x,(w.y-s.y)/0.7);h+=s.w*clamp((11.0-abs(length(q)-s.z))/3.0,0.0,1.0);}return h;}\n'; // (scenery hops as a ring passes its foot)
  const withWorld = function (sh) { // a world-position varying for the ground shaders
    sh.vertexShader = 'varying vec3 vHdW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvHdW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float uTime;\nvarying vec3 vHdW;\n' + CLOUD + sh.fragmentShader; sh.uniforms.uTime = U.time;
  };
  const landShader = function (sh) { withWorld(sh); sh.uniforms.uGs = U.gs; sh.uniforms.uChI = { value: 1 / CH }; // cloud shade drifting over the land, and the ground shocks
    sh.fragmentShader = 'uniform float uChI;\n' + GSF + sh.fragmentShader.replace('#include <map_fragment>', 'vec3 gso = hdGs(vec2(vHdW.x, vHdW.z * 0.70710678));\nvec4 sampledDiffuseColor = texture2D(map, vMapUv + gso.xy * uChI);\ndiffuseColor *= sampledDiffuseColor;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= (1.0 - 0.2 * hdCloud(vHdW.xz, uTime)) * (1.0 + gso.z);'); };
  const seaShader = function (sh) { withWorld(sh); sh.uniforms.uTx = { value: 1 / CB }; sh.uniforms.uWv = U.wv; sh.uniforms.uWvR = U.wvR;
    // the sea plane lies WD below the land, under the whole chunk; where the land is above it (alpha), it shows as the
    // earth bank under the land's south edge (the rest of it is hidden by the land), elsewhere as moving water
    sh.fragmentShader = 'uniform float uTx;\nuniform sampler2D uWv;\nuniform vec4 uWvR;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
      'vec4 tc = texture2D(map, vMapUv); vec3 col;',
      'if (tc.a > 0.5) {',
      '  float d = 3.0; if (texture2D(map, vMapUv + vec2(0.0, uTx)).a < 0.5) d = 1.0; else if (texture2D(map, vMapUv + vec2(0.0, 2.0 * uTx)).a < 0.5) d = 2.0;',
      '  col = tc.rgb * (0.34 + 0.13 * d) * vec3(1.0, 0.93, 0.86); if (d < 1.5) col *= 0.82;',
      '} else {',
      '  vec2 w = vHdW.xz; float t = uTime;',
      '  float r = sin(w.x * 0.07 + t * 1.1 + sin(w.y * 0.035 + t * 0.6) * 2.0) * sin(w.y * 0.09 - t * 0.8 + sin(w.x * 0.02) * 3.0);',
      '  col = tc.rgb * (1.0 + 0.07 * r);',
      '  float fo = step(0.82, tc.g) * step(0.82, tc.b); col = mix(col, tc.rgb * (0.75 + 0.35 * sin(t * 2.2 + w.x * 0.05 + w.y * 0.04)), fo);',
      '  vec2 c = floor(w / 3.0); float h = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5);',
      '  if (h > 0.9965 && fract(t * 0.45 + h * 31.0) < 0.12) col += vec3(0.9);',
      '  if (uWvR.z > 0.0) { vec2 q = (vec2(w.x, w.y * 0.70710678) - uWvR.xy) * uWvR.zw;', // the ripples and wakes, pixel for pixel as the 2D view draws them
      '    if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) { vec4 k = texture2D(uWv, q); col = mix(col, k.rgb * 1.15, min(1.0, k.a * 1.35)); } }', // (a little stronger than in 2D: the sun and the grade darken the sea)
      '}',
      'diffuseColor.rgb *= col;'].join('\n'));
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.16 * hdCloud(vHdW.xz, uTime);');
  };
  const swayV = function (sh) { // scenery leans in the wind, more at the top, and hops as a ground shock passes (swx: the card's middle, so the whole top leans one way, as in 2D: since 1.101.0)
    sh.vertexShader = 'attribute float sway;\nattribute float swx;\nuniform float uTime;\n' + GSV + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.x += sway * sin(uTime * 1.25 + swx * 0.031 + position.z * 0.017) + sway * 0.4 * sin(uTime * 2.7 + position.z * 0.05);\ntransformed.y += hdGsLift(vec2(swx, position.z * 0.70710678)) * 1.41421356;');
    sh.uniforms.uTime = U.time; sh.uniforms.uGs = U.gs;
  };
  const spriteShader = function (sh) { // per-card wash (hit flash, freeze, paralysis) and fade, from vertex attributes
    sh.vertexShader = 'attribute vec4 wash;\nattribute float fade;\nvarying vec4 vWash;\nvarying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWash = wash; vFade = fade;');
    sh.fragmentShader = 'varying vec4 vWash;\nvarying float vFade;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vFade;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vWash.rgb, vWash.a);\n#include <opaque_fragment>');
  };
  const cutF = function (sh) { // scenery and buildings in front of you, near you on screen, dither away so you can see yourself
    sh.uniforms.uCut = U.cut; sh.uniforms.uCutZ = U.cutZ; sh.uniforms.uCuts = U.cuts;
    sh.fragmentShader = 'uniform vec4 uCut;\nuniform float uCutZ;\nuniform vec4 uCuts[4];\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', [
      '#include <clipping_planes_fragment>',
      'if (uCut.w > 0.5 && gl_FragCoord.z < uCutZ) { vec2 cd = (gl_FragCoord.xy - uCut.xy) * vec2(1.0, 0.8); float cr = length(cd);',
      '  if (cr < uCut.z) { vec2 q = floor(gl_FragCoord.xy), h = floor(q * 0.5); float by = fract(dot(h, vec2(0.5, h.y * 0.75))) * 0.25 + fract(dot(q, vec2(0.5, q.y * 0.75)));',
      '    if (by < 0.8 * smoothstep(uCut.z, uCut.z * 0.5, cr)) discard; } }',
      'for (int i = 0; i < 4; i++) { vec4 c = uCuts[i]; if (c.w > 0.0 && gl_FragCoord.z < c.w) { vec2 cd = (gl_FragCoord.xy - c.xy) * vec2(1.0, 0.8); float cr = length(cd);', // (since 1.96.0) the same round rivals and Pokemon near the middle of the screen: (x, y, radius, their depth), w 0 for none
      '  if (cr < c.z) { vec2 q = floor(gl_FragCoord.xy), h = floor(q * 0.5); float by = fract(dot(h, vec2(0.5, h.y * 0.75))) * 0.25 + fract(dot(q, vec2(0.5, q.y * 0.75)));',
      '    if (by < 0.8 * smoothstep(c.z, c.z * 0.5, cr)) discard; } } }'].join('\n'));
  };
  const pix = function (t) { if (typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap) t.flipY = false; t.magFilter = NearestFilter; // (WebGL never flips an ImageBitmap)
   t.minFilter = NearestFilter; t.generateMipmaps = false; t.colorSpace = SRGBColorSpace; t.needsUpdate = true; return t; };

  // ----- the ground: one land plane and one sea plane per 512 px chunk, textured with the 2D renderer's baked chunk -----
  const plane = new PlaneGeometry(CH, CH * S); plane.rotateX(-Math.PI / 2);
  { const uv = plane.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); } // texture row 0 is the north edge
  const CHK = new Map(); let curM = null, atlasTex = null, atlasIm = null;
  const disposeObj = function (o) { o.traverse(function (m) { if (m.geometry && m.geometry !== plane && !m.geometry.hdKeep) m.geometry.dispose(); if (m.material) { const a = Array.isArray(m.material) ? m.material : [m.material]; a.forEach(function (q) { if (q.hdKeep) return; if (q.map && !q.map.hdKeep) q.map.dispose(); q.dispose(); }); } if (m.customDepthMaterial && !m.customDepthMaterial.hdKeep) m.customDepthMaterial.dispose(); }); };
  const dropChunk = function (key) { const C = CHK.get(key); if (!C) return; scene.remove(C.g); disposeObj(C.g); if (C.tex) C.tex.dispose(); CHK.delete(key); };
  const reset = function () { Array.from(CHK.keys()).forEach(dropChunk); };
  const stale = function () { CHK.forEach(function (C) { C.src = null; }); }; // (a model or the model list arrived: each chunk is built again as it is drawn, two a frame, and shown as it was until then; since 1.101.0, before which every chunk was dropped and the island blinked out once per model)

  const propMat = new MeshLambertMaterial({ alphaTest: 0.5, shadowSide: DoubleSide }); propMat.onBeforeCompile = function (sh) { swayV(sh); cutF(sh); }; propMat.hdKeep = true; // (cards cast from both faces)
  const propDepth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, alphaTest: 0.5 }); propDepth.onBeforeCompile = swayV; propDepth.hdKeep = true;
  const atlas = function () { const im = G.atlas(); if (im && im !== atlasIm) { atlasIm = im; atlasTex = pix(new Texture(im)); atlasTex.hdKeep = true; propMat.map = atlasTex; propDepth.map = atlasTex; propMat.needsUpdate = propDepth.needsUpdate = true; } return atlasTex; };

  function groundTex(ch) { // the baked chunk with the sea cut out of its alpha (kept as data so the sea colours survive)
    const g = ch.c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, CB, CB).data, out = new Uint8Array(d.length);
    out.set(d); for (let y = 0; y < CB; y++) for (let x = 0; x < CB; x++) if (ch.tb[(y + 1) * TW + x + 1] <= TT.SHAL) out[(y * CB + x) * 4 + 3] = 0;
    const t = new DataTexture(out, CB, CB, RGBAFormat, UnsignedByteType); return pix(t);
  }
  function buildChunk(M, key) {
    const ch = M.chunks[key]; if (!ch || !ch.tb) return null;
    const old = CHK.get(key); if (old && old.src === ch && (old.props || !atlas())) return old;
    if (old) dropChunk(key);
    const ci = key % NCH, cj = Math.floor(key / NCH), X0 = ci * CH, Y0 = cj * CH, g = new Group(), tex = groundTex(ch);
    const land = new Mesh(plane, new MeshLambertMaterial({ map: tex, alphaTest: 0.5 })); land.material.onBeforeCompile = landShader; land.receiveShadow = true;
    const sea = new Mesh(plane, new MeshLambertMaterial({ map: tex })); sea.material.onBeforeCompile = seaShader; sea.receiveShadow = true;
    land.position.set(X0 + CH / 2, 0, (Y0 + CH / 2) * S); sea.position.set(X0 + CH / 2, -WD * S, (Y0 + CH / 2) * S); land.material.map.hdKeep = true;
    g.add(land, sea);
    const C = { g: g, src: ch, tex: tex, props: false, key: key, used: 0 };
    const bin = M.bins[key] || [], cards = [];
    for (let i = 0; i < bin.length; i++) { const p = bin[i];
      if (p.k === 'bld') { if (p.gone) continue; const mdl = p.lmk || (p.fl || 1) > 1 ? null : modelFor('bld:' + p.kind, p); g.add(mdl ? placeModel(mdl, p) : building(p)); continue; } // (a town's landmark, or a house of two storeys, is built from its own 2D drawing) // (a fallen building: nothing stands there)
      const mdl = modelFor(p.k, p); if (mdl) { g.add(placeModel(mdl, p)); continue; }
      cards.push(p); }
    if (atlas()) { const m = propCards(cards); if (m) g.add(m); C.props = true; }
    scene.add(g); CHK.set(key, C); return C;
  }
  function propCards(list) { // the scenery as cards standing at their feet, merged into one mesh per chunk
    if (!list.length) return null; const im = atlasIm, iw = im.width, ih = im.height, n = list.length;
    const pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), uv = new Float32Array(n * 8), sw = new Float32Array(n * 4), sx = new Float32Array(n * 4), idx = new Uint32Array(n * 6);
    let k = 0;
    for (let i = 0; i < n; i++) { const p = list[i], q = G.ATL[p.k]; if (!q) continue;
      const s = p.s || (p.k.charAt(0) === 's' ? 2 : 1), w = q[2] * s, h = q[3] * s, sn = function (v) { return Math.round(v / 2) * 2; };
      const x0 = sn(p.x - w / 2), top = sn(p.y - h), yb = p.y - (top + h), zf = p.y * S, amp = p.tall ? 1.6 : (/bush|tuft|g\d/.test(p.k) ? 0.7 : 0);
      const P = [x0, yb, x0 + w, yb, x0 + w, yb + h, x0, yb + h], o = k * 12;
      for (let v = 0; v < 4; v++) { pos[o + v * 3] = P[v * 2]; pos[o + v * 3 + 1] = P[v * 2 + 1] * S; pos[o + v * 3 + 2] = zf; nor[o + v * 3 + 1] = 0.7071; nor[o + v * 3 + 2] = 0.7071; }
      const u0 = q[0] / iw, u1 = (q[0] + q[2]) / iw, fl = atlasTex.flipY, vt = fl ? 1 - q[1] / ih : q[1] / ih, vb = fl ? 1 - (q[1] + q[3]) / ih : (q[1] + q[3]) / ih, ou = k * 8;
      uv.set([u0, vb, u1, vb, u1, vt, u0, vt], ou); sw.set([0, 0, amp, amp], k * 4); sx.fill(p.x, k * 4, k * 4 + 4);
      const b = k * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], k * 6); k++; }
    if (!k) return null;
    const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos.subarray(0, k * 12), 3)); geo.setAttribute('normal', new BufferAttribute(nor.subarray(0, k * 12), 3));
    geo.setAttribute('uv', new BufferAttribute(uv.subarray(0, k * 8), 2)); geo.setAttribute('sway', new BufferAttribute(sw.subarray(0, k * 4), 1)); geo.setAttribute('swx', new BufferAttribute(sx.subarray(0, k * 4), 1)); geo.setIndex(new BufferAttribute(idx.subarray(0, k * 6), 1));
    geo.computeBoundingSphere(); const m = new Mesh(geo, propMat); m.customDepthMaterial = propDepth; m.castShadow = true; m.receiveShadow = true; return m;
  }

  // ----- buildings: walls (the 2D art's own front), a pitched roof with an overhang, the sign, a chimney -----
  const cutMat = function (m) { m.onBeforeCompile = cutF; m.hdKeep = true; return m; };
  const solid = {}; const colMat = function (c) { return solid[c] || (solid[c] = cutMat(new MeshLambertMaterial({ color: new Color(c) }))); };
  const bldTex = {};
  function crackPlane(p, pw, ph, x, y, z) { // a damaged building's cracks, on a see-through sheet pw wide and ph high centred on (x, y, z), just in front of its wall
    const cw = Math.max(16, Math.round(pw)), ch = Math.max(16, Math.round(ph / S)), cc = document.createElement('canvas'); cc.width = cw; cc.height = ch; const q = cc.getContext('2d');
    q.strokeStyle = 'rgba(28,20,14,' + (0.3 + p.stg * 0.14).toFixed(2) + ')'; q.lineWidth = 1.6;
    for (let k = 0; k < p.stg + 1; k++) { const sx = 6 + Math.abs((p.y * 7 + k * 41) % 53) / 53 * (cw - 12), sy = 2 + k * Math.max(2, (ch - 14) / 5); q.beginPath(); q.moveTo(sx, sy); q.lineTo(sx + 10 - k * 5, sy + 7); q.lineTo(sx - 4 + k * 3, sy + 13); q.stroke(); }
    const cm = new MeshLambertMaterial({ map: pix(new CanvasTexture(cc)), transparent: true, depthWrite: false }); cm.onBeforeCompile = cutF; // (made again with the chunk, and thrown away with it)
    const ck = new Mesh(new PlaneGeometry(pw, ph), cm); ck.position.set(x, y, z); return ck;
  }
  function building(p) {
    const b = G.bld(p), w = p.w, wh = b.wh, rd = b.rd, key = b.key || p.kind + p.w + 'x' + p.d + p.roof + (p.sign || ''), g = new Group();
    let T = bldTex[key];
    if (!T) { // the wall cropped out of the 2D drawing, and a roof drawn to match it
      const P = b.P, Bt = P + b.H, Wt = Bt - wh, wc = document.createElement('canvas'); wc.width = w; wc.height = wh + 2;
      wc.getContext('2d').drawImage(b.c, P, Wt - 2, w, wh + 2, 0, 0, w, wh + 2);
      const rc = document.createElement('canvas'), RH = 48; rc.width = w + 8; rc.height = RH; const q = rc.getContext('2d'), rD = G.mix(p.roof, -0.32), rL = G.mix(p.roof, 0.22);
      q.fillStyle = p.roof; q.fillRect(0, 0, rc.width, RH);
      for (let y = 3; y < RH; y += 6) { q.fillStyle = rD; q.fillRect(0, y, rc.width, 1); for (let x = (y / 6 & 1) * 5; x < rc.width; x += 10) q.fillRect(x, y - 5, 1, 5); }
      q.fillStyle = rL; q.fillRect(0, 0, rc.width, 3); q.fillStyle = rD; q.fillRect(0, RH - 3, rc.width, 3);
      if (p.kind === 'center') { const bx = rc.width / 2, by = RH * 0.5; q.fillStyle = '#2a2230'; q.beginPath(); q.arc(bx, by, 11, 0, 6.2832); q.fill(); q.fillStyle = '#f4f0ea'; q.beginPath(); q.arc(bx, by, 9, 0, 6.2832); q.fill(); q.fillStyle = '#e8453c'; q.beginPath(); q.arc(bx, by, 9, 3.1416, 6.2832); q.fill(); q.fillStyle = '#2a2230'; q.fillRect(bx - 9, by - 1, 18, 2); q.beginPath(); q.arc(bx, by, 3.5, 0, 6.2832); q.fill(); q.fillStyle = '#f4f0ea'; q.beginPath(); q.arc(bx, by, 2, 0, 6.2832); q.fill(); }
      if (p.kind === 'gym') { q.fillStyle = rL; for (let x = 6; x < rc.width - 8; x += 16) q.fillRect(x, 8, 8, 4); }
      let sc = null; if (p.kind === 'mart' || p.kind === 'gym' || p.sign) { sc = document.createElement('canvas'); sc.width = w; sc.height = 12; sc.getContext('2d').drawImage(b.c, P, Wt - 10, w, 12, 0, 0, w, 12); }
      const wt = pix(new CanvasTexture(wc)), rt = pix(new CanvasTexture(rc)); wt.hdKeep = rt.hdKeep = true;
      T = bldTex[key] = { wall: cutMat(new MeshLambertMaterial({ map: wt })), roof: cutMat(new MeshLambertMaterial({ map: rt })), sign: sc ? cutMat(new MeshLambertMaterial({ map: Object.assign(pix(new CanvasTexture(sc)), { hdKeep: true }), alphaTest: 0.5 })) : null, wallC: b.wall };
    }
    const side = colMat(G.mix(T.wallC, -0.12)), wallsH = (wh + 2) * S, dz = rd * S;
    const box = new Mesh(new BoxGeometry(w - 2, wallsH, dz), [side, side, side, side, T.wall, side]); // +x -x +y -y +z -z
    box.position.set(p.x, wallsH / 2, p.y * S - dz / 2); box.castShadow = box.receiveShadow = true; g.add(box);
    if (p.stg > 0) g.add(crackPlane(p, w - 2, wallsH, p.x, wallsH / 2, p.y * S + 0.3)); // cracks on the front wall, as the 2D views draw them (since 1.99.0: it had shown none until the building fell)
    // the roof: a ridge along x; front and back slopes hang 4 px over the walls
    const ov = b.flat ? 1 : 4, rh = b.flat ? 3 : p.sty === 'tower' ? rd * 1.1 : rd * 0.42, y0 = (wh - 4) * S, yR = (wh + rh) * S, zF = (p.y + ov) * S, zB = (p.y - rd - ov) * S, zR = (p.y - rd / 2) * S, xa = p.x - w / 2 - 3, xb = p.x + w / 2 + 3;
    const rp = new Float32Array([xa, y0, zF, xb, y0, zF, xb, yR, zR, xa, yR, zR, xb, y0, zB, xa, y0, zB, xa, yR, zR, xb, yR, zR]);
    const ruv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]);
    const rg = new BufferGeometry(); rg.setAttribute('position', new BufferAttribute(rp, 3)); rg.setAttribute('uv', new BufferAttribute(ruv, 2)); rg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); rg.computeVertexNormals();
    const roof = new Mesh(rg, T.roof); roof.castShadow = roof.receiveShadow = true; g.add(roof);
    const gab = new BufferGeometry(); gab.setAttribute('position', new BufferAttribute(new Float32Array([xa + 3, y0, zF - ov * S, xa + 3, y0, zB + ov * S, xa + 3, yR, zR, xb - 3, y0, zB + ov * S, xb - 3, y0, zF - ov * S, xb - 3, yR, zR]), 3)); gab.setIndex([0, 2, 1, 3, 5, 4]); gab.computeVertexNormals();
    const gm = new Mesh(gab, side); gm.castShadow = true; g.add(gm);
    if (T.sign) { const sg = new Mesh(new PlaneGeometry(w, 12 * S), T.sign); sg.position.set(p.x, (wh + 1) * S, (p.y + ov + 1.5) * S); sg.rotation.x = 0; g.add(sg); }
    if (p.kind === 'house') { const ch = new Mesh(new BoxGeometry(8, 12 * S, 8 * S), colMat('#a8584a')); ch.position.set(p.x + w * 0.22, (wh + rh * 0.8 + 4) * S, (p.y - rd * 0.62) * S); ch.castShadow = true; g.add(ch); }
    return g;
  }

  // ----- ripped models (assets/models/models.json), standing in for buildings and scenery -----
  const MD = { list: null, byKey: {}, cache: {} }; let loader = null;
  const MDL_V = '1.101.0'; // (bump when the files in assets/models change: since 1.101.0 they come through the game's own asset cache, getAsset, kept 30 days, so a player who has used the 3D view has them offline)
  const getA = G.getAsset || function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r; }); };
  getA('assets/models/models.json?v=' + MDL_V).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !Array.isArray(j.models)) return; MD.list = j.models;
    j.models.forEach(function (m) { (m.keys || [m.key]).forEach(function (k) { (MD.byKey[k] = MD.byKey[k] || []).push(m); }); }); stale(); // (chunks built before the list came have stand-in buildings)
  }).catch(function () { });
  function modelFor(key, p) { // the model for this prop if one is listed and has loaded (and start loading it if not)
    const l = MD.byKey[key]; if (!l) return null; const m = l.length > 1 ? l[Math.floor(Math.abs(Math.sin(p.x * 12.9898 + p.y * 78.233) * 43758.5) % l.length)] : l[0];
    const c = MD.cache[m.file]; if (c && c.ok) return c; if (c) return null;
    const e = MD.cache[m.file] = { ok: false, spec: m };
    getA('assets/models/' + m.file + '?v=' + MDL_V).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      (loader || (loader = new GLTFLoader())).parse(buf, 'assets/models/', function (gl) { prepModel(e, gl.scene); e.ok = true; stale(); }, function () { e.bad = true; }); }).catch(function () { e.bad = true; });
    return null;
  }
  function prepModel(e, root) { // one merged geometry per material, Nearest-filtered like the sprites
    root.updateMatrixWorld(true); const by = new Map(), bb = new Box3();
    root.traverse(function (o) { if (!o.isMesh) return; let g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed();
      Object.keys(g.attributes).forEach(function (a) { if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a); });
      if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      const om = Array.isArray(o.material) ? o.material[0] : o.material; let mat = by.get(om);
      if (!mat) { const map = om.map || null; if (map) { map.magFilter = NearestFilter; map.minFilter = NearestFilter; map.generateMipmaps = false; map.colorSpace = SRGBColorSpace; map.needsUpdate = true; }
        mat = { m: cutMat(new MeshLambertMaterial({ map: map, color: om.color ? om.color.clone() : new Color(1, 1, 1), alphaTest: 0.5, side: DoubleSide, transparent: false })), g: [] }; if (map) map.hdKeep = true; by.set(om, mat); }
      mat.g.push(g); g.computeBoundingBox(); bb.union(g.boundingBox); });
    e.parts = []; by.forEach(function (v) { const g = mergeGeometries(v.g, false); if (g) { g.hdKeep = true; e.parts.push({ g: g, m: v.m }); } }); e.bb = bb;
  }
  const _m = new Matrix4(), _s = new Matrix4(), _r = new Matrix4(), _t = new Matrix4();
  function modelMatrix(e, x, y, wantW, out) { const sp = e.spec, bb = e.bb, mw = Math.max(1e-3, bb.max.x - bb.min.x), k = (sp.w || wantW) * (sp.scale || 1) / mw;
    const ax = (bb.min.x + bb.max.x) / 2, az = sp.anchor === 'front' ? bb.max.z : (bb.min.z + bb.max.z) / 2;
    out.makeTranslation(x + (sp.x || 0), (sp.y || 0) * S, y * S); _s.makeScale(1, S, S); out.multiply(_s); _r.makeRotationY((sp.yaw || 0) * Math.PI / 180); out.multiply(_r);
    _s.makeScale(k, k, k); out.multiply(_s); _t.makeTranslation(-ax, -bb.min.y, -az); out.multiply(_t); return out; }
  function placeModel(e, p) { const g = new Group(), mm = modelMatrix(e, p.x, p.y, p.k === 'bld' ? p.w : G.propW(p), new Matrix4());
    e.parts.forEach(function (q) { const m = new Mesh(q.g, q.m); m.matrixAutoUpdate = false; m.matrix.copy(mm); m.castShadow = m.receiveShadow = true; g.add(m); });
    if (p.k === 'bld' && p.stg > 0 && e.bb) { const wb = e.bb.clone().applyMatrix4(mm), hh = (wb.max.y - wb.min.y) * 0.5; g.add(crackPlane(p, (wb.max.x - wb.min.x) * 0.8, hh, (wb.min.x + wb.max.x) / 2, wb.min.y + hh / 2 + 1, wb.max.z + 0.3)); } // a house drawn from a model cracks too: on the lower half of its front, clear of the roof (since 1.99.0)
    return g; }

  // ----- trainers and Pokemon: cards drawn from the same sheets and frames as the 2D view (index.html's scDraw hands them over) -----
  const SB = new Map(), washC = new Map(), tmpC = new Color(); let foot = 0, footSet = false, self = false, layer = 0, frameNo = 0, wvVer = -1;
  const texOf = function (img) { let t = img.hdTex; if (!t) { t = img.hdTex = pix(new Texture(img)); } return t; };
  function mkBatch(img, x, flat) { // (flat: quads lying on the ground or the sea, facing up, casting no shadow)
    const tex = texOf(img), mat = new MeshLambertMaterial(flat ? { map: tex, alphaTest: 0.5 } : { map: tex, alphaHash: true, shadowSide: DoubleSide }); mat.onBeforeCompile = spriteShader; // (flat: a hard cut; a hashed fade speckles finer than the art's pixels)
    const b = { img: img, tex: tex, x: x, flat: !!flat, n: 0, cap: 0, geo: null, mesh: new Mesh(new BufferGeometry(), mat), xm: null, seen: frameNo };
    b.mesh.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: tex, alphaTest: 0.5 }); b.mesh.castShadow = !flat; b.mesh.receiveShadow = true; b.mesh.frustumCulled = false;
    if (x) { b.xm = new Mesh(b.mesh.geometry, new MeshBasicMaterial({ map: tex, color: 0xffe08a, transparent: true, opacity: 0.42, depthFunc: GreaterDepth, depthWrite: false, alphaTest: 0.5 })); b.xm.renderOrder = 10; b.xm.frustumCulled = false; scene.add(b.xm); }
    grow(b, 8); scene.add(b.mesh); return b;
  }
  function grow(b, cap) { const g = new BufferGeometry(), idx = new Uint32Array(cap * 6), nor = new Float32Array(cap * 12);
    for (let i = 0; i < cap; i++) { idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); for (let v = 0; v < 4; v++) { nor[i * 12 + v * 3 + 1] = b.flat ? 1 : 0.7071; nor[i * 12 + v * 3 + 2] = b.flat ? 0 : 0.7071; } }
    const old = b.geo; g.setAttribute('position', new BufferAttribute(new Float32Array(cap * 12), 3)); g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(cap * 8), 2)); g.setAttribute('wash', new BufferAttribute(new Float32Array(cap * 16), 4)); g.setAttribute('fade', new BufferAttribute(new Float32Array(cap * 4), 1));
    g.setIndex(new BufferAttribute(idx, 1)); ['position', 'uv', 'wash', 'fade'].forEach(function (a) { g.attributes[a].setUsage(35048); }); // DYNAMIC_DRAW
    if (old) { ['position', 'uv', 'wash', 'fade'].forEach(function (a) { g.attributes[a].array.set(old.attributes[a].array); }); old.dispose(); }
    b.geo = g; b.cap = cap; b.mesh.geometry = g; if (b.xm) b.xm.geometry = g; }
  const washOf = function (s) { let w = washC.get(s); if (w) return w; const m = /rgba?\(([^)]+)\)/.exec(s), c = m ? m[1].split(',').map(Number) : [255, 255, 255, 0.6];
    tmpC.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, SRGBColorSpace); w = [tmpC.r, tmpC.g, tmpC.b, c.length > 3 ? c[3] : 1]; washC.set(s, w); return w; };
  const NOW = [0, 0, 0, 0], NOPK = [];
  function spr(img, sx, sy, sw, sh, dx, dy, dw, dh, wash, alpha) { // one sprite frame, (dx, dy) its top-left on the 2D view, standing at the current foot
    if (!img.width) return; const k = (self ? 'x' : '') + (img.src || img.hdId || (img.hdId = Math.random().toString(36))); let b = SB.get(k);
    if (!b) { b = mkBatch(img, self); SB.set(k, b); } if (b.n >= b.cap) grow(b, b.cap * 2);
    const f = footSet ? foot : dy + dh, e = layer * 0.05, zf = (f + e) * S; layer++; // (a later card of the same body, a rider over its mount, sits a hair nearer along the view line: same place on screen)
    const yb = (f - (dy + dh) + e) * S, yt = (f - dy + e) * S, i = b.n++, P = b.geo.attributes.position.array, o = i * 12;
    P[o] = dx; P[o + 1] = yb; P[o + 2] = zf; P[o + 3] = dx + dw; P[o + 4] = yb; P[o + 5] = zf; P[o + 6] = dx + dw; P[o + 7] = yt; P[o + 8] = zf; P[o + 9] = dx; P[o + 10] = yt; P[o + 11] = zf;
    const iw = img.width, ih = img.height, fl = b.tex.flipY, u0 = sx / iw, u1 = (sx + sw) / iw, vt = fl ? 1 - sy / ih : sy / ih, vb = fl ? 1 - (sy + sh) / ih : (sy + sh) / ih, uv = b.geo.attributes.uv.array, q = i * 8;
    uv[q] = u0; uv[q + 1] = vb; uv[q + 2] = u1; uv[q + 3] = vb; uv[q + 4] = u1; uv[q + 5] = vt; uv[q + 6] = u0; uv[q + 7] = vt;
    const w = wash ? washOf(wash) : NOW, wa = b.geo.attributes.wash.array, fa = b.geo.attributes.fade.array;
    for (let v = 0; v < 4; v++) { wa.set(w, i * 16 + v * 4); fa[i * 4 + v] = alpha === undefined ? 1 : alpha; }
    b.seen = frameNo;
  }
  function flat(img, sx, sy, sw, sh, dx, dy, dw, dh, lift) { // one frame lying flat on the sea (lift px above it), (dx, dy) its top-left on the 2D view: things floating on the water
    if (!img.width) return; const k = 'f' + (img.src || img.hdId || (img.hdId = Math.random().toString(36))); let b = SB.get(k);
    if (!b) { b = mkBatch(img, false, true); SB.set(k, b); } if (b.n >= b.cap) grow(b, b.cap * 2);
    const Y = (lift - WD) * S, z0 = dy * S, z1 = (dy + dh) * S, i = b.n++, P = b.geo.attributes.position.array, o = i * 12;
    P[o] = dx; P[o + 1] = Y; P[o + 2] = z1; P[o + 3] = dx + dw; P[o + 4] = Y; P[o + 5] = z1; P[o + 6] = dx + dw; P[o + 7] = Y; P[o + 8] = z0; P[o + 9] = dx; P[o + 10] = Y; P[o + 11] = z0; // (wound to face up)
    const iw = img.width, ih = img.height, fl = b.tex.flipY, u0 = sx / iw, u1 = (sx + sw) / iw, vt = fl ? 1 - sy / ih : sy / ih, vb = fl ? 1 - (sy + sh) / ih : (sy + sh) / ih, uv = b.geo.attributes.uv.array, q = i * 8;
    uv[q] = u0; uv[q + 1] = vb; uv[q + 2] = u1; uv[q + 3] = vb; uv[q + 4] = u1; uv[q + 5] = vt; uv[q + 6] = u0; uv[q + 7] = vt;
    const wa = b.geo.attributes.wash.array, fa = b.geo.attributes.fade.array; for (let v = 0; v < 4; v++) { wa.set(NOW, i * 16 + v * 4); fa[i * 4 + v] = 1; }
    b.seen = frameNo;
  }

  // ----- small things: your ring, the airship -----
  const ring = new Mesh(new RingGeometry(0.78, 1, 48), new MeshBasicMaterial({ color: 0xffd23f, transparent: true, depthWrite: false, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2; ring.renderOrder = 2; ring.visible = false; scene.add(ring);
  const ship = new Group(); ship.visible = false; scene.add(ship); let shipOwn = false;
  { const red = new MeshLambertMaterial({ color: 0xe8453c }), white = new MeshLambertMaterial({ color: 0xf4f0ea }), dark = new MeshLambertMaterial({ color: 0x2a2230 });
    const top = new Mesh(new SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), red), bot = new Mesh(new SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white);
    const band = new Mesh(new CylinderGeometry(1.02, 1.02, 0.08, 32), dark), hull = new Group(); hull.add(top, bot, band); hull.scale.set(118, 46, 46); ship.add(hull);
    const btn = new Mesh(new CylinderGeometry(13, 13, 8, 24), dark); btn.rotation.z = Math.PI / 2; btn.position.set(18, 0, 46); btn.rotation.set(Math.PI / 2, 0, 0); ship.add(btn);
    const btn2 = new Mesh(new CylinderGeometry(8, 8, 9, 24), white); btn2.rotation.set(Math.PI / 2, 0, 0); btn2.position.set(18, 0, 47); ship.add(btn2);
    for (let s = -1; s <= 1; s += 2) { const fin = new Mesh(new BoxGeometry(48, 4, 34), red); fin.position.set(-104, 0, s * 30); fin.rotation.y = s * 0.5; ship.add(fin); }
    const tail = new Mesh(new BoxGeometry(40, 36, 4), red); tail.position.set(-108, 22, 0); ship.add(tail);
    const prop = new Mesh(new BoxGeometry(4, 40, 6), dark); prop.position.set(-126, 0, 0); ship.add(prop); ship.userData.prop = prop;
    const gond = new Mesh(new BoxGeometry(60, 16, 26), dark); gond.position.set(10, -52, 0); ship.add(gond);
    ship.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }

  // ----- post: bloom, tilt-shift blur (the miniature look), a grade with a little haze at the top -----
  const TILT = { uniforms: { tDiffuse: { value: null }, dir: { value: new Vector2(1, 0) }, res: { value: new Vector2(1, 1) }, amt: { value: 2.2 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform vec2 dir, res; uniform float amt; varying vec2 vUv;\n' +
      'void main(){ float k = max(smoothstep(0.7, 1.0, vUv.y), smoothstep(0.24, 0.0, vUv.y) * 0.7); float r = amt * k; if (r < 0.05) { gl_FragColor = texture2D(tDiffuse, vUv); return; }\n' +
      ' vec4 a = vec4(0.0); float s = 0.0; for (int i = -4; i <= 4; i++) { float w = exp(-float(i * i) / 9.0); a += texture2D(tDiffuse, vUv + dir * float(i) * r / res) * w; s += w; } gl_FragColor = a / s; }' };
  const GRADE = { uniforms: { tDiffuse: { value: null } },
    vertexShader: TILT.vertexShader,
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv;\n' +
      'void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));\n' +
      ' c = mix(vec3(l), c, 1.1); c = (c - 0.5) * 1.05 + 0.5; c *= mix(vec3(0.96, 0.98, 1.04), vec3(1.04, 1.01, 0.96), smoothstep(0.2, 0.8, l));\n' +
      ' c = mix(c, vec3(0.78, 0.86, 0.98), smoothstep(0.72, 1.0, vUv.y) * 0.16);\n' +
      ' vec2 q = vUv - vec2(0.5, 0.48); c *= 1.0 - dot(q, q) * 0.55; gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }' };
  function mkPost() {
    comp = new EffectComposer(R); comp.setPixelRatio(1); comp.setSize(W, H);
    const bloom = new UnrealBloomPass(new Vector2(W >> 1, H >> 1), 0.32, 0.45, 0.86), th = new ShaderPass(TILT), tv = new ShaderPass(TILT);
    tv.uniforms.dir.value.set(0, 1); const rp = new RenderPass(scene, cam); comp.addPass(rp); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(th); comp.addPass(tv); comp.addPass(new ShaderPass(GRADE));
    passes = { th: th, tv: tv, bloom: bloom, rp: rp };
  }
  function size(w, h) { if (w === W && h === H) return; W = w; H = h; R.setSize(w, h, false); if (comp) { comp.setSize(w, h); passes.bloom.resolution.set(w >> 1, h >> 1); } }

  // ----- each frame -----
  const _a = new Vector3(), _me = new Vector3(), _f = new Vector3(), _rr = new Vector3(), _u = new Vector3(), UP = new Vector3(0, 1, 0);
  function begin() { frameNo++; SB.forEach(function (b) { b.n = 0; }); foot = 0; footSet = false; self = false; layer = 0; ring.visible = false; ship.visible = false; }
  function render(V) {
    // V: the 2D camera (W, H device px; z zoom; dpr; ox, oy its rounded offsets), the view's world box, the island, the time
    if (lost) return; size(V.W, V.H); U.time.value = V.now / 1000;
    if (V.M !== curM) { reset(); curM = V.M; }
    // the chunks under the view (and under scenery standing just below it), built as they come into sight
    const i0 = Math.max(0, Math.floor((V.x0 - 140) / CH)), i1 = Math.min(NCH - 1, Math.floor((V.x1 + 140) / CH)), j0 = Math.max(0, Math.floor(V.y0 / CH)), j1 = Math.min(NCH - 1, Math.floor((V.y1 + 300) / CH));
    let built = 0; CHK.forEach(function (C) { C.g.visible = false; });
    for (let cj = j0; cj <= j1; cj++) for (let ci = i0; ci <= i1; ci++) { const key = cj * NCH + ci, have = CHK.get(key);
      const C = have && have.src === V.M.chunks[key] && (have.props || !atlas()) ? have : built < 2 ? (built++, buildChunk(V.M, key)) : have;
      if (C) { C.g.visible = true; C.used = frameNo; } }
    if (CHK.size > 24) { const old = Array.from(CHK.values()).sort(function (a, b) { return a.used - b.used; }); for (let i = 0; i < old.length - 24 && old[i].used < frameNo; i++) dropChunk(old[i].key); } // (at most 24 kept besides those in view: since 1.101.0 one in view is never dropped, so a big screen pulled back has no holes)
    SB.forEach(function (b, k) { b.geo.setDrawRange(0, b.n * 6); b.mesh.visible = b.n > 0; if (b.xm) b.xm.visible = b.n > 0;
      if (b.n) ['position', 'uv', 'wash', 'fade'].forEach(function (a) { const at = b.geo.attributes[a]; at.clearUpdateRanges(); at.addUpdateRange(0, b.n * at.itemSize * 4); at.needsUpdate = true; });
      else if (frameNo - b.seen > 900) { scene.remove(b.mesh); if (b.xm) { scene.remove(b.xm); b.xm.material.dispose(); } b.geo.dispose(); b.mesh.material.dispose(); b.mesh.customDepthMaterial.dispose(); SB.delete(k);
        let sh = false; SB.forEach(function (o) { if (o.img === b.img) sh = true; }); if (!sh && b.img.hdTex === b.tex) { b.tex.dispose(); b.img.hdTex = null; } } }); // (and its picture's texture once no other batch draws it: since 1.101.0 it stayed on the graphics card all session)
    // the camera: the 2D view's exact mapping (its offsets are rounded to whole device pixels, so these are too)
    let camA = cam, warp = null, hw, hh;
    if (V.tilt) { // perspective, through the view's centre, at the 2D view's scale there (V.zt: the real zoom; V.z: the 2D layer's, zoomed out)
      const zd = V.zt * V.dpr, D = (V.H / 2) / (zd * TANH); hw = V.W / (2 * zd); hh = V.H / (2 * zd);
      pcam.aspect = V.W / V.H; pcam.near = D * 0.25; pcam.far = D * 6; pcam.updateProjectionMatrix();
      _a.set(V.cx, 0, V.cy * S); pcam.position.set(V.cx, D * 0.70710678, V.cy * S + D * 0.70710678); pcam.lookAt(_a); pcam.updateMatrixWorld();
      camA = pcam; warp = warpOf(V); hw /= TILT_K; hh /= TILT_K;
    } else { // the 2D view's exact mapping (its offsets are rounded to whole device pixels, so these are too)
      const zd = V.z * V.dpr, cx = (V.W / 2 - V.ox) / zd, cy = (V.H / 2 - V.oy) / zd; hw = V.W / (2 * zd); hh = V.H / (2 * zd);
      cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
      _a.set(cx, 0, cy * S); cam.position.set(cx, 3000 * 0.70710678, cy * S + 3000 * 0.70710678); cam.lookAt(_a);
    }
    if (V.me) { _me.set(V.me.x, 22 * S, V.me.y * S).project(camA); U.cut.value.set((_me.x * 0.5 + 0.5) * W, (_me.y * 0.5 + 0.5) * H, 46 * (V.tilt ? V.zt : V.z) * V.dpr, 1); U.cutZ.value = _me.z * 0.5 + 0.5; } else U.cut.value.w = 0;
    const pk = V.peek || NOPK; if (pk.length > 4) pk.sort(function (a, b) { return a.sx * a.sx + a.sy * a.sy - b.sx * b.sx - b.sy * b.sy; }); // rivals and Pokemon near the middle of the screen (since 1.96.0): the four nearest get a cut of their own
    for (let i = 0; i < 4; i++) { const v = U.cuts.value[i], q = pk[i]; if (!q) { v.w = 0; continue; } _me.set(q.x, 22 * S, q.y * S).project(camA); v.set((_me.x * 0.5 + 0.5) * W, (_me.y * 0.5 + 0.5) * H, 40 * (V.tilt ? V.zt : V.z) * V.dpr, Math.max(1e-4, _me.z * 0.5 + 0.5)); }
    // the sun's shadow box follows the view, snapped to whole shadow texels so the edges do not crawl
    const ext = Math.max(hw, hh * S) + 260, n = sun.shadow.mapSize.x, tx = (2 * ext) / n, sc = sun.shadow.camera;
    _f.copy(sunDir).negate(); _rr.crossVectors(_f, UP).normalize(); _u.crossVectors(_rr, _f).normalize();
    const pa = _a.dot(_rr), pb = _a.dot(_u); _a.addScaledVector(_rr, Math.round(pa / tx) * tx - pa).addScaledVector(_u, Math.round(pb / tx) * tx - pb);
    sun.target.position.copy(_a); sun.position.copy(_a).addScaledVector(sunDir, 2500); sun.target.updateMatrixWorld();
    if (sc.right !== ext) { sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.updateProjectionMatrix(); }
    if (V.ship && !shipOwn) { const e = modelFor('ship', ship.position); if (e) { // the ripped airship (models.json key "ship", nose along +x before its yaw) takes over from the one made here
      shipOwn = true; const sp = e.spec, bb = e.bb, k = (sp.w || 250) * (sp.scale || 1) / Math.max(1e-3, bb.max.x - bb.min.x, bb.max.z - bb.min.z), mm = new Matrix4();
      _r.makeRotationY((sp.yaw || 0) * Math.PI / 180); _s.makeScale(k, k, k); _t.makeTranslation(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2 + (sp.y || 0) / k, -(bb.min.z + bb.max.z) / 2); mm.copy(_r).multiply(_s).multiply(_t);
      ship.children.forEach(function (c) { c.visible = false; }); e.parts.forEach(function (q) { const m = new Mesh(q.g, q.m); m.matrixAutoUpdate = false; m.matrix.copy(mm); m.castShadow = true; ship.add(m); }); } }
    if (V.ship) { const s = V.ship; ship.visible = true; ship.matrixAutoUpdate = false; _t.makeTranslation(s.x, s.h * S, s.y * S); _s.makeScale(1, S, S); _r.makeRotationY(-s.a); ship.matrix.copy(_t).multiply(_s).multiply(_r); ship.userData.prop.rotation.x = s.t * 0.9; ship.userData.prop.updateMatrix(); }
    if (hi && !comp) mkPost();
    if (hi) { passes.rp.camera = camA; passes.th.uniforms.res.value.set(W, H); passes.tv.uniforms.res.value.set(W, H); const a = (V.tilt ? 2.2 : 1.6) * V.dpr; passes.th.uniforms.amt.value = a; passes.tv.uniforms.amt.value = a; comp.render(); }
    else R.render(scene, camA);
    return warp;
  }
  // The 2D layer's CSS px -> the ground under them -> the tilted camera -> screen CSS px, as one plane-to-plane map (a
  // homography), returned as a CSS matrix3d for the 2D layer, and inverted for the pointer (inv: screen -> 2D layer px).
  const _pv = new Matrix4();
  function warpOf(V) {
    _pv.multiplyMatrices(pcam.projectionMatrix, pcam.matrixWorldInverse); const e = _pv.elements, vw = V.W / V.dpr, vh = V.H / V.dpr, zo = V.z, a = V.ox / V.dpr, b = V.oy / V.dpr;
    const A = [1 / zo, 0, -a / zo, 0, S / zo, -S * b / zo, 0, 0, 1], Gm = [e[0], e[8], e[12], e[1], e[9], e[13], e[3], e[11], e[15]], N = [vw / 2, 0, vw / 2, 0, -vh / 2, vh / 2, 0, 0, 1];
    const mul = function (P, Q) { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(P[r * 3] * Q[c] + P[r * 3 + 1] * Q[3 + c] + P[r * 3 + 2] * Q[6 + c]); return o; };
    let Hm = mul(N, mul(Gm, A)); const k = Hm[8]; Hm = Hm.map(function (v) { return v / k; });
    const h = Hm, det = h[0] * (h[4] * h[8] - h[5] * h[7]) - h[1] * (h[3] * h[8] - h[5] * h[6]) + h[2] * (h[3] * h[7] - h[4] * h[6]);
    const inv = [(h[4] * h[8] - h[5] * h[7]) / det, (h[2] * h[7] - h[1] * h[8]) / det, (h[1] * h[5] - h[2] * h[4]) / det, (h[5] * h[6] - h[3] * h[8]) / det, (h[0] * h[8] - h[2] * h[6]) / det, (h[2] * h[3] - h[0] * h[5]) / det, (h[3] * h[7] - h[4] * h[6]) / det, (h[1] * h[6] - h[0] * h[7]) / det, (h[0] * h[4] - h[1] * h[3]) / det];
    const f = function (v) { return +v.toPrecision(9); };
    return { css: 'matrix3d(' + [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, h[8]].map(f).join(',') + ')', inv: inv };
  }
  return {
    canvas: canvas, begin: begin, render: render, spr: spr, flat: flat, tiltK: TILT_K,
    sea: WD, // (how far below the land the sea lies: a body in the water stands this much lower)
    water: function (o) { // the reactive water's pixels (o.px, o.W x o.H, a cell o.C world px, the grid's corner o.x0, o.y0; o.ver changes when they do), or null for none
      if (!o || !o.on) { U.wvR.value.z = 0; return; }
      let t = U.wv.value; if (!t || t.image.data !== o.px) { if (t) t.dispose(); t = U.wv.value = pix(new DataTexture(o.px, o.W, o.H, RGBAFormat, UnsignedByteType)); wvVer = -1; }
      if (o.ver !== wvVer) { wvVer = o.ver; t.needsUpdate = true; }
      U.wvR.value.set(o.x0, o.y0, 1 / (o.W * o.C), 1 / (o.H * o.C)); },
    shock: function (L) { for (let i = 0; i < 4; i++) { const s = L[i], v = U.gs.value[i]; if (s) v.set(s.x, s.y, s.r, s.a); else v.w = 0; } }, // the ground shocks: [{x, y, r, a}] (world px)
    foot: function (y, me) { if (!(footSet && Math.abs(y - foot) < 0.5)) layer = 0; foot = y; footSet = y !== null; self = !!me; },
    ring: function (x, y, rx, ry, a) { ring.visible = true; ring.position.set(x, 0.6, y * S); ring.scale.set(rx, ry * S, 1); ring.material.opacity = a; },
    quality: function (h) { if (h === hi) return; hi = h; setShadow(); if (!h && comp) { comp.passes.forEach(function (q) { if (q.dispose) q.dispose(); }); comp.dispose(); comp = passes = null; } }, // (since 1.101.0 the low setting also lets go of the blur and bloom buffers; made again if it goes back up)
    high: function () { return hi; },
    reset: function () { reset(); curM = null; }, lost: function () { return lost; }, // (a match is over: its chunks are let go)
    forget: function (x, y) { dropChunk(Math.floor(y / CH) * NCH + Math.floor(x / CH)); }, // (scenery there changed, e.g. a building came down: that chunk is built again when next in view)
    stats: function () { let q = 0, v = 0; SB.forEach(function (b) { q += b.n; if (b.mesh.visible) v++; }); return { batches: SB.size, quads: q, visible: v, chunks: CHK.size, calls: R.info.render.calls, tris: R.info.render.triangles }; },
    dispose: function () { reset(); R.dispose(); }
  };
}
