/* Deck the tree: 3D scene. Exposes window.makeStage(canvas) -> stage API used by app.js */
window.makeStage=function(canvas,opt={}){
const T=THREE;T.ColorManagement.legacyMode=false;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=h=>new T.Color(h),TAU=Math.PI*2;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646},rr=(a,b)=>a+rnd()*(b-a),R=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=T.NoToneMapping;renderer.outputEncoding=T.LinearEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,220);
const low=opt.low;

/* ---------- moods ---------- */
const MOOD={
 night:{top:'#020716',mid:'#0a1c46',hor:'#2b4a80',fog:'#1c3462',key:'#a9c4ff',ki:.46,amb:'#4a68b0',ai:.27,stars:1,snow:'#c3d5f5',moon:1},
 dusk:{top:'#141c50',mid:'#4c417f',hor:'#ee936c',fog:'#75668f',key:'#ffcdb0',ki:.55,amb:'#6f7cba',ai:.36,stars:.4,snow:'#d9d6ea',moon:.7},
 dawn:{top:'#1f4a86',mid:'#6d9bcb',hor:'#ffcfa6',fog:'#9dacc8',key:'#ffe6c4',ki:.72,amb:'#86a6da',ai:.46,stars:0,snow:'#f3f3fa',moon:.35}};
const cur={};for(const k in MOOD.night){const v=MOOD.night[k];cur[k]=typeof v==='string'?C(v):v}
let moodT=MOOD.night,moodDirty=2;
const U={t:{value:0},frost:{value:.6},wind:{value:.5},pos:{value:null},col:{value:null},avg:{value:C('#000')},key:{value:C('#fff')},amb:{value:C('#fff')},fog:{value:C('#000')},fogD:{value:.017},keyDir:{value:V(-6,10,8).normalize()},shake:{value:0}};

/* ---------- sky ---------- */
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.03)*.27+n3(p*4.1)*.15+n3(p*8.2)*.08;}`;
const skyU={t:U.t,top:{value:cur.top},mid:{value:cur.mid},hor:{value:cur.hor},fog:{value:cur.fog},snow:{value:cur.snow},stars:{value:1},moon:{value:1},aur:{value:1},moonDir:{value:V(.215,.20,-1).normalize()},shoot:{value:new T.Vector4(0,0,0,0)},shootD:{value:V(0,0,-1)}};
const sky=new T.Mesh(new T.SphereGeometry(150,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 d;uniform float t,stars,moon,aur;uniform vec3 top,mid,hor,fog,snow,moonDir,shootD;uniform vec4 shoot;${NOISE}
void main(){vec3 v=normalize(d);float e=v.y;vec3 c=mix(hor,mid,smoothstep(-.02,.2,e));c=mix(c,top,smoothstep(.12,.62,e));
 vec2 az=normalize(v.xz);
 if(e>0.){vec3 q=v*150.;vec3 id=floor(q);float h=h3(id);if(h>.985){vec3 f=fract(q)-.5;float s=smoothstep(.34,.0,length(f));float tw=.6+.4*sin(t*(1.+h*40.-39.)*3.+h*900.);c+=stars*s*tw*(h-.985)*120.*mix(vec3(.75,.85,1.),vec3(1.,.9,.75),h3(id+7.))*smoothstep(.02,.2,e);}
  float mw=fb(v*3.+vec3(4.,1.,2.));float band=exp(-pow(dot(v,normalize(vec3(.5,.62,.35)))*3.2,2.));c+=stars*band*mw*mw*vec3(.10,.12,.22)*.9;}
 if(aur>.01){vec3 A=vec3(0.);for(int i=0;i<3;i++){float fi=float(i);float w=fb(vec3(az*(1.6+fi*.5),t*.035+fi*9.));float e0=.075+fi*.05+(w-.45)*.42;float h=e-e0;float ray=.16+1.5*pow(n3(vec3(az*(44.+fi*17.),t*.25+fi*5.)),1.6)*(.4+n3(vec3(az*9.,t*.12+fi)));float I=smoothstep(-.012,.025,h)*exp(-max(h,0.)*(8.5-fi))*ray;I*=smoothstep(.25,.6,n3(vec3(az*1.3+fi*3.,t*.05)));A+=I*mix(vec3(.12,1.,.52),vec3(.55,.22,1.),smoothstep(.02,.26,h));}c+=A*aur*(.22+.32*stars);}
 float md=acos(clamp(dot(v,moonDir),-1.,1.));float disc=smoothstep(.036,.0348,md);float cr=fb(v*34.);c=mix(c,vec3(1.,.95,.84)*(1.15-.55*smoothstep(.42,.66,cr))*.95,disc*moon);c+=moon*vec3(.75,.8,1.)*(.16*exp(-md*16.)+.05*exp(-md*4.));
 if(shoot.w>0.){vec3 a=shoot.xyz;vec3 pv=v-a;float al=dot(pv,shootD);float dist=length(pv-shootD*al);float tl=smoothstep(.0,-.22,al)*0.+smoothstep(-.24,0.,al)*step(al,0.);c+=vec3(1.,.96,.85)*tl*smoothstep(.0028,.0,dist)*shoot.w*3.;}
 for(int i=0;i<2;i++){float fi=float(i);float m=.03+.02*fi*-1.+.12*pow(fb(vec3(az*(2.6+fi*2.),3.+fi*8.)),1.6)*(1.-fi*.35);float in1=smoothstep(m+.0015,m-.0015,e);float sn=.5+.5*(fb(vec3(az*30.,e*30.+fi))-.5)+.25*(n3(vec3(az*60.,e*90.))-.5);vec3 mc=mix(mix(fog,top,.35),snow*mix(.32,.2,fi)+fog*.35,smoothstep(.38,.62,sn+(e-m)*5.));mc=mix(mc,fog,.5+.2*fi+smoothstep(.05,-.0,e)*.4);c=mix(c,mc,in1);}
 gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);

/* ---------- environment for reflections ---------- */
let env;{const es=new T.Scene();const bg=new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=mix(vec3(.10,.17,.34),vec3(.02,.04,.12),smoothstep(0.,.8,p.y));c=mix(vec3(.34,.40,.55),c,smoothstep(-.35,.06,p.y));gl_FragColor=vec4(c,1.);}'}));es.add(bg);
 const add=(g,c,i,p,s)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.copy(p);m.scale.copy(s);m.lookAt(0,0,0);es.add(m)};
 const pl=new T.PlaneGeometry(1,1),sp=new T.SphereGeometry(1,8,6);
 add(pl,'#ffd9a0',9,V(-9,7,9),V(6,8,1));add(pl,'#bcd4ff',4,V(11,8,4),V(5,9,1));add(pl,'#ffb870',5,V(3,-2,13),V(9,1.6,1));
 for(let i=0;i<70;i++){const a=rnd()*TAU,y=rr(-3,10),r=rr(9,14);add(sp,['#ff5a4a','#ffd27a','#7ad0ff','#8dffb0','#ffc890','#ffe9c0'][i%6],rr(12,40),V(Math.cos(a)*r,y,Math.sin(a)*r),V(1,1,1).multiplyScalar(rr(.1,.26)))}
 const pm=new T.PMREMGenerator(renderer);env=pm.fromScene(es,.012).texture;pm.dispose()}

/* ---------- lights ---------- */
const key=new T.DirectionalLight('#fff',.6);key.position.set(-7,12,9);key.castShadow=true;key.shadow.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:10,bottom:-6,near:1,far:34});key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=5;scene.add(key,key.target);
const amb=new T.HemisphereLight('#fff','#fff',.4);scene.add(amb);
const glow=new T.PointLight('#ffb46a',0,17,1.6);glow.position.set(0,2.6,0);scene.add(glow);
const fill=new T.DirectionalLight('#ffdfba',.22);scene.add(fill,fill.target);
scene.fog=new T.FogExp2('#1c3462',.017);
const std=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:C(c),roughness:.75,metalness:0,envMap:env,envMapIntensity:.45},o));
const mesh=(g,m,p,parent,cast=true)=>{const o=new T.Mesh(g,m);if(p)o.position.copy(p);o.castShadow=cast;o.receiveShadow=true;if(parent)parent.add(o);return o};
function canvasTex(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}

/* ---------- ground ---------- */
const vn=(x,z)=>Math.sin(x*.31+1.3)*Math.cos(z*.27)+.5*Math.sin(x*.7+z*.53)+.25*Math.sin(x*1.7-z*1.3);
const gy=(x,z)=>{const r=Math.hypot(x,z);return .16*Math.exp(-(r*r)/1.6)+ss(6,16,r)*(vn(x,z)*.34+.1)+ss(24,60,r)*2.2};
{const g=new T.BufferGeometry();const N=low?90:150,p=[],ix=[];for(let i=0;i<=N;i++){const r=Math.pow(i/N,2.1)*95;for(let j=0;j<=96;j++){const a=j/96*TAU,x=Math.cos(a)*r,z=Math.sin(a)*r;p.push(x,gy(x,z)+(r>5.2?.03*vn(x*5,z*5):0),z)}}
 for(let i=0;i<N;i++)for(let j=0;j<96;j++){const a=i*97+j,b=a+97;ix.push(a,a+1,b,b,a+1,b+1)}
 g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
 const m=std('#ffffff',{roughness:.92,envMapIntensity:.12});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uAvg:U.avg});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 wP;uniform float uT;uniform vec3 uAvg;${NOISE}`)
  .replace('#include <color_fragment>','float gn=fb(vec3(wP.xz*1.4,1.));float gf=n3(vec3(wP.xz*26.,2.));diffuseColor.rgb*=vec3(.80,.86,.97)*(.84+.2*gn+.1*gf);')
  .replace('#include <normal_fragment_maps>','{vec2 q=wP.xz*7.;float a0=n3(vec3(q,4.)),ax=n3(vec3(q+vec2(.3,0.),4.)),az=n3(vec3(q+vec2(0.,.3),4.));vec3 bw=normalize(vec3((a0-ax)*.55,1.,(a0-az)*.55));normal=normalize(normal+((viewMatrix*vec4(bw,0.)).xyz-(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*smoothstep(26.,4.,length(vViewPosition)));}')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float rd=length(wP.xz);totalEmissiveRadiance+=uAvg*diffuseColor.rgb*(.5*exp(-rd*rd*.05)+.12*exp(-rd*.16));
   vec2 sc=floor(wP.xz*34.);float sh=h1(sc);vec3 vd=normalize(vViewPosition);float gl=step(.985,sh)*pow(max(0.,sin(sh*4000.+vd.x*46.+vd.y*60.+uT*.7)),14.);totalEmissiveRadiance+=gl*vec3(1.2,1.3,1.5)*smoothstep(24.,5.,length(vViewPosition))*smoothstep(.5,.1,length(fract(wP.xz*34.)-.5));`)};
 const o=mesh(g,m,null,scene,false);o.receiveShadow=true}

/* ---------- the tree ---------- */
const Y0=.78,Y1=7.72,RB=2.78;
const surf=y=>RB*Math.pow(clamp(1-(y-Y0)/(Y1-Y0),0,1),.9)+.03;
const tree=new T.Group();scene.add(tree);
const bark=std('#4a2f1c',{roughness:.95});bark.map=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#8a6a50';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=['#3a281a','#a98a6c','#5a4230'][i%3];g.globalAlpha=.6;g.lineWidth=1+Math.random()*2;const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+R(-6,6),y+18,x+R(-4,4),y+R(20,46));g.stroke()}});
const trunk=mesh(new T.CylinderGeometry(.05,.27,7.2,14,1),bark,V(0,3.55,0),tree);
/* bulb strand */
const bulbs=[];{let a=.4,y=1.02;while(y<7.35){const r=surf(y)+.05;bulbs.push({p:V(Math.sin(a)*r,y+.035*Math.sin(a*5.3),Math.cos(a)*r),a,y});const st=.285/Math.max(r,.16);a+=st;y+=.6*st/TAU*(1.05-.35*(y-Y0)/(Y1-Y0))}}
const NB=bulbs.length,posD=new Float32Array(NB*4),colD=new Float32Array(NB*4);bulbs.forEach((b,i)=>b.p.toArray(posD,i*4));
const dt1=d=>{const t=new T.DataTexture(d,NB,1,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t};U.pos.value=dt1(posD);U.col.value=dt1(colD);
const treeU={t:U.t,frost:U.frost,wind:U.wind,tPos:U.pos,tCol:U.col,key:U.key,amb:U.amb,avg:U.avg,fogC:U.fog,fogD:U.fogD,kd:U.keyDir,shake:U.shake};
const treeVS=snow=>`attribute vec4 aB;attribute float aR;${snow?'':'attribute vec3 aT;'}uniform float t,frost,wind,shake;uniform sampler2D tPos,tCol;uniform vec3 key,amb,avg,kd;varying vec3 vL,vG;varying float vF;varying vec3 vT;
vec3 bl(float i,vec3 p,vec3 n){vec2 u=vec2((i+.5)/${NB}.,.5);vec3 q=texture2D(tPos,u).xyz-p;float d=dot(q,q);return texture2D(tCol,u).rgb*(.4+.6*max(0.,dot(n,q)/sqrt(d+1e-4)))*.030/(d+.016);}
void main(){vec3 ps=position;${snow?'ps*=smoothstep(aR*.75,aR*.75+.3,frost);':''}
 vec4 p=instanceMatrix*vec4(ps,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);
 ${snow?'float al=1.;':'float al=aT.y;'}
 float sw=al*al*(.012+.012*abs(wind)+shake*.05);p.x+=sw*sin(t*1.7+aR*20.+p.y);p.y+=sw*.8*sin(t*2.1+aR*31.);
 vec3 o=normalize(vec3(p.x,.5,p.z));vec3 nn=normalize(n+o*.55);
 vG=bl(aB.x,p.xyz,nn)+bl(aB.y,p.xyz,nn)+bl(aB.z,p.xyz,nn)+bl(aB.w,p.xyz,nn);
 float k=max(0.,dot(nn,kd)*.75+.25);float ao=mix(.10,1.,smoothstep(.15,1.,al));
 vL=(key*k+amb*(.65+.35*nn.y)+avg*.55+vec3(.05,.06,.055))*ao;vG*=mix(.35,1.,al);
 vT=${snow?'vec3(1.,al,aR)':'vec3(aT.x,aT.z,aR)'};
 vec4 mv=modelViewMatrix*p;vF=mv.z;gl_Position=projectionMatrix*mv;}`;
const treeFS=snow=>`varying vec3 vL,vG;varying float vF;varying vec3 vT;uniform vec3 fogC;uniform float fogD,frost;
void main(){${snow?'vec3 a=vec3(.80,.86,.96);':`vec3 a=mix(vec3(.012,.060,.028),mix(vec3(.050,.270,.105),vec3(.120,.300,.080),vT.z),vT.x*.85+.1);a=mix(a,vec3(.72,.8,.92),smoothstep(1.22-frost*.72,1.42-frost*.72,vT.y)*(.35+.65*vT.x));`}
 vec3 c=a*(vL+vG);float f=1.-exp(-fogD*fogD*vF*vF);gl_FragColor=vec4(mix(c,fogC,f),1.);}`;
{/* one spruce spray, instanced */
 const P=[],N=[],A=[];const up=V(0,1,0);
 const needle=(o,d,len,w,al)=>{const s=V().crossVectors(d,up).normalize().multiplyScalar(w);if(s.lengthSq()<1e-9)s.set(w,0,0);const tip=o.clone().addScaledVector(d,len),n=d.clone().multiplyScalar(.45).add(V(0,.85,0)).normalize(),sn=clamp(d.y*.75+.38+rr(-.2,.2),0,1);
  for(const [q,k] of [[o.clone().add(s),0],[o.clone().sub(s),0],[tip,1]]){P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);A.push(k,al,sn)}};
 const twig=(o,d,L,al0,al1,den)=>{const n=Math.round(L/.034*den),s=V().crossVectors(d,up).normalize(),u=V().crossVectors(s,d);
  for(let i=0;i<=n;i++){const k=i/n,q=o.clone().addScaledVector(d,k*L).add(V(0,-.07*k*k*L,0));for(let j=0;j<4;j++){const a=j/4*TAU+i*.9+rr(-.3,.3),f=k>.93?1.6:.62;const dd=d.clone().multiplyScalar(f).addScaledVector(s,Math.cos(a)).addScaledVector(u,Math.sin(a)*.8+.12).normalize();needle(q,dd,rr(.08,.125)*(1-.25*k),low?.0135:.0115,mix(al0,al1,k))}}};
 twig(V(),V(0,0,1),1,0,1,low?.8:1);
 for(let i=0;i<9;i++){const z=.16+i*.09,sd=i%2?1:-1,L=(1-z)*.52+.1;twig(V(0,-.07*z*z,z),V(sd*.8,.05,.72).normalize(),L,z*.8,Math.min(1,z+L*.8),low?.55:.72)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aT',new T.Float32BufferAttribute(A,3));
 const inst=[];const d=new T.Object3D();let y=Y0-.02,row=0;
 while(y<Y1-.12){const f=(y-Y0)/(Y1-Y0),tier=(row%3)/2,r=surf(y)*(1.03-.10*tier)+.02,n=Math.max(4,Math.round(TAU*Math.max(r,.12)/(low?.42:.34)));
  for(let i=0;i<n;i++){const a=(i+(row%2)*.5+rr(-.28,.28))/n*TAU,L=clamp(mix(1.24,.4,f)*rr(.86,1.12),.2,1.3),st=Math.max(0,r-L*.93),yy=y+rr(-.07,.07)+.12*L;
   d.position.set(Math.sin(a)*st,yy,Math.cos(a)*st);d.rotation.set(0,0,0);d.rotation.order='YXZ';d.rotation.y=a+rr(-.14,.14);d.rotation.x=mix(.20,-.62,f*f)+rr(-.1,.1)+tier*-.06;d.rotation.z=rr(-.25,.25);d.scale.set(L,L*.95,L);d.updateMatrix();
   const tip=V(0,-.03,.78).applyMatrix4(d.matrix);inst.push({m:d.matrix.clone(),tip,s:rnd(),L})}
  y+=mix(.205,.13,f);row++}
 for(let i=0;i<9;i++){const a=i/9*TAU;d.position.set(0,Y1-.42+i*.02,0);d.rotation.set(-1.05-.05*(i%3),a,0);d.scale.setScalar(.36);d.updateMatrix();inst.push({m:d.matrix.clone(),tip:V(0,0,.8).applyMatrix4(d.matrix),s:rnd(),L:.36})}
 const n=inst.length,aB=new Float32Array(n*4),aR=new Float32Array(n);
 inst.forEach((o,i)=>{const near=bulbs.map((b,j)=>[b.p.distanceToSquared(o.tip),j]).sort((a,b)=>a[0]-b[0]);for(let k=0;k<4;k++)aB[i*4+k]=near[k][1];aR[i]=o.s});
 const mk=(geo,mat,ms)=>{geo.setAttribute('aB',new T.InstancedBufferAttribute(aB,4));geo.setAttribute('aR',new T.InstancedBufferAttribute(aR,1));const im=new T.InstancedMesh(geo,mat,n);ms.forEach((m,i)=>im.setMatrixAt(i,m));im.frustumCulled=false;tree.add(im);return im};
 const im=mk(g,new T.ShaderMaterial({uniforms:treeU,vertexShader:treeVS(false),fragmentShader:treeFS(false),side:T.DoubleSide}),inst.map(o=>o.m));im.castShadow=true;im.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
 /* snow resting on the sprays */
 const bg=new T.IcosahedronGeometry(1,low?3:4),bp=bg.attributes.position;for(let i=0;i<bp.count;i++){const v=V().fromBufferAttribute(bp,i),k=1+.16*Math.sin(v.x*5+v.z*3)*Math.cos(v.z*4.3)+.07*Math.sin(v.x*11-v.z*9);bp.setXYZ(i,v.x*k,(v.y<0?v.y*.25:v.y),v.z*k)}bg.computeVertexNormals();{/* weld normals */const m={},n=bg.attributes.normal,key=i=>[bp.getX(i),bp.getY(i),bp.getZ(i)].map(q=>q.toFixed(3)).join();for(let i=0;i<bp.count;i++){const k=key(i);(m[k]=m[k]||V()).add(V().fromBufferAttribute(n,i))}for(let i=0;i<bp.count;i++){const q=m[key(i)].clone().normalize();n.setXYZ(i,q.x,q.y,q.z)}}
 const sm=inst.map(o=>{const w=rr(.06,.13)*(.5+o.L*.6);d.position.set(rr(-.08,.08),.035,rr(.5,.78));d.rotation.set(0,rr(-.6,.6),0);d.scale.set(w*.95/o.L,w*.62/o.L,w*rr(1.2,1.9)/o.L);d.updateMatrix();return o.m.clone().multiply(d.matrix)});
 mk(bg,new T.ShaderMaterial({uniforms:treeU,vertexShader:treeVS(true),fragmentShader:treeFS(true)}),sm);
 const pts=[];for(let i=0;i<=14;i++){const y=mix(Y0+.1,Y1-.4,i/14);pts.push(new T.Vector2(surf(y)*.72,y))}pts.push(new T.Vector2(0,Y1-.3));pts.unshift(new T.Vector2(0,Y0+.15));
 mesh(new T.LatheGeometry(pts,24),new T.MeshBasicMaterial({color:C('#0a2a18')}),null,tree,false);
}
/* bulbs, halos, wire */
const bulbM=new T.InstancedMesh(new T.SphereGeometry(.031,10,8).scale(1,1.45,1),new T.MeshBasicMaterial({color:0xffffff}),NB);{const d=new T.Object3D();bulbs.forEach((b,i)=>{d.position.copy(b.p);d.rotation.set(rr(-.5,.5),0,rr(-.5,.5));d.updateMatrix();bulbM.setMatrixAt(i,d.matrix);bulbM.setColorAt(i,C('#000'))})}bulbM.frustumCulled=false;tree.add(bulbM);
const haloG=new T.BufferGeometry();haloG.setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(b=>[b.p.x*1.02,b.p.y,b.p.z*1.02]),3));const haloC=new T.Float32BufferAttribute(new Float32Array(NB*3),3);haloG.setAttribute('color',haloC);
const pxU={value:1};
const halo=new T.Points(haloG,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:pxU},vertexShader:'attribute vec3 color;varying vec3 c;uniform float px;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=px*.52/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(c*a*.11,1.);}'}));halo.frustumCulled=false;tree.add(halo);
class Path extends T.Curve{constructor(p){super();this.p=p}getPoint(t,o=V()){const f=t*(this.p.length-1),i=Math.min(this.p.length-2,Math.floor(f));return o.lerpVectors(this.p[i],this.p[i+1],f-i)}}
{const w=new T.Mesh(new T.TubeGeometry(new Path(bulbs.map(b=>V(b.p.x*.985,b.p.y+.045,b.p.z*.985))),NB*3,.008,4),new T.MeshBasicMaterial({color:C('#06140c')}));w.frustumCulled=false;tree.add(w)}
/* bead garland */
const beads=(()=>{const p=[];let a=2.2,y=1.3;while(y<7.2){const r=surf(y)+.07,sag=.07*Math.pow(Math.abs(Math.sin(a*2.5)),.7);p.push(V(Math.sin(a)*r,y-.09+sag,Math.cos(a)*r));const st=.056/Math.max(r,.15);a+=st;y+=.92*st/TAU*(1.05-.35*(y-Y0)/(Y1-Y0))}
 const m=new T.InstancedMesh(new T.SphereGeometry(.023,10,8),std('#ffcf6a',{metalness:1,roughness:.2,envMapIntensity:1.25}),p.length),d=new T.Object3D();p.forEach((q,i)=>{d.position.copy(q);d.scale.setScalar(i%10===0?1.7:1);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,C(i%10===0?'#d8303a':'#ffffff'))});m.frustumCulled=false;tree.add(m);return m})();

/* ---------- ornament models ---------- */
const matC={},M=(k,f)=>matC[k]||(matC[k]=f()),geoC={},G=(k,f)=>geoC[k]||(geoC[k]=f());
const goldM=()=>M('gold',()=>std('#f0c060',{metalness:1,roughness:.24,envMapIntensity:1.3}));
const starGeo=(r,ri,d,n=5)=>{const p=[],f=[0,0,d],b=[0,0,-d],rim=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?ri:r;rim.push([Math.sin(a)*q,Math.cos(a)*q,0])}for(let i=0;i<n*2;i++){const a=rim[i],c=rim[(i+1)%(n*2)];p.push(...f,...c,...a,...b,...a,...c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
function patternTex(c,v){return M('pt'+c+v,()=>{const light=C(c).getHSL({}).l>.72,ink=light?'#c8323c':'#fff3d6';return canvasTex(512,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=ink;g.lineWidth=5;
 if(v===1){for(const y of [92,164]){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let i=0;i<8;i++){const x=i*64+32;g.save();g.translate(x,128);g.lineWidth=3.5;for(let k=0;k<6;k++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-22);g.moveTo(-6,-19);g.lineTo(0,-12);g.lineTo(6,-19);g.stroke()}g.restore()}}
 if(v===2){for(let i=0;i<16;i++){g.globalAlpha=.92;g.fillRect(i*32,0,12,h)}}
 if(v===3){g.lineWidth=7;for(const y of [100,128,156]){g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+(x/16%2?9:-9));g.stroke()}}})})}
const glass=(c,v=0)=>M('gl'+c+v,()=>v===4?std(c,{metalness:.75,roughness:.52,envMapIntensity:1.1}):std(v?'#ffffff':c,{map:v?patternTex(c,v):null,metalness:.86,roughness:.13,envMapIntensity:1.35}));
const cap=(g,y)=>{mesh(G('cap',()=>new T.CylinderGeometry(.042,.046,.05,12)),goldM(),V(0,y+.018,0),g);const r=mesh(G('ring',()=>new T.TorusGeometry(.022,.006,6,14)),goldM(),V(0,y+.06,0),g);const s=mesh(G('str',()=>new T.CylinderGeometry(.003,.003,.12,4)),goldM(),V(0,y+.13,0),g,false);return r&&s};
const shape=pts=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)pts[i].length===2?s.lineTo(...pts[i]):s.bezierCurveTo(...pts[i]);return s};
const ext=(s,d,b)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:20});g.translate(0,0,-d/2);return g};
const caneTex=()=>M('canet',()=>canvasTex(64,64,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle='#cf1f2e';g.beginPath();g.moveTo(0,0);g.lineTo(34,0);g.lineTo(98,64);g.lineTo(64,64);g.closePath();g.fill();g.beginPath();g.moveTo(-64,0);g.lineTo(-30,0);g.lineTo(34,64);g.lineTo(0,64);g.closePath();g.fill()}));
const BUILD={
 ball(g,c,v){mesh(G('ball',()=>new T.SphereGeometry(.165,32,24)),glass(c,v),V(0,-.33,0),g);cap(g,-.17)},
 drop(g,c,v){mesh(G('drop',()=>new T.LatheGeometry([[0,.0],[.018,.03],[.05,.10],[.105,.18],[.13,.25],[.125,.31],[.085,.37],[.05,.40],[.03,.42],[0,.42]].map(p=>new T.Vector2(...p)),28)),glass(c,v===1?0:v),V(0,-.6,0),g);cap(g,-.19)},
 star(g,c){mesh(G('star',()=>starGeo(.19,.085,.06)),glass(c),V(0,-.36,0),g);cap(g,-.185)},
 heart(g,c){mesh(G('heart',()=>ext(shape([[0,-.14],[-.23,.02,-.17,.19,-.075,.15],[-.03,.14,0,.10,0,.08],[0,.10,.03,.14,.075,.15],[.17,.19,.23,.02,0,-.14]]),.03,.035)),glass(c),V(0,-.34,0),g);cap(g,-.205)},
 bell(g){mesh(G('bell',()=>new T.LatheGeometry([[0,.30],[.05,.295],[.085,.26],[.10,.18],[.115,.10],[.15,.04],[.185,.0],[.18,-.012],[.165,.0],[.13,.045],[.0,.05]].map(p=>new T.Vector2(...p)),30)),M('bell',()=>std('#f0c060',{metalness:1,roughness:.2,side:T.DoubleSide,envMapIntensity:1.3})),V(0,-.49,0),g);mesh(G('clap',()=>new T.SphereGeometry(.04,14,10)),goldM(),V(0,-.505,0),g);const red=M('satin',()=>std('#c2202c',{roughness:.4,envMapIntensity:.9}));for(const s of [-1,1]){const l=mesh(G('loop',()=>new T.TorusGeometry(.05,.017,8,18).scale(1.25,.8,1)),red,V(s*.062,-.165,.03),g);l.rotation.z=s*.35}mesh(G('knot',()=>new T.SphereGeometry(.026,10,8)),red,V(0,-.17,.04),g);cap(g,-.19)},
 cane(g){const cu=new T.CatmullRomCurve3([V(.07,-.56),V(.07,-.4),V(.07,-.24),V(.045,-.155),V(-.02,-.125),V(-.085,-.155),V(-.105,-.225)]);mesh(G('cane',()=>new T.TubeGeometry(cu,44,.034,12)),M('cane',()=>{const t=caneTex();t.repeat.set(9,1);return std('#ffffff',{map:t,roughness:.22,envMapIntensity:.9})}),null,g);for(const p of [V(.07,-.56),V(-.105,-.225)])mesh(G('canee',()=>new T.SphereGeometry(.034,10,8)),M('canew',()=>std('#cf1f2e',{roughness:.25})),p,g);mesh(G('str2',()=>new T.CylinderGeometry(.003,.003,.12,4)),goldM(),V(-.01,-.06,0),g,false)},
 flake(g){const m=M('flake',()=>std('#dff0ff',{metalness:.55,roughness:.14,emissive:C('#6db4ff'),emissiveIntensity:.32,envMapIntensity:1.4})),f=new T.Group();f.position.y=-.37;g.add(f);for(let k=0;k<6;k++){const a=new T.Group();a.rotation.z=k*Math.PI/3;f.add(a);mesh(G('fa',()=>new T.BoxGeometry(.022,.2,.022)),m,V(0,.1,0),a);for(const [y,l] of [[.09,.085],[.145,.06]])for(const s of [-1,1]){const b=mesh(G('fb'+l,()=>new T.BoxGeometry(.016,l,.016).translate(0,l/2,0)),m,V(0,y,0),a);b.rotation.z=s*.95}}mesh(G('fc',()=>starGeo(.05,.036,.03,6)),m,null,f);cap(g,-.185)},
 ginger(g){const m=M('ginger',()=>std('#a4622c',{roughness:.85,envMapIntensity:.4})),ic=M('icing',()=>std('#fff8ec',{roughness:.5}));const q=new T.Group();q.position.y=-.4;g.add(q);const hd=mesh(G('gh',()=>new T.CylinderGeometry(.085,.085,.05,24).rotateX(Math.PI/2)),m,V(0,.125,0),q);const bd=[[0,.07],[.05,.06,.15,.08,.165,.045],[.175,.0,.12,-.005,.07,-.005],[.06,-.06,.12,-.13,.105,-.17],[.085,-.205,.045,-.2,.03,-.165],[.015,-.11,.008,-.1,0,-.1],[-.008,-.1,-.015,-.11,-.03,-.165],[-.045,-.2,-.085,-.205,-.105,-.17],[-.12,-.13,-.06,-.06,-.07,-.005],[-.12,-.005,-.175,0,-.165,.045],[-.15,.08,-.05,.06,0,.07]];mesh(G('gb',()=>ext(shape(bd),.03,.012)),m,null,q);
  const dot=(x,y,r,mt)=>mesh(G('d'+r,()=>new T.SphereGeometry(r,10,8)),mt,V(x,y,.03),q,false);dot(-.03,.14,.011,ic);dot(.03,.14,.011,ic);dot(0,.03,.014,M('gr',()=>std('#cf1f2e',{roughness:.3})));dot(0,-.03,.014,M('gg',()=>std('#2f9a5f',{roughness:.3})));const sm=mesh(G('gs',()=>new T.TorusGeometry(.036,.0055,6,16,Math.PI)),ic,V(0,.115,.027),q,false);sm.rotation.z=Math.PI;for(const [x,y,r] of [[-.13,.035,1.35],[.13,.035,-1.35],[-.075,-.155,.35],[.075,-.155,-.35]]){const b=mesh(G('gc',()=>new T.CapsuleGeometry(.006,.05,3,6)),ic,V(x,y,.028),q,false);b.rotation.z=r}hd.castShadow=true;mesh(G('str3',()=>new T.CylinderGeometry(.003,.003,.16,4)),goldM(),V(0,-.12,0),g,false)},
 icicle(g){mesh(G('ici',()=>{const p=[];for(let i=0;i<=26;i++){const k=i/26;p.push(new T.Vector2((.05*Math.pow(1-k,.8))*(1+.16*Math.sin(k*30))+.001,-k*.52))}const ge=new T.LatheGeometry(p,14);return ge}),M('ici',()=>std('#cfe9ff',{metalness:.35,roughness:.04,transparent:true,opacity:.72,emissive:C('#5aa4e8'),emissiveIntensity:.18,side:T.DoubleSide,envMapIntensity:1.9})),V(0,-.17,0),g);cap(g,-.17)},
 lantern(g,c){const f=glass(c,4),y=-.4;mesh(G('lb',()=>new T.CylinderGeometry(.1,.11,.03,6)),f,V(0,y-.12,0),g);mesh(G('lr',()=>new T.ConeGeometry(.135,.1,6)),f,V(0,y+.15,0),g);for(let i=0;i<6;i++){const a=i/6*TAU;mesh(G('lp',()=>new T.CylinderGeometry(.008,.008,.22,5)),f,V(Math.sin(a)*.092,y,Math.cos(a)*.092),g)}mesh(G('lc',()=>new T.CylinderGeometry(.028,.03,.12,10)),M('wax',()=>std('#fff0d0',{emissive:C('#ff9a3c'),emissiveIntensity:.8})),V(0,y-.05,0),g,false);mesh(G('lf',()=>new T.SphereGeometry(.028,10,10).scale(.8,1.7,.8)),M('flame',()=>new T.MeshBasicMaterial({color:C('#ffb347').multiplyScalar(7)})),V(0,y+.055,0),g,false);cap(g,-.2)},
 photo(g,c,v,it){const y=-.4;const t=it&&it.img?M('im'+it.id,()=>{const x=new T.TextureLoader().load(it.img,()=>{dirty=true});x.encoding=T.sRGBEncoding;return x}):M('imgph',()=>canvasTex(128,128,(q,w,h)=>{q.fillStyle='#24466e';q.fillRect(0,0,w,h);q.fillStyle='#ffe9bd';q.beginPath();q.arc(64,50,20,0,7);q.fill();q.beginPath();q.arc(64,116,38,0,7);q.fill()}));
  const m=M('imm'+(it&&it.img?it.id:''),()=>new T.MeshStandardMaterial({map:t,roughness:.35,envMap:env,envMapIntensity:.3,emissive:C('#fff'),emissiveMap:t,emissiveIntensity:.42}));for(const s of [0,Math.PI]){const p=mesh(G('disc',()=>new T.CircleGeometry(.2,40)),m,V(0,y,s?-.013:.013),g,false);p.rotation.y=s}mesh(G('fr',()=>new T.TorusGeometry(.205,.024,12,44)),goldM(),V(0,y,0),g);cap(g,y+.215)},
 wish(g,c,v,it){const y=-.36,w=it||{};const m=M('w'+(w.sig||'x'),()=>{const t=canvasTex(256,180,(q,W,H)=>{const th=w.th||['#9e1f24','#fff5e6'];q.fillStyle=th[0];q.fillRect(0,0,W,H);if(w.stripe){q.fillStyle='#f6d3d3';for(let i=-4;i<12;i++){q.beginPath();q.moveTo(i*44,0);q.lineTo(i*44+22,0);q.lineTo(i*44-158,H);q.lineTo(i*44-180,H);q.fill()}}q.strokeStyle='#f0c060';q.lineWidth=7;q.strokeRect(9,9,W-18,H-18);q.fillStyle=th[1];q.textAlign='center';q.font='600 25px "Berkshire Swash",Georgia,serif';const words=(w.text||'Merry wishes').split(/\s+/);let ln='',L=[];for(const a of words){const n=ln?ln+' '+a:a;if(q.measureText(n).width>W-48&&ln){L.push(ln);ln=a}else ln=n}L.push(ln);if(L.length>4){L=L.slice(0,4);L[3]=L[3].replace(/\s*\S*$/,'')+'…'}L.forEach((a,i)=>q.fillText(a,W/2,H/2+9+(i-(L.length-1)/2)*31,W-40))});return new T.MeshStandardMaterial({map:t,roughness:.6,side:T.DoubleSide,emissive:C('#fff'),emissiveMap:t,emissiveIntensity:.32})});const p=mesh(G('card',()=>new T.PlaneGeometry(.46,.324)),m,V(0,y,0),g);p.rotation.z=.04;mesh(G('str4',()=>new T.CylinderGeometry(.004,.004,.2,4)),goldM(),V(0,-.1,0),g,false)}
};
/* wrapping paper */
const paper=(c,p)=>M('pp'+c+p,()=>{const t=canvasTex(256,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);const li=C(c).getHSL({}).l>.7;g.fillStyle=li?'#c8323c':'#ffffff';g.globalAlpha=li?.8:.42;if(p===0)for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(i*32+(j%2)*16+8,j*32+16,5,0,7);g.fill()}if(p===1)for(let i=0;i<8;i++)g.fillRect(i*32,0,11,h);if(p===2){g.globalAlpha=.25;for(let i=0;i<4;i++){g.fillRect(i*64,0,26,h);g.fillRect(0,i*64,w,26)}}if(p===3){g.strokeStyle=g.fillStyle;g.lineWidth=3;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.save();g.translate(i*64+32,j*64+32);for(let k=0;k<3;k++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(-15,0);g.lineTo(15,0);g.stroke()}g.restore()}}});return std('#ffffff',{map:t,roughness:.42,envMapIntensity:.7})});
function buildGift(it){const g=new T.Group(),w=it.w,h=it.hh,d=it.d,rb=M('rb'+(it.c==='#f2c14e'?1:0),()=>std(it.c==='#f2c14e'?'#c2202c':'#ffcf5a',{metalness:.45,roughness:.3,envMapIntensity:1.2})),pm=paper(it.c,it.p||0),bx=G('box',()=>new T.BoxGeometry(1,1,1));
 const b=(m,sx,sy,sz,y,par)=>{const o=mesh(bx,m,V(0,y,0),par);o.scale.set(sx,sy,sz);return o};b(pm,w,h,d,h/2,g);b(rb,w*.16,h*1.004,d*1.012,h/2,g);b(rb,w*1.012,h*1.004,d*.16,h/2,g);
 const lid=new T.Group();lid.position.y=h;g.add(lid);b(pm,w*1.07,h*.2,d*1.07,-h*.04,lid);b(rb,w*.17,h*.21,d*1.082,-h*.04,lid);b(rb,w*1.082,h*.21,d*.17,-h*.04,lid);
 const k=Math.min(w,d);for(let i=0;i<4;i++){const l=mesh(G('bow',()=>new T.TorusGeometry(.15,.034,8,20).scale(1.3,.85,1.5)),rb,null,lid);l.scale.setScalar(k*.95);const a=i*Math.PI/2+.4;l.position.set(Math.sin(a)*k*.17,h*.06+k*.11,Math.cos(a)*k*.17);l.rotation.set(0,a+Math.PI/2,.5)}mesh(G('bk',()=>new T.SphereGeometry(.07,12,10)),rb,V(0,h*.06+k*.09,0),lid).scale.setScalar(k*1.1);
 g.userData.lid=lid;return g}

/* ---------- items ---------- */
const items=new Map(),giftG=new T.Group();scene.add(giftG);let dirty=true;
function place(o){const it=o.it;if(it.t==='gift'){o.g.position.set(it.x,gy(it.x,it.z)-.02,it.z);o.g.rotation.y=it.r||0}else{const r=surf(it.h)+.13;o.g.position.set(Math.sin(it.a)*r,it.h+.2,Math.cos(it.a)*r);o.g.rotation.y=it.a}}
function sync(list){const seen=new Set();for(const it of list){seen.add(it.id);let o=items.get(it.id);const sig=it.sig||it.c+(it.img?1:0);if(o&&o.sig!==sig){(it.t==='gift'?giftG:tree).remove(o.g);items.delete(it.id);o=null}
  if(!o){const g=new T.Group(),sw=new T.Group();if(it.t==='gift')sw.add(buildGift(it));else{BUILD[it.t](sw,it.c,it.v||0,it);sw.scale.setScalar(it.t==='wish'||it.t==='photo'?1.4:1.42)}g.add(sw);(it.t==='gift'?giftG:tree).add(g);o={g,sw,it,sig,s:0,v:R(-1.5,1.5),born:U.t.value};items.set(it.id,o)}
  o.it=it;if(!o.drag)place(o)}
 for(const [id,o] of items)if(!seen.has(id)&&!o.opening){(o.it.t==='gift'?giftG:tree).remove(o.g);items.delete(id)}dirty=true}

/* ---------- topper ---------- */
const topG=new T.Group();topG.position.set(0,Y1-.02,0);tree.add(topG);let topKind='star';
const rays=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t,c:{value:C('#ffd48a')},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 u;uniform float t,k;uniform vec3 c;void main(){float r=length(u),a=atan(u.y,u.x);float s=pow(abs(cos(a*4.+t*.12)),26.)*.9+pow(abs(cos(a*6.-t*.17)),34.)*.5;float g=exp(-r*7.)*1.2+s*exp(-r*4.6)*.8;gl_FragColor=vec4(c*g*k*smoothstep(1.,.5,r),1.);}'}));
const topMat=std('#ffc75a',{metalness:.9,roughness:.2,emissive:C('#ff9d2e'),emissiveIntensity:.9,envMapIntensity:1.5,flatShading:true}),iceMat=std('#e4f3ff',{metalness:.4,roughness:.1,emissive:C('#7cc0ff'),emissiveIntensity:.8,envMapIntensity:1.5}),bowMat=std('#c2202c',{roughness:.38,envMapIntensity:1.1,side:T.DoubleSide});
function setTopper(k){topKind=k;topG.clear();rays.position.y=k==='bow'?0:.44;const b=new T.Group();topG.add(b);topG.userData.b=b;
 if(k==='star'){b.position.y=.44;mesh(G('tstar',()=>starGeo(.5,.22,.15)),topMat,null,b);mesh(G('tcone',()=>new T.ConeGeometry(.1,.3,12)),goldM(),V(0,-.32,0),b);rays.material.uniforms.c.value=C('#ffcf80')}
 else if(k==='flake'){b.position.y=.46;for(let i=0;i<6;i++){const a=new T.Group();a.rotation.z=i*Math.PI/3;b.add(a);mesh(G('ta',()=>new T.CylinderGeometry(.012,.03,.52,6)),iceMat,V(0,.26,0),a);for(const [y,l] of [[.2,.2],[.33,.15],[.43,.08]])for(const s of [-1,1]){const q=mesh(G('tb'+l,()=>new T.CylinderGeometry(.007,.018,l,5).translate(0,l/2,0)),iceMat,V(0,y,0),a);q.rotation.z=s*.95}}mesh(G('tc',()=>new T.OctahedronGeometry(.09)),iceMat,null,b);rays.material.uniforms.c.value=C('#9fd0ff')}
 else{b.position.y=.08;for(const s of [-1,1]){const l=mesh(G('tl',()=>new T.TorusGeometry(.2,.055,10,30).scale(1.35,.85,2.2)),bowMat,V(s*.28,.1,0),b);l.rotation.z=s*.35;for(const q of [.35,.8]){const c=new T.CatmullRomCurve3([V(0,0,.05),V(s*q*.3,-.25,.22),V(s*q*.7,-.6,.42),V(s*q*.75,-.95,.62)]);const m=mesh(new T.TubeGeometry(c,20,.05,6),bowMat,null,b);m.scale.z=1}}mesh(G('tk',()=>new T.SphereGeometry(.11,16,12)),bowMat,V(0,.08,.03),b);rays.material.uniforms.c.value=C('#ff9a80')}
 topG.add(rays);dirty=true}

/* ---------- snowman ---------- */
const snowM=std('#f4f8ff',{roughness:.9,envMapIntensity:.25});const coal=std('#17171c',{roughness:.6}),wood=std('#4a2f1c',{roughness:.9}),felt=std('#1c1e2a',{roughness:.7}),red=std('#c2202c',{roughness:.8});
const snowman=new T.Group();const smB=new T.Group();snowman.add(smB);scene.add(snowman);{const s=(r,y)=>{const g=new T.SphereGeometry(r,32,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i);v.multiplyScalar(1+.018*Math.sin(v.x*17+v.y*11)*Math.cos(v.z*14));p.setXYZ(i,v.x,v.y*.94,v.z)}g.computeVertexNormals();mesh(g,snowM,V(0,y,0),smB)};s(.56,.46);s(.41,1.16);s(.29,1.69);
 for(const x of [-.1,.1])mesh(new T.SphereGeometry(.034,10,8),coal,V(x,1.76,.262),smB);for(let i=0;i<5;i++){const a=(i-2)*.24;mesh(new T.SphereGeometry(.019,8,6),coal,V(Math.sin(a)*.17,1.59+Math.abs(i-2)*.016,.255-Math.abs(i-2)*.013),smB)}const n=mesh(new T.ConeGeometry(.045,.3,12),std('#ef7d22',{roughness:.6}),V(0,1.69,.41),smB);n.rotation.x=Math.PI/2;
 for(const y of [1.0,1.16,1.32])mesh(new T.SphereGeometry(.036,10,8),coal,V(0,y,.40-Math.abs(y-1.16)*.12),smB);mesh(new T.CylinderGeometry(.33,.33,.03,28),felt,V(0,1.915,0),smB);mesh(new T.CylinderGeometry(.215,.2,.32,28),felt,V(0,2.08,0),smB);mesh(new T.CylinderGeometry(.211,.206,.065,28),red,V(0,1.96,0),smB);const sc=mesh(new T.TorusGeometry(.255,.068,10,30),red,V(0,1.46,0),smB);sc.rotation.x=Math.PI/2;const t=mesh(new T.BoxGeometry(.13,.44,.05),red,V(.15,1.24,.40),smB);t.rotation.set(-.12,.2,.14);
 for(const s of [-1,1]){const a=new T.Group();a.position.set(s*.36,1.24,0);a.rotation.z=s*-1.05;smB.add(a);mesh(new T.CylinderGeometry(.014,.024,.72,6).translate(0,.36,0),wood,null,a);for(const q of [-.5,.5]){const f=mesh(new T.CylinderGeometry(.008,.012,.2,5).translate(0,.1,0),wood,V(0,.6,0),a);f.rotation.z=q}smB.userData['arm'+s]=a}}
let sm={x:4.5,z:2.6},hop=-9;function setSnowman(p){sm=p;snowman.position.set(p.x,gy(p.x,p.z)-.03,p.z);snowman.rotation.y=Math.atan2(p.x*.25,Math.max(p.z,0)*.3+6);dirty=true}

/* ---------- train ---------- */
const TR=3.75,train=new T.Group();scene.add(train);const cars=[];{const rail=std('#c9a45a',{metalness:.9,roughness:.35,envMapIntensity:1});for(const r of [TR-.13,TR+.13]){const t=mesh(new T.TorusGeometry(r,.016,6,160),rail,V(0,.075,0),train,false);t.rotation.x=Math.PI/2}
 const n=92,ti=new T.InstancedMesh(new T.BoxGeometry(.4,.035,.085),wood,n),d=new T.Object3D();for(let i=0;i<n;i++){const a=i/n*TAU;d.position.set(Math.sin(a)*TR,.04,Math.cos(a)*TR);d.rotation.y=a+Math.PI/2;d.updateMatrix();ti.setMatrixAt(i,d.matrix)}ti.receiveShadow=true;ti.frustumCulled=false;train.add(ti);
 const gr=std('#14613f',{roughness:.32,metalness:.3,envMapIntensity:1}),rd=std('#b81f2b',{roughness:.32,metalness:.3,envMapIntensity:1}),go=goldM(),bl=std('#15161c',{roughness:.4,metalness:.5});
 const wheel=G('wh',()=>new T.CylinderGeometry(.075,.075,.03,18).rotateZ(Math.PI/2));const wheels=(g,zs)=>{for(const z of zs)for(const x of [-.13,.13]){const w=mesh(wheel,rd,V(x,.165,z),g);const h=mesh(G('hub',()=>new T.CylinderGeometry(.022,.022,.045,8).rotateZ(Math.PI/2)),go,V(x,.165,z),g);w.userData.w=h.userData.w=1}};
 const L=new T.Group();mesh(new T.BoxGeometry(.25,.06,.66),bl,V(0,.22,0),L);const bo=mesh(new T.CylinderGeometry(.125,.125,.42,22),gr,V(0,.37,.1),L);bo.rotation.x=Math.PI/2;for(const z of [-.05,.1,.25]){const b=mesh(new T.TorusGeometry(.127,.009,6,26),go,V(0,.37,z),L)}const fr=mesh(new T.CylinderGeometry(.128,.128,.03,22),bl,V(0,.37,.32),L);fr.rotation.x=Math.PI/2;mesh(new T.CylinderGeometry(.05,.034,.17,14),bl,V(0,.56,.23),L);mesh(new T.CylinderGeometry(.056,.05,.03,14),go,V(0,.65,.23),L);mesh(new T.SphereGeometry(.05,14,10),go,V(0,.5,.04),L);mesh(new T.BoxGeometry(.27,.3,.22),rd,V(0,.42,-.21),L);mesh(new T.BoxGeometry(.33,.03,.3),bl,V(0,.585,-.21),L);mesh(new T.BoxGeometry(.28,.1,.1),M('cabw',()=>new T.MeshBasicMaterial({color:C('#ffb860').multiplyScalar(2.2)})),V(0,.49,-.21),L,false);mesh(new T.SphereGeometry(.032,12,10),M('hl',()=>new T.MeshBasicMaterial({color:C('#ffe2a8').multiplyScalar(9)})),V(0,.43,.345),L,false);const cw=mesh(new T.ConeGeometry(.15,.13,4,1),go,V(0,.18,.37),L);cw.rotation.set(-1.9,0,0);cw.scale.set(1,1,.5);wheels(L,[-.22,0,.2]);cars.push(L);
 const cols=[rd,gr,rd];for(let i=0;i<3;i++){const c=new T.Group();mesh(new T.BoxGeometry(.26,.05,.5),bl,V(0,.22,0),c);const m=cols[i];for(const x of [-.13,.13])mesh(new T.BoxGeometry(.018,.14,.5),m,V(x,.31,0),c);for(const z of [-.25,.25])mesh(new T.BoxGeometry(.27,.14,.018),m,V(0,.31,z),c);for(const x of [-.13,.13])mesh(new T.BoxGeometry(.026,.018,.52),go,V(x,.385,0),c);
  if(i===1){for(let j=0;j<9;j++)mesh(new T.SphereGeometry(.065,14,10),glass(['#d9443f','#f2c14e','#3a7bd5','#2f9a5f'][j%4]),V(rr(-.07,.07),.36+(j>5?.07:0),-.18+(j%5)*.085),c)}else for(let j=0;j<3;j++){const gf=buildGift({c:['#f2c14e','#3a7bd5','#ffffff','#8e5bd6','#d9443f','#2f9a5f'][i+j*2>5?5:i+j*2],p:j,w:.15,hh:.14+.04*j,d:.13});gf.position.set(rr(-.03,.03),.26,-.15+j*.15);gf.rotation.y=rr(-.3,.3);c.add(gf)}
  wheels(c,[-.15,.15]);cars.push(c)}
 cars.forEach(c=>{c.scale.setScalar(1.12);c.traverse(o=>{o.castShadow=false});train.add(c)})}

/* ---------- village & forest ---------- */
const NS=low?5000:9000,snowU={t:U.t,px:pxU,wx:{value:0},drop:{value:0},col:{value:C('#fff')},cam:{value:V()}};
const village=new T.Group();scene.add(village);const chim=[];const winM=new T.MeshBasicMaterial({color:C('#ffb257').multiplyScalar(2.5)});
{const roofS=std('#eef4ff',{roughness:.95,envMapIntensity:.15}),stone=std('#6e6a70',{roughness:.95}),frame=std('#3a2618',{roughness:.9});
 const prism=(w,h,d)=>{const s=shape([[-w/2,0],[w/2,0],[0,h],[-w/2,0]]);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
 const house=(x,z,s,wc,o={})=>{const g=new T.Group();g.position.set(x,gy(x,z)-.12,z);g.rotation.y=Math.atan2(-x,-z)+(o.r||0);g.scale.setScalar(s);village.add(g);const W=2.4,D=2.8,H=1.55;const wall=std(wc,{roughness:.9});mesh(new T.BoxGeometry(W,H,D),wall,V(0,H/2,0),g);mesh(prism(W,1.35,D-.02),wall,V(0,H,0),g);
  const a=Math.atan2(1.35,W/2),L=Math.hypot(1.35,W/2)+.34;for(const k of [-1,1]){const r=mesh(new T.BoxGeometry(L,.09,D+.5),frame,null,g);r.position.set(k*(W/4+.06),H+1.35/2-.03,0);r.rotation.z=-k*a;const q=new T.BoxGeometry(L+.05,.2,D+.62,8,1,8),p=q.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,.09+.045*Math.sin(p.getX(i)*4+p.getZ(i)*3));q.computeVertexNormals();const n=mesh(q,roofS,null,g);n.position.set(k*(W/4+.06)+k*Math.sin(a)*.12,H+1.35/2+Math.cos(a)*.13,0);n.rotation.z=-k*a}
  const win=(px,py,pz,ry,w=.42,h=.5)=>{const q=new T.Group();q.position.set(px,py,pz);q.rotation.y=ry;g.add(q);mesh(new T.PlaneGeometry(w,h),winM,V(0,0,.012),q,false);for(const [bw,bh,bx,by] of [[w+.1,.05,0,h/2],[w+.16,.07,0,-h/2],[.05,h,-w/2,0],[.05,h,w/2,0],[.03,h,0,0],[w,.03,0,0]])mesh(new T.BoxGeometry(bw,bh,.05),frame,V(bx,by,.02),q,false);mesh(new T.BoxGeometry(w+.14,.05,.1),roofS,V(0,-h/2+.055,.04),q,false)};
  win(-.68,.85,D/2,0);win(.68,.85,D/2,0);win(0,H+.42,D/2,0,.34,.38);for(const k of [-1,1])for(const z of [-.7,.7])win(k*W/2,.85,z,k*Math.PI/2);
  mesh(new T.BoxGeometry(.46,.92,.06),std('#8e1f2a',{roughness:.6}),V(0,.46,D/2+.02),g);const wr=mesh(new T.TorusGeometry(.12,.04,8,20),std('#1c6b3f',{roughness:.8}),V(0,.65,D/2+.07),g);mesh(new T.SphereGeometry(.035,8,6),red,V(0,.54,D/2+.12),g);
  mesh(new T.BoxGeometry(.34,1.15,.34),stone,V(.62,H+.95,-.5),g);mesh(new T.BoxGeometry(.42,.13,.42),roofS,V(.62,H+1.56,-.5),g);chim.push(g.localToWorld(V(.62,H+1.7,-.5)));
  if(o.church){mesh(new T.BoxGeometry(1.1,3.6,1.1),wall,V(0,1.8,D/2+.3),g);mesh(new T.ConeGeometry(.95,2.1,4).rotateY(Math.PI/4),roofS,V(0,4.6,D/2+.3),g);win(0,2.5,D/2+.86,0,.36,.7);mesh(G('tstar',()=>starGeo(.5,.22,.15)),topMat,V(0,5.85,D/2+.3),g,false).scale.setScalar(.36)}
  g.updateMatrixWorld();return g};
 scene.updateMatrixWorld();house(-10.6,-12.5,1.15,'#7a4a30');house(-5.6,-18.5,1.05,'#8a6a4a',{r:.3});house(6.4,-19,1.05,'#6f5a55',{church:1});house(12,-13.5,1.15,'#84503a',{r:-.2});house(17.5,-5,1,'#6a5548');house(-17.5,-3.5,1.05,'#7a5a40',{r:.25});house(-16,9,1,'#84503a');house(15,10.5,1,'#7a4a30');house(1,20,1.1,'#8a6a4a');
 /* chimney positions need world matrices */
 chim.length=0;village.children.forEach(g=>{chim.push(V(.62,1.55+1.7,-.5).applyMatrix4(g.matrixWorld))});
 const lampM=M('lamp',()=>new T.MeshBasicMaterial({color:C('#ffc070').multiplyScalar(6)}));for(const [x,z] of [[-6.6,-5.2],[6.9,-5.6],[-8,4],[8.2,3.4]]){const g=new T.Group();g.position.set(x,gy(x,z),z);village.add(g);mesh(new T.CylinderGeometry(.04,.07,2.3,10),coal,V(0,1.15,0),g);mesh(new T.CylinderGeometry(.15,.1,.32,6),lampM,V(0,2.45,0),g,false);mesh(new T.ConeGeometry(.22,.18,6),coal,V(0,2.7,0),g);mesh(new T.SphereGeometry(.17,12,8).scale(1,.4,1),roofS,V(0,2.8,0),g)}}
const lampL=[V(-6.6,2.4,-5.2),V(6.9,2.4,-5.6)].map(p=>{const l=new T.PointLight('#ffb060',1.1,7,1.8);l.position.copy(p);village.add(l);return l});
{const P=[],K=[],N=[],gd=C('#0a2618'),gl=C('#1f5236'),sn=C('#dfe9fb');const put3=(p,c,n)=>{P.push(...p);K.push(c.r,c.g,c.b);N.push(...n)};
 for(let w=0;w<(low?12:17);w++){const f=w/(low?12:17),y=.75+f*4.6,r=1.42*Math.pow(1-f,.9)+.09,n=Math.round(mix(15,5,f));for(let i=0;i<n;i++){const a=(i+(w%2)*.5+rr(-.25,.25))/n*TAU,L=r*rr(.78,1.14),W=L*.24+.05,dr=.62*L+.05,sx=Math.sin(a),cx=Math.cos(a);const q=(u,v,d=0)=>[sx*u+cx*v,y+.16-dr*(u/L)*(u/L)*1.1-d,cx*u-sx*v];const nn=[sx*.55,.82,cx*.55];const c=q(0,0),m=q(L*.55,0),t=q(L,0);const w1=sn.clone().lerp(gl,rr(.0,.45)),w2=gl.clone().lerp(sn,rr(0,.35));
  for(const s of [-1,1]){const e1=q(L*.34,s*W*.75,.07*L),e2=q(L*.62,s*W,.10*L),e3=q(L*.84,s*W*.62,.08*L);for(const [A,B2,C2,ca,cb2,cc] of [[c,m,e1,gd,w1,w2],[m,e2,e1,w1,gd,w2],[m,t,e2,w1,w2,gd],[t,e3,q(L*.7,s*W*.3,.03),w2,gd,w1]]){const tr=s>0?[[A,ca],[C2,cc],[B2,cb2]]:[[A,ca],[B2,cb2],[C2,cc]];for(const [p,k] of tr)put3(p,k,nn)}}}}
 for(let i=0;i<6;i++){const v=k=>[Math.sin(k/6*TAU)*.12,k<0?0:4.7,Math.cos(k/6*TAU)*.12];put3([0,5.62,0],sn,[0,1,0]);put3(v(i),gd,[0,.5,1]);put3(v(i+1),gd,[0,.5,1])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const pl=[];const hs=[[-10.6,-12.5],[-5.6,-18.5],[6.4,-19],[12,-13.5],[17.5,-5],[-17.5,-3.5],[-16,9],[15,10.5],[1,20]];let tr=0;while(pl.length<(low?230:420)&&tr++<4000){const a=rnd()*TAU,r=17+Math.pow(rnd(),.8)*44,x=Math.sin(a)*r,z=Math.cos(a)*r;if(hs.some(h=>Math.hypot(h[0]-x,h[1]-z)<3.4||(Math.abs(Math.atan2(x,z)-Math.atan2(h[0],h[1]))<.16&&r<Math.hypot(...h))))continue;pl.push([x,z,rr(.72,1.3)*(r>30?1.3:1)])}
 const fm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});fm.onBeforeCompile=q=>{q.uniforms.uC=snowU.cam;q.vertexShader='uniform vec3 uC;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec2 o=instanceMatrix[3].xz,cd=normalize(uC.xz);float al=dot(o,cd);if(al>11.&&length(o-cd*al)<9.5)transformed*=0.;}');q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
 const m=new T.InstancedMesh(g,fm,pl.length),d=new T.Object3D();pl.forEach(([x,z,s],i)=>{d.position.set(x,gy(x,z)-.3,z);d.rotation.set(rr(-.03,.03),rnd()*6,rr(-.03,.03));d.scale.set(s,s*rr(1,1.35),s);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.frustumCulled=false;scene.add(m)}

/* ---------- sleigh ---------- */
const sleigh=new T.Group();scene.add(sleigh);const legs=[];{const fur=std('#6d4426',{roughness:.85}),furL=std('#c9a987',{roughness:.9}),ant=std('#d8c09a',{roughness:.8}),go=goldM(),rd=std('#b3141f',{roughness:.28,metalness:.35,envMapIntensity:1.2});
 const deer=(x,z,ru)=>{const g=new T.Group();g.position.set(x,0,z);sleigh.add(g);const b=mesh(new T.CapsuleGeometry(.2,.52,6,14),fur,V(0,.72,0),g,false);b.rotation.x=Math.PI/2;mesh(new T.SphereGeometry(.17,12,10).scale(.9,.9,1.2),furL,V(0,.62,.3),g,false);const n=mesh(new T.CylinderGeometry(.085,.14,.46,10),fur,V(0,1.0,.42),g,false);n.rotation.x=.55;const h=mesh(new T.CapsuleGeometry(.085,.17,4,10),fur,V(0,1.23,.62),g,false);h.rotation.x=1.35;mesh(new T.SphereGeometry(ru?.055:.035,10,8),ru?M('rn',()=>new T.MeshBasicMaterial({color:C('#ff2a1a').multiplyScalar(9)})):coal,V(0,1.2,.79),g,false);
  for(const s of [-1,1]){const e=mesh(new T.ConeGeometry(.035,.13,6),fur,V(s*.1,1.32,.54),g,false);e.rotation.z=-s*1.1;const a=new T.Group();a.position.set(s*.05,1.32,.56);a.rotation.z=-s*.45;a.rotation.x=-.25;g.add(a);const c=(l,p,r)=>{const q=mesh(new T.CylinderGeometry(.009,.017,l,5).translate(0,l/2,0),ant,p,a,false);q.rotation.z=r};c(.42,V(),0);c(.2,V(0,.14,0),-s*.8);c(.18,V(0,.26,0),s*.7);c(.14,V(0,.33,0),-s*.7);for(const z2 of [-.3,.3]){const l=new T.Group();l.position.set(s*.12,.62,z2);g.add(l);mesh(new T.CylinderGeometry(.045,.025,.34,7).translate(0,-.17,0),fur,null,l,false);const k=new T.Group();k.position.y=-.33;l.add(k);mesh(new T.CylinderGeometry(.025,.022,.32,6).translate(0,-.16,0),fur,null,k,false);legs.push([l,k,z2>0?0:1.4,z+x])}}
  const co=mesh(new T.TorusGeometry(.13,.022,8,20),rd,V(0,.93,.38),g,false);co.rotation.x=1.0;mesh(new T.SphereGeometry(.03,8,6),go,V(0,.82,.5),g,false)};
 deer(0,4.9,true);for(let i=0;i<3;i++)for(const s of [-1,1])deer(s*.34,3.6-i*1.25,false);
 const s=new T.Group();s.position.z=-1.4;sleigh.add(s);const sd=shape([[-.75,.0],[.55,0],[.85,0,.95,.35,.85,.6],[.6,.35,.35,.4,.1,.42],[-.2,.45,-.35,.6,-.5,1.0],[-.8,1.05,-.95,.95,-.98,.9],[-.85,.6,-.85,.2,-.75,0]]);const bg=new T.ExtrudeGeometry(sd,{depth:.84,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});bg.translate(0,0,-.42);bg.rotateY(-Math.PI/2);mesh(bg,rd,V(0,.35,0),s,false);
 for(const x of [-.38,.38]){const c=new T.CatmullRomCurve3([V(x,.12,-1),V(x,.1,0),V(x,.1,.7),V(x,.22,1.05),V(x,.5,1.15),V(x,.6,1.0)]);mesh(new T.TubeGeometry(c,30,.026,8),go,null,s,false);for(const z of [-.55,.4])mesh(new T.CylinderGeometry(.018,.018,.28,6),go,V(x,.24,z),s,false)}
 const sk=mesh(new T.SphereGeometry(.42,18,14).scale(1,1.05,.8),std('#6b3f22',{roughness:.95}),V(0,1.05,-.5),s,false);for(let i=0;i<4;i++){const g=buildGift({c:['#3a7bd5','#2f9a5f','#f2c14e','#ffffff'][i],p:i,w:.24,hh:.24,d:.24});g.position.set(-.22+i*.15,1.3+(i%2)*.06,-.55+(i%2)*.18);g.rotation.y=i;s.add(g);g.traverse(o=>o.castShadow=false)}
 mesh(new T.SphereGeometry(.3,18,14).scale(1,1.15,.95),red,V(0,1.05,.22),s,false);const be=mesh(new T.TorusGeometry(.29,.035,8,24),coal,V(0,1.0,.22),s,false);be.rotation.x=Math.PI/2;mesh(new T.SphereGeometry(.17,16,12),std('#eab592',{roughness:.7}),V(0,1.5,.27),s,false);mesh(new T.SphereGeometry(.17,14,12).scale(1,1.15,.7),snowM,V(0,1.4,.37),s,false);const ha=mesh(new T.ConeGeometry(.17,.36,16),red,V(0,1.76,.2),s,false);ha.rotation.x=-.4;const hb=mesh(new T.TorusGeometry(.155,.045,8,20),snowM,V(0,1.6,.25),s,false);hb.rotation.x=Math.PI/2-.3;mesh(new T.SphereGeometry(.06,10,8),snowM,V(0,1.92,.12),s,false);
 for(const x of [-1,1]){const a=mesh(new T.CapsuleGeometry(.075,.3,4,8),red,V(x*.27,1.12,.42),s,false);a.rotation.x=1.1;const r=new T.CatmullRomCurve3([V(x*.26,1.0,.65),V(x*.32,.75,2.2),V(x*.34,.85,6.2)]);mesh(new T.TubeGeometry(r,16,.012,4),wood,null,s,false)}
 const l=new T.PointLight('#ffb070',1.4,7,1.5);l.position.set(0,2.2,1.6);sleigh.add(l);sleigh.traverse(o=>{o.receiveShadow=false});sleigh.scale.setScalar(.82)}
let slP=.62;/* path phase */

/* ---------- snowfall ---------- */

const snow=(()=>{const p=new Float32Array(NS*3),a=new Float32Array(NS*3);for(let i=0;i<NS;i++){p[i*3]=rnd()*34;p[i*3+1]=rnd()*17;p[i*3+2]=rnd()*34;a[i*3]=rnd();a[i*3+1]=rnd()*TAU;a[i*3+2]=Math.pow(rnd(),3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.BufferAttribute(a,3));
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:snowU,vertexShader:`attribute vec3 a;uniform float t,px,wx,drop;uniform vec3 cam;varying float o;void main(){vec3 p=position;p.y-=drop*(.75+a.x*.6);p.x+=wx*(.7+a.x*.6)+sin(t*.8+a.y)*.35;p.z+=cos(t*.63+a.y*1.7)*.35+wx*.15;vec3 c=vec3(0.,8.5,0.);c.xz=cam.xz*.35;p=mod(p-c+vec3(17.,8.5,17.),vec3(34.,17.,34.))+c-vec3(17.,8.5,17.);vec4 m=modelViewMatrix*vec4(p,1.);float d=-m.z;float s=mix(.028,.075,a.z);gl_PointSize=clamp(px*s/d,1.1,px*.035);o=smoothstep(.8,3.,d)*smoothstep(27.,12.,d)*min(1.,px*s/d*.8)*mix(.95,.55,smoothstep(4.,1.5,d));gl_Position=projectionMatrix*m;}`,fragmentShader:'uniform vec3 col;varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.25,r)*o;if(k<.01)discard;gl_FragColor=vec4(col,k);}'}));m.frustumCulled=false;m.renderOrder=5;scene.add(m);return m})();

/* ---------- particles ---------- */
function pool(n,add){const p=new Float32Array(n*3),c=new Float32Array(n*4),s=new Float32Array(n),A=[];for(let i=0;i<n;i++)A.push({l:0});let h=0;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('c',new T.BufferAttribute(c,4));g.setAttribute('s',new T.BufferAttribute(s,1));
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{px:pxU},vertexShader:'attribute vec4 c;attribute float s;varying vec4 v;uniform float px;void main(){v=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=s*px/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec4 v;void main(){float r=length(gl_PointCoord-.5)*2.;float a=${add?'pow(max(0.,1.-r),1.8)':'smoothstep(1.,.0,r)'}*v.a;if(a<.004)discard;gl_FragColor=${add?'vec4(v.rgb*a,1.)':'vec4(v.rgb,a)'};}`}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);
 return{emit(o){A[h]=Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,dr:.5,l:1,L:o.l||1,s:.1,gr:0,c:[1,1,1],tw:0,a:1},o);h=(h+1)%n},step(dt,t){for(let i=0;i<n;i++){const q=A[i];if(q.l<=0){s[i]=0;continue}q.l-=dt;const k=Math.exp(-q.dr*dt);q.vx*=k;q.vz*=k;q.vy=q.vy*k-q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const f=Math.max(0,q.l/q.L);p[i*3]=q.x;p[i*3+1]=q.y;p[i*3+2]=q.z;c[i*4]=q.c[0];c[i*4+1]=q.c[1];c[i*4+2]=q.c[2];c[i*4+3]=q.a*(add?Math.pow(f,.7):f*Math.min(1,(1-f)*5))*(q.tw?.45+.55*Math.sin(t*22+i*3):1);s[i]=q.s+(1-f)*q.gr}for(const k of ['position','c','s'])g.attributes[k].needsUpdate=true}}}
const spark=pool(low?1400:2600,true),smoke=pool(260,false);
const lin=h=>{const c=C(h);return[c.r,c.g,c.b]},PARTY=['#ff4a4a','#ffd05a','#5ad0ff','#6dff9a','#ff8ad0','#ffffff'].map(lin);
const sc3=(c,k)=>c.map(v=>v*k);
function burst(p,n=90,pw=3.2,cols=PARTY,o={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,e=Math.acos(R(-1,1)),q=pw*R(.35,1);spark.emit(Object.assign({x:p.x,y:p.y,z:p.z,vx:Math.sin(e)*Math.cos(a)*q,vy:Math.cos(e)*q+pw*.4,vz:Math.sin(e)*Math.sin(a)*q,g:2.6,dr:1.1,l:R(.9,1.9),s:R(.07,.15),c:sc3(cols[i%cols.length],3.5),tw:1},o))}}
const rockets=[];function firework(){const a=yaw+Math.PI+R(-.42,.42),r=R(15,22);rockets.push({x:Math.sin(a)*r,z:Math.cos(a)*r,y:1.5,vy:R(8.2,10),l:R(1,1.25),c:PARTY[Math.floor(R(0,5))]})}
let showLeft=0,showT=0;

/* ---------- light modes ---------- */
let lMode='twinkle',lPal='multi',pulse=0,pulseHue=0,power=1,intro=-1,starPow=1;
const PALS={multi:['#ff2a1e','#ffae2a','#2aa8ff','#3dff6a','#ff4fc0'],warm:['#ffb04a','#ffc266'],cool:['#6cb8ff','#c4e4ff','#4a90ff'],candy:['#ff2020','#fff0e0'],gold:['#ffb52e','#ff8a1e','#ffd98a']};
const palL=Object.fromEntries(Object.entries(PALS).map(([k,v])=>[k,v.map(lin)])),tmp=new T.Color(),avg=[0,0,0];
function updBulbs(t){const P=palL[lPal];avg[0]=avg[1]=avg[2]=0;const im=bulbM.instanceColor.array,hc=haloC.array;for(let i=0;i<NB;i++){let c=P[i%P.length],k=1;const h=(i*.618034)%1;
  if(lMode==='off')k=0;else if(lMode==='twinkle')k=.32+.9*Math.pow(.5+.5*Math.sin(t*(1.1+h*1.7)+h*40),2);else if(lMode==='chase')k=.16+1.3*Math.pow(.5+.5*Math.sin(i*.42-t*4.2),5);else if(lMode==='rainbow'){tmp.setHSL(((i/NB)*2.2-t*.09)%1+(((i/NB)*2.2-t*.09)%1<0?1:0),1,.52);c=[tmp.r,tmp.g,tmp.b];k=1}else if(lMode==='dance'){const w=Math.abs((bulbs[i].y-Y0)/(Y1-Y0)-pulseHue);k=.18+pulse*2.1*Math.exp(-w*w*26)+pulse*.35}
  if(intro>=0){const fr=i/NB,e=(intro-1.1)/3.1;k*=ss(fr-.004,fr+.004,e)*(1+4*Math.exp(-Math.max(0,e-fr)*16))}k*=power;
  const r=c[0]*k,g=c[1]*k,b=c[2]*k;colD[i*4]=r;colD[i*4+1]=g;colD[i*4+2]=b;im[i*3]=r*5+k*.8+.012;im[i*3+1]=g*5+k*.8+.012;im[i*3+2]=b*5+k*.8+.012;hc[i*3]=r*1.4;hc[i*3+1]=g*1.4;hc[i*3+2]=b*1.4;avg[0]+=r;avg[1]+=g;avg[2]+=b}
 U.col.value.needsUpdate=true;bulbM.instanceColor.needsUpdate=true;haloC.needsUpdate=true;const q=1/NB;U.avg.value.setRGB(avg[0]*q*.9+.1*avg[0]*q,avg[1]*q*.82,avg[2]*q*.7);const mx=Math.max(U.avg.value.r,U.avg.value.g,U.avg.value.b);glow.intensity=mx*2.6;glow.color.copy(U.avg.value).multiplyScalar(mx>0?1/mx:0)}

/* ---------- camera ---------- */
let yaw=.0,pit=.045,dist=14,yawT=0,pitT=.045,zoom=1,zoomT=1,auto=false,vw=2,vh=2,padB=0,padT=0;const tgt=V(0,4.05,0);
function fit(){const asp=vw/Math.max(1,vh-padB-padT),f=T.MathUtils.degToRad(cam.fov/2),uh=(vh-padB-padT)/vh;const byH=4.75/Math.tan(f)/uh,byW=3.55/Math.tan(f)/(vw/vh);dist=Math.max(byH,byW);return asp}
function camUpd(dt){if(auto)yawT+=dt*.075;const k=1-Math.exp(-dt*6);yaw+=(yawT-yaw)*k;pit+=(pitT-pit)*k;zoom+=(zoomT-zoom)*k;let d=dist*zoom,y=yaw,p=pit;if(intro>=0){const e=1-ss(.2,6,intro);y+=e*1.25;p+=e*.10;d*=1-e*.22}cam.position.set(tgt.x+Math.sin(y)*Math.cos(p)*d,tgt.y+Math.sin(p)*d-.55,tgt.z+Math.cos(y)*Math.cos(p)*d);cam.position.y=Math.max(cam.position.y,gy(cam.position.x,cam.position.z)+.45);cam.lookAt(tgt);snowU.cam.value.copy(cam.position);fill.position.copy(cam.position).add(V(0,4,0));cam.updateMatrixWorld()}

/* ---------- post: HDR bloom + grade ---------- */
const fsG=new T.BufferGeometry();fsG.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const fsC=new T.OrthographicCamera(-1,1,1,-1,0,1),fsS=new T.Scene(),fsQ=new T.Mesh(fsG);fsQ.frustumCulled=false;fsS.add(fsQ);
const pass=(u,f,o={})=>new T.ShaderMaterial(Object.assign({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f},o));
const dn=pass({s:{value:null},px:{value:new T.Vector2()},f:{value:0}},`uniform sampler2D s;uniform vec2 px;uniform float f;vec3 g(vec2 o){vec3 c=min(texture2D(s,u+o*px).rgb,vec3(24.));if(f>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.7,l);c/=1.+.04*l;}return c;}void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`);
const upm=pass({s:{value:null},px:{value:new T.Vector2()},k:{value:1}},`uniform sampler2D s;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(s,u).rgb*4.;c+=(texture2D(s,u+px*vec2(1.,0.)).rgb+texture2D(s,u-px*vec2(1.,0.)).rgb+texture2D(s,u+px*vec2(0.,1.)).rgb+texture2D(s,u-px*vec2(0.,1.)).rgb)*2.;c+=texture2D(s,u+px).rgb+texture2D(s,u-px).rgb+texture2D(s,u+px*vec2(1.,-1.)).rgb+texture2D(s,u+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`,{blending:T.AdditiveBlending,transparent:true});
const fin=pass({s:{value:null},b:{value:null},t:U.t,ex:{value:1.16},bk:{value:.2},fade:{value:1}},`uniform sampler2D s,b;uniform float t,ex,bk,fade;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(s,u).rgb+texture2D(b,u).rgb*bk;c*=ex*fade;vec2 q=u-.5;c*=1.-dot(q,q)*.75;c=ac(c*.86);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
let rts=null;function mkRT(w,h){const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};const a={w,h,main:new T.WebGLRenderTarget(w,h,{...o,depthBuffer:true,stencilBuffer:true,samples:low?2:4}),m:[]};let x=w,y=h;for(let i=0;i<6;i++){x=Math.max(2,x>>1);y=Math.max(2,y>>1);a.m.push(new T.WebGLRenderTarget(x,y,o))}return a}
const rtFree=a=>{a.main.dispose();a.m.forEach(r=>r.dispose())};
const fs=(m,rt)=>{fsQ.material=m;renderer.setRenderTarget(rt);renderer.render(fsS,fsC)};
function draw(a=rts,out=null){pxU.value=a.h/(2*Math.tan(T.MathUtils.degToRad(cam.fov/2)));renderer.autoClear=true;renderer.setRenderTarget(a.main);renderer.render(scene,cam);renderer.autoClear=false;let src=a.main;a.m.forEach((r,i)=>{dn.uniforms.s.value=src.texture;dn.uniforms.px.value.set(1/src.width,1/src.height);dn.uniforms.f.value=i?0:1;fs(dn,r);src=r});for(let i=a.m.length-1;i>0;i--){upm.uniforms.s.value=a.m[i].texture;upm.uniforms.px.value.set(1/a.m[i].width,1/a.m[i].height);fs(upm,a.m[i-1])}fin.uniforms.s.value=a.main.texture;fin.uniforms.b.value=a.m[0].texture;fs(fin,out);renderer.setRenderTarget(null)}
let dpr=Math.min(window.devicePixelRatio||1,low?1.5:2);
function offs(){const o=(padB-padT)/2;cam.setViewOffset(vw,vh,0,o,vw,vh)}
function resize(w,h){vw=Math.max(2,w);vh=Math.max(2,h);renderer.setPixelRatio(dpr);renderer.setSize(vw,vh,false);if(rts)rtFree(rts);rts=mkRT(Math.round(vw*dpr),Math.round(vh*dpr));cam.aspect=vw/vh;fit();offs();cam.updateProjectionMatrix()}
function pad(t,b){padT=t;padB=b;fit();offs();cam.updateProjectionMatrix()}

/* ---------- per-frame ---------- */
const vis={santa:1,aurora:1,village:1,snowman:1,sky:1,shoot:1,train:1},on={snow:160,wind:.5,frost:true,pile:true,rays:1};let aurK=1,starK=1,moonK=1,pileV=.45,wx=0,drop=0,shakeE=0,treeV=0,treeA=0,nextShoot=4,sh=null,trA=.6,cb={};
const opening=[];
function step(dt){const t=U.t.value+=dt;
 /* mood */
 const k=1-Math.exp(-dt*(moodDirty>1?1e3:1.6));if(moodDirty){moodDirty=1;for(const q in moodT){const v=moodT[q];if(typeof v==='string')cur[q].lerp(tmp.set(v),k);else cur[q]=mix(cur[q],v,k)}
  U.fog.value.copy(cur.fog);scene.fog.color.copy(cur.fog);key.color.copy(cur.key);key.intensity=cur.ki;amb.color.copy(cur.amb);amb.groundColor.copy(cur.snow).multiplyScalar(.55);amb.intensity=cur.ai;U.key.value.copy(cur.key).multiplyScalar(cur.ki);U.amb.value.copy(cur.amb).multiplyScalar(cur.ai*1.1);snowU.col.value.copy(cur.snow).multiplyScalar(1.05)}
 const e=1-Math.exp(-dt*2);aurK=mix(aurK,vis.aurora,e);starK=mix(starK,vis.sky,e);moonK=mix(moonK,vis.sky,e);skyU.aur.value=aurK*(.35+.65*cur.stars);skyU.stars.value=starK*cur.stars;skyU.moon.value=moonK*cur.moon;
 U.fogD.value=scene.fog.density=mix(U.fogD.value,.015+on.snow/400*.013,e);
 if(intro>=0){intro+=dt;starPow=ss(4.1,4.6,intro)*(1+2.5*Math.exp(-Math.max(0,intro-4.4)*2.2));if(intro>4.4&&!intro_.b){intro_.b=1;burst(V(0,Y1+.45,0),150,3.6,[lin('#ffd48a'),lin('#ffffff'),lin('#ffb347')]);cb.star&&cb.star()}
  const fr=(intro-1.1)/3.1;if(fr>0&&fr<1){const b=bulbs[Math.min(NB-1,Math.floor(fr*NB))].p;for(let i=0;i<6;i++)spark.emit({x:b.x*1.05,y:b.y,z:b.z*1.05,vx:R(-.5,.5)+b.x*.2,vy:R(-.2,.7),vz:R(-.5,.5)+b.z*.2,g:.7,dr:1.2,l:R(.6,1.5),s:R(.05,.12),c:sc3(lin('#ffd48a'),3),tw:1})}fin.uniforms.fade.value=ss(0,1.2,intro);if(intro>6.2){intro=-1;starPow=1;fin.uniforms.fade.value=1}}
 pulse*=Math.exp(-dt*4.2);updBulbs(t);const tp=topKind==='bow'?.35:1;topMat.emissiveIntensity=.12+.85*starPow;iceMat.emissiveIntensity=.12+.8*starPow;rays.material.uniforms.k.value=starPow*tp*(.85+.15*Math.sin(t*2.2))*on.rays;if(topG.userData.b)topG.userData.b.rotation.y=topKind==='bow'?0:Math.sin(t*.4)*.35;
 /* snow */
 wx+=on.wind*dt*1.5;drop+=dt*(1.05+.35*Math.abs(on.wind));snowU.wx.value=wx;snowU.drop.value=drop;snow.geometry.setDrawRange(0,Math.round(NS*on.snow/400));U.wind.value=on.wind;
 if(on.pile&&on.snow)pileV=Math.min(1,pileV+dt*on.snow/400*.012);U.frost.value=mix(U.frost.value,on.frost?pileV:0,e);
 /* tree sway */
 shakeE*=Math.exp(-dt*2.4);U.shake.value=shakeE;treeV+=(-90*treeA-5*treeV)*dt;treeA+=treeV*dt;tree.rotation.z=treeA+.0025*on.wind*Math.sin(t*.9);tree.rotation.x=treeA*.4;
 for(const o of items.values()){if(o.it.t==='gift'){const a=t-o.born;const s=a<.5?1-Math.pow(1-a/.5,3)*Math.cos(a*14):1;o.sw.scale.setScalar(Math.max(.01,s));continue}o.v+=(-34*o.s-1.5*o.v+on.wind*.35*Math.sin(t*1.3+o.it.a*4+o.it.h))*dt;o.s+=o.v*dt;o.sw.rotation.z=o.s;o.sw.rotation.x=o.s*.25+(o.drag?0:.03);o.sw.rotation.y=(o.it.t==='wish'||o.it.t==='photo')?o.s*.6:Math.sin(t*.35+o.it.h*9)*.45;if(o.scl===undefined)o.scl=o.sw.scale.x;const a=t-o.born;o.sw.scale.setScalar(o.scl*(a<.45?.3+.7*ss(0,.45,a)+.25*Math.sin(a/.45*Math.PI):o.drag?1.12:1))}
 /* snowman */
 snowman.visible=!!vis.snowman;const h=t-hop,j=h<.9?Math.abs(Math.sin(h/.9*Math.PI*2))*(1-h/.9)*.55:0;smB.position.y=j;smB.scale.y=1+j*.12-(h<.9&&j<.04?.05:0);smB.rotation.z=Math.sin(t*.9)*.012+(h<.9?Math.sin(h*14)*.06:0);for(const s of [-1,1])smB.userData['arm'+s].rotation.z=s*(-1.05+Math.sin(t*1.4+s)*.05+(h<1.6?.7*Math.abs(Math.sin(h*8))*(1-h/1.6):0));
 /* train */
 train.visible=!!vis.train;if(vis.train){trA+=dt*.23;cars.forEach((c,i)=>{const a=trA-i*(i?.178:.178);c.position.set(Math.sin(a)*TR,.0,Math.cos(a)*TR);c.rotation.y=a+Math.PI/2;for(const w of c.children)if(w.userData.w)w.rotation.x=trA*TR/.075});if(Math.random()<dt*9){const a=trA+.065;smoke.emit({x:Math.sin(a)*TR,y:.8,z:Math.cos(a)*TR,vy:.55,vx:on.wind*.12,dr:.8,l:1.7,s:.1,gr:.42,c:[.55,.6,.72],a:.42})}}
 village.visible=!!vis.village;{const c=cam.position,l=Math.hypot(c.x,c.z)||1;for(const h of village.children)if(!h.isLight){const al=(h.position.x*c.x+h.position.z*c.z)/l;h.visible=!(al>9.5&&Math.hypot(h.position.x-c.x/l*al,h.position.z-c.z/l*al)<11)}}if(vis.village&&Math.random()<dt*7){const p=chim[Math.floor(Math.random()*chim.length)];smoke.emit({x:p.x,y:p.y,z:p.z,vy:.55,vx:on.wind*.22+R(-.05,.05),dr:.25,l:5,s:.32,gr:1.7,c:[.32,.38,.52],a:.34})}
 winM.color.set('#ffb257').multiplyScalar(2.3+.25*Math.sin(t*3.1)*Math.sin(t*1.7));
 /* sleigh crosses the sky ahead of the viewer */
 slP+=dt/30;if(slP>1.35)slP=-.12;const S=slP,isV=vis.santa&&S>-.12&&S<1.12;sleigh.visible=!!isV;if(isV){const f=q=>{const a=yaw0+Math.PI-(q-.5)*1.75,r=22;return V(Math.sin(a)*r,6.6+3.1*Math.sin(q*Math.PI)+.35*Math.sin(q*22),Math.cos(a)*r)};const p=f(S),n=f(S+.012);sleigh.position.copy(p);sleigh.lookAt(n);for(const [l,q,ph,o] of legs){const w=t*9+ph+o*1.1;l.rotation.x=Math.sin(w)*.75;q.rotation.x=.35+.55*Math.max(0,Math.cos(w))}const b=p.clone().lerp(n,-2.2);for(let i=0;i<2;i++)spark.emit({x:b.x+R(-.4,.4),y:b.y+R(.1,.6),z:b.z+R(-.4,.4),vy:R(-.3,.1),g:.12,dr:.5,l:R(1.4,3),s:R(.09,.2),c:sc3(lin(i?'#ffd48a':'#bfe0ff'),2.4),tw:1})}else yaw0=yaw;
 /* shooting stars */
 nextShoot-=dt;if(nextShoot<0&&vis.shoot&&cur.stars>.2){nextShoot=R(4,10);const a=yaw+Math.PI+R(-.35,.35),el=R(.22,.36),s=Math.random()<.5?-1:1;const p=V(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el));const d=V(Math.cos(a)*s,-.45,-Math.sin(a)*s).normalize();sh={p,d,l:1}}if(sh){sh.l-=dt*1.15;const q=sh.p.addScaledVector(sh.d,dt*.42);skyU.shoot.value.set(q.x,q.y,q.z,Math.max(0,Math.sin(Math.max(0,sh.l)*Math.PI)));skyU.shootD.value.copy(sh.d);if(sh.l<=0)sh=null}
 /* fireworks */
 if(showLeft>0&&(showT-=dt)<0){showT=R(.25,.7);showLeft--;firework()}for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.l-=dt;r.y+=r.vy*dt;r.vy-=2*dt;spark.emit({x:r.x+R(-.05,.05),y:r.y,z:r.z,vy:-1,dr:1,l:.6,s:.16,c:sc3([1,.7,.35],2.5)});if(r.l<=0){const n=low?110:170,rg=Math.random()<.35,c2=PARTY[Math.floor(R(0,6))];for(let j=0;j<n;j++){const a=Math.random()*TAU,e=rg?Math.PI/2+R(-.08,.08):Math.acos(R(-1,1)),q=R(3.6,4.3)*(j%5?1:.55);spark.emit({x:r.x,y:r.y,z:r.z,vx:Math.sin(e)*Math.cos(a)*q,vy:rg?Math.sin(e)*Math.sin(a)*q:Math.cos(e)*q,vz:rg?Math.cos(e)*q:Math.sin(e)*Math.sin(a)*q,g:1.1,dr:1.15,l:R(1.4,2.5),s:R(.18,.3),c:sc3(j%5?r.c:c2,4),tw:j%3===0})}rockets.splice(i,1);cb.boom&&cb.boom()}}
 /* opening gifts */
 for(let i=opening.length-1;i>=0;i--){const q=opening[i];q.t+=dt;const L=q.o.sw.children[0].userData.lid,y=L.userData.y??(L.userData.y=L.position.y);const a=q.t;if(a<.45){q.o.g.position.x=q.o.it.x+Math.sin(a*70)*.02;q.o.g.rotation.z=Math.sin(a*60)*.04}else{const z=a-.45;q.o.g.rotation.z=0;L.position.y=y+3.1*z-2.4*z*z;L.position.x=.7*z;L.rotation.z=-3.2*z;L.rotation.x=1.4*z;if(!q.b){q.b=1;burst(q.o.g.position.clone().add(V(0,q.o.it.hh+.1,0)),130,3.8);q.cb&&q.cb()}if(z<.9)for(let j=0;j<3;j++)spark.emit({x:q.o.it.x+R(-.1,.1),y:q.o.it.hh,z:q.o.it.z+R(-.1,.1),vx:R(-.3,.3),vy:R(1.4,3),vz:R(-.3,.3),g:.4,dr:.8,l:R(.7,1.4),s:R(.08,.18),c:sc3(lin('#ffd48a'),3),tw:1});if(z>1.1)q.o.sw.scale.setScalar(Math.max(.001,1-ss(1.1,1.7,z)))}if(a>2.2){giftG.remove(q.o.g);items.delete(q.o.it.id);opening.splice(i,1);dirty=true}}
 spark.step(dt,t);smoke.step(dt,t);camUpd(dt);if(dirty){renderer.shadowMap.needsUpdate=true;dirty=false}}
let yaw0=0,intro_={};

/* ---------- picking ---------- */
const ray=new T.Raycaster();const nd=(x,y)=>new T.Vector2(x/vw*2-1,1-y/vh*2);
const scr=p=>{const q=p.clone().project(cam);return[(q.x+1)/2*vw,(1-q.y)/2*vh,q.z]};
function hitTree(x,y){ray.setFromCamera(nd(x,y),cam);const o=ray.ray.origin,d=ray.ray.direction;let best=null;const f=s=>{const p=o.clone().addScaledVector(d,s);return p.y<Y0+.1||p.y>7.35?9:Math.hypot(p.x,p.z)-surf(p.y)-.13};const a0=Math.max(0,Math.hypot(o.x,o.z)-3.4);for(let s=a0;s<a0+7.5;s+=.05)if(f(s)<0){let a=s-.05,b=s;for(let i=0;i<8;i++){const m=(a+b)/2;f(m)<0?b=m:a=m}best=o.clone().addScaledVector(d,b);break}return best}
function hitGround(x,y,yy=0){ray.setFromCamera(nd(x,y),cam);const p=V();return ray.ray.intersectPlane(new T.Plane(V(0,1,0),-yy),p)?p:null}
function plane(x,y){ray.setFromCamera(nd(x,y),cam);const n=V(cam.position.x,0,cam.position.z).normalize(),p=V();return ray.ray.intersectPlane(new T.Plane(n,-2.9),p)}
const itemC=o=>{const y=o.it.t==='gift'?o.it.hh*.6:-.5;return o.g.getWorldPosition(V()).add(V(0,y,0))};
function pick(x,y){let b=null,bd=1e9;const ppu=vh/(2*Math.tan(T.MathUtils.degToRad(cam.fov/2)));const test=(p,r,v,min=16)=>{const s=scr(p),dz=p.distanceTo(cam.position),R1=Math.max(min,r*ppu/dz),q=Math.hypot(s[0]-x,s[1]-y);if(q<R1&&q/R1+dz*.05<bd){bd=q/R1+dz*.05;b=v}};
 for(const o of items.values()){if(o.opening)continue;if(o.it.t!=='gift'){const n=V(o.g.position.x,0,o.g.position.z);if(n.dot(cam.position.clone().sub(o.g.position))<-.1)continue}else if(hitTree(x,y))continue;test(itemC(o),o.it.t==='gift'?Math.max(o.it.w,o.it.hh)*.62:o.it.t==='wish'||o.it.t==='photo'?.34:.27,{k:'item',it:o.it})}
 if(vis.snowman){for(const [h,r] of [[.5,.58],[1.2,.45],[1.8,.4]])test(snowman.position.clone().add(V(0,h,0)),r,{k:'snowman'},10)}
 test(V(0,Y1+.45,0),.5,{k:'topper'});if(!b){const s=scr(V(0,.4,0)),s2=scr(V(.3,.4,0));if(Math.abs(x-s[0])<Math.max(12,Math.abs(s2[0]-s[0]))&&y>scr(V(0,.85,0))[1]&&y<scr(V(0,0,0))[1]+4)b={k:'trunk'}}
 if(!b&&vis.train){cars.forEach(c=>test(c.position.clone().add(V(0,.4,0)),.32,{k:'train'}))}return b}

/* ---------- palette pictures ---------- */
const thS=new T.Scene(),thC=new T.PerspectiveCamera(26,1,.1,10);thC.position.set(.25,-.22,1.62);thC.lookAt(0,-.31,0);{const a=new T.DirectionalLight('#fff',1);a.position.set(-1,1.5,2);thS.add(a,new T.HemisphereLight('#cfe0ff','#5a4a40',.6))}let thRT=null;
function thumb(kind,c,v=0,it){const S=132;thRT=thRT||new T.WebGLRenderTarget(S,S,{samples:4});const g=new T.Group();if(kind==='gift'){const b=buildGift({c,p:0,w:.4,hh:.34,d:.4});b.position.y=-.53;b.rotation.y=.6;g.add(b)}else BUILD[kind](g,c,v,it);thS.add(g);const ac=renderer.autoClear;renderer.autoClear=true;const cc=renderer.getClearColor(new T.Color()),ca=renderer.getClearAlpha();renderer.setClearColor(0,0);renderer.setRenderTarget(thRT);renderer.render(thS,thC);const b=new Uint8Array(S*S*4);renderer.readRenderTargetPixels(thRT,0,0,S,S,b);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);renderer.autoClear=ac;thS.remove(g);
 const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),id=x.createImageData(S,S);for(let i=0;i<S;i++)for(let j=0;j<S;j++){const s=((S-1-i)*S+j)*4,q=(i*S+j)*4;for(let k=0;k<3;k++)id.data[q+k]=255*Math.pow(b[s+k]/255,1/2.2);id.data[q+3]=b[s+3]}x.putImageData(id,0,0);return cv}

/* ---------- picture ---------- */
function capture(w,h){if(intro>=0){intro=-1;starPow=1;fin.uniforms.fade.value=1;step(0)}const o=[vw,vh,padB,padT];const a=mkRT(w,h),out=new T.WebGLRenderTarget(w,h);vw=w;vh=h;padB=padT=0;cam.aspect=w/h;fit();cam.clearViewOffset();cam.updateProjectionMatrix();camUpd(0);draw(a,out);const b=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(out,0,0,w,h,b);rtFree(a);out.dispose();[vw,vh,padB,padT]=o;cam.aspect=vw/vh;fit();offs();cam.updateProjectionMatrix();camUpd(0);
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),id=x.createImageData(w,h);for(let i=0;i<h;i++)id.data.set(b.subarray((h-1-i)*w*4,(h-i)*w*4),i*w*4);for(let i=3;i<id.data.length;i+=4)id.data[i]=255;x.putImageData(id,0,0);return cv}

/* ---------- loop ---------- */
let raf=0,last=0,slow=0,fast=0,run=false;
function loop(n){if(!run)return;raf=requestAnimationFrame(loop);const d=(n-last)/1000;last=n;if(d>0&&d<.5){if(d>.03)slow++;else slow=Math.max(0,slow-1.5);if(slow>50&&dpr>.7&&document.visibilityState==='visible'){slow=0;dpr=Math.max(.7,dpr*.8);resize(vw,vh)}}step(Math.min(.05,Math.max(0,d)));draw()}
setTopper('star');setSnowman(sm);scene.updateMatrixWorld();
return{sync,setTopper,setSnowman,get snowmanPos(){return sm},hop(){hop=U.t.value},setMood(k){moodT=MOOD[k]||MOOD.night;moodDirty=moodDirty>1?2:1},setLights(m,p){lMode=m;lPal=PALS[p]?p:'multi'},setVis(k,v){vis[k]=v?1:0;dirty=true},setSnow(v){on.snow=v},setWind(v){on.wind=v},setFrost(v){on.frost=v},setPile(v){on.pile=v},setBeads(v){beads.visible=v;dirty=true},sweep(){pileV=.12;for(let i=0;i<90;i++){const y=R(1,6.5),a=R(0,TAU),r=surf(y);smoke.emit({x:Math.sin(a)*r,y,z:Math.cos(a)*r,vx:Math.sin(a)*.5,vz:Math.cos(a)*.5,vy:R(-.6,0),g:1.5,l:R(.8,1.6),s:R(.08,.3),gr:.3,c:[.8,.87,1],a:.6})}},
 shake(){shakeE=1;treeV+=.85;for(const o of items.values())o.v+=R(-5,5);if(on.frost)for(let i=0;i<120;i++){const y=R(1,6.8),a=R(0,TAU),r=surf(y)*R(.8,1.05);smoke.emit({x:Math.sin(a)*r,y,z:Math.cos(a)*r,vx:Math.sin(a)*R(.1,.6),vz:Math.cos(a)*R(.1,.6),vy:R(-.4,.2),g:R(1.4,3),l:R(.8,1.7),s:R(.05,.22),gr:.2,c:[.84,.9,1],a:.75})}},
 swing(id,v=4){const o=items.get(id);if(o)o.v+=v},burstAt(id,n=26){const o=items.get(id);if(o){tree.updateMatrixWorld();burst(itemC(o),n,1.5,[lin('#ffd48a'),lin('#ffffff')],{s:.07,g:1.2})}},
 fireworks(n=14){showLeft+=n;showT=0},party(){burst(V(0,4,2.8).applyAxisAngle(V(0,1,0),yaw),160,5)},
 openGift(id,f){const o=items.get(id);if(!o||o.opening)return;o.opening=true;opening.push({o,t:0,cb:f})},
 relight(){intro=0;intro_={};starPow=0},skipIntro(){if(intro>=0&&intro<4.3)intro=4.3},get intro(){return intro},note(p){pulse=Math.min(1.2,pulse+.75);pulseHue=clamp(p,0,1)},
 orbit(dx,dy){yawT-=dx*.0052;pitT=clamp(pitT+dy*.003,-.03,.62)},zoomBy(f){zoomT=clamp(zoomT*f,.42,1.12)},resetCam(){yawT=Math.round(yaw/TAU)*TAU;pitT=.045;zoomT=1},setAuto(v){auto=v},get auto(){return auto},face(a){let d=(a-yawT)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;yawT+=d},get yaw(){return yaw},
 pick,hitTree,hitGround,plane,surf,scr,Y0,Y1,
 dragTo(it,x,y){const o=items.get(it.id);if(!o)return null;o.drag=true;if(it.t==='gift'){const p=hitGround(x,y,.1);if(!p)return null;const r=Math.hypot(p.x,p.z),k=r<.75?.75/Math.max(r,.01):r>3.3?3.3/r:1;const q={x:p.x*k,z:p.z*k,off:r>7};o.g.position.set(q.x,.12,q.z);return q}const h=hitTree(x,y);const r=o.g.position.clone();if(h){const a=Math.atan2(h.x,h.z),hh=clamp(h.y+.12,Y0+.25,7.2);const R0=surf(hh)+.18;o.g.position.set(Math.sin(a)*R0,hh+.2,Math.cos(a)*R0);o.g.rotation.y=a;o.v+=(o.g.position.clone().sub(r)).dot(V(Math.cos(a),0,-Math.sin(a)))*-5;return{a,h:hh}}const p=plane(x,y);if(p){o.g.position.copy(p).add(V(0,.5,0));o.g.rotation.y=yaw;o.v+=(p.x-r.x)*-3}return{off:true}},
 endDrag(id){const o=items.get(id);if(o){o.drag=false;place(o)}dirty=true},
 thumb,capture,resize,pad,setRays(v){on.rays=v},on(k,f){cb[k]=f},
 start(){if(run)return;run=true;last=performance.now();raf=requestAnimationFrame(loop)},stop(){run=false;cancelAnimationFrame(raf)},still(dt=.016,n=1){for(let i=0;i<n;i++)step(dt);draw()},sim(dt,n){for(let i=0;i<n;i++)step(dt)},info:()=>({tri:renderer.info.render.triangles,calls:renderer.info.render.calls,NB,dpr})}};
