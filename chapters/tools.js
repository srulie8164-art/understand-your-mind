/* ================= The book's eleven tools, shared =================
   One small 3D model for each chapter's big idea, used by Chapter 13 (the Case Lab, where they ride in
   your satchel) and by the closing page, Me and We (where they link into a ring).
   Pass in the book's own three.js (lib/three.module.min.js). Nothing here loads anything else.
   Every one-line idea below is a fact already on the Sources page, under its own chapter. */

export const TOOLS = [
  { id: 'river', ch: 1, file: '01-river.html', title: 'The River of Integration', name: 'River', col: 0x4E7894,
    line: 'A healthy mind keeps its parts different and linked. Chaos and rigidity are the two banks.' },
  { id: 'triangle', ch: 2, file: '02-triangle.html', title: 'The Triangle of Well-Being', name: 'Triangle', col: 0xC89B45,
    line: 'Mind, brain and relationships are one flow. Where attention goes, neural firing flows and connection grows.' },
  { id: 'hand', ch: 3, file: '03-hand.html', title: 'The Hand Model', name: 'Hand', col: 0xC9925F,
    line: 'When the lid flips, the upstairs stops calming the downstairs. Soothe first; talk once the stairs open.' },
  { id: 'window', ch: 4, file: '04-window.html', title: 'The Window of Tolerance', name: 'Window', col: 0x1E4D47,
    line: 'Inside the window you can feel and still think. Above it things turn chaotic; below it, rigid.' },
  { id: 'halves', ch: 5, file: '05-left-right.html', title: 'Left and Right', name: 'Two halves', col: 0x6E9C8E,
    line: 'Connect with the right first (touch, tone, face), then redirect with the left (words, plans).' },
  { id: 'wheel', ch: 6, file: '06-wheel.html', title: 'The Wheel of Awareness', name: 'Wheel', col: 0xC2603A,
    line: 'From the hub you can say “I have sadness,” not “I am sad.”' },
  { id: 'plane', ch: 7, file: '07-plane.html', title: 'The Plane of Possibility', name: 'Plane', col: 0x7E9EB6,
    line: 'A mood is a plateau that makes some thoughts come easier. Look for the peaks, name them, and it can lower.' },
  { id: 'sifter', ch: 8, file: '08-sift.html', title: 'SIFT: Name It to Tame It', name: 'Sifter', col: 0x34425E,
    line: 'Sort what’s inside into sensations, images, feelings and thoughts. Naming a feeling helps calm it.' },
  { id: 'puzzle', ch: 9, file: '09-memory.html', title: 'Memory and Your Story', name: 'Puzzle', col: 0xA8794F,
    line: 'Implicit memory feels like now. Fitting the pieces into a story that makes sense takes away their hidden power.' },
  { id: 'threads', ch: 10, file: '10-repair.html', title: 'Rupture and Repair', name: 'Threads', col: 0xB4543A,
    line: 'Calm down first, own your part, then reach out to reconnect.' },
  { id: 'plate', ch: 11, file: '11-platter.html', title: 'The Healthy Mind Platter', name: 'Plate', col: 0xB9A26E,
    line: 'Seven kinds of time a healthy mind needs each day: focus, play, connecting, physical, time-in, down time and sleep.' }
];
export const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

/* Small line drawings of the same tools, for buttons and the flat picture (24 x 24, stroke = currentColor). */
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  river: S('<path d="M2 7c4-3 6 3 10 0s6-3 10 0"/><path d="M2 17c4-3 6 3 10 0s6-3 10 0"/><path d="M8 12h6l-1 1.5H9z"/>'),
  triangle: S('<path d="M12 4 4 19h16z"/><circle cx="12" cy="4" r="1.6"/><circle cx="4" cy="19" r="1.6"/><circle cx="20" cy="19" r="1.6"/>'),
  hand: S('<path d="M8 21v-4c-2-1-3-3-3-6V8.5a1.5 1.5 0 0 1 3 0"/><path d="M8 11V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 10.5V7a1.5 1.5 0 0 1 3 0v6c0 3-1.5 4-3 5v3"/>'),
  window: S('<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M5 9h14M5 15h14"/><circle cx="12" cy="12" r="1.8"/>'),
  halves: S('<path d="M11 5c-4-1-8 2-8 7s4 8 8 7z"/><path d="M13 5c4-1 8 2 8 7s-4 8-8 7z"/><path d="M11 10h2M11 13h2"/>'),
  wheel: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M12 3v6.6M12 14.4V21M3 12h6.6M14.4 12H21"/>'),
  plane: S('<path d="M2 18h20"/><path d="M6 18v-3h8v3"/><path d="M10 15l2-7 2 7"/>'),
  sifter: S('<ellipse cx="12" cy="7" rx="8" ry="2.5"/><path d="M4 7v2c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V7"/><path d="M6 15c0 3 2.7 5 6 5s6-2 6-5z"/><path d="M9 9.5v1.5M12 9.8v1.7M15 9.5v1.5"/>'),
  puzzle: S('<path d="M4 4h6v2a2 2 0 0 0 4 0V4h6v6h-2a2 2 0 0 0 0 4h2v6h-6v-2a2 2 0 0 0-4 0v2H4v-6h2a2 2 0 0 0 0-4H4z"/>'),
  threads: S('<circle cx="4.5" cy="7" r="2"/><circle cx="19.5" cy="7" r="2"/><path d="M4.5 9v10M19.5 9v10"/><path d="M5 12c4 3 10 3 14 0M5 14c4 4 10 4 14 0"/>'),
  plate: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 6v6l5 3M12 12l-5 3"/>'),
  /* the two flat badges below (no 3D model) */
  lens: S('<circle cx="10" cy="10" r="6.5"/><path d="M14.8 14.8 21 21"/><path d="M7 8.5a3.5 3.5 0 0 1 3-2.5"/>'),
  map: S('<path d="M5 5l7 0 7 0M5 12l7 0 7 0M5 19l7 0 7 0M5 5l7 7M12 12l7 7" opacity=".55"/><circle cx="5" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="19" cy="5" r="1.7"/><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="1.7"/><circle cx="5" cy="19" r="1.7"/><circle cx="12" cy="19" r="1.7"/><circle cx="19" cy="19" r="1.7"/>')
};

/* Chapters 0 and 12 have no 3D tool. Each has a flat badge instead: Chapter 13's quick check pins them to the
   satchel's strap, and the closing page lists them with the rest. Their one-line ideas are on the Sources page,
   under Chapters 0 and 12. */
export const FLAT = [
  { id: 'lens', ch: 0, file: '00-ipnb.html', title: 'What IPNB Is', name: 'Lens', col: 0x1E4D47,
    line: 'Many sciences, one picture: your mind is in your whole body, and between you and other people.' },
  { id: 'map', ch: 12, file: '12-domains.html', title: 'The Domains of Integration', name: 'Star map', col: 0x34425E,
    line: 'Nine areas of life, one move in all of them: let the parts be different, then link them.' }
];

/* ---------- building the models ---------- */
let GM = null;
function mats(T) {
  if (!GM) { GM = new T.DataTexture(new Uint8Array([160, 160, 160, 255, 212, 212, 212, 255, 255, 255, 255, 255]), 3, 1); GM.minFilter = GM.magFilter = T.NearestFilter; GM.needsUpdate = true; }
  return (c, o = {}) => new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: GM }, o));
}
function rod(T, a, b, r, m) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const mesh = new T.Mesh(new T.CylinderGeometry(r, r, L, 10), m);
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  return mesh;
}
const SL7 = [0x1E4D47, 0xC2603A, 0xC89B45, 0x6E9C8E, 0x4E7894, 0x93AFC4, 0x34425E];

/* Every model is about one unit across and sits on y = 0, facing +z. */
export function buildTool(T, id) {
  const M = mats(T), g = new T.Group(); g.userData.id = id; const u = g.userData;
  if (id === 'river') {
    const base = new T.Mesh(new T.BoxGeometry(1.0, 0.07, 0.74), M(0xEDE7DA)); base.position.y = 0.035; g.add(base);
    const sh = new T.Shape(), N = 26, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const x = -0.5 + i / N, z = Math.sin(i / N * Math.PI * 2) * 0.06; top.push([x, z + 0.12]); bot.push([x, z - 0.12]); }
    sh.moveTo(...top[0]); top.forEach((p) => sh.lineTo(...p)); bot.reverse().forEach((p) => sh.lineTo(...p));
    const wg = new T.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); wg.rotateX(Math.PI / 2);
    const water = new T.Mesh(wg, M(0x86AFBD)); water.position.y = 0.092; g.add(water);
    for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.ConeGeometry(0.028, 0.08, 4), M(0xC2603A)); c.position.set(-0.42 + i * 0.14, 0.11, -0.27 + (i % 2) * 0.04); c.rotation.z = (i % 2 ? 0.5 : -0.5); g.add(c); }
    for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.BoxGeometry(0.1, 0.035, 0.03), M(0x9AA3A0)); b.position.set(-0.36 + i * 0.145, 0.09, 0.28); g.add(b); }
    const boat = new T.Mesh(new T.SphereGeometry(0.1, 16, 8), M(0x6B4A33)); boat.scale.set(1, 0.32, 0.38); boat.position.set(0, 0.11, 0); g.add(boat);
    u.boat = boat; u.boatZ = 0;
  } else if (id === 'triangle') {
    const P = [[0, 0.82, 0], [-0.4, 0.14, 0], [0.4, 0.14, 0]], C = [0xC2603A, 0x1E4D47, 0xC89B45];
    const em = M(0xE3D7BC);
    [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => g.add(rod(T, P[a], P[b], 0.022, em)));
    P.forEach((p, i) => { const s = new T.Mesh(new T.SphereGeometry(0.09, 20, 14), M(C[i])); s.position.set(...p); g.add(s); });
    const bead = new T.Mesh(new T.SphereGeometry(0.035, 12, 8), M(0xFFFFFF, { emissive: 0x887755 })); g.add(bead); u.bead = bead; u.P = P;
  } else if (id === 'hand') {
    const skin = M(0xD9AE86), nail = M(0xE9C9A6);
    const wrist = new T.Mesh(new T.CylinderGeometry(0.12, 0.13, 0.22, 20), skin); wrist.position.y = 0.11; g.add(wrist);
    const palm = new T.Mesh(new T.BoxGeometry(0.4, 0.42, 0.2), skin); palm.position.y = 0.43; g.add(palm);
    const thumb = new T.Mesh(new T.CapsuleGeometry(0.05, 0.2, 6, 12), M(0xCB9A73)); thumb.rotation.z = Math.PI / 2 - 0.25; thumb.position.set(0.02, 0.38, 0.12); g.add(thumb);
    u.fingers = [];
    for (let i = 0; i < 4; i++) {
      const piv = new T.Group(); piv.position.set(-0.15 + i * 0.1, 0.64, 0.0); g.add(piv);
      const a = new T.Mesh(new T.CapsuleGeometry(0.043, 0.13, 6, 10), skin); a.position.y = 0.09; piv.add(a);
      const knuckle = new T.Group(); knuckle.position.y = 0.19; piv.add(knuckle);
      const b = new T.Mesh(new T.CapsuleGeometry(0.041, 0.12, 6, 10), (i === 1 || i === 2) ? nail : skin); b.position.y = 0.08; knuckle.add(b);
      piv.userData.k = knuckle; u.fingers.push(piv);
    }
    u.curl = 1;
  } else if (id === 'window') {
    const fm = M(0x1E4D47);
    const stand = new T.Mesh(new T.BoxGeometry(0.5, 0.05, 0.22), M(0xDCE6E0)); stand.position.y = 0.025; g.add(stand);
    [[0, 0.83, 0.62, 0.05], [0, 0.08, 0.62, 0.05], [-0.29, 0.455, 0.05, 0.8], [0.29, 0.455, 0.05, 0.8]].forEach(([x, y, w, h]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, 0.07), fm); b.position.set(x, y, 0); g.add(b); });
    const pane = new T.Mesh(new T.BoxGeometry(0.54, 0.72, 0.01), M(0xF6F1E7, { transparent: true, opacity: 0.55 })); pane.position.set(0, 0.455, -0.01); g.add(pane);
    const ball = new T.Mesh(new T.SphereGeometry(0.065, 20, 14), M(0xC2603A)); ball.position.set(0, 0.455, 0.06); g.add(ball); u.ball = ball;
  } else if (id === 'halves') {
    const stand = new T.Mesh(new T.CylinderGeometry(0.07, 0.11, 0.12, 16), M(0xDCE6E0)); stand.position.y = 0.06; g.add(stand);
    /* phi runs around the y axis: from -90° the half covers x < 0 (left), from +90° it covers x > 0 (right) */
    const mk = (start, c) => { const m = new T.Mesh(new T.SphereGeometry(0.3, 28, 18, start, Math.PI), M(c, { side: T.DoubleSide })); m.scale.set(1, 0.82, 1.15); m.position.y = 0.42; return m; };
    const L = mk(-Math.PI / 2, 0xB9CFC5), R = mk(Math.PI / 2, 0xE3C79C);
    g.add(L, R); u.L = L; u.R = R;
    const bm = M(0xF3EEE4); u.bridge = [];
    for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.12, 8), bm); b.rotation.z = Math.PI / 2; b.position.set(0, 0.36 + i * 0.07, 0.02 * (i - 1)); g.add(b); u.bridge.push(b); }
    u.gap = 0.03;
  } else if (id === 'wheel') {
    const legM = M(0xA8794F);
    g.add(rod(T, [-0.2, 0, 0], [0, 0.42, 0], 0.018, legM)); g.add(rod(T, [0.2, 0, 0], [0, 0.42, 0], 0.018, legM));
    const spin = new T.Group(); spin.position.y = 0.47; g.add(spin);
    const rim = new T.Mesh(new T.TorusGeometry(0.36, 0.034, 10, 56), M(0xC2603A)); spin.add(rim);
    const hub = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.07, 24), M(0xF6F1E7)); hub.rotation.x = Math.PI / 2; spin.add(hub);
    const sm = M(0xD9C3A2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; spin.add(rod(T, [Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0], [Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0], 0.011, sm)); }
    u.spin = spin; u.hub = hub;
  } else if (id === 'plane') {
    const base = new T.Mesh(new T.CylinderGeometry(0.47, 0.49, 0.04, 40), M(0xC7D6E2)); base.position.y = 0.02; g.add(base);
    const plat = new T.Mesh(new T.CylinderGeometry(0.2, 0.24, 0.1, 32), M(0x93AFC4)); plat.position.set(-0.08, 0.09, -0.04); g.add(plat);
    const peak = new T.Mesh(new T.ConeGeometry(0.07, 0.32, 20), M(0x4E7894)); peak.position.set(-0.08, 0.3, -0.04); g.add(peak);
    const p2 = new T.Mesh(new T.ConeGeometry(0.045, 0.18, 16), M(0x7E9EB6)); p2.position.set(0.27, 0.13, 0.14); g.add(p2);
    u.plat = plat; u.peak = peak; u.p2 = p2;
  } else if (id === 'sifter') {
    const bowlM = M(0xDCE6E0, { side: T.DoubleSide });
    const bowl = new T.Mesh(new T.CylinderGeometry(0.31, 0.2, 0.16, 32, 1, true), bowlM); bowl.position.y = 0.09; g.add(bowl);
    const bb = new T.Mesh(new T.CircleGeometry(0.2, 32), bowlM); bb.rotation.x = -Math.PI / 2; bb.position.y = 0.012; g.add(bb);
    const sieve = new T.Group(); sieve.position.y = 0.3; g.add(sieve);
    const ring = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.08, 40, 1, true), M(0x34425E, { side: T.DoubleSide })); sieve.add(ring);
    const mesh = new T.Mesh(new T.CircleGeometry(0.345, 24), new T.MeshBasicMaterial({ color: 0x34425E, wireframe: true, transparent: true, opacity: 0.55 })); mesh.rotation.x = -Math.PI / 2; mesh.position.y = -0.03; sieve.add(mesh);
    const stone = new T.Mesh(new T.SphereGeometry(0.06, 14, 10), M(0xA9A398)); stone.scale.set(1.2, 0.6, 0.9); stone.position.set(-0.15, 0.0, 0.05); sieve.add(stone);
    const tile = new T.Mesh(new T.BoxGeometry(0.1, 0.025, 0.1), M(0xC89B45)); tile.position.set(0.05, -0.005, -0.12); tile.rotation.y = 0.4; sieve.add(tile);
    const bead = new T.Mesh(new T.SphereGeometry(0.045, 14, 10), M(0xC2603A)); bead.position.set(0.16, 0.0, 0.08); sieve.add(bead);
    const strip = new T.Mesh(new T.BoxGeometry(0.17, 0.02, 0.04), M(0x1E4D47)); strip.position.set(-0.02, -0.005, 0.15); strip.rotation.y = -0.5; sieve.add(strip);
    u.sieve = sieve;
  } else if (id === 'puzzle') {
    const board = new T.Group(); board.position.y = 0.46; board.rotation.x = -0.18; g.add(board);
    const leg = new T.Mesh(new T.BoxGeometry(0.05, 0.42, 0.05), M(0xA8794F)); leg.position.set(0, 0.2, -0.12); leg.rotation.x = 0.35; g.add(leg);
    const back = new T.Mesh(new T.BoxGeometry(0.7, 0.7, 0.03), M(0xF3EEE4)); board.add(back);
    const fm = M(0xA8794F);
    [[0, 0.355, 0.72, 0.04], [0, -0.355, 0.72, 0.04], [-0.355, 0, 0.04, 0.72], [0.355, 0, 0.04, 0.72]].forEach(([x, y, w, h]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, 0.06), fm); b.position.set(x, y, 0.02); board.add(b); });
    const C = [0xC89B45, 0xC2603A, 0x6E9C8E, 0x4E7894], tiles = [];
    for (let i = 0; i < 4; i++) {
      const t = new T.Group(), x = (i % 2 ? 0.16 : -0.16), y = (i < 2 ? 0.16 : -0.16);
      const m = M(C[i]); const sq = new T.Mesh(new T.BoxGeometry(0.29, 0.29, 0.035), m); t.add(sq);
      const k = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.035, 14), m); k.rotation.x = Math.PI / 2; k.position.set(i % 2 ? -0.15 : 0.15, 0, 0); t.add(k);
      t.position.set(x, y, 0.035); t.userData.home = [x, y]; board.add(t); tiles.push(t);
    }
    u.tiles = tiles; u.loose = tiles[3];
  } else if (id === 'threads') {
    const fig = (x, c) => { const f = new T.Group(); const m = M(c); const b = new T.Mesh(new T.CapsuleGeometry(0.075, 0.2, 6, 12), m); b.position.y = 0.17; f.add(b); const h = new T.Mesh(new T.SphereGeometry(0.075, 16, 12), m); h.position.y = 0.42; f.add(h); f.position.x = x; return f; };
    g.add(fig(-0.34, 0xD9C3A2), fig(0.34, 0xC9B28E));
    const C = [0x1E4D47, 0xC2603A, 0x6E9C8E]; u.tubes = [];
    C.forEach((c, i) => {
      const curve = new T.CatmullRomCurve3([new T.Vector3(-0.28, 0.3 - i * 0.05, 0), new T.Vector3(0, 0.2 - i * 0.06, 0.04 * (i - 1)), new T.Vector3(0.28, 0.3 - i * 0.05, 0)]);
      const tb = new T.Mesh(new T.TubeGeometry(curve, 20, 0.013, 6, false), M(c)); g.add(tb); u.tubes.push(tb);
    });
  } else if (id === 'plate') {
    const tilt = new T.Group(); tilt.rotation.x = 0.0; g.add(tilt);
    const base = new T.Mesh(new T.CylinderGeometry(0.47, 0.42, 0.05, 48), M(0xFBF8F1)); base.position.y = 0.035; tilt.add(base);
    const rim = new T.Mesh(new T.TorusGeometry(0.455, 0.022, 8, 48), M(0xF1EBDF)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.065; tilt.add(rim);
    const spin = new T.Group(); spin.position.y = 0.064; tilt.add(spin);
    for (let i = 0; i < 7; i++) { const geo = new T.CircleGeometry(0.4, 10, Math.PI / 2 - i * Math.PI * 2 / 7 - Math.PI / 7 + 0.02, Math.PI * 2 / 7 - 0.04); geo.rotateX(-Math.PI / 2); const s = new T.Mesh(geo, M(SL7[i])); spin.add(s); }
    u.spin = spin;
  }
  return g;
}

/* Gentle idle motion (t = seconds), plus a short "show what you do" motion while play runs from 0 to 1. */
export function animTool(g, t, play = 0, still = false) {
  const u = g.userData, id = u.id, wave = play > 0 ? Math.sin(play * Math.PI) : 0, q = still ? 0 : t;
  if (id === 'river') { const z = u.boatZ + wave * 0.18 * Math.sin(play * Math.PI * 3); u.boat.position.z = z; u.boat.position.x = Math.sin(q * 0.8) * 0.06; u.boat.rotation.y = Math.sin(q * 0.6) * 0.15; }
  else if (id === 'triangle') { const k = ((q * 0.18) % 1 + 1) % 1, seg = Math.floor(k * 3), f = k * 3 - seg, A = u.P[seg], B = u.P[(seg + 1) % 3]; u.bead.position.set(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 0.03); u.bead.scale.setScalar(1 + wave * 0.6); }
  else if (id === 'hand') { const curl = u.curl * (1 - wave); u.fingers.forEach((p, i) => { p.rotation.x = curl * 1.55 + Math.sin(q * 1.2 + i) * 0.01; p.userData.k.rotation.x = curl * 1.5; }); }
  else if (id === 'window') { const y = 0.455 + wave * 0.42; u.ball.position.y = y; u.ball.position.x = (y > 0.8 ? Math.sin(t * 40) * 0.02 : 0); }
  else if (id === 'halves') { const gap = u.gap + wave * 0.14; u.L.position.x = -gap; u.R.position.x = gap; u.bridge.forEach((b) => (b.scale.y = Math.max(0.2, (gap * 2 + 0.02) / 0.12))); }
  else if (id === 'wheel') { u.spin.rotation.z = -q * 0.25 - wave * 2; u.hub.scale.setScalar(1 + wave * 0.5); }
  else if (id === 'plane') { const k = 1 - wave; u.peak.scale.y = Math.max(0.05, k); u.peak.position.y = 0.14 + 0.16 * Math.max(0.05, k); u.plat.scale.y = Math.max(0.2, 1 - wave * 0.8); u.plat.position.y = 0.04 + 0.05 * Math.max(0.2, 1 - wave * 0.8); }
  else if (id === 'sifter') { u.sieve.position.x = wave * Math.sin(play * Math.PI * 10) * 0.05; u.sieve.rotation.y = q * 0.15; }
  else if (id === 'puzzle') { const h = u.loose.userData.home, out = 1 - wave; u.loose.position.set(h[0] + out * 0.16, h[1] - out * 0.12, 0.035 + out * 0.12); u.loose.rotation.z = out * 0.5; }
  else if (id === 'threads') { u.tubes.forEach((tb, i) => { tb.position.y = Math.sin(q * 1.4 + i) * 0.008 + wave * 0.04 * (i - 1); }); }
  else if (id === 'plate') { u.spin.rotation.y = q * 0.12 + wave * 2.5; }
}
