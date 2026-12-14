(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const scene=!!$('#gl'), panel=$('#pbody'), root=scene?panel:document;
let reference='';
const projects={larose:'reel/larose',arjuna:'reel/arjuna',raga:'reel/raga',perhapi:'v/perhapi',portal:'reel/portal',coffee:'reel/coffee'};
const openPanel=key=>{const b=$(`#menu [data-key="${key}"]`);if(b)b.click()};
function setReference(){const f=$('.ucp-brief',root);if(f)f.elements.reference.value=reference;return f;}
function initBrief(){const f=$('.ucp-brief',root);if(!f||f.dataset.ready)return;f.dataset.ready='1';setReference();const status=$('.ucp-status',f),out=$('.ucp-output',f);f.addEventListener('submit',async e=>{e.preventDefault();const v=f.elements;const msg=['Halo ur.chillpartner! Aku ingin ngobrol tentang kebutuhan digital.','Jenis kebutuhan: '+(v.kind.value||'Masih ingin diskusi'),'Proses sekarang: '+(v.current.value.trim()||'-'),'Bagian yang ingin dirapikan: '+(v.goal.value.trim()||'-'),...(v.reference.value?['Referensi karya: '+v.reference.value]:[])].join('\n');out.value=msg;out.hidden=false;try{await navigator.clipboard.writeText(msg);status.textContent='Ringkasan disalin. Buka Instagram dan tempel ke DM.'}catch{out.focus();out.select();status.textContent='Salin ringkasan secara manual, lalu tempel ke DM.'}});f.addEventListener('reset',()=>{reference='';setTimeout(()=>{out.value='';out.hidden=true;status.textContent='Draf dikosongkan.';setReference()},0)})}
function initWorks(){const filter=$('.ucp-filter',root);if(!filter||filter.dataset.ready)return;filter.dataset.ready='1';const items=$$(scene?'.proj':'.wk',root),search=$('.ucp-search',filter),count=$('.ucp-count',filter),reset=$('.ucp-reset',filter);let type='all';for(const item of items){const title=$(scene?'.pick b':'h3',item)?.textContent.trim()||'Karya';const status=$(scene?'.pick .mono':'.st',item)?.textContent.trim()||'';item.dataset.type=status.toLowerCase().startsWith('demo')?'demo':'klien';const box=$(scene?'.more':'.act',item);if(!box)continue;const b=document.createElement('button');b.type='button';b.className='ucp-secondary ucp-project-cta';b.textContent='Bahas kebutuhan serupa';box.append(b);b.addEventListener('click',()=>{reference=title+' — '+status;if(scene)openPanel('kontak');const f=setReference();if(f){f.scrollIntoView({block:'nearest'});f.elements.kind.focus({preventScroll:true})}})}function update(){const q=search.value.trim().toLowerCase();let n=0;for(const i of items){i.hidden=!( (type==='all'||i.dataset.type===type)&&i.textContent.toLowerCase().includes(q));if(i.hidden)$$('video',i).forEach(v=>v.pause());else n++}count.textContent=n?`${n} dari ${items.length} karya`:'Tidak ada karya yang cocok.';reset.hidden=n>0; }$$('[data-filter]',filter).forEach(b=>b.addEventListener('click',()=>{type=b.dataset.filter;$$('[data-filter]',filter).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()}));search.addEventListener('input',update);reset.addEventListener('click',()=>{type='all';search.value='';$$('[data-filter]',filter).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter==='all')));update();search.focus()});update()}
if(scene){const welcome=$('.ucp-welcome'),tools=$('.ucp-scene-tools'),help=$('.ucp-helptext'),motion=$('#ucp-motion');let entered=false;function ready(){if(!entered&&document.body.classList.contains('in')){entered=true;welcome.hidden=false;tools.hidden=false}}new MutationObserver(ready).observe(document.body,{attributes:true,attributeFilter:['class']});ready();$('.ucp-welcome-close').addEventListener('click',()=>welcome.hidden=true);$$('[data-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();welcome.hidden=true;openPanel(b.dataset.open)}));$('#ucp-help').addEventListener('click',e=>{help.hidden=!help.hidden;e.currentTarget.setAttribute('aria-expanded',String(!help.hidden))});function pause(on){document.body.classList.toggle('ucp-paused',on);motion.setAttribute('aria-pressed',String(on));motion.textContent=on?'Lanjut gerak':'Jeda gerak';if(on)$$('video').forEach(v=>v.pause())}motion.addEventListener('click',()=>pause(!document.body.classList.contains('ucp-paused')));if(matchMedia('(prefers-reduced-motion: reduce)').matches)pause(true);new MutationObserver(()=>{initWorks();initBrief()}).observe(panel,{childList:true,subtree:false});setTimeout(()=>{if(!entered&&!$('#loader').hidden)$('#ucp-slow').hidden=false},9000);}
else{const b=$('.ucp-menu'),links=$('#ucp-links');b.addEventListener('click',()=>{const on=links.classList.toggle('ucp-expanded');b.setAttribute('aria-expanded',String(on))});$$('a',links).forEach(a=>a.addEventListener('click',()=>{links.classList.remove('ucp-expanded');b.setAttribute('aria-expanded','false')}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('ucp-expanded')){links.classList.remove('ucp-expanded');b.setAttribute('aria-expanded','false');b.focus()}});initWorks();initBrief()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)$$('video').forEach(v=>v.pause())});
/* pratinjau video melayang saat hover/fokus thumbnail reel (hanya pointer halus) */
(function(){if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
const pop=document.createElement('div');pop.className='ucp-reelpop';pop.hidden=true;pop.setAttribute('aria-hidden','true');
const pv=document.createElement('video');pv.muted=true;pv.loop=true;pv.playsInline=true;pv.preload='auto';pop.append(pv);document.body.append(pop);
let cur=null,tok=0;
function srcOf(el){const v=el.querySelector('video');return v?(v.currentSrc||v.dataset.src||v.getAttribute('src')):null}
function place(el){const r=el.getBoundingClientRect(),vw=innerWidth,vh=innerHeight;const ar=(pv.videoWidth&&pv.videoHeight)?pv.videoWidth/pv.videoHeight:9/16;
let h=Math.min(vh*.72,640),w=h*ar;const maxW=Math.min(vw*.4,520);if(w>maxW){w=maxW;h=w/ar}
const gap=18,left=r.left-gap-w,right=vw-r.right-gap-w;let x;
if(left>=12)x=r.left-gap-w;else if(right>=12)x=r.right+gap;else x=Math.max(12,Math.min(vw-w-12,r.left+r.width/2-w/2));
let y=r.top+r.height/2-h/2;y=Math.max(12,Math.min(vh-h-12,y));
Object.assign(pop.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'})}
function show(el){const s=srcOf(el);if(!s||document.body.classList.contains('ucp-paused'))return;cur=el;const my=++tok;
if(!pv.src.endsWith(s.split('/').pop()))pv.src=s;place(el);pop.hidden=false;requestAnimationFrame(()=>{if(my===tok)pop.classList.add('on')});
pv.onloadedmetadata=()=>{if(my===tok&&cur)place(cur)};const p=pv.play();if(p&&p.catch)p.catch(()=>{})}
function hide(){tok++;cur=null;pop.classList.remove('on');pv.pause();setTimeout(()=>{if(!cur)pop.hidden=true},160)}
document.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('[data-reel],.thumb');if(el&&el!==cur)show(el)});
document.addEventListener('pointerout',e=>{if(!cur)return;const to=e.relatedTarget;if(!to||!cur.contains(to))hide()});
document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-reel],.thumb');if(el)show(el)});
document.addEventListener('focusout',hide);document.addEventListener('scroll',()=>{if(cur)place(cur)},true);
addEventListener('resize',()=>{if(cur)place(cur)});addEventListener('blur',hide);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
})();
})();
