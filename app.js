/* Deck the tree: interface, saved state, dragging. */
{
const $=s=>document.querySelector(s),R=(a,b)=>a+Math.random()*(b-a),uid=()=>Math.random().toString(36).slice(2,9),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLS=['#d9443f','#f2c14e','#d6dde8','#3a7bd5','#8e5bd6','#2f9a5f','#ff7eb6','#ffffff','#e8873a','#1d2f5c'];
const TYPES=[['ball','Bauble'],['drop','Glass drop'],['star','Star'],['heart','Heart'],['bell','Bell'],['cane','Cane'],['flake','Snowflake'],['ginger','Ginger'],['icicle','Icicle'],['lantern','Lantern'],['photo','Photo'],['gift','Present']];
const COL=new Set(['ball','drop','star','heart','lantern','gift']),KNOWN=new Set(TYPES.map(t=>t[0]));
const MSG=['A pair of extremely fuzzy socks. Your toes will never be cold again.','A mug of hot chocolate, piled high with marshmallows.','One coupon, valid for a guilt-free afternoon nap.','A brand-new notebook for next year\'s big ideas.','A tin of homemade cookies. Somebody already ate one.','A cosy scarf in your favourite colour.','A snow globe of a tiny town that looks a lot like this one.','A good book and a quiet evening to read it.','A handwritten card that says: you made this year brighter.','Tickets to go ice skating with friends.','A jar of warm-spiced candles for long winter nights.','A board game for the family, ready for a rematch.','A tiny wooden train, just like the one going round your tree.','A jar of snow that never melts. Please keep it away from the science teacher.'];
const TH={velvet:['Red velvet','#9e1f24','#fff5e6'],pine:['Pine','#1f6a43','#f3fff6'],night:['Midnight','#1a2f5c','#eaf2ff'],snow:['Snow','#f6f9fd','#1b2a44'],gold:['Gold','#ecbd4f','#2b1a00'],cane:['Candy cane','#ffffff','#7a1414']};
const thBg=k=>k==='cane'?'repeating-linear-gradient(135deg,#fff 0 14px,#f6d3d3 14px 28px)':TH[k][1];
const FN={hand:['Festive','"Mountains of Christmas",Georgia,serif',700],script:['Script','"Dancing Script",cursive',600],serif:['Classic','"Playfair Display",Georgia,serif',400],round:['Friendly','Figtree,sans-serif',600]};
const IDEAS=['Wishing you a warm house, a full table and people you love around it.','May your stockings be full and your worries be light.','Here is to cocoa by the window and snow outside it. Merry Christmas!','Thank you for making this year brighter. See you in the new one!','May the new year bring you good health, big laughs and small surprises.','Peace, joy and an extra slice of cake for you this Christmas.','Sending you the cosiest of hugs from my side of the snow.'];
const own=(o,k,d)=>Object.prototype.hasOwnProperty.call(o,k)?k:d;
const surf=y=>2.78*Math.pow(clamp(1-(y-.78)/6.94,0,1),.9)+.03;

/* ---------- saved state (v1 was the flat tree: carried over) ---------- */
const K2='deck-the-tree-v2',K1='deck-the-tree-v1',KW='deck-the-tree-wishes-v1';
const D={v:2,items:[],color:COLS[0],lights:'twinkle',lc:'multi',tinsel:true,topper:'star',mood:'night',snow:160,wind:.5,pile:true,frost:true,vis:{train:true,santa:true,village:true,snowman:true,aurora:true,sky:true,shoot:true},chime:true,vol:.6,greet:'Merry Christmas',sm:{x:4.35,z:2.7},song:'all'};
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
let S,fresh=false;{const a=read(K2);if(a&&Array.isArray(a.items))S={...D,...a,vis:{...D.vis,...a.vis}};else{const o=read(K1);S=JSON.parse(JSON.stringify(D));if(o&&Array.isArray(o.items)){for(const k of ['color','lights','lc','tinsel','topper','snow','wind','pile','frost','chime','vol','greet'])if(o[k]!==undefined)S[k]=o[k];if(o.scene)for(const k in o.scene)if(k in S.vis)S.vis[k]=!!o.scene[k];if(o.sm)S.sm={x:clamp((o.sm.x-400)/75,-5,5),z:2.7};
 const wd=y=>{let m=0;for(const [t,b,w] of [[150,380,150],[260,560,232],[400,730,312]])if(y>=t&&y<=b)m=Math.max(m,w*(y-t)/(b-t));return m*.84};
 for(const i of o.items){if(!KNOWN.has(i.t))continue;if(i.t==='gift')S.items.push(newGift(clamp((i.x-400)/105,-2.9,2.9),1.3+(i.y-795)/80*1.7,i.c,i.m));else S.items.push({id:i.id||uid(),t:i.t,c:i.c||'',v:Math.floor(R(0,5)),h:clamp(7.3-(i.y-150)/580*6.2,1.05,7.1),a:Math.asin(clamp((i.x-400)/Math.max(20,wd(i.y)),-1,1))*.95})}}else fresh=true}}
let W={wishes:[],from:''};{const o=read(KW);if(o&&Array.isArray(o.wishes))W={wishes:o.wishes.filter(w=>w&&typeof w.text==='string'&&w.id),from:typeof o.from==='string'?o.from:''}}
let warned=false;const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){if(!warned){warned=true;toast('This browser is not saving, so changes last until you close the page.')}return false}};
let sT=0;const save=()=>{clearTimeout(sT);sT=setTimeout(()=>put(K2,S),250)},saveW=()=>put(KW,W);addEventListener('pagehide',()=>put(K2,S));
const hist=[],snap=()=>{hist.push(JSON.stringify(S.items));if(hist.length>40)hist.shift()};
let tT=0;function toast(m,ms=3200){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
function newGift(x,z,c,m){const r=Math.hypot(x,z);if(r<1){x*=1/Math.max(r,.01);z=Math.max(z,.9)}if(r>3.15){x*=3.15/r;z*=3.15/r}return{id:uid(),t:'gift',c:c||COLS[0],x,z,w:R(.46,.86),hh:R(.34,.72),d:R(.44,.8),r:R(-.6,.6),p:Math.floor(R(0,4)),m:m??Math.floor(R(0,MSG.length))}}

/* ---------- stage ---------- */
let st=null,snd=null;
try{const low=Math.min(innerWidth,innerHeight)<560||(navigator.hardwareConcurrency||8)<=4;st=makeStage($('#view'),{low})}catch(e){console.error(e);$('#loadt').textContent='This tree is drawn in 3D and this browser could not start WebGL. Try another browser, or turn on hardware acceleration. Your wishes still work.'}
snd=makeSound();snd.setVol(S.vol);
const front=()=>st?st.yaw:0;
function spot(){let b=null,bd=-1;for(let k=0;k<50;k++){const h=1.05+6.05*(1-Math.sqrt(Math.random())),a=R(0,TAU),r=surf(h);let d=9;for(const o of S.items)if(o.t!=='gift'){const q=surf(o.h);d=Math.min(d,Math.hypot(o.h-h,Math.sin(o.a)*q-Math.sin(a)*r,Math.cos(o.a)*q-Math.cos(a)*r))}for(const w of W.wishes)if(w.h){const q=surf(w.h);d=Math.min(d,Math.hypot(w.h-h,Math.sin(w.a)*q-Math.sin(a)*r,Math.cos(w.a)*q-Math.cos(a)*r)-.1)}if(d>bd){bd=d;b={h,a}}if(d>.72)break}return b}
function frontSpot(){let b,s=-9;for(let i=0;i<14;i++){const p=spot(),k=Math.cos(p.a-front())+Math.random()*.4;if(k>s){s=k;b=p}}return b}
function giftSpot(){let b,bd=-1;for(let i=0;i<30;i++){const a=front()+R(-1.25,1.25),r=R(1.35,3.05),x=Math.sin(a)*r,z=Math.cos(a)*r;let d=9;for(const o of S.items)if(o.t==='gift')d=Math.min(d,Math.hypot(o.x-x,o.z-z));if(d>bd){bd=d;b=[x,z]}}return b}
const mk=(t,c,p)=>t==='gift'?newGift(p[0],p[1],c):{id:uid(),t,c:COL.has(t)?c:'',v:Math.floor(R(0,5)),h:p.h,a:p.a};
const WMAX=30;function wishItems(){return W.wishes.slice(-WMAX).map(w=>{if(!(w.h>0)){const p=frontSpot();w.h=clamp(p.h,2,5.2);w.a=p.a}const k=own(TH,w.theme,'velvet');return{id:'w_'+w.id,t:'wish',h:w.h,a:w.a,text:w.text,th:[TH[k][1],TH[k][2]],stripe:k==='cane',sig:w.id+k+w.text}})}
function sync(){if(st)st.sync([...S.items.filter(i=>KNOWN.has(i.t)),...wishItems()]);const g=S.items.filter(i=>i.t==='gift').length,n=S.items.length-g;const p=Math.min(100,Math.round(n*1.5+g*4+W.wishes.length*4+(S.lights!=='off')*12+S.tinsel*5+(snd.playing?10:0)+Object.values(S.vis).filter(Boolean).length*1.5));$('#mt').textContent=`${n} ornament${n===1?'':'s'}, ${g} present${g===1?'':'s'}. ${p<30?'Warming up':p<55?'Getting jolly':p<80?'Very festive':p<100?'Full of cheer':'Peak Christmas'}`;$('#meter').style.setProperty('--p',p+'%');save()}
function auto(n,g){const pk=['ball','ball','ball','ball','drop','drop','star','heart','bell','cane','flake','ginger','icicle','icicle','lantern'],pal=[COLS,[COLS[0],COLS[1],COLS[7],COLS[5]],[COLS[3],COLS[2],COLS[7],COLS[4]],[COLS[1],COLS[0],COLS[8],COLS[1]]][Math.floor(R(0,4))];for(let i=0;i<n;i++)S.items.push(mk(pk[Math.floor(R(0,pk.length))],pal[Math.floor(R(0,Math.min(8,pal.length)))],spot()));for(let i=0;i<g;i++)S.items.push(mk('gift',COLS[Math.floor(R(0,8))],giftSpot()))}

/* ---------- controls ---------- */
const TAB=[['orn','Ornaments'],['light','Lights'],['sky','Snow and sky'],['scene','Scene'],['music','Music']];
$('#tabs').innerHTML=TAB.map(([k,l],i)=>`<button role="tab" data-t="${k}" aria-selected="${!i}">${l}</button>`).join('')+'<div id="meter"><span id="mt"></span><i></i></div>';
const padd=()=>{if(!st)return;const c=$('#app').classList.contains('cosy');st.pad(c?0:innerWidth<560?128:40,c?0:$('#dock').offsetHeight+6)};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-selected')==='true',d=$('#dock');if(on){d.classList.toggle('fold')}else{d.classList.remove('fold');for(const q of $('#tabs').querySelectorAll('button'))q.setAttribute('aria-selected',q===b);for(const p of document.querySelectorAll('.pn'))p.hidden=p.dataset.p!==b.dataset.t}padd()};
for(const p of document.querySelectorAll('.pn'))p.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){p.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
function group(id,o,get,set){const el=$(id);el.innerHTML=o.map(([k,l])=>`<button class="ch" data-k="${k}">${l}</button>`).join('');const u=()=>{for(const b of el.children)b.setAttribute('aria-pressed',b.dataset.k===get())};el.onclick=e=>{const b=e.target.closest('button');if(b){snd.init();set(b.dataset.k);u();sync()}};u();return u}
function tog(id,get,set){const b=$(id),u=()=>b.setAttribute('aria-pressed',!!get());b.onclick=()=>{snd.init();set(!get());u();sync()};u();return u}
const L=()=>st&&st.setLights(S.lights,S.lc);
group('#gMode',[['twinkle','Twinkle'],['steady','Steady'],['chase','Chase'],['rainbow','Rainbow'],['dance','Dance to the music'],['off','Off']],()=>S.lights,k=>{S.lights=k;L();if(k==='dance'&&!snd.playing)music(true)});
group('#gPal',[['multi','Multicolour'],['warm','Warm white'],['gold','Gold'],['cool','Icy blue'],['candy','Candy cane']],()=>S.lc,k=>{S.lc=k;L()});
const uTop=group('#gTop',[['star','Star'],['flake','Snowflake'],['bow','Bow']],()=>S.topper,k=>{S.topper=k;st&&st.setTopper(k)});
group('#gMood',[['dusk','Dusk'],['night','Night'],['dawn','Morning']],()=>S.mood,k=>{S.mood=k;st&&st.setMood(k)});
const VIS=[['train','Toy train'],['santa','Sleigh'],['snowman','Snowman'],['village','Village'],['aurora','Northern lights'],['sky','Moon and stars'],['shoot','Shooting stars']];
$('#gVis').innerHTML=VIS.map(([k,l])=>`<button class="ch" data-k="${k}" aria-pressed="${!!S.vis[k]}">${l}</button>`).join('');$('#gVis').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;S.vis[k]=!S.vis[k];b.setAttribute('aria-pressed',S.vis[k]);st&&st.setVis(k,S.vis[k]);sync()};
tog('#tBeads',()=>S.tinsel,v=>{S.tinsel=v;st&&st.setBeads(v)});tog('#tFrost',()=>S.frost,v=>{S.frost=v;st&&st.setFrost(v)});tog('#tPile',()=>S.pile,v=>{S.pile=v;st&&st.setPile(v)});tog('#tChime',()=>S.chime,v=>{S.chime=v});
let fire=false;const uFire=tog('#tFire',()=>fire,v=>{fire=v;snd.fire(v)});const uAuto=tog('#tAuto',()=>st&&st.auto,v=>st&&st.setAuto(v));
const lab=()=>{$('#lSnow').textContent=S.snow==0?'none':S.snow<100?'light':S.snow<260?'steady':'blizzard';$('#lWind').textContent=S.wind==0?'calm':(Math.abs(S.wind)<1.5?'breeze':'strong')+(S.wind<0?', from the right':', from the left')};
const rng=(id,k,f)=>{const r=$(id);r.value=S[k];r.oninput=()=>{S[k]=+r.value;f&&f(S[k]);lab();save()}};rng('#rSnow','snow',v=>st&&st.setSnow(v));rng('#rWind','wind',v=>st&&st.setWind(v));rng('#rVol','vol',v=>snd.setVol(v));lab();
$('#gin').value=S.greet;$('#greet').textContent=S.greet;$('#gin').oninput=e=>{S.greet=e.target.value;$('#greet').textContent=S.greet;save()};
const ch=f=>{if(S.chime){snd.init();f()}};
$('#auto').onclick=()=>{snap();auto(30,3);sync();st&&(st.shake(),st.party());ch(()=>snd.arp())};
const undo=()=>{if(!hist.length){toast('Nothing to undo.');return}S.items=JSON.parse(hist.pop());sync()};$('#undo').onclick=undo;
$('#clear').onclick=()=>{if(!S.items.length)return;snap();S.items=[];sync();toast('The tree is bare. Undo brings everything back.')};
const shake=()=>{st&&st.shake();ch(()=>snd.shake())};$('#shake').onclick=shake;
$('#sweep').onclick=()=>{st&&st.sweep();ch(()=>snd.shake())};$('#fw').onclick=()=>{snd.init();st&&st.fireworks(14)};$('#front').onclick=()=>{st&&(st.setAuto(false),st.resetCam());uAuto()};
const relight=()=>{snd.init();st&&st.relight();if(S.chime)snd.rise()};$('#relight').onclick=()=>{if(S.lights==='off'){S.lights='twinkle';L();for(const b of $('#gMode').children)b.setAttribute('aria-pressed',b.dataset.k==='twinkle')}relight()};
$('#cols').innerHTML=COLS.map((c,i)=>`<button class="sw" data-c="${c}" style="background:${c}" aria-label="Colour ${i+1}"></button>`).join('');
const uCol=()=>{for(const b of $('#cols').children)b.setAttribute('aria-pressed',b.dataset.c===S.color)};uCol();
function tray(only){const el=$('#tray');if(!el.children.length)el.innerHTML=TYPES.map(([k,l])=>`<button class="or" data-t="${k}"><canvas width="132" height="132"></canvas>${l}</button>`).join('');if(!st)return;for(const b of el.children){const k=b.dataset.t;if(only&&!COL.has(k))continue;b.replaceChild(st.thumb(k,S.color,0),b.firstChild)}}
$('#cols').onclick=e=>{const b=e.target.closest('button');if(b){S.color=b.dataset.c;uCol();tray(true);save()}};

/* ---------- music ---------- */
let ownName='';const songU=group('#gSong',[['all','All in turn'],...Object.entries(snd.SONGS).map(([k,s])=>[k,s.name])],()=>ownName?'':S.song,k=>{if(ownName)boxBack();S.song=k;snd.setAll(k==='all');if(k!=='all')snd.pickSong(k);if(!snd.playing)music(true)});
snd.setAll(S.song==='all');if(S.song!=='all'&&snd.SONGS[S.song])snd.pickSong(S.song);
const nowT=()=>{$('#now').textContent=ownName?(snd.playing?'Playing ':'Ready: ')+(ownName.length>26?ownName.slice(0,25)+'…':ownName):snd.playing?'Playing '+snd.SONGS[snd.song].name:'Music box'};
function music(v){v?snd.play():snd.stop();$('#play').textContent=snd.playing?'Stop music':'Play music';nowT();sync()}
$('#play').onclick=()=>music(!snd.playing);snd.onSong=nowT;snd.onSilent=()=>{toast('That file has no sound in it, so there is nothing to play. Try an MP3 of the song.',6000)};snd.onNote(p=>st&&st.note(p));
const idb=()=>new Promise((a,b)=>{const r=indexedDB.open('deck-the-tree',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
let url=null;function setOwn(b,n){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const w=snd.playing;snd.stop();snd.setOwn(url);ownName=n;$('#boxAgain').hidden=false;songU();if(w)music(true);nowT()}
function boxBack(){const w=snd.playing;snd.stop();snd.setOwn(null);ownName='';$('#boxAgain').hidden=true;songU();if(w)music(true);else nowT();idb().then(d=>d.transaction('f','readwrite').objectStore('f').delete('song')).catch(()=>{})}
$('#boxAgain').onclick=boxBack;$('#pickSong').onclick=()=>$('#fSong').click();$('#fSong').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;snd.init();setOwn(f,f.name);music(true);try{(await idb()).transaction('f','readwrite').objectStore('f').put({blob:f,name:f.name},'song')}catch(x){}};
idb().then(d=>{const r=d.transaction('f').objectStore('f').get('song');r.onsuccess=()=>r.result&&setOwn(r.result.blob,r.result.name)}).catch(()=>{});

/* ---------- photo ornament ---------- */
let photoAt=null;$('#fImg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,n,n);URL.revokeObjectURL(u);snap();const o=mk('photo','',photoAt||frontSpot());o.img=c.toDataURL('image/jpeg',.82);S.items.push(o);sync();setTimeout(()=>st&&st.burstAt(o.id,50),60);ch(()=>snd.arp())};im.onerror=()=>toast('That picture could not be opened. Try a JPG or PNG.');im.src=u};
const askPhoto=p=>{photoAt=p;$('#fImg').click()};

/* ---------- dragging ---------- */
const cv=$('#view'),pts=new Map();let dr=null,pinch=0;const onCv=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function drop(){const d=dr;dr=null;cv.classList.remove('drag');if(!d||!d.it)return;const p=d.pos;st.endDrag(d.it.id);
 if(d.isNew){S.items=S.items.filter(i=>i!==d.it);if(!p||p.off){sync();toast(d.it.t==='gift'?'Presents go on the snow under the tree.':'Let go over the tree to hang it.');return}if(d.it.t==='photo'){sync();askPhoto({h:p.h,a:p.a});return}hist.push(d.before);S.items.push(d.it)}else if(d.it.t!=='wish')hist.push(d.before);
 if(p&&p.off){if(d.it.t==='wish'){sync();return}S.items=S.items.filter(i=>i.id!==d.it.id);ch(()=>snd.pop());sync();toast('Taken off. Undo brings it back.');return}
 if(p){if(d.it.t==='gift'){d.it.x=p.x;d.it.z=p.z;ch(()=>snd.thud())}else{d.it.h=p.h;d.it.a=p.a;if(d.it.t==='wish'){const w=W.wishes.find(w=>'w_'+w.id===d.it.id);if(w){w.h=p.h;w.a=p.a;saveW()}}ch(()=>snd.chime())}}sync();st.burstAt(d.it.id)}
function move(e){const [x,y]=onCv(e);if(!dr)return;if(!dr.mv&&Math.hypot(e.clientX-dr.sx,e.clientY-dr.sy)<6)return;dr.mv=true;cv.classList.add('drag');
 if(dr.k==='orbit'){st.orbit(e.clientX-dr.x,e.clientY-dr.y)}else if(dr.k==='item'){const lift=e.pointerType==='touch'?34:0;const p=st.dragTo(dr.it,x,y-lift);if(p)dr.pos=p}else if(dr.k==='snowman'){const p=st.hitGround(x,y);if(p){const r=Math.hypot(p.x,p.z),k=r<4.5?4.5/Math.max(r,.1):r>8?8/r:1;S.sm={x:p.x*k,z:p.z*k};st.setSnowman(S.sm);save()}}dr.x=e.clientX;dr.y=e.clientY}
const openNote=(o)=>{const c=$('#noteC');c.style.background=o.bg;c.style.color=o.fg;$('#nTo').textContent=o.to||'';$('#nTx').textContent=o.tx;$('#nTx').style.fontFamily=o.ff||'"Berkshire Swash",Georgia,serif';$('#nTx').style.fontWeight=o.fw||400;$('#nFr').textContent=o.fr||'';$('#nBt').innerHTML='';for(const [l,f] of o.bt||[]){const b=document.createElement('button');b.textContent=l;b.onclick=()=>f(b);$('#nBt').append(b)}$('#note').showModal()};
const wText=w=>(w.to?'To '+w.to+'\n\n':'')+w.text+(w.from?'\n\nFrom '+w.from:'');
const copy=async(w,b)=>{try{await navigator.clipboard.writeText(wText(w));b.textContent='Copied'}catch(e){toast('Copying was blocked here. Select the text and copy it.')}};
function readWish(w){const k=own(TH,w.theme,'velvet'),f=FN[own(FN,w.font,'hand')];ch(()=>snd.chime(3));openNote({bg:thBg(k),fg:TH[k][2],to:w.to?'To '+w.to:'',tx:w.text,fr:w.from?'From '+w.from:'',ff:f[1],fw:f[2],bt:[['Copy text',b=>copy(w,b)],['Edit',()=>{$('#note').close();wall();editW(w)}]]})}
function tap(p){if(!p)return;if(p.k==='item'){const it=p.it;if(it.t==='wish'){const w=W.wishes.find(w=>'w_'+w.id===it.id);if(w)readWish(w);return}if(it.t==='gift'){hist.push(JSON.stringify(S.items));ch(()=>snd.shake());st.openGift(it.id,()=>{S.items=S.items.filter(i=>i.id!==it.id);sync();ch(()=>snd.arp());setTimeout(()=>openNote({bg:'#fff8ea',fg:'#4a1a16',to:'You opened a present',tx:MSG[(it.m||0)%MSG.length],bt:[['Lovely, thanks',()=>$('#note').close()]]}),650)});return}st.swing(it.id,R(3,5)*(Math.random()<.5?-1:1));ch(()=>snd.chime());return}
 if(p.k==='snowman'){st.hop();ch(()=>snd.thud())}else if(p.k==='topper'){const o=['star','flake','bow'];S.topper=o[(o.indexOf(S.topper)+1)%3];st.setTopper(S.topper);uTop();save();ch(()=>snd.arp())}else if(p.k==='trunk')shake();else if(p.k==='train')ch(()=>snd.whistle())}
if(st){
cv.addEventListener('pointerdown',e=>{if(e.button)return;cv.setPointerCapture(e.pointerId);snd.init();st.skipIntro();if($('#app').classList.contains('cosy')&&pts.size===0)wake();pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){if(dr&&dr.it){st.endDrag(dr.it.id);sync()}dr=null;const [a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);return}if(pts.size>2)return;const [x,y]=onCv(e),p=st.pick(x,y);const k=p&&(p.k==='item'||p.k==='snowman')?p.k:'orbit';dr={k,p,it:p&&p.it,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,mv:false,before:JSON.stringify(S.items)}});
cv.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)st.zoomBy(pinch/d);pinch=d;return}if(dr&&!dr.isNew)move(e);else if(!dr&&e.pointerType==='mouse'){const [x,y]=onCv(e);cv.style.cursor=st.pick(x,y)?'pointer':''}});
const up=e=>{pts.delete(e.pointerId);if(!dr||dr.isNew)return;if(!dr.mv&&e.type==='pointerup'){const p=dr.p;dr=null;tap(p)}else if(dr.k==='item'&&dr.mv)drop();else{dr=null;cv.classList.remove('drag')}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();st.zoomBy(Math.exp(clamp(e.deltaY,-120,120)*.0014))},{passive:false});
/* from the tray: upward drag lifts an ornament out, sideways scrolls */
const T=$('#tray');T.addEventListener('pointerdown',e=>{const b=e.target.closest('.or');if(!b||e.button)return;snd.init();dr={k:'item',isNew:true,wait:true,t:b.dataset.t,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,before:JSON.stringify(S.items),pid:e.pointerId}});
addEventListener('pointermove',e=>{if(!dr||!dr.isNew||e.pointerId!==dr.pid)return;if(dr.wait){const dx=Math.abs(e.clientX-dr.sx),dy=dr.sy-e.clientY;if(Math.hypot(dx,dy)<9)return;if(e.pointerType!=='mouse'&&dy<dx*.6){dr=null;return}dr.wait=false;dr.mv=true;dr.it=mk(dr.t,S.color,dr.t==='gift'?[0,2]:{h:3,a:front()});S.items.push(dr.it);sync()}move(e)});
addEventListener('pointerup',e=>{if(!dr||!dr.isNew)return;if(dr.wait){dr=null;return}drop();swallow=true;setTimeout(()=>swallow=false,50)});addEventListener('pointercancel',()=>{if(dr&&dr.isNew){if(dr.it){S.items=S.items.filter(i=>i!==dr.it);sync()}dr=null}});
/* touch: stop the browser panning once an ornament is lifted */
T.addEventListener('touchmove',e=>{if(dr&&dr.isNew&&!dr.wait)e.preventDefault()},{passive:false});
let swallow=false;T.addEventListener('click',e=>{const b=e.target.closest('.or');if(!b||swallow)return;const t=b.dataset.t;if(t==='photo'){askPhoto(null);return}snap();const o=mk(t,S.color,t==='gift'?giftSpot():frontSpot());S.items.push(o);sync();requestAnimationFrame(()=>st.burstAt(o.id));ch(()=>t==='gift'?snd.thud():snd.chime())});
}
addEventListener('keydown',e=>{if(e.target.matches('input,textarea')||document.querySelector('dialog[open]'))return;if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undo()}else if(e.key==='Escape')cosy(false);else if(st&&document.activeElement===cv){const a={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,50],ArrowDown:[0,-50]}[e.key];if(a){st.orbit(...a);e.preventDefault()}else if(e.key==='+'||e.key==='=')st.zoomBy(.9);else if(e.key==='-')st.zoomBy(1.1)}});

/* ---------- wishes ---------- */
for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()})}
let dft={theme:'velvet',font:'hand'},ed=null;
const pks=(id,o,k,f)=>{const el=$(id);el.innerHTML=Object.keys(o).map(q=>`<button type="button" class="${k==='theme'?'pk':'ch'}" data-k="${q}" aria-label="${o[q][0]}" title="${o[q][0]}">${f(q)}</button>`).join('');const u=()=>{for(const b of el.children)b.setAttribute('aria-pressed',b.dataset.k===dft[k]);const t=$('#wText'),h=TH[dft.theme],fn=FN[dft.font];t.style.background=thBg(dft.theme);t.style.color=h[2];t.style.fontFamily=fn[1];t.style.fontWeight=fn[2];t.style.fontSize='21px'};el.onclick=e=>{const b=e.target.closest('button');if(b){dft[k]=b.dataset.k;u()}};u();return u};
const u1=pks('#pTheme',TH,'theme',k=>`<span style="width:30px;height:30px;border-radius:6px;background:${thBg(k)}"></span>`),u2=pks('#pFont',FN,'font',k=>`<span style='font-family:${FN[k][1]};font-weight:${FN[k][2]}'>${FN[k][0]}</span>`);
function cards(){const el=$('#cards');el.textContent='';if(!W.wishes.length){el.textContent='No wishes yet. Write the first one and it will hang on the tree.';return}
 for(const w of [...W.wishes].sort((a,b)=>(b.fav?1:0)-(a.fav?1:0)||(b.ts||0)-(a.ts||0))){const k=own(TH,w.theme,'velvet'),f=FN[own(FN,w.font,'hand')],c=document.createElement('article');c.className='wc';c.style.background=thBg(k);c.style.color=TH[k][2];const P=(t,s)=>{const p=document.createElement('p');p.textContent=t;if(s){p.className='t';p.style.fontFamily=f[1];p.style.fontWeight=f[2]}c.append(p)};if(w.to)P('To '+w.to);P(w.text,1);if(w.from)P('From '+w.from);const r=document.createElement('div');r.className='row';c.append(r);const B=(l,fn,pr)=>{const b=document.createElement('button');b.type='button';b.textContent=l;if(pr!==undefined)b.setAttribute('aria-pressed',pr);b.onclick=()=>fn(b);r.append(b)};
  B('♥',()=>{w.fav=!w.fav;saveW();cards()},!!w.fav);r.lastChild.setAttribute('aria-label','Favourite');B('Find',()=>{$('#wall').close();if(st){sync();st.setAuto(false);uAuto();st.face(w.a);setTimeout(()=>{st.burstAt('w_'+w.id,70);st.swing('w_'+w.id,5)},700)}});B('Copy',b=>copy(w,b));B('Edit',()=>editW(w));B('Remove',b=>{if(!b.dataset.s){b.dataset.s=1;b.textContent='Tap again';setTimeout(()=>{b.dataset.s='';b.textContent='Remove'},2600);return}W.wishes=W.wishes.filter(x=>x!==w);if(ed===w)reset();saveW();cards();sync()});el.append(c)}}
const reset=()=>{ed=null;$('#wText').value=$('#wTo').value='';$('#wCancel').hidden=true;$('#wPost').textContent='Hang it on the tree'};
function editW(w){ed=w;$('#wText').value=w.text;$('#wTo').value=w.to||'';$('#wFrom').value=w.from||'';dft={theme:own(TH,w.theme,'velvet'),font:own(FN,w.font,'hand')};u1();u2();$('#wCancel').hidden=false;$('#wPost').textContent='Save changes';$('#wText').focus()}
function wall(){$('#wFrom').value=$('#wFrom').value||W.from;cards();$('#wall').showModal()}$('#bWish').onclick=wall;$('#wCancel').onclick=reset;$('#wIdea').onclick=()=>{$('#wText').value=IDEAS[Math.floor(R(0,IDEAS.length))]};
$('#comp').onsubmit=e=>{e.preventDefault();const text=$('#wText').value.trim();if(!text){$('#wText').focus();return}const v={text:text.slice(0,220),to:$('#wTo').value.trim(),from:$('#wFrom').value.trim(),...dft};W.from=v.from;let w=ed;if(w)Object.assign(w,v);else{const p=st?{h:R(2.2,4.4),a:st.yaw+R(-.7,.7)}:{};w={id:uid(),ts:Date.now(),...v,...p};W.wishes.push(w)}saveW();const was=ed;reset();sync();if(was||!st){cards();return}$('#wall').close();setTimeout(()=>{st.burstAt('w_'+w.id,110);ch(()=>snd.arp())},250);toast('Your wish is on the tree. Tap it to read it.')};

/* ---------- postcard ---------- */
let dl=null,blob=null;(async()=>{try{dl=window.claude&&claude.use?await claude.use('downloads'):null}catch(e){}if(dl){$('#pSave').hidden=false;$('#pHint').hidden=true}})();
$('#bPhoto').onclick=async()=>{if(!st)return;toast('Taking the picture…',1500);await new Promise(r=>setTimeout(r,60));try{await document.fonts.load('80px "Berkshire Swash"')}catch(e){}let p;try{p=st.capture(1200,1350)}catch(e){toast('The picture could not be taken on this device.');return}const c=document.createElement('canvas');c.width=1320;c.height=1650;const g=c.getContext('2d');g.fillStyle='#fdf6e8';g.fillRect(0,0,1320,1650);g.drawImage(p,60,60);g.fillStyle='#a51d28';g.textAlign='center';let f=104;do{g.font=`${f}px "Berkshire Swash",Georgia,serif`;f-=4}while(g.measureText(S.greet).width>1140&&f>30);g.fillText(S.greet,660,1545);g.fillStyle='#5b4a3c';g.font='500 32px Figtree,sans-serif';g.fillText(String(new Date().getFullYear()),660,1604);blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));const i=$('#pImg');if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(blob);$('#pc').showModal();ch(()=>snd.chime(2))};
$('#pSave').onclick=async()=>{try{await dl.save({filename:'christmas-postcard.jpg',data:blob});toast('Saved.')}catch(e){$('#pHint').hidden=false}};

/* ---------- cosy mode ---------- */
function cosy(v){const a=$('#app');if(a.classList.contains('cosy')===v)return;a.classList.toggle('cosy',v);if(st){st.setAuto(v&&!calm);uAuto();padd()}if(v){if(!snd.playing)music(true);if(!fire){fire=true;snd.fire(true);uFire()}try{a.requestFullscreen&&a.requestFullscreen().catch(()=>{})}catch(e){}toast('Sit back and enjoy. Tap anywhere to come back.')}else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
const wake=()=>cosy(false);$('#bCosy').onclick=()=>cosy(true);document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)cosy(false)});

/* ---------- countdown ---------- */
let party=false;function tick(){const n=new Date(),y=n.getFullYear();if(n.getMonth()===11&&n.getDate()===25){$('#cd').textContent='It is Christmas Day!';if(!party){party=true;st&&setTimeout(()=>st.fireworks(24),6500)}return}let t=new Date(y,11,25);if(n>t)t=new Date(y+1,11,25);let s=Math.ceil((t-n)/1000);const d=Math.floor(s/86400),p=v=>String(v).padStart(2,'0');s%=86400;$('#cd').textContent=`${d} day${d===1?'':'s'} ${p(Math.floor(s/3600))}:${p(Math.floor(s/60)%60)}:${p(s%60)} until Christmas`}tick();setInterval(tick,1000);

/* ---------- go ---------- */
if(fresh){auto(46,6)}
if(st){st.setMood(S.mood);L();st.setTopper(S.topper);st.setBeads(S.tinsel);st.setSnow(S.snow);st.setWind(S.wind);st.setFrost(S.frost);st.setPile(S.pile);for(const k in S.vis)st.setVis(k,S.vis[k]);st.setSnowman(S.sm);st.on('boom',()=>snd.boom());
 const size=()=>{st.resize(innerWidth,innerHeight);padd()};size();new ResizeObserver(size).observe($('#app'));tray();window.deck={st,S,W,sync,snd};sync();saveW();
 const still=location.hash==='#still';if(!calm&&!still)st.relight();if(!still)st.start();$('#view').classList.add('on');$('#load').style.opacity=0;
 document.addEventListener('visibilitychange',()=>{document.hidden?st.stop():still||st.start()});
 if(document.fonts)document.fonts.load('20px "Berkshire Swash"').catch(()=>{});
}else{tray();sync()}
}
