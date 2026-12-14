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
    const W = 0.74, D = 0.42, H = 0.6;
    const wood = new THREE.MeshStandardMaterial({ color: "#6b4a35", roughness: 0.55, envMapIntensity: 1.2 });
    const walnut = new THREE.MeshStandardMaterial({ color: "#4a2f20", roughness: 0.42, envMapIntensity: 1.5 });
    const brass = new THREE.MeshStandardMaterial({ color: "#d1a24a", metalness: 1, roughness: 0.25, envMapIntensity: 4 });
    const steel = new THREE.MeshStandardMaterial({ color: "#d9d9d6", metalness: 1, roughness: 0.2, envMapIntensity: 4 });
    const add = (m, x, y, z, p = juke) => { m.position.set(x, y, z); p.add(m); return m; };
    const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

    // lemari rendah dengan kaki
    add(box(W, H - 0.08, D, wood), 0, 0.08 + (H - 0.08) / 2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.09, 10), walnut);
      l.position.set(sx * (W / 2 - 0.05), 0.045, sz * (D / 2 - 0.05)); juke.add(l);
    }
    // dua pintu + gagang kuningan
    for (const sx of [-1, 1]) {
      add(box(W / 2 - 0.05, H - 0.2, 0.012, walnut), sx * (W / 4), 0.08 + (H - 0.08) / 2, D / 2 + 0.003);
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 10), brass);
      hd.position.set(sx * 0.035, 0.34, D / 2 + 0.03); juke.add(hd);
    }
    add(box(W + 0.03, 0.025, D + 0.03, walnut), 0, H + 0.0125, 0);   // papan atas

    // plinth pemutar
    const top = H + 0.025, pw = 0.58, pd = 0.36, ph = 0.06;
    add(box(pw, ph, pd, walnut), 0, top + ph / 2, 0);
    const py = top + ph;
    // platter + piringan hitam
    const px = -0.07, pz = 0.0;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.012, 56), steel), px, py + 0.006, pz);
    const labelTex = canvasTex(256, 256, (g) => {
      g.fillStyle = "#101012"; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
      for (let r = 52; r < 124; r += 2.4) { g.strokeStyle = `rgba(255,255,255,${.035 + (Math.round(r) % 7 ? 0 : .05)})`; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); }
      g.fillStyle = "#3a8fc2"; g.beginPath(); g.arc(128, 128, 48, 0, 7); g.fill();
      g.fillStyle = "#e9f4fb"; g.font = "700 15px sans-serif"; g.textAlign = "center"; g.fillText("ucp. records", 128, 112); g.font = "11px sans-serif"; g.fillText("SIDE A · 33⅓ RPM", 128, 150);
      g.fillStyle = "#222"; g.beginPath(); g.arc(128, 128, 5, 0, 7); g.fill();
      g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 96, 3.8, 4.7); g.stroke();
    });
    const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.004, 64),
      [new THREE.MeshStandardMaterial({ color: "#0f0f10", roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.28, metalness: 0.25 }), new THREE.MeshStandardMaterial({ color: "#0f0f10" })]);
    const recG = new THREE.Group(); recG.add(rec); recG.position.set(px, py + 0.014, pz); juke.add(recG); parts.rec = rec;
    // spindle
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.018, 8), steel), px, py + 0.022, pz);

    // tonearm
    const arm = new THREE.Group(); arm.position.set(0.2, py + 0.05, -0.1);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.05, 20), steel), 0, -0.025, 0, arm);
    const bar = box(0.007, 0.007, 0.25, steel); bar.position.set(0, 0.005, 0.12); arm.add(bar);
    const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 14), new THREE.MeshStandardMaterial({ color: "#222", roughness: .5 })); cw.rotation.x = Math.PI / 2; cw.position.set(0, 0.005, -0.04); arm.add(cw);
    const hd = box(0.02, 0.01, 0.032, new THREE.MeshStandardMaterial({ color: "#c33a2e", roughness: .4 })); hd.position.set(0, 0.0, 0.26); arm.add(hd);
    juke.add(arm); parts.arm = arm;

    // knob kuningan + tombol
    for (let i = 0; i < 2; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 18), brass); k.position.set(0.2 + i * 0.05, py + 0.007, 0.14); juke.add(k); }
    parts.led = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), new THREE.MeshBasicMaterial({ color: "#ff4a2a", toneMapped: false })); parts.led.position.set(0.12, py + 0.004, 0.15); juke.add(parts.led);

    // tutup akrilik transparan, terbuka
    const glass = new THREE.MeshStandardMaterial({ color: "#dff3ff", transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0, envMapIntensity: 3, depthWrite: false, side: THREE.DoubleSide });
    const lid = new THREE.Group(); lid.position.set(0, py + 0.002, -pd / 2 + 0.012);
    const lw = pw - 0.02, ld = pd - 0.02, lh = 0.075;
    add(new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), glass), 0, lh, ld / 2, lid).rotation.x = -Math.PI / 2;
    add(new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), glass), 0, lh / 2, ld, lid);
    for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(ld, lh), glass); s.rotation.y = Math.PI / 2; s.position.set(sx * lw / 2, lh / 2, ld / 2); lid.add(s); }
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(lw, lh, ld)), new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 }));
    frame.position.set(0, lh / 2, ld / 2); lid.add(frame);
    lid.rotation.x = -1.78; juke.add(lid);

    // beberapa sampul piringan bersandar di sisi kiri lemari
    const cols = ["#d9573a", "#2f6f8f", "#e6b64a", "#3d3d46"];
    cols.forEach((c, i) => { const s = box(0.012, 0.3, 0.3, new THREE.MeshStandardMaterial({ color: c, roughness: .7 })); s.position.set(-W / 2 - 0.05 - i * 0.016, 0.15 + 0.0, 0.02); s.rotation.z = -0.12 - i * 0.015; juke.add(s); });

    juke.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    glass.opacity = 0.2; lid.traverse((o) => { o.castShadow = false; });
    juke.position.set(JX, FLOOR, JZ);
    juke.rotation.y = -Math.PI / 2;
    scene.add(juke);

    parts.glow = new THREE.PointLight("#ffb065", 0, 2.8, 2);
    parts.glow.position.set(JX - 0.35, FLOOR + 0.95, JZ); scene.add(parts.glow);
  }

  /* daftar sebagai hotspot "musik" */
  function registerJuke() {
    U.di("musik", juke, 0.95, null);
    // tombol label bernomor 8 di atas jukebox + menu kiri + tombol keyboard 8
    const spots = $("#spots");
    if (spots && !spots.querySelector('[data-key="musik"]')) {
      const b = document.createElement("button");
      b.className = "spot"; b.dataset.key = "musik"; b.type = "button"; b.setAttribute("aria-label", "Putar piringan hitam");
      b.innerHTML = '<span class="n">8</span><span class="l">Piringan</span>';
      b.addEventListener("click", () => window.ucpMusicClick());
      spots.appendChild(b);
    }
    const menu = $("#menu");
    if (menu && !menu.querySelector('[data-key="musik"]')) {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.key = "musik"; b.setAttribute("aria-current", "false");
      b.innerHTML = "<b>[8]</b> Piringan";
      b.addEventListener("click", () => window.ucpMusicClick());
      menu.appendChild(b);
    }
    try { U.hu.push(["musik", "Piringan"]); } catch (e) {}
  }

  window.ucpMusicClick = () => {
    if (!U.inPanel) {
      const mob = U.camera.aspect < 1;
      U.fly(new THREE.Vector3(mob ? 1.2 : 0.75, mob ? 0.75 : 0.62, mob ? 1.0 : 0.15),
            new THREE.Vector3(JX - 0.1, 0.08, JZ), mob ? 52 : 40, 1.4);
    }
    U.music();
  };

  function jukeTick(dt, t) {
    const on = U.musicOn && !paused();
    if (on) parts.rec.rotation.y -= dt * 3.5;
    // jarum: ke piringan saat musik nyala, kembali ke sandaran saat mati
    parts.arm.rotation.y += ((on ? -0.72 : 0.0) - parts.arm.rotation.y) * Math.min(1, dt * 3);
    parts.led.material.color.set(on ? "#4dff8a" : "#ff4a2a");
    const lampN = T.cur.lamp, pulse = on ? 0.5 + 0.5 * Math.sin(t * 2.6) : 0;
    parts.glow.intensity = 0.15 + lampN * 0.7 + pulse * 0.25;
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
