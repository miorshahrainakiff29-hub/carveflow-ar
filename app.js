import * as THREE from 'three';
import { MOTIFS, MASCOTS } from './content.js';
import { SHAPES } from './motif-shapes.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = {
  en: { title: 'Meet the motifs', intro: 'Point your camera at a motif on the poster. A mascot will pop out and tell you about it.',
    go: 'Open camera', opening: 'Getting ready…', browse: 'See the motifs without a camera', pick: 'Pick a motif', back: 'Back', close: 'Close',
    hint: 'Point at one motif on the poster', next: 'Now try another motif', group: 'Tap a mascot or move closer to hear its story', all: 'You found all 6 motifs!', hi: (n) => `Hi, I’m ${n}!`, me: (n) => `I’m ${n}!`, found: (n) => `${n} of 6 found`,
    denied: 'The camera is blocked. Allow camera access for this page in your browser settings, then try again.',
    none: 'No camera was found on this device. Open this page on your phone instead.',
    unsupported: 'This app can’t open the camera. Open this page in Safari or Chrome.',
    failed: 'The camera view could not start. Reload the page and try again.' },
  ms: { title: 'Jumpa motif kami', intro: 'Halakan kamera pada motif di poster. Maskot akan muncul dan bercerita tentangnya.',
    go: 'Buka kamera', opening: 'Sedang bersedia…', browse: 'Lihat motif tanpa kamera', pick: 'Pilih motif', back: 'Kembali', close: 'Tutup',
    hint: 'Halakan pada satu motif di poster', next: 'Sekarang cuba motif lain', group: 'Tekan maskot atau dekatkan kamera untuk dengar ceritanya', all: 'Anda dah jumpa semua 6 motif!', hi: (n) => `Hai, saya ${n}!`, me: (n) => `Saya ${n}!`, found: (n) => `${n} daripada 6 dijumpai`,
    denied: 'Kamera disekat. Benarkan akses kamera untuk laman ini dalam tetapan pelayar, kemudian cuba lagi.',
    none: 'Tiada kamera pada peranti ini. Buka laman ini di telefon anda.',
    unsupported: 'Aplikasi ini tak boleh buka kamera. Buka laman ini di Safari atau Chrome.',
    failed: 'Paparan kamera gagal dimulakan. Muat semula laman ini dan cuba lagi.' },
};
let lang = 'en', problem = '', current = -1, active = -1, tracking = false, scenes = [], camera = null, running = false, group = false;
const seen = new Set();
const t = (k, ...a) => (typeof T[lang][k] === 'function' ? T[lang][k](...a) : T[lang][k]);

/* ---------- text and panels ---------- */
function paint() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  $('lang').textContent = lang === 'en' ? 'BM' : 'EN';
  $('lang').setAttribute('aria-label', lang === 'en' ? 'Tukar ke Bahasa Melayu' : 'Switch to English');
  $('close').setAttribute('aria-label', t('close'));
  $('problem').hidden = !problem; $('problem').textContent = problem ? t(problem) : '';
  $('found').innerHTML = MOTIFS.map((m) => `<i class="${seen.has(m.id) ? 'on' : ''}"></i>`).join('');
  $('found').append(' ' + t('found', seen.size));
  $('hint').textContent = group ? t('group') : seen.size === 6 ? t('all') : seen.size ? t('next') : t('hint');
  [...$('tags').children].forEach((e, i) => { e.textContent = t('me', MASCOTS[MOTIFS[i].mascot].name); });
  if (current >= 0) fillBubble();
}
function fillBubble() {
  const m = MOTIFS[current], b = $('bubble');
  b.querySelector('.hi').textContent = t('hi', MASCOTS[m.mascot].name);
  b.querySelector('h2').textContent = m.motif;
  b.querySelector('.state').textContent = m.state;
  b.querySelector('.full').textContent = m[lang];
  showTyped();
}
/* Typewriter. The untyped rest keeps its space, so the bubble never changes size while it fills. */
const SPEED = 38; // characters per second
let typed = 0, typer = 0;
function showTyped() {
  const text = MOTIFS[current][lang], d = $('bubble').querySelector('.typing');
  d.children[0].textContent = text.slice(0, typed);
  d.children[2].textContent = text.slice(typed);
  d.classList.toggle('done', typed >= text.length);
  setPose(typed >= text.length ? 'rest' : 'talk');
}
function finishTyping() { clearTimeout(typer); typed = Infinity; if (current >= 0) showTyped(); }
function startTyping() {
  clearTimeout(typer); typed = 0;
  if (calm) return finishTyping();
  const step = () => {
    const text = MOTIFS[current][lang], c = text[typed++];
    if (typed >= text.length) return finishTyping();
    showTyped();
    typer = setTimeout(step, (/[.,]/.test(c) ? 7 : 1) * 1000 / SPEED);
  };
  typer = setTimeout(step, 550); // let the mascot land first
}
/* The mascot talks while the text is typed, then rests. */
let pose = 'talk';
const picture = (id, p) => `img/char_${id}_${p}.svg`;
function setPose(p) {
  pose = p;
  scenes.forEach((s) => s.mascot.show(p));
  if (!$('docked').hidden) dockMascot();
}
function openBubble(i) {
  const b = $('bubble');
  if (i !== current || b.hidden) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  const fresh = i !== current || b.hidden;
  current = i; if (fresh) typed = 0;
  b.hidden = false; seen.add(MOTIFS[i].id); paint(); if (fresh) startTyping();
  $('hint').hidden = true; $('frame').hidden = true;
}
function closeBubble() {
  clearTimeout(typer); current = -1; $('bubble').hidden = true; $('docked').hidden = true;
  if (running) { $('hint').hidden = false; $('frame').hidden = group; }
}
/* Keep the story readable when the hand moves away from the motif: park both at the bottom. */
function dock() {
  $('docked').hidden = false;
  const w = dockMascot();
  placeBubble(innerWidth - 28 - w / 2, innerHeight - $('bubble').offsetHeight - 30);
}
function dockMascot() {
  const d = $('docked'), id = MOTIFS[current].mascot, { talk, [pose]: now } = MASCOTS[id];
  const scale = Math.min(170 / talk[1], (innerWidth * 0.36) / talk[0]), h = now[1] * scale;
  const src = picture(id, pose); if (d.getAttribute('src') !== src) d.src = src;
  d.style.height = h + 'px'; d.style.top = innerHeight - $('bubble').offsetHeight - 22 - h + 'px';
  d.style.right = 28 + ((talk[0] - now[0]) * scale) / 2 + 'px';
  return talk[0] * scale;
}
/* The mascot stands on its bubble: (x, y) is where its feet are on the screen. */
function placeBubble(x, y) {
  const b = $('bubble'), w = b.offsetWidth, h = b.offsetHeight, pad = 12;
  const left = Math.max(pad, Math.min(innerWidth - w - pad, x - w * 0.7));
  const top = Math.max(8, Math.min(innerHeight - h - 16, Math.max(150, y + 14)));
  b.style.translate = `${left}px ${top}px`;
  b.style.setProperty('--tx', Math.max(34, Math.min(w - 34, x - left)) + 'px');
}

/* ---------- 3D content ---------- */
const flat = (color, extra) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...extra });
const ease = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

function buildMotif(id) {
  const s = SHAPES[id], solid = s.polys.filter((p) => !p.hole), holes = s.polys.filter((p) => p.hole);
  const pt = ([x, y]) => new THREE.Vector2((x - 0.5) * s.w, (s.ratio / 2 - y) * s.w);
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > p[1]) !== (e > p[1]) && p[0] < ((d - a) * (p[1] - b)) / (e - b) + a) c = !c; } return c; };
  const mid = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  const shapes = solid.map((p) => {
    const sh = new THREE.Shape(p.pts.map(pt));
    holes.filter((h) => inside(mid(h.pts), p.pts)).forEach((h) => sh.holes.push(new THREE.Path(h.pts.map(pt))));
    return sh;
  });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: 0.07, bevelEnabled: false }), [flat(0xfecd03), flat(0x231f20)]);
  const shadow = new THREE.Mesh(new THREE.ShapeGeometry(shapes), flat(0x101a52, { transparent: true, opacity: 0.75 }));
  shadow.position.z = 0.004; g.add(shadow, body); g.position.y = s.cy;
  return { g, body, shadow };
}
function buildMascot(id, maxAniso) {
  const { talk, rest } = MASCOTS[id], ratio = talk[1] / talk[0], h = ratio < 1 ? 0.3 : ratio < 1.3 ? 0.44 : 0.54, w = h / ratio, g = new THREE.Group();
  const meshes = Object.entries({ talk, rest }).map(([name, [pw, ph]]) => {
    const c = document.createElement('canvas'), k = (ratio < 1 ? 512 : 1024) / talk[1]; c.width = Math.round(pw * k); c.height = Math.round(ph * k);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = maxAniso;
    const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); tex.needsUpdate = true; };
    im.src = picture(id, name);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry((pw / talk[1]) * h, (ph / talk[1]) * h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false }));
    mesh.position.y = ((ph / talk[1]) * h) / 2; mesh.renderOrder = 5; mesh.visible = name === pose; g.add(mesh);
    return [name, mesh];
  });
  g.position.set(0.5 - w * 0.4, -0.31, 0.2);
  const feet = new THREE.Object3D(); feet.position.copy(g.position);
  return { g, feet, w, home: g.position.x, show: (p) => meshes.forEach(([name, m]) => { m.visible = name === p; }) };
}
function buildScene(group, i, maxAniso) {
  const m = MOTIFS[i], motif = buildMotif(m.id), mascot = buildMascot(m.mascot, maxAniso);
  // "turn" spins everything around the middle of the motif; see keepUpright.
  const cy = SHAPES[m.id].cy, turn = new THREE.Group(), inner = new THREE.Group();
  turn.position.y = cy; inner.position.y = -cy; inner.add(motif.g, mascot.g, mascot.feet); turn.add(inner); group.add(turn);
  return { group, turn, motif, mascot, t0: 0, lostAt: -1e9, raw: null, shown: new THREE.Matrix4(), q: new THREE.Quaternion(), normal: new THREE.Vector3() };
}
/* Some motifs look the same upside down, so the tracker can lock on the wrong way up.
   Always stand the mascot upright for the person holding the phone. */
function keepUpright(s) {
  const e = s.group.matrix.elements, up = e[5] / Math.hypot(e[4], e[5], e[6]), flipped = s.turn.rotation.z !== 0;
  if (flipped ? up > 0.3 : up < -0.3) s.turn.rotation.z = flipped ? 0 : Math.PI;
}
/* When a motif fills the screen, its mascot would stand outside the picture: slide it back in. */
const a = new THREE.Vector3(), b = new THREE.Vector3();
function keepInView(s, camera) {
  const { g, feet, w, home } = s.mascot;
  s.group.updateMatrixWorld(true);
  a.set(home, g.position.y, g.position.z).applyMatrix4(s.turn.children[0].matrixWorld).project(camera);
  b.set(home + w / 2, g.position.y, g.position.z).applyMatrix4(s.turn.children[0].matrixWorld).project(camera);
  const half = Math.max(0.01, b.x - a.x), over = Math.max(0, a.x + half - 0.97);
  g.position.x = feet.position.x = home - Math.min(home + 0.3, (over / half) * (w / 2));
  s.group.updateMatrixWorld(true);
}
function animate(s, now) {
  const e = (now - s.t0) / 1000, sway = calm ? 0 : 1;
  s.motif.body.position.z = 0.16 * ease(e / 0.6) + sway * 0.012 * Math.sin(e * 2);
  s.motif.body.rotation.y = sway * 0.22 * Math.sin(e * 1.3) * Math.min(1, e);
  s.motif.body.rotation.x = sway * -0.08 * Math.min(1, e);
  const p = ease((e - 0.25) / 0.5);
  s.mascot.g.scale.setScalar(Math.max(0.001, p) * (group ? 1.45 : 1)); // bigger when they are far away
  s.mascot.g.rotation.z = sway * (0.05 * Math.sin(e * 3.1) + 0.5 * (1 - Math.min(1, Math.max(0, (e - 0.25) / 0.5))));
}

/* ---------- which motifs is the person looking at? ----------
   Close up, neighbouring cards are often in view too, so follow only the motif in the middle of the
   screen ("focus") and let go of it once it leaves the middle. From further back, where three cards fit
   across the screen, follow all six at once. */
const MOTIF_Y = 0.387; // how far down the card the motif sits
const NEAR = 0.45, FAR = 0.39; // card width as a share of the screen: focus above NEAR, all six below FAR
const view = { focus: -1 };
const motifOf = (target) => target % MOTIFS.length;
function followMotifs(ctrl) {
  const skip = [], tried = [], seenAt = [], middle = [], N = MOTIFS.length;
  let pace = 0, turn = 0;
  const focus = (i) => { view.focus = i; ctrl.maxTrack = i < 0 ? N : 1; };
  const where = (m, i) => {               // motif centre on screen, -1..1 on both axes, and card width
    const K = ctrl.projectionTransform, [w, h] = ctrl.markerDimensions[i];
    const at = (u, v) => { const p = m.map((r) => r[0] * w * u + r[1] * h * v + r[3]); return [(K[0][0] * p[0] + K[0][1] * p[1] + K[0][2] * p[2]) / p[2], (K[1][1] * p[1] + K[1][2] * p[2]) / p[2]]; };
    const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), s = Math.max(innerWidth / ctrl.inputWidth, innerHeight / ctrl.inputHeight), [x, y] = at(0.5, MOTIF_Y);
    // Seen from the side a card gets narrower but not shorter, so take the larger of the two.
    const size = (Math.max(far(at(0, 0.5), at(1, 0.5)), (far(at(0.5, 0), at(0.5, 1)) * w) / h) * s) / Math.min(innerWidth, innerHeight);
    return [Math.abs(((x - ctrl.inputWidth / 2) * s) / (innerWidth / 2)), Math.abs(((y - ctrl.inputHeight / 2) * s) / (innerHeight / 2)), size];
  };
  const find = ctrl._detectAndMatch.bind(ctrl), follow = ctrl._trackAndUpdate.bind(ctrl), none = { targetIndex: -1, modelViewTransform: null };
  focus(-1);
  ctrl._detectAndMatch = async (input, ids) => {
    const now = performance.now(), on = ctrl.trackingStates.flatMap((s, i) => (s.isTracking ? [motifOf(i)] : []));
    if (on.length > 2 && ++turn % 2) return none; // most are out already: spend the time on following them
    // Each motif is in the target file once per background; never follow both copies.
    const hit = await find(input, ids.filter((i) => !(skip[i] > now) && !on.includes(motifOf(i)))), i = hit.targetIndex;
    if (i < 0) return hit;
    const [x, y, size] = where(hit.modelViewTransform, i);
    if (on.length || size < (NEAR + FAR) / 2) { if (x < 1 && y < 0.95) return hit; skip[i] = now + 300; return none; }
    const off = x > 0.8 || y > 0.6, unsure = Math.max(x, y) > 0.35 && !(now - tried[i] < 1500);
    if (off || unsure) { skip[i] = now + (off ? 600 : 350); tried[i] = off ? 0 : now; return none; }
    focus(i);
    return hit;
  };
  ctrl._trackAndUpdate = async (input, last, i) => {
    if (view.focus >= 0 && view.focus !== i) return null;
    const now = performance.now(), gap = now - seenAt[i]; seenAt[i] = now;
    if (gap < 1000) pace += (gap - pace) * 0.05;
    // A slow phone follows half of the motifs in each picture, so the mascots do not lag behind.
    if (view.focus < 0 && pace > 80 && (turn = (turn + 1) % 1e6) % 2) return last;
    const m = await follow(input, last, i), [x, y, size] = m ? where(m, i) : [9, 9, 0];
    if (view.focus === i) {
      if (x > 1.05 || y > 0.75) { focus(-1); if (m) skip[i] = now + 600; return null; }
      if (size < FAR) focus(-1);
    } else if (m) {
      // A small card is sometimes read as steeply tilted when it is not: drop it and look again.
      if (x > 1.2 || y > 1.1 || Math.abs(m[2][2]) < 0.6) return null;
      middle[i] = Math.hypot(x, y);
      const nearest = ctrl.trackingStates.every((s, k) => !s.isTracking || !(middle[k] < middle[i]));
      if (size > NEAR && x < 0.6 && y < 0.5 && nearest) focus(i);
    }
    return m;
  };
}

/* ---------- all six at once ---------- */
const out = new Map(); // target -> when it was found
$('tags').innerHTML = MOTIFS.map(() => '<b hidden></b>').join('');
function setGroup(on) {
  group = on; if (on && tracking) { tracking = false; closeBubble(); setPose('talk'); }
  if (!on) [...$('tags').children].forEach((e) => { e.hidden = true; });
  if (current < 0) $('frame').hidden = on;
  paint();
}
function focusOn(target) {
  const s = scenes[target], i = motifOf(target), now = performance.now();
  if (!group && (current !== i || now - s.lostAt > 1500)) s.t0 = now;
  if (group) setGroup(false);
  active = target; tracking = true; $('docked').hidden = true; openBubble(i);
}
/* Small motifs give a shaky tilt each, but they all lie on the same flat poster: use the tilt most of them
   agree on. Each card keeps its own turn within the poster, because the cards are not all printed straight. */
const facing = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion();
let faced = false;
function sharePlane() {
  const on = [...out.keys()].map((k) => scenes[k]);
  on.forEach((s) => {
    if (!s.raw || !s.shown.equals(s.group.matrix)) s.raw = (s.raw || new THREE.Matrix4()).copy(s.group.matrix);
    s.group.matrix.copy(s.raw); keepUpright(s);
    s.raw.decompose(P, s.q, S); s.normal.set(0, 0, 1).applyQuaternion(s.q);
  });
  if (on.length < 3) { faced = false; on.forEach((s) => s.shown.copy(s.group.matrix)); return; }
  const apart = (s) => on.reduce((sum, o) => sum + s.normal.angleTo(o.normal), 0);
  const best = on.reduce((m, s) => (apart(s) < apart(m) ? s : m)).normal;
  if (faced) facing.lerp(best, 0.15).normalize(); else facing.copy(best);
  faced = true;
  on.forEach((s) => {
    s.raw.decompose(P, s.q, S); s.q.premultiply(Q.setFromUnitVectors(s.normal, facing));
    s.group.matrix.compose(P, s.q, S); s.shown.copy(s.group.matrix);
  });
}
let emptyAt = 0;
function direct(now) { // decide between one mascot with its story and the whole group
  if (out.size) emptyAt = now;
  if (view.focus >= 0) { if (out.has(view.focus) && !(tracking && active === view.focus)) focusOn(view.focus); }
  else if (!group) {
    if (out.size > 1) setGroup(true);
    else if (out.size && !tracking) { const [[target, at]] = out; if (current === motifOf(target) || now - at > 900) focusOn(target); }
  } else if (now - emptyAt > 1200) setGroup(false);
  if (group) { let more = false; out.forEach((_, i) => { const id = MOTIFS[motifOf(i)].id; if (!seen.has(id)) { seen.add(id); more = true; } }); if (more) paint(); }
}
function placeTags(v) {
  [...$('tags').children].forEach((e, i) => {
    const target = [...out.keys()].find((k) => motifOf(k) === i); e.hidden = target === undefined || i === current; if (e.hidden) return;
    scenes[target].mascot.feet.getWorldPosition(v); v.project(camera);
    const w = e.offsetWidth / 2 + 4, x = Math.max(w, Math.min(innerWidth - w, (v.x + 1) / 2 * innerWidth));
    e.style.translate = `calc(${x}px - 50%) ${(1 - v.y) / 2 * innerHeight + 5}px`;
  });
}
function tapGroup(e) {
  if (!group) return;
  const v = new THREE.Vector3(); let best = 80, pick = -1; // px
  out.forEach((_, k) => { v.set(0, 0.2, 0); scenes[k].mascot.g.localToWorld(v); v.project(camera); const d = Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY); if (d < best) { best = d; pick = motifOf(k); } });
  if (pick >= 0) { openBubble(pick); dock(); }
}

/* ---------- camera ---------- */
// targets.mind holds the six motifs twice: on a dark background, then on a light one.
const BACKGROUNDS = 2;
let mind = null;
const raw = navigator.mediaDevices?.getUserMedia?.bind(navigator.mediaDevices);
let camError = null;
async function startCamera() {
  problem = '';
  if (!raw) { problem = 'unsupported'; paint(); return; }
  $('go').disabled = true; $('go').textContent = t('opening');
  camError = null;
  // The tracker asks for any camera size; ask for one sharp enough to read motifs from arm's length.
  navigator.mediaDevices.getUserMedia = async (c) => {
    try { return await raw({ audio: false, video: { ...c.video, width: { ideal: 960 }, height: { ideal: 720 } } }); }
    catch (err) { camError = err; throw err; }
  };
  try {
    const { MindARThree } = await import('./vendor/mindar-image-three.prod.js');
    mind = new MindARThree({ container: $('ar'), imageTargetSrc: new URL('./targets.mind', location.href).href, maxTrack: MOTIFS.length,
      uiLoading: 'no', uiScanning: 'no', uiError: 'no', filterMinCF: 0.0005, filterBeta: 0.01, warmupTolerance: 3, missTolerance: 8 });
    const { renderer, scene } = mind; camera = mind.camera;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.outputEncoding = THREE.LinearEncoding; THREE.ColorManagement.enabled = false;
    const an = renderer.capabilities.getMaxAnisotropy();
    scenes = Array.from({ length: MOTIFS.length * BACKGROUNDS }, (_, target) => {
      const i = target % MOTIFS.length, a = mind.addAnchor(target), s = buildScene(a.group, i, an);
      a.onTargetFound = () => { const now = performance.now(); if (now - s.lostAt > 1500) s.t0 = now; out.set(target, now); };
      a.onTargetLost = () => { s.lostAt = performance.now(); out.delete(target); if (tracking && active === target) { tracking = false; dock(); } };
      return s;
    });
    await mind.start();
    followMotifs(mind.controller);
    running = true;
    $('start').hidden = true; $('hud').hidden = false; $('hint').hidden = false; $('frame').hidden = false;
    const v = new THREE.Vector3();
    renderer.setAnimationLoop((now) => {
      direct(now);
      if (group) sharePlane(); else faced = false;
      scenes.forEach((s, i) => {
        s.turn.visible = group ? out.has(i) && motifOf(i) !== current : // the one telling its story stands by its bubble
          tracking && i === active;
        if (group && s.turn.visible) { animate(s, now); keepInView(s, camera); }
      });
      if (group) placeTags(v);
      if (tracking && current >= 0) {
        const s = scenes[active]; animate(s, now);
        keepUpright(s); keepInView(s, camera); s.mascot.feet.getWorldPosition(v); v.project(camera);
        if (!$('bubble').hidden) placeBubble((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight);
      }
      renderer.render(scene, camera);
    });
    addEventListener('resize', () => { if (!tracking && current >= 0) dock(); });
  } catch (err) {
    console.error('AR start failed', err, camError);
    const n = camError?.name;
    problem = n === 'NotAllowedError' || n === 'SecurityError' ? 'denied' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'none' : 'failed';
    $('ar').replaceChildren(); if (mind) mind.video = null; mind = null; // stops MindAR's own resize handler
  } finally { $('go').disabled = false; paint(); }
}

/* ---------- without a camera ---------- */
$('grid').innerHTML = MOTIFS.map((m, i) => {
  const s = SHAPES[m.id], d = s.polys.map((p) => 'M' + p.pts.map((q) => q.join(' ')).join('L') + 'Z').join('');
  return `<button data-i="${i}"><svg viewBox="0 0 1 ${s.ratio}" aria-hidden="true"><path d="${d}" fill="#fecd03" fill-rule="evenodd"/></svg>${m.motif.replace('&', '&amp;')}<small>${m.state}</small></button>`;
}).join('');
$('grid').onclick = (e) => { const b = e.target.closest('button'); if (b) { openBubble(+b.dataset.i); dock(); } };
$('browse').onclick = () => { $('start').hidden = true; $('gallery').hidden = false; };
$('back').onclick = () => { closeBubble(); $('gallery').hidden = true; $('start').hidden = false; };
$('close').onclick = (e) => { e.stopPropagation(); closeBubble(); };
$('bubble').onclick = finishTyping; // tap to read it all at once
$('go').onclick = startCamera;
$('ar').onclick = tapGroup;
$('lang').onclick = () => { lang = lang === 'en' ? 'ms' : 'en'; paint(); if (current >= 0 && !tracking) dock(); };
paint();
