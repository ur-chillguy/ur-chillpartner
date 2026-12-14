/* ucp time-of-day: dipakai app.js saat load. Jam diambil dari perangkat pengunjung. */
(function(){
  var K=[ // jam, zen, az, sunI, sunC, hemiSky, hemiGround, hemiI, fog, envI, exp, turb, ray, mie
    [0,   112,150,.55,"#9db4ff","#20305f","#0b0f1c",.34,"#0b1226",.10,1.08,2.0,.20,.003],
    [5,   112,150,.55,"#9db4ff","#20305f","#0b0f1c",.34,"#0b1226",.10,1.08,2.0,.20,.003],
    [5.75, 97,120,.55,"#c9a0b8","#6a5a80","#3a3040",.38,"#3a3a5c",.16,1.04,2.6,.60,.004],
    [6.25, 87,114,1.7,"#ffb98a","#ffd2b0","#c9a27a",.42,"#f0c9a8",.22,.96,3.2,1.2,.006],
    [7.5,  74,128,3.0,"#ffe2c0","#e6f0ff","#d8c3a0",.50,"#d8e0e6",.26,.93,2.6,1.4,.005],
    [10,   62,142,3.6,"#fff1dc","#dff0ff","#d8c3a0",.55,"#c3dbe7",.28,.92,2.4,1.4,.004],
    [12.5, 58,168,3.6,"#fff1dc","#dff0ff","#d8c3a0",.55,"#c3dbe7",.28,.92,2.4,1.4,.004],
    [15,   64,196,3.5,"#ffe9cc","#dff0ff","#d8c3a0",.55,"#c6dae4",.28,.92,2.5,1.4,.004],
    [17,   80,214,2.6,"#ffc98a","#ffd9b0","#c9a27a",.50,"#e8c39a",.26,.95,3.6,1.7,.007],
    [17.75,89,224,1.6,"#ff9f6b","#ffc3a0","#a98065",.44,"#e7a07a",.22,.98,4.2,1.9,.008],
    [18.5, 98,232,.75,"#b58fb8","#6a5a80","#3a3040",.38,"#5a4a70",.16,1.04,3.0,.8,.005],
    [19.25,112,150,.55,"#9db4ff","#20305f","#0b0f1c",.34,"#0b1226",.10,1.08,2.0,.20,.003],
    [24,   112,150,.55,"#9db4ff","#20305f","#0b0f1c",.34,"#0b1226",.10,1.08,2.0,.20,.003]
  ];
  var NUM=["zen","az","sunI","","","","hemiI","","envI","exp","turb","ray","mie"];
  function hex(c){return [parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
  function mixc(a,b,t){var x=hex(a),y=hex(b),o=[0,1,2].map(function(i){return Math.round(x[i]+(y[i]-x[i])*t)});
    return "#"+o.map(function(v){return ("0"+v.toString(16)).slice(-2)}).join("")}
  var cur={};
  function calc(h){
    h=((h%24)+24)%24;
    var i=0;while(i<K.length-2&&h>=K[i+1][0])i++;
    var a=K[i],b=K[i+1],t=(h-a[0])/(b[0]-a[0]);
    function n(j){return a[j]+(b[j]-a[j])*t}
    cur.hour=h;cur.zen=n(1);cur.az=n(2);cur.sunI=n(3);cur.sunC=mixc(a[4],b[4],t);
    cur.hemiSky=mixc(a[5],b[5],t);cur.hemiGround=mixc(a[6],b[6],t);cur.hemiI=n(7);
    cur.fog=mixc(a[8],b[8],t);cur.envI=n(9);cur.exp=n(10);cur.turb=n(11);cur.ray=n(12);cur.mie=n(13);
    cur.night=cur.zen>94;
    cur.dark=Math.max(0,Math.min(1,(cur.zen-84)/(104-84)));   // 0 siang .. 1 malam (untuk bintang)
    cur.lamp=Math.max(0,Math.min(1,(cur.zen-86)/(98-86)));    // lampu menyala bertahap saat senja
    cur.label=h<4.5?"Malam":h<6.5?"Subuh":h<10.5?"Pagi":h<15?"Siang":h<17.5?"Sore":h<18.8?"Senja":"Malam";
    return cur;
  }
  var PRESET={pagi:8,siang:12.5,sore:17.2,malam:21.5};
  function nowHour(){var d=new Date();return d.getHours()+d.getMinutes()/60}
  var mode="auto";
  try{var q=new URLSearchParams(location.search).get("jam");
    if(q&&PRESET[q]!==undefined)mode=q;else if(q&&!isNaN(parseFloat(q))){mode="x";PRESET.x=parseFloat(q)}}catch(e){}
  window.ucpTod={cur:cur,calc:calc,preset:PRESET,nowHour:nowHour,mode:mode,
    hourFor:function(m){return m==="auto"?nowHour():PRESET[m]}};
  calc(window.ucpTod.hourFor(mode));
})();
