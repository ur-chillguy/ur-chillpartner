/* ucp extras: jukebox di pojok ruangan + siang/malam mengikuti jam pengunjung.
   Dibundel dengan esbuild menjadi extras.js (lihat package.json). Bergantung pada window.__ucp dari app.js. */
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";

const U = window.__ucp;
const T = window.ucpTod;
if (U && T) boot();

function boot() {
  const scene = U.scene, renderer = U.renderer;
  const FLOOR = -0.755;
  const $ = (s, r = document) => r.querySelector(s);
  const paused = () => document.body.classList.contains("ucp-paused");

  /* ------------------------------------------------------------------ jukebox ----- */
  const JX = 2.3, JZ = -0.86;           // pojok kanan-belakang, menempel dinding kanan (x=2.6)
  const juke = new THREE.Group();
  const parts = {};

  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  function buildJuke() {
    const W = 0.62, D = 0.44;
    const wood = new THREE.MeshStandardMaterial({ color: "#7a4528", roughness: 0.5, envMapIntensity: 1.4 });
    const woodDark = new THREE.MeshStandardMaterial({ color: "#3d2417", roughness: 0.55, envMapIntensity: 1.2 });
    const chrome = new THREE.MeshStandardMaterial({ color: "#eeeae0", metalness: 1, roughness: 0.16, envMapIntensity: 5 });
    const add = (m, x, y, z) => { m.position.set(x, y, z); juke.add(m); return m; };

    // kabinet bawah
    add(new THREE.Mesh(new THREE.BoxGeometry(W, 0.46, D), wood), 0, 0.23, 0);
    // grille speaker di depan kabinet
    const grille = canvasTex(256, 220, (g, w, h) => {
      g.fillStyle = "#24160f"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,200,140,.16)"; g.lineWidth = 1;
      for (let y = 0; y < h; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (let x = 0; x < w; x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.fillStyle = "#d9d4c8"; g.fillRect(0, h * 0.30, w, 6); g.fillRect(0, h * 0.68, w, 6);
    });
    add(new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, 0.3), new THREE.MeshStandardMaterial({ map: grille, roughness: 0.8 })), 0, 0.22, D / 2 + 0.002);
    // kaki krom + bingkai bawah
    add(new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.035, D + 0.02), chrome), 0, 0.02, 0);

    // dek kontrol
    add(new THREE.Mesh(new THREE.BoxGeometry(W + 0.01, 0.13, D + 0.03), woodDark), 0, 0.525, 0.005);
    add(new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.012, D + 0.04), chrome), 0, 0.597, 0.005);
    // tombol
    const btnColors = ["#e8523a", "#f2a516", "#2fbf71", "#4aa3d8", "#e8523a", "#f2a516", "#2fbf71", "#4aa3d8"];
    btnColors.forEach((c, i) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 20),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0.25 }));
      b.rotation.x = Math.PI / 2; b.position.set(-0.2 + i * 0.057, 0.5, D / 2 + 0.024); juke.add(b);
    });
    // VU meter (bar equalizer)
    parts.bars = [];
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.006),
        new THREE.MeshBasicMaterial({ color: i < 6 ? "#3dff8f" : i < 8 ? "#ffd24a" : "#ff5a3d" }));
      m.position.set(-0.16 + i * 0.04, 0.565, D / 2 + 0.02); m.userData.i = i; juke.add(m); parts.bars.push(m);
    }

    // badan atas melengkung
    const sh = new THREE.Shape(), bodyH = 0.3, r = W / 2;
    sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, bodyH); sh.absarc(0, bodyH, r, 0, Math.PI, false); sh.lineTo(-r, 0);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 40 });
    eg.translate(0, 0, -D / 2);
    add(new THREE.Mesh(eg, wood), 0, 0.6, 0);

    // kaca belakang-menyala (kanvas, berbentuk lengkung)
    const gw = W - 0.09, gh = bodyH + r - 0.045;
    const glowTex = canvasTex(540, 640, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const R = w / 2;
      g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(0, R); g.arc(R, R, R, Math.PI, 0); g.lineTo(w, h); g.closePath(); g.clip();
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffd36b"); gr.addColorStop(.5, "#ff8a3d"); gr.addColorStop(1, "#d8392b");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const cols = ["#2fbf71", "#4aa3d8", "#f2e2b0", "#e8523a"];
      for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 4]; g.globalAlpha = .42; g.fillRect(14 + i * 14, 0, 7, h); g.fillRect(w - 21 - i * 14, 0, 7, h); }
      g.globalAlpha = 1;
      g.fillStyle = "rgba(60,20,10,.55)"; g.beginPath(); g.arc(R, R + 20, R - 70, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(25,10,6,.55)"; g.fillRect(70, R + R * .78, w - 140, h);
      g.fillStyle = "#fff2cf"; g.font = "700 44px 'Bricolage Grotesque',system-ui,sans-serif"; g.textAlign = "center"; g.fillText("ucp. hi-fi", R, h - 38);
      g.restore();
    });
    parts.glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, alphaTest: .5, toneMapped: false });
    add(new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), parts.glowMat), 0, 0.6 + gh / 2 + 0.005, D / 2 + 0.013);

    // piringan hitam yang berputar
    const grooves = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#0e0e10"; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
      for (let r2 = 30; r2 < 124; r2 += 3) { g.strokeStyle = `rgba(255,255,255,${.04 + (r2 % 9 ? 0 : .05)})`; g.beginPath(); g.arc(128, 128, r2, 0, 7); g.stroke(); }
      g.fillStyle = "#e8523a"; g.beginPath(); g.arc(128, 128, 34, 0, 7); g.fill();
      g.fillStyle = "#f6e9c9"; g.beginPath(); g.arc(128, 128, 5, 0, 7); g.fill();
      g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 100, 0.4, 1.3); g.stroke();
    });
    const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.006, 56),
      [new THREE.MeshStandardMaterial({ color: "#111", roughness: .35 }), new THREE.MeshStandardMaterial({ map: grooves, roughness: .35, metalness: .3 }), new THREE.MeshStandardMaterial({ color: "#111" })]);
    const recGroup = new THREE.Group(); recGroup.add(rec);
    recGroup.rotation.x = Math.PI / 2; recGroup.position.set(0, 0.6 + bodyH + 0.015, D / 2 + 0.03);
    juke.add(recGroup); parts.rec = rec;
    // lengan jarum
    const arm = new THREE.Group();
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16, 0.008), chrome); armBar.position.y = -0.08; arm.add(armBar);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.012), chrome); head.position.y = -0.168; arm.add(head);
    arm.position.set(0.2, 0.6 + bodyH + 0.1, D / 2 + 0.045); arm.rotation.z = 0.35; juke.add(arm); parts.arm = arm;

    // neon lengkung + tabung samping
    const hot = new THREE.MeshBasicMaterial({ color: "#ff6a2a", toneMapped: false });
    const teal = new THREE.MeshBasicMaterial({ color: "#2ff0c0", toneMapped: false });
    parts.neon = [hot, teal];
    const arc1 = new THREE.Mesh(new THREE.TorusGeometry(r - 0.012, 0.011, 10, 64, Math.PI), hot);
    arc1.position.set(0, 0.6 + bodyH, D / 2 + 0.024); juke.add(arc1);
    const arc2 = new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.007, 10, 64, Math.PI), teal);
    arc2.position.set(0, 0.6 + bodyH, D / 2 + 0.02); juke.add(arc2);
    for (const sx of [-1, 1]) {
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, bodyH, 10), hot); t1.position.set(sx * (r - 0.012), 0.6 + bodyH / 2, D / 2 + 0.024); juke.add(t1);
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, bodyH, 10), teal); t2.position.set(sx * (r - 0.05), 0.6 + bodyH / 2, D / 2 + 0.02); juke.add(t2);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.46 + 0.02, 0.018), chrome); trim.position.set(sx * (W / 2 + 0.002), 0.23, D / 2 - 0.004); juke.add(trim);
    }
    // mahkota krom
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.12), chrome); crown.position.set(0, 0.6 + bodyH + r + 0.012, 0); juke.add(crown);

    juke.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    juke.position.set(JX, FLOOR, JZ);
    juke.rotation.y = -Math.PI / 2;           // punggung ke dinding kanan, depan menghadap ruangan
    scene.add(juke);

    parts.glow = new THREE.PointLight("#ff7a2e", 0, 3.2, 2);
    parts.glow.position.set(JX - 0.5, FLOOR + 1.0, JZ); scene.add(parts.glow);
  }

  /* daftar sebagai hotspot "musik" */
  function registerJuke() {
    U.di("musik", juke, 1.32, null);
    // tombol label bernomor 8 di atas jukebox + menu kiri + tombol keyboard 8
    const spots = $("#spots");
    if (spots && !spots.querySelector('[data-key="musik"]')) {
      const b = document.createElement("button");
      b.className = "spot"; b.dataset.key = "musik"; b.type = "button"; b.setAttribute("aria-label", "Nyalakan jukebox");
      b.innerHTML = '<span class="n">8</span><span class="l">Jukebox</span>';
      b.addEventListener("click", () => window.ucpMusicClick());
      spots.appendChild(b);
    }
    const menu = $("#menu");
    if (menu && !menu.querySelector('[data-key="musik"]')) {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.key = "musik"; b.setAttribute("aria-current", "false");
      b.innerHTML = "<b>[8]</b> Jukebox";
      b.addEventListener("click", () => window.ucpMusicClick());
      menu.appendChild(b);
    }
    try { U.hu.push(["musik", "Jukebox"]); } catch (e) {}
  }

  window.ucpMusicClick = () => {
    if (!U.inPanel) {
      const mob = U.camera.aspect < 1;
      U.fly(new THREE.Vector3(mob ? 1.4 : 0.95, mob ? 0.5 : 0.22, mob ? 1.2 : -0.1),
            new THREE.Vector3(JX - 0.1, 0.12, JZ), mob ? 52 : 38, 1.4);
    }
    U.music();
  };

  const clock = new THREE.Clock();
  let barsV = new Array(9).fill(0), hue = 0;
  function jukeTick(dt, t) {
    const on = U.musicOn && !paused();
    if (on) parts.rec.parent.rotation.z = 0, parts.rec.rotation.y -= dt * 3.4;
    parts.arm.rotation.z += ((on ? 0.12 : 0.42) - parts.arm.rotation.z) * Math.min(1, dt * 4);
    for (const b of parts.bars) {
      const i = b.userData.i;
      const target = on ? 0.2 + 0.8 * Math.abs(Math.sin(t * (5.2 + i * 1.3) + i * 1.7) * Math.sin(t * 2.1 + i)) : 0.06;
      barsV[i] += (target - barsV[i]) * Math.min(1, dt * 12);
      const h = 0.01 + barsV[i] * 0.075; b.scale.y = h / 0.05; b.position.y = 0.543 + h / 2;
    }
    const pulse = on ? 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.4) : 0;
    hue = (hue + dt * (on ? 0.12 : 0)) % 1;
    parts.neon[0].color.setHSL(on ? (0.03 + hue * 0.1) % 1 : 0.04, 1, 0.55);
    parts.neon[1].color.setHSL(on ? 0.46 + Math.sin(t) * 0.06 : 0.46, 1, 0.55);
    const lampN = T.cur.lamp;
    parts.glow.intensity = 0.25 + lampN * 0.7 + pulse * 0.6;
    const k = 0.78 + lampN * 0.5 + pulse * 0.22;
    parts.glowMat.color.setRGB(k, k, k);
  }

  /* ---------------------------------------------------------- siang / malam ---- */
  const stars = (() => {
    const n = 1700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let x, y, z; do { x = Math.random() * 2 - 1; y = Math.random(); z = Math.random() * 2 - 1; } while (x * x + y * y + z * z > 1 || y < 0.03);
      const l = Math.hypot(x, y, z) || 1, r = 1380; pos.set([x / l * r, y / l * r, z / l * r], i * 3);
      const b = 0.55 + Math.random() * 0.45, tint = Math.random();
      col.set([b * (0.85 + 0.15 * tint), b * 0.92, b * (1 - 0.12 * tint)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 2.1, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
    const p = new THREE.Points(g, m); p.renderOrder = 0; p.frustumCulled = false; scene.add(p); return p;
  })();

  const moon = (() => {
    const g = new THREE.Group();
    const tex = canvasTex(256, 256, (c) => {
      c.fillStyle = "#f3efe0"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
      for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(150,150,140,${0.08 + Math.random() * 0.14})`; c.beginPath(); c.arc(30 + Math.random() * 196, 30 + Math.random() * 196, 6 + Math.random() * 22, 0, 7); c.fill(); }
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(46, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false, toneMapped: false }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: canvasTex(256, 256, (c) => { const r = c.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(210,225,255,.55)"); r.addColorStop(.25, "rgba(160,190,255,.18)"); r.addColorStop(1, "rgba(120,150,255,0)"); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }),
      transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(520, 520, 1);
    g.add(halo, disc);
    const v = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(79), THREE.MathUtils.degToRad(152));
    g.position.copy(v.multiplyScalar(1300)); g.lookAt(0, 0, 0); g.userData = { disc, halo }; g.renderOrder = 0; scene.add(g);
    return g;
  })();

  // lampu gantung (posisi sama dengan lampu di app.js) + lampu tali di pagar
  const pend = [[0, 1.12, -0.35], [-1.1, 1.3, 0.2], [1.2, 1.35, -0.6]].map(([x, y, z]) => {
    const l = new THREE.PointLight("#ffb457", 0, 4.5, 2); l.position.set(x, y, z); scene.add(l); return l;
  });
  const strings = [];
  {
    const fz = (window.__ucpFence && window.__ucpFence.z) || -4.25, fy = ((window.__ucpFence && window.__ucpFence.y) || 0.235) + 0.07;
    const mat = new THREE.MeshBasicMaterial({ color: "#ffcf80", toneMapped: false });
    const geo = new THREE.SphereGeometry(0.022, 10, 8);
    for (let x = -3.6; x <= 3.601; x += 0.3) { const m = new THREE.Mesh(geo, mat); m.position.set(x, fy - 0.03 * Math.abs(Math.sin((x + 3.6) / 0.3 * 0.5)), fz + 0.1); scene.add(m); strings.push(m); }
    strings.mat = mat;
  }

  const tint = { cloud: [], mount: [], sky: null, hemi: null };
  scene.traverse((o) => {
    if (o.isHemisphereLight) tint.hemi = o;
    if (o.isMesh && o.material) {
      const mt = o.material;
      if (mt.uniforms && mt.uniforms.sunPosition && mt.uniforms.rayleigh) tint.sky = mt;
      else if (mt.map && mt.map.image && /cloud\.png/.test(mt.map.image.src || "")) tint.cloud.push(mt);
      else if (mt.color && mt.color.getHexString && mt.color.getHexString() === "7f9a8f") tint.mount.push(mt);
    }
  });
  const MOONC = new THREE.Color('#8fa6e0');
  const fills = [];
  scene.traverse((o) => { if (o.isDirectionalLight && o !== U.sun) fills.push({ l: o, i: o.intensity, c: o.color.clone() }); });
  const dayMount = new THREE.Color("#7f9a8f"), nightMount = new THREE.Color("#1b2736");

  const pmrem = new THREE.PMREMGenerator(renderer);
  function rebakeEnv(c) {
    const es = new THREE.Scene(), sk = new Sky(); sk.scale.setScalar(80);
    const u = sk.material.uniforms;
    u.turbidity.value = c.turb; u.rayleigh.value = c.ray; u.mieCoefficient.value = c.mie; u.mieDirectionalG.value = 0.82;
    u.sunPosition.value.setFromSphericalCoords(1, THREE.MathUtils.degToRad(c.zen), THREE.MathUtils.degToRad(c.az));
    es.add(sk);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cdb48b").lerp(new THREE.Color("#1d2030"), c.dark * 0.92) }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -3; es.add(floor);
    const rt = pmrem.fromScene(es, 0.02, 0.1, 300);
    const old = scene.environment; scene.environment = rt.texture; scene.environmentIntensity = c.envI;
    if (old && old.dispose) old.dispose();
    sk.geometry.dispose(); sk.material.dispose();
  }

  let anim = null;
  function snapshot() { return { fog: new THREE.Color(scene.fog.color), hemiSky: new THREE.Color(tint.hemi.color), hemiGround: new THREE.Color(tint.hemi.groundColor), hemiI: tint.hemi.intensity, exp: renderer.toneMappingExposure, turb: tint.sky.uniforms.turbidity.value, ray: tint.sky.uniforms.rayleigh.value, mie: tint.sky.uniforms.mieCoefficient.value, dark: stars.material.opacity }; }

  function applyTod(mode, instant) {
    T.mode = mode;
    const before = snapshot();
    T.calc(T.hourFor(mode));
    const c = T.cur;
    U.dayColor.set(c.sunC);
    // posisi cahaya utama (matahari atau bulan) - arah bayangan
    const dir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(c.night ? 72 : Math.min(c.zen, 84)), THREE.MathUtils.degToRad(c.night ? 150 : c.az));
    U.sun.position.copy(dir).multiplyScalar(6); U.sun.position.y = Math.max(U.sun.position.y, 3.5);
    const to = { fog: new THREE.Color(c.fog), hemiSky: new THREE.Color(c.hemiSky), hemiGround: new THREE.Color(c.hemiGround), hemiI: c.hemiI, exp: c.exp, turb: c.turb, ray: c.ray, mie: c.mie, dark: c.dark };
    anim = { t0: performance.now(), dur: instant ? 1 : 1600, from: before, to };
    setTimeout(() => rebakeEnv(c), instant ? 0 : 1500);
    updateChip();
  }

  function stepAnim(now) {
    if (!anim) return;
    const k = Math.min(1, (now - anim.t0) / anim.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const f = anim.from, t = anim.to, L = (a, b) => a + (b - a) * e;
    scene.fog.color.copy(f.fog).lerp(t.fog, e);
    tint.hemi.color.copy(f.hemiSky).lerp(t.hemiSky, e); tint.hemi.groundColor.copy(f.hemiGround).lerp(t.hemiGround, e); tint.hemi.intensity = L(f.hemiI, t.hemiI);
    renderer.toneMappingExposure = L(f.exp, t.exp);
    const u = tint.sky.uniforms; u.turbidity.value = L(f.turb, t.turb); u.rayleigh.value = L(f.ray, t.ray); u.mieCoefficient.value = L(f.mie, t.mie);
    const dark = L(f.dark, t.dark);
    stars.material.opacity = Math.max(0, (dark - 0.15) / 0.85) * 0.95;
    moon.userData.disc.material.opacity = Math.max(0, (dark - 0.35) / 0.65); moon.userData.halo.material.opacity = Math.max(0, (dark - 0.3) / 0.7);
    moon.visible = dark > 0.36; stars.visible = dark > 0.16;
    tint.cloud.forEach((m) => { m.color.setRGB(1, 1, 1).lerp(new THREE.Color("#262d4a"), dark * 0.85); m.opacity = 0.92 - dark * 0.45; });
    tint.mount.forEach((m) => m.color.copy(dayMount).lerp(nightMount, dark));
    const lamp = T.cur.lamp;
    pend.forEach((l) => (l.intensity = lamp * 1.05));
    fills.forEach((f) => { f.l.intensity = f.i * (1 - dark * 0.88); f.l.color.copy(f.c).lerp(MOONC, dark * 0.8); });
    strings.mat.color.setRGB(1, 0.8, 0.5).multiplyScalar(0.12 + lamp * 1.3);
    if (k >= 1) anim = null;
  }

  /* ------------------------------------------------------------ chip jam ----- */
  const MODES = ["auto", "pagi", "siang", "sore", "malam"];
  const chip = document.createElement("button");
  chip.className = "chip"; chip.id = "ucp-time"; chip.type = "button";
  chip.innerHTML = '<span class="ti" aria-hidden="true"></span><span class="tl"></span>';
  const tools = $(".top .tools"); if (tools) tools.insertBefore(chip, tools.firstChild);
  function updateChip() {
    const m = T.mode, c = T.cur;
    chip.querySelector(".tl").textContent = m === "auto" ? `Jam ${String(Math.floor(c.hour)).padStart(2, "0")}:${String(Math.floor((c.hour % 1) * 60)).padStart(2, "0")} · ${c.label}` : c.label;
    chip.querySelector(".ti").textContent = c.dark > 0.5 ? "☾" : c.zen > 76 ? "◐" : "☀";
    chip.setAttribute("aria-label", `Waktu di meja: ${m === "auto" ? "otomatis, ikut jam kamu" : m}. Ketuk untuk ganti.`);
  }
  chip.addEventListener("click", () => {
    const i = MODES.indexOf(T.mode === "x" ? "auto" : T.mode);
    applyTod(MODES[(i + 1) % MODES.length], false);
  });

  /* ------------------------------------------------------------- jalan ---- */
  buildJuke(); registerJuke();
  const fogIsObj = scene.fog && scene.fog.color;
  if (fogIsObj && tint.hemi && tint.sky) applyTod(T.mode, true);
  setInterval(() => { if (T.mode === "auto" && Math.abs(T.nowHour() - T.cur.hour) > 0.1) applyTod("auto", false); }, 60000);

  let last = performance.now();
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!paused()) jukeTick(dt, now / 1000);
    stepAnim(now);
    if (stars.visible && !paused()) stars.material.size = 2.0 + Math.sin(now / 900) * 0.25;
    requestAnimationFrame(loop);
  })(last);
}
