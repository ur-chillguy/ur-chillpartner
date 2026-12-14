#!/usr/bin/env python3
"""Patch the minified Meja Pantai bundle (app.js).

Source asli (src/main.js) hilang, jadi perubahan dilakukan lewat skrip ini.
Aman dijalankan ulang: skrip selalu mulai dari tools/app.base.js (salinan bundle sebelum dipatch).
Pakai:  python3 tools/patch_bundle.py
"""
import re, pathlib, sys

root = pathlib.Path(__file__).resolve().parent.parent
base = root / "tools" / "app.base.js"
if not base.exists():
    base.write_text((root / "app.js").read_text())
s = base.read_text()


def sub(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f"PATCH GAGAL: ditemukan {n}x (harus {count}x): {old[:90]!r}")
    s = s.replace(old, new)


# 1. Hook internal untuk extras.js ---------------------------------------------------------
sub(
    "window.__ucp={camera:Tt,controls:bt,scene:ui,renderer:Bt}",
    "window.__ucp={camera:Tt,controls:bt,scene:ui,renderer:Bt,"
    "get li(){return li},get Dp(){return Dp},di:di,fly:Vu,music:hr,"
    "get musicOn(){return Bn},get sun(){return Lt},get sky(){return Ky},get sunVec(){return Ga},"
    "get dayColor(){return wM},get chill(){return Ni},get inPanel(){return zn},"
    "get lite(){return no},get hu(){return hu}}",
)

# 2. Boombox di meja dihapus (diganti jukebox di pojok ruangan oleh extras.js) -------------
sub(
    'lr("m/BoomBox.json",i=>{i.scale.setScalar(7),i.position.set(-.4,.069,-.38),i.rotation.y=.55,ct.add(i),lu=i,di("musik",i,.06,null),li.musik.root=i});',
    "",
)

# 2b. Klik jukebox -> terbang ke jukebox lalu nyalakan musik
sub("xp={musik:()=>hr(),santai:EM}", "xp={musik:()=>window.ucpMusicClick?window.ucpMusicClick():hr(),santai:EM}")

# 3. Pagar depan menerus (tanpa celah tengah), tiang tiap 1,2 m, baluster rapat ----------
old_fence = (
    'let Ke=new Ze;c.add(Ke);for(let K=-3.6;K<=3.61;K+=.6){if(Math.abs(K)<.6)continue;'
    'let ce=new ee(new dt(.06,.95,.06),be);ce.position.set(K,n+.475,f+.05),ce.castShadow=!0,Ke.add(ce)}'
    'for(let K of[-1,1]){let ce=new ee(new dt(3.05,.05,.1),be);ce.position.set(K*2.12,n+.96,f+.05),Ke.add(ce);'
    'let Q=new ee(new Et(.012,.012,3,8),new ke({color:"#c9ad85",roughness:1}));'
    'Q.rotation.z=Math.PI/2,Q.position.set(K*2.12,n+.55,f+.05),Ke.add(Q)}'
)
new_fence = (
    'let Ke=new Ze;c.add(Ke);'
    # tiang
    'for(let K=-3.6;K<=3.61;K+=1.2){let ce=new ee(new dt(.09,1.02,.09),be);'
    'ce.position.set(K,n+.51,f+.05),ce.castShadow=!0,Ke.add(ce);'
    'let cap=new ee(new dt(.12,.03,.12),be);cap.position.set(K,n+1.035,f+.05),Ke.add(cap)}'
    # baluster rapat, lewati posisi tiang
    'for(let K=-3.6;K<=3.601;K+=.15){let r=Math.abs(((K+3.6)/1.2)-Math.round((K+3.6)/1.2));if(r<.06)continue;'
    'let ce=new ee(new dt(.03,.9,.03),be);ce.position.set(K,n+.5,f+.05),ce.castShadow=!0,Ke.add(ce)}'
    # pegangan atas, rel tengah, rel bawah: satu batang menerus
    'let rl=new ee(new dt(7.42,.06,.13),be);rl.position.set(0,n+.99,f+.05),rl.castShadow=!0,Ke.add(rl);'
    'let rm=new ee(new Et(.013,.013,7.3,8),new ke({color:"#c9ad85",roughness:1}));'
    'rm.rotation.z=Math.PI/2,rm.position.set(0,n+.55,f+.05),Ke.add(rm);'
    'let rb=new ee(new dt(7.3,.04,.05),be);rb.position.set(0,n+.12,f+.05),Ke.add(rb);'
    'window.__ucpFence={y:n+.99,z:f+.05};'
)
sub(old_fence, new_fence)

# 4. Siang/malam mengikuti jam pengunjung ---------------------------------------------------
sub(
    "let u=new w().setFromSphericalCoords(1,Yt.degToRad(62),Yt.degToRad(168));h.sunPosition.value.copy(u);",
    "let u=new w().setFromSphericalCoords(1,Yt.degToRad(window.ucpTod.cur.zen),Yt.degToRad(window.ucpTod.cur.az));h.sunPosition.value.copy(u);",
)
sub(
    "h.turbidity.value=2.4,h.rayleigh.value=1.4,h.mieCoefficient.value=.004,h.mieDirectionalG.value=.82;",
    "h.turbidity.value=window.ucpTod.cur.turb,h.rayleigh.value=window.ucpTod.cur.ray,h.mieCoefficient.value=window.ucpTod.cur.mie,h.mieDirectionalG.value=.82;",
)
sub("i.environmentIntensity=.28;", "i.environmentIntensity=window.ucpTod.cur.envI;")
sub('i.fog=new na("#c3dbe7",220,3600)', "i.fog=new na(window.ucpTod.cur.fog,220,3600)")
sub('Bt.toneMappingExposure=.92;', "Bt.toneMappingExposure=window.ucpTod.cur.exp;")
sub('new ga("#dff0ff","#d8c3a0",.55)', "new ga(window.ucpTod.cur.hemiSky,window.ucpTod.cur.hemiGround,window.ucpTod.cur.hemiI)")
sub('var Lt=new Ji("#fff1dc",3.6);', 'var Lt=new Ji(window.ucpTod.cur.sunC,window.ucpTod.cur.sunI);')
sub('wM=new xe("#fff1dc")', "wM=new xe(window.ucpTod.cur.sunC)")
sub(
    "Lt.intensity+=((Ni?2.7:3.6)-Lt.intensity)*.04,Lt.color.lerp(Ni?TM:wM,.04)",
    "Lt.intensity+=((Ni&&!window.ucpTod.cur.night?2.7:window.ucpTod.cur.sunI)-Lt.intensity)*.04,"
    "Lt.color.lerp(Ni&&!window.ucpTod.cur.night?TM:wM,.04)",
)
sub(
    "Ni?Ga.setFromSphericalCoords(1,Yt.degToRad(80),Yt.degToRad(168)):Ga.setFromSphericalCoords(1,Yt.degToRad(62),Yt.degToRad(168))",
    "Ni&&!window.ucpTod.cur.night?Ga.setFromSphericalCoords(1,Yt.degToRad(80),Yt.degToRad(168)):"
    "Ga.setFromSphericalCoords(1,Yt.degToRad(window.ucpTod.cur.zen),Yt.degToRad(window.ucpTod.cur.az))",
)

# 5. GLSL: smoothstep(edge0 > edge1) itu undefined di spesifikasi -> bisa NaN/hitam di GPU tertentu
#    smoothstep(a,b,x) == 1 - smoothstep(b,a,x)
glsl_fix = 0


def fix_ss(m):
    global glsl_fix
    a, b, x = (g.strip() for g in m.groups())
    try:
        va = float(re.sub(r"\s", "", a)) if re.fullmatch(r"[-+]?\d*\.?\d+", a.strip()) else None
        vb = float(re.sub(r"\s", "", b)) if re.fullmatch(r"[-+]?\d*\.?\d+", b.strip()) else None
    except ValueError:
        va = vb = None
    reversed_ = False
    if va is not None and vb is not None:
        reversed_ = va > vb
    else:
        # bentuk "uWater + .2, uWater + .04": bandingkan angka belakang jika dasarnya sama
        ma = re.fullmatch(r"(\w+)\s*\+\s*(\.?\d+\.?\d*)", a)
        mb = re.fullmatch(r"(\w+)\s*\+\s*(\.?\d+\.?\d*)", b)
        if ma and mb and ma.group(1) == mb.group(1):
            reversed_ = float(ma.group(2)) > float(mb.group(2))
    if not reversed_:
        return m.group(0)
    glsl_fix += 1
    return f"(1. - smoothstep({b}, {a}, {x}))"


# hanya yang BUKAN panggilan JS (Yt.smoothstep) dan yang argumennya sederhana
s = re.sub(
    r"(?<![\w.])smoothstep\(\s*([-\w.+ ]+?)\s*,\s*([-\w.+ ]+?)\s*,\s*([\w.+\- ]+?(?:\([^()]*\))?)\s*\)",
    fix_ss,
    s,
)
sub("smoothstep(1.,.45,uv.y)","(1.-smoothstep(.45,1.,uv.y))")
print("smoothstep terbalik diperbaiki:", glsl_fix+1)

# 5b. Glitch hitam: nilai HDR tak berhingga/NaN (disk matahari di Sky, half-float) menyebar lewat bloom jadi blok hitam
sub("gl_FragColor = vec4( retColor, 1.0 );", "retColor = any(isnan(retColor)) || any(isinf(retColor)) ? vec3(0.0) : retColor; gl_FragColor = vec4( min(retColor, vec3(24.0)), 1.0 );")
sub("vec4 texel = texture2D( tDiffuse, vUv );\n\n\t\t\tfloat v = luminance( texel.xyz );",
    "vec4 texel = texture2D( tDiffuse, vUv );\n\n\t\t\tif ( any( isnan( texel ) ) || any( isinf( texel ) ) ) texel = vec4( 0.0 );\n\t\t\ttexel.rgb = min( texel.rgb, vec3( 32.0 ) );\n\n\t\t\tfloat v = luminance( texel.xyz );")

# 6. Snippet jam di awal bundle ---------------------------------------------------------------
tod = (root / "tools" / "tod-head.js").read_text()
s = tod + "\n" + s

(root / "app.js").write_text(s)
print("OK app.js", len(s))
