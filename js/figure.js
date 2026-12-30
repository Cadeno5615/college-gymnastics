/* 3D gymnast: jointed figure + contact-aware keyframe engine. No rules or scores in here. */
/* ===== FIGURE: a jointed 3D gymnast or coach. Body faces +X, right side is +Z ===== */
const RAD=Math.PI/180, V3=THREE.Vector3;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const PK=['p','tw','al','ar','bl','br','el','er','ll','lr','cl','cr','kl','kr','sp','hd','rv','x','z','h'];
const SHORT={a:['al','ar'],b:['bl','br'],e:['el','er'],l:['ll','lr'],c:['cl','cr'],k:['kl','kr']};
function P(o){const q={};for(const k of PK)q[k]=0;q.bl=q.br=8;for(const k in o)if(SHORT[k])for(const s of SHORT[k])q[s]=o[k];for(const k in o)if(!SHORT[k])q[k]=o[k];return q}

const geoC={};
function limb(len,r0,r1,key){key=key||[len,r0,r1].join();if(geoC[key])return geoC[key];const pts=[];
  for(let i=0;i<=4;i++){const a=i/4*Math.PI/2;pts.push(new THREE.Vector2(Math.sin(a)*r1,-len-Math.cos(a)*r1*.8))}
  pts.push(new THREE.Vector2((r0+r1)/2*1.06,-len*.42));
  for(let i=0;i<=4;i++){const a=i/4*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r0+.0001,Math.sin(a)*r0*.8))}
  return geoC[key]=new THREE.LatheGeometry(pts,12)}
function lathe(p,v0,v1){const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),20);const uv=g.attributes.uv,pos=g.attributes.position,y0=p[0][1],y1=p[p.length-1][1];
  for(let i=0;i<uv.count;i++)uv.setY(i,lerp(v0,v1,(pos.getY(i)-y0)/(y1-y0)));return g}
const sph=(r,w=16,h=12)=>geoC['s'+r+w]||(geoC['s'+r+w]=new THREE.SphereGeometry(r,w,h));
const mat=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});

function leoTexture(L){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),W=512,H=256,c1=L.c1,c2=L.c2;
  g.fillStyle=c1;g.fillRect(0,0,W,H);g.fillStyle=c2;g.strokeStyle=c2;g.lineWidth=10;
  const at=f=>{for(const o of[0,-W,W]){g.save();g.translate(o,0);f();g.restore()}};
  switch(L.pat){
    case'Ombré':{const r=g.createLinearGradient(0,30,0,H);r.addColorStop(0,c1);r.addColorStop(1,c2);g.fillStyle=r;g.fillRect(0,0,W,H);break}
    case'Chevron':for(const x of[128,384])for(let i=0;i<3;i++){g.beginPath();g.moveTo(x-90,60+i*44);g.lineTo(x,110+i*44);g.lineTo(x+90,60+i*44);g.stroke()}break;
    case'Side panels':for(const x of[0,256,512])g.fillRect(x-34,0,68,H);break;
    case'Swirl':at(()=>{g.lineWidth=16;g.beginPath();g.moveTo(20,250);g.bezierCurveTo(150,190,30,90,190,70);g.bezierCurveTo(260,60,250,10,300,0);g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(80,256);g.bezierCurveTo(200,190,90,120,240,100);g.stroke()});break;
    case'Stripes':for(let i=0;i<7;i++)g.fillRect(0,i*40,W,15);break;
    case'Stars':for(let i=0;i<34;i++)starS(g,(i*83)%W,(i*47)%H,7+(i%3)*5);break;
    case'Sash':at(()=>{g.beginPath();g.moveTo(10,0);g.lineTo(80,0);g.lineTo(270,256);g.lineTo(190,256);g.fill()});break;
    case'Flames':for(let i=0;i<13;i++){g.beginPath();g.moveTo(i*42-20,256);g.quadraticCurveTo(i*42-10,170,i*42+8,110+(i%3)*26);g.quadraticCurveTo(i*42+16,190,i*42+30,256);g.fill()}break;
    case'Galaxy':{for(let i=0;i<9;i++){const x=(i*67)%W,y=(i*91)%H,r=g.createRadialGradient(x,y,2,x,y,75);r.addColorStop(0,c2);r.addColorStop(1,c2+'00');g.fillStyle=r;g.fillRect(0,0,W,H)}break}
    case'Sweetheart':for(const x of[128,384]){g.beginPath();g.moveTo(x-128,0);g.lineTo(x+128,0);g.lineTo(x+128,60);g.quadraticCurveTo(x+60,30,x,92);g.quadraticCurveTo(x-60,30,x-128,60);g.fill()}break}
  if(L.spark){for(let i=0;i<150*L.spark;i++){g.fillStyle=i%3?'#ffffff':'#fff2b8';const s=1.5+(i%4);g.beginPath();g.arc((i*151.7)%W,(i*61.3)%H,s,0,7);g.fill()}}
  if(L.logo){g.fillStyle='#fff';g.font='800 40px Barlow Condensed,Arial Narrow,sans-serif';g.textAlign='center';g.fillText(L.logo,384,92)}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t}
function starS(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}

function faceTexture(L){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle=L.skin;g.fillRect(0,0,1024,512);
  const f=L.face|0,ex=[58,54,63,58,52,60][f],ey=250,ew=[21,23,20,24,19,22][f],eh=[27,25,24,28,25,20][f];
  g.fillStyle='rgba(230,80,90,.22)';for(const s of[-1,1]){g.beginPath();g.ellipse(512+s*88,304,30,20,0,0,7);g.fill()}
  for(const s of[-1,1]){const x=512+s*ex;g.fillStyle='#fff';g.beginPath();g.ellipse(x,ey,ew,eh,0,0,7);g.fill();
    g.fillStyle=L.eye;g.beginPath();g.arc(x,ey+2,ew*.72,0,7);g.fill();g.fillStyle='#120c0c';g.beginPath();g.arc(x,ey+2,ew*.38,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(x+6,ey-6,5,0,7);g.fill();
    g.strokeStyle='#2a1a16';g.lineWidth=6;g.lineCap='round';g.beginPath();g.ellipse(x,ey,ew+1,eh+1,0,Math.PI*1.08,Math.PI*1.92);g.stroke();
    if(L.lash!==0){g.lineWidth=4;g.beginPath();g.moveTo(x+s*ew,ey-10);g.lineTo(x+s*(ew+11),ey-20);g.stroke()}
    g.strokeStyle=L.hair==='#f2d58a'||L.hair==='#e9e4da'?'#a97f45':'#33211a';g.lineWidth=[8,7,10,7,6,9][f];g.beginPath();const by=ey-eh-18,t=[6,0,10,12,3,-4][f];g.moveTo(x-s*22,by+t);g.quadraticCurveTo(x,by-10,x+s*26,by+4);g.stroke()}
  g.strokeStyle='rgba(90,30,20,.45)';g.lineWidth=5;g.beginPath();if(f%2)g.arc(512,298,8,.3,2.8);else{g.moveTo(505,300);g.quadraticCurveTo(513,308,521,300)}g.stroke();
  g.strokeStyle='#a83a44';g.fillStyle='#fff';g.lineWidth=6;g.beginPath();const m=[30,26,34,24,30,22][f];
  if(f===0||f===2||f===4){g.moveTo(512-m,336);g.quadraticCurveTo(512,372,512+m,336);g.closePath();g.fill();g.stroke()}else{g.moveTo(512-m,340);g.quadraticCurveTo(512,362,512+m,340);g.stroke()}
  if(L.freck){g.fillStyle='rgba(140,70,35,.55)';for(let i=0;i<16;i++){const s=i%2?1:-1;g.beginPath();g.arc(512+s*(38+(i*17)%62),288+(i*13)%28,3.4,0,7);g.fill()}}
  return new THREE.CanvasTexture(c)}

class Figure{
  constructor(look){this.root=new THREE.Group();this.ori=new THREE.Group();this.root.add(this.ori);this.org=new V3();this.heading=0;this.f={};this.fs={};this.flat=[1,1];this.pose=P({});this.t=rnd(9);this.setLook(look)}
  setLook(L){this.look=L;const o=this.ori;while(o.children.length)o.remove(o.children[0]);if(this.trash)this.trash.forEach(m=>m.dispose());this.trash=[];
    const M=(c,x)=>{const m=mat(c,x);this.trash.push(m);return m};const mesh=(g,m,p,y=0)=>{const s=new THREE.Mesh(g,m);s.castShadow=true;s.position.y=y;p.add(s);return s};const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
    const adult=!!L.adult,skin=M(L.skin),leo=L.leo;let tex;if(adult)tex=leoTexture({c1:L.top,c2:L.trim||'#fff',pat:L.pat||'Side panels'});else tex=leoTexture(leo);this.trash.push(tex);
    const body=new THREE.MeshPhongMaterial({map:tex,shininess:adult?4:leo.spark?70:25,specular:adult?0x111111:0x555555});this.trash.push(body);
    const sx=.8,wd=adult?1.12:1;
    const pel=mesh(lathe([[.02,-.1],[.07,-.085],[.093,-.03],[.092,.04],[.083,.11]],0,.38),adult?M(L.pants):body,o);pel.scale.set(sx,1,wd);
    this.s1=grp(o,0,.08,0);const w=mesh(lathe([[.06,-.05],[.086,-.02],[.083,.05],[.088,.12],[.06,.15]],.3,.65),body,this.s1);w.scale.set(sx,1,wd);
    this.s2=grp(this.s1,0,.1,0);const ch=mesh(lathe([[.05,-.05],[.087,-.02],[.098,.08],[.104,.16],[.085,.205],[.035,.235]],.55,1),body,this.s2);ch.scale.set(sx,1,wd*1.12);
    mesh(limb(.07,.034,.036),skin,this.s2,.27);
    // head
    this.head=grp(this.s2,.005,.265,0);const hr=adult?.112:L.college?.104:.122;const ft=faceTexture(L);this.trash.push(ft);const hm=M('#fff',{map:ft});const h=mesh(sph(hr,28,20),hm,this.head,hr*.92);h.scale.set(.96,1.06,.92);this.hr=hr;
    for(const s of[-1,1]){const e=mesh(sph(.022,8,8),skin,this.head,hr*.86);e.position.z=s*hr*.93}
    this.hair(L,M,mesh,grp,hr);
    const long=adult||leo.sleeve==='Long sleeve',tq=!adult&&leo.sleeve==='Three-quarter',cap=!adult&&leo.sleeve==='Cap sleeve',slv=adult?M(L.sl===0?L.skin:L.top):(long||tq||cap)?new THREE.MeshPhongMaterial({color:leo.c1,shininess:40}):skin;const slv2=adult?(L.sl===2?M(L.top):skin):long?new THREE.MeshPhongMaterial({color:leo.pat==='Solid'?leo.c1:leo.c2,shininess:40}):skin;
    const pants=adult?M(L.pants):skin,shorts=!adult&&L.shorts&&L.shorts!=='None';
    this.arm=[];this.fore=[];this.hand=[];this.leg=[];this.shin=[];this.foot=[];this.ank=[];
    for(const i of[0,1]){const s=i?1:-1;
      const a=grp(this.s2,0,.175,s*.112*wd);a.rotation.order='ZXY';mesh(limb(.22,.034,.027),slv,a);
      const f=grp(a,0,-.22,0);mesh(limb(.17,.028,.021),long?slv2:slv2===skin?skin:slv2,f);if(tq)mesh(limb(.07,.031,.028),slv,f);
      const hd=mesh(sph(.03,10,8),skin,f,-.21);hd.scale.set(.75,1.35,.95);
      if(L.grips&&L.grips!=='None'){const g=mesh(limb(.05,.029,.027,'grip'),M({Tan:'#c99b6a',White:'#eeeae2',Black:'#222'}[L.grips]||'#c99b6a'),f,-.13)}
      if(L.wrist&&L.wrist!=='None'){mesh(limb(.022,.03,.03,'wb'),M(L.wrist),f,-.145)}
      const tip=grp(f,0,-.235,0);this.arm[i]=a;this.fore[i]=f;this.hand[i]=tip;
      const l=grp(o,0,-.04,s*.052);l.rotation.order='ZXY';mesh(limb(.33,.062,.042),pants,l);
      if(shorts)mesh(limb(.13,.069,.061,'sh'),M(L.shorts),l,.0);
      const k=grp(l,0,-.33,0);mesh(limb(.31,.043,.027),pants,k);
      const an=grp(k,0,-.32,0);const ftm=mesh(sph(.034,10,8),adult?M(L.shoe||'#fff'):L.socks&&L.socks!=='None'?M(L.socks):skin,an);ftm.scale.set(.85,1.95,.95);ftm.position.set(0,-.042,0);
      if(!adult&&L.socks&&L.socks!=='None')mesh(limb(.07,.031,.029,'sock'),M(L.socks),k,-.25);
      this.leg[i]=l;this.shin[i]=k;this.foot[i]=an}
    this.scale=adult?1.2:(L.h||1);this.root.scale.setScalar(this.scale);
    this.pts=[[this.foot[0],.04],[this.foot[1],.04],[this.shin[0],.04],[this.shin[1],.04],[this.hand[0],.012],[this.hand[1],.012],[grp(this.head,0,hr*.95,0),hr],[grp(o,0,0,0),.09],[grp(this.s2,0,.1,0),.085],[this.fore[0],.03],[this.fore[1],.03]];
  }
  hair(L,M,mesh,grp,r){const m=M(L.hair),s=L.hs,hd=this.head;const cap=(th,k=1.07)=>{const q=mesh(new THREE.SphereGeometry(r*k,26,16,0,Math.PI*2,0,th*RAD),m,hd,r*.95);q.scale.set(1,1.06,.97);q.rotation.z=38*RAD;return q};
    m.side=THREE.DoubleSide;cap(s==='Afro puff'?96:103);this.tails=[];const scr=L.scr&&L.scr!=='None'?M(L.scr):m;
    const ball=(x,y,z,R,sc=1)=>{const b=mesh(sph(.05),m,hd);b.position.set(x*r,y*r,z*r);b.scale.setScalar(R*r/.05*sc);return b};
    const ring=(x,y,z,R)=>{const b=mesh(sph(.05),scr,hd);b.position.set(x*r,y*r,z*r);b.scale.set(R*r/.05*.55,R*r/.05,R*r/.05);b.lookAt&&(b.rotation.z=Math.atan2(y-.95,x));return b};
    const tail=(x,y,z,kind,len=2.2)=>{const t=grp(hd,x*r,y*r,z*r);if(kind==='braid')for(let i=0;i<6;i++){const b=mesh(sph(.05),m,t,-(i+.4)*r*len/6);b.scale.setScalar(r*(.3-.022*i)/.05);b.position.z=(i%2?1:-1)*r*.05}
      else if(kind==='curl')for(let i=0;i<7;i++){const b=mesh(sph(.05),m,t,-(i%4+.4)*r*len/5);b.scale.setScalar(r*(.36-.02*i)/.05);b.position.z=Math.sin(i*2.4)*r*.22;b.position.x=Math.cos(i*2.4)*r*.16}
      else{const b=mesh(limb(r*len,r*.22,r*.12),m,t);b.scale.set(1.25,1,1.25)}this.tails.push({g:t,v:new V3(0,-1,0)})};
    const B=-1;switch(s){
      case'High ponytail':ring(-.72,1.85,0,.3);tail(-.92,1.95,0,'t',2.3);break;case'Low ponytail':ring(-.98,.75,0,.28);tail(-1.1,.72,0,'t',2);break;
      case'Curly ponytail':ring(-.72,1.8,0,.32);tail(-.95,1.9,0,'curl',2.2);break;
      case'Competition bun':ring(-.8,1.72,0,.44);ball(-.98,1.86,0,.42);break;case'Low bun':ring(-1,.8,0,.42);ball(-1.16,.78,0,.42);break;case'Top knot':ring(-.2,2.05,0,.36);ball(-.24,2.3,0,.36);break;
      case'Space buns':for(const z of[-.72,.72]){ring(-.15,1.78,z,.32);ball(-.18,1.98,z*1.12,.36)}break;
      case'Pigtails':for(const z of[-.95,.95]){ring(-.35,1.2,z,.24);tail(-.4,1.2,z*1.12,'t',1.6)}break;
      case'Single braid':ring(-.98,.95,0,.24);tail(-1.05,.95,0,'braid',2.6);break;case'Two braids':for(const z of[-.8,.8]){ring(-.55,.75,z,.2);tail(-.6,.75,z*1.08,'braid',2.1)}break;
      case'Crown braid':for(let i=0;i<11;i++){const a=(i-5)*17*RAD;const b=ball(.35-Math.abs(Math.sin(a))*.35,.95+Math.cos(a)*1.02,Math.sin(a)*1.02,.2)}ball(-1,.95,0,.36);break;
      case'Braided bun':for(const z of[-.35,0,.35])for(let i=0;i<4;i++)ball(.35-i*.36,1.98-i*i*.045-Math.abs(z)*.2,z,.15);ring(-.95,1.6,0,.42);ball(-1.1,1.68,0,.44);break;
      case'Short bob':{const q=mesh(limb(r*.75,r*1.02,r*.95),m,hd,r*.95);q.position.x=-r*.22;q.scale.set(.86,1,1.02);break}
      case'Pixie cut':for(let i=0;i<5;i++)ball(.78-Math.abs(i-2)*.1,1.55,(i-2)*.28,.24);break;
      case'Half-up':{const q=mesh(limb(r*1.5,r*.95,r*.7),m,hd,r*.85);q.position.x=-r*.4;q.scale.set(.7,1,1);ring(-.65,1.8,0,.24);tail(-.8,1.85,0,'t',1.1);break}
      case'Afro puff':ring(-.62,1.8,0,.46);ball(-.85,2.08,0,.72);break;case'Afro puffs':for(const z of[-.8,.8]){ring(-.2,1.7,z,.32);ball(-.25,1.95,z*1.2,.5)}break;
      case'Curly cloud':for(let i=0;i<20;i++){const a=i*2.4,y=.5+(i/20)*1.55;ball(-.35+Math.cos(a)*.72*(y<1.2?-Math.abs(Math.cos(a))+.1:.8),y,Math.sin(a)*(1.1-Math.abs(y-1.1)*.35),.42)}break}
    const ac=L.accC?M(L.accC):M('#ff3d5a');
    if(L.acc==='Bow'){for(const z of[-1,1]){const b=mesh(new THREE.ConeGeometry(r*.26,r*.5,10),ac,hd);b.position.set(-.42*r,2.02*r,z*.28*r);b.rotation.x=z*-90*RAD}const b=mesh(sph(.05),ac,hd);b.position.set(-.42*r,2.02*r,0);b.scale.setScalar(r*.13/.05)}
    if(L.acc==='Headband'){const b=mesh(new THREE.TorusGeometry(r*1.07,r*.075,8,30,Math.PI),ac,hd,r*.98);b.rotation.y=90*RAD;b.position.x=.12*r}
    if(L.acc==='Star clips')for(const z of[-1,1])for(const j of[0,1]){const b=mesh(sph(.05,6,5),ac,hd);b.position.set((.42-j*.25)*r,(1.72+j*.1)*r,z*(.66-j*.1)*r);b.scale.setScalar(r*.12/.05)}
    if(L.acc==='Ribbon'){for(const z of[-.12,.12]){const b=mesh(limb(r*1.3,r*.07,r*.05),ac,hd);b.position.set(-1.15*r,1.75*r,z*r);b.rotation.x=z*2}}
    if(L.acc==='Gold tiara'){const b=mesh(new THREE.TorusGeometry(r*1.06,r*.05,6,30,Math.PI),M('#ffc83d',{emissive:'#6b4a00'}),hd,r*1.05);b.rotation.y=90*RAD;b.position.x=.3*r;ball(.72,1.92,0,.12).material=M('#ffc83d')}
  }
  /* set joints from a pose; F = visible faults 0..1 */
  joints(q,F){const f=F||this.f,soft=v=>v<30?1:0;const kn=(f.knees||0)*48,arm=(f.arms||0)*52,cr=(f.core||0)*30,ap=(f.apart||0)*22,hd=(f.head||0)*42,wb=(f.bal||0)*Math.sin(this.t*9)*11;
    this.ori.rotation.set(0,0,0);this.ori.quaternion.setFromAxisAngle(Z1,-(q.p+wb)*RAD).multiply(QT.setFromAxisAngle(Y1,q.tw*RAD));
    const sp=(q.sp-cr)*RAD*-.5;this.s1.rotation.z=sp;this.s2.rotation.z=sp;this.head.rotation.z=-(q.hd+hd)*RAD;
    const fl=[[q.al,q.bl,q.el,q.ll,q.cl,q.kl],[q.ar,q.br,q.er,q.lr,q.cr,q.kr]];
    for(const i of[0,1]){const v=fl[i],s=i?-1:1;this.arm[i].rotation.set(s*(v[1]+(f.bal||0)*16)*RAD,0,v[0]*RAD);this.fore[i].rotation.z=(v[2]+arm*soft(v[2]))*RAD;
      this.leg[i].rotation.set(s*(v[4]+ap)*RAD,0,(v[3]+kn*.5*soft(v[5]))*RAD);this.shin[i].rotation.z=-(v[5]+kn*soft(v[5]))*RAD}}
  low(){this.root.position.set(0,0,0);this.root.rotation.y=0;this.root.updateMatrixWorld(true);let m=9;for(const[o,r]of this.pts){const y=o.matrixWorld.elements[13]-r*this.scale;if(y<m)m=y}return m}
  hands(out){this.root.position.set(0,0,0);this.root.rotation.y=0;this.root.updateMatrixWorld(true);const a=this.hand[0].matrixWorld.elements,b=this.hand[1].matrixWorld.elements;return out.set((a[12]+b[12])/2,(a[13]+b[13])/2,(a[14]+b[14])/2)}
  finish(pos,s,dt){this.root.position.set(this.org.x+pos.x,this.org.y+pos.y,this.org.z+pos.z);this.root.rotation.y=this.heading+(this.hh||0);this.root.updateMatrixWorld(true);
    for(const i of[0,1]){const e=this.foot[i].matrixWorld.elements,ay=e[13]-this.org.y-s,sh=this.shin[i].matrixWorld.elements,down=sh[5]>.55;const tgt=down&&ay<.12*this.scale?1:0;this.flat[i]=lerp(this.flat[i],tgt,clamp(dt*14,0,1));
      const an=lerp((this.f.toes||0)*85,88,this.flat[i]);this.foot[i].rotation.z=an*RAD+(this.flat[i]>.5?Math.atan2(-sh[4]*0,1):0)}
    const k=clamp(dt*9,0,1);for(const t of this.tails){t.v.lerp(DOWN,k).normalize();this.head.getWorldQuaternion(QT).invert();TV.copy(t.v).applyQuaternion(QT);t.g.quaternion.setFromUnitVectors(DOWN,TV);if(TV.x>-.05){TV.x=-.05;t.g.quaternion.setFromUnitVectors(DOWN,TV.normalize())}}}
  static_(o,dt,s=0,F){this.t+=dt;const q=o.z===undefined?P(o):o;this.joints(q,F);const y=s-this.low()+q.rv*.05;this.finish(PV.set(q.x,y,q.z),s,dt)}
  idle(dt,kind=0){this.t+=dt;const t=this.t,b=Math.sin(t*2);let o;
    if(kind==='wave')o={ar:150+Math.sin(t*9)*12,br:25,er:25,al:0,bl:10};else if(kind==='cheer')o={a:165+Math.sin(t*10)*8,b:22,e:10,k:8+Math.sin(t*10)*8,l:5};else if(kind==='hips')o={a:-22,b:42,e:0,el:80,er:80,hd:b*2};else if(kind==='talk')o={ar:40+Math.sin(t*3)*14,er:60+Math.sin(t*4)*18,al:5,el:15,hd:Math.sin(t*2.3)*4};else if(kind==='sit')o={p:-6,l:92,a:20,b:14,sp:6,hd:b*4};else if(kind==='clap')o={a:62,e:48+Math.sin(t*13)*4,b:-6+Math.sin(t*13)*12,hd:b*3};else if(kind==='stretch')o={p:28,l:95,c:42,sp:45,a:120,b:10+b*4};else if(kind==='spot')o={p:12,a:78,b:6,e:20,l:28,k:32,lr:36,ll:12};else o={a:2+b,b:9,sp:b*.8,hd:b*2};
    this.static_(o,dt,this.surf||0,{})}
  walk(dt,v=1){this.t+=dt;const w=Math.sin(this.t*7*v);this.static_({p:4,ll:w*26,lr:-w*26,kl:w<0?-w*28:6,kr:w>0?w*28:6,al:-w*24,ar:w*24,e:16},dt,0,{})}
}
const Z1=new V3(0,0,1),Y1=new V3(0,1,0),DOWN=new V3(0,-1,0),QT=new THREE.Quaternion(),TV=new V3(),PV=new V3(),HV=new V3();

/* ===== ANIMATION: keyframes with contact physics ===== */
const BEAM=1.02,LB=1.52,HB=2.38,HBX=2.0,TABLE=1.08,STACK=.62,RESI=.95;
const BARS={b0:[0,LB],b1:[HBX,HB]};
class Q{
  constructor(s=0,x=0){this.K=[];this.x=x;this.P=0;this.W=0;this.s=s;this.z=0;this.M=[];this.ox=0;this.oz=0;this.h=0}
  get f(){return Math.cos(this.W*RAD)>0?1:-1}
  add(d,o,dx=0,m='g',H=0){this.x+=dx*this.f;const q=P(o);q.p=this.P+q.p*this.f;q.tw+=this.W;q.h=this.h;q.x=this.ox+Math.cos(this.h*RAD)*this.x;q.z=this.oz-Math.sin(this.h*RAD)*this.x+this.z;this.K.push({d,q,m,s:this.s,H});return this}
  air(d,o,dx,H){return this.add(d,o,dx,'a',H)}
  bar(d,o,b='b0'){this.x=BARS[b][0];return this.add(d,o,0,b)}
  mk(k,label,fault){this.M.push({i:this.K.length-1,k,label,fault});return this}
  spin(n){this.P+=n*this.f;return this}
  turn_(w){this.W+=w;return this}
  /* --- basic --- */
  st(d=.3){return this.add(d,{a:4})} up(d=.35){return this.add(d,{a:172})} end(){return this.add(.35,{a:158,b:24,sp:-8}).add(.5,{a:158,b:24,sp:-8})}
  lunge(d=.35){return this.add(d,{a:172,p:8,lr:42,kr:42,ll:-24},.22)}
  dive(d=.32){return this.add(d,{p:128,a:172,lr:122,kr:12,ll:-6},.28)}
  hs(hold=.5,o={}){this.lunge().dive().add(.38,{p:180,a:180,...o},.68).mk('b','Hold it!','bal');return this.add(hold,{p:180,a:180,...o})}
  hsDown(){return this.add(.38,{p:128,a:172,lr:122,kr:10,ll:-6},-.68).add(.34,{a:172,p:8,lr:42,kr:36,ll:-24},-.25).up()}
  land(d=.2,o={}){this.add(d,{a:80,l:42,k:52,p:12,...o});return this.mk('l','Stick it!','land')}
  squat(d=.3){return this.add(d,{l:118,k:128,p:22,a:75,sp:20})}
  /* --- tumbling --- */
  cart(o={}){const h=o.air;this.lunge().add(.26,{p:72,tw:-55,a:172,b:12,cl:20,cr:18,lr:30,ll:30},.25).add(.2,{p:108,tw:-88,a:178,b:14,cl:92,cr:42},.25);
    if(h)this.air(.2,{p:180,tw:-90,a:20,b:40,c:66},.5,.34).mk('t','Pull!','core').air(.2,{p:252,tw:-90,a:40,b:50,cr:95,cl:42},.4,0);else this.add(.3,{p:180,tw:-90,a:180,b:14,c:64},.6).mk('f','','knees').add(.28,{p:250,tw:-90,a:178,b:14,cr:94,cl:44},.6);
    this.add(.24,{p:318,tw:-100,a:172,b:14,cr:42,cl:26},.3).add(.3,{p:360,tw:-180,a:172,lr:-20,ll:28,kl:26},.2);this.spin(360);this.turn_(-180);return this.mk('l',h?'Stick it!':'Finish!','land')}
  round(){this.lunge(.3).add(.22,{p:75,tw:-45,a:172,b:10,lr:40,ll:25,cl:16},.3).add(.18,{p:112,tw:-85,a:178,b:10,cl:88,cr:40},.3).add(.2,{p:180,tw:-140,a:180,c:12},.6);
    this.spin(360);this.turn_(-180);return this.air(.13,{p:110,a:175,l:35},-.3,.1).add(.13,{p:18,a:165,l:30,k:18},-.35)}
  bhs(o={}){const b=o.beam;this.add(.16,{p:-10,a:b?20:60,l:32,k:50},-.05).air(.17,{p:-75,a:178,sp:-42,l:-14,...(o.step?{lr:18}:{})},-.35,.12);
    this.add(.17,{p:-172,a:180,sp:-14,...(o.step?{lr:62,ll:-48}:{l:8})},-.55).mk(o.m||'f',o.lab||'','arms');
    if(o.step)this.add(.24,{p:-240,a:174,lr:122,ll:-20},-.45).add(.26,{p:-325,a:172,lr:34,kr:20,ll:-46},-.35).add(.25,{p:-360,a:172,lr:8,ll:-18},-.05);
    else this.air(.14,{p:-265,a:178,l:38},-.35,.1).add(.14,{p:-342,a:168,l:32,k:20},-.3);
    this.spin(-360);return this}
  /* dir 1 front, -1 back */
  salto(dir,sh,o={}){const n=o.n||1,tw=o.tw||0,H=o.H||.62,dx=(o.dx??1.0)*dir,S={tuck:{l:122,k:128,a:62,e:48,sp:22},pike:{l:112,a:70,sp:18},lay:{l:-6,a:25,b:26,sp:-8},str:{a:30,b:40,c:70,l:75},split:{lr:78,ll:-72,a:30,b:55}}[sh];
    const shp=tw?{...S,a:62,e:112,b:-6}:S;if(!o.noTake)this.add(.13,{a:174,p:dir*2,sp:dir<0?-6:4});
    const T=(o.T||.62)*(n>1?1.45:1)*(1+tw*.1),R=360*n*dir,N=5*n+1;
    for(let i=1;i<=N;i++){const u=i/(N+1),r=clamp((u-.07)/.86,0,1);const open=u>.86||u<.12;this.air(T/(N+1),{...(open?{a:120,l:20,k:sh==='tuck'?50:0}:shp),p:R*r,tw:tw*360*clamp((u-.12)/.72,0,1)*(o.td||1)},dx/(N+1),i===1?H:0);if(i===Math.ceil(N/2))this.mk('t',tw?'Twist!':{tuck:'Tuck!',pike:'Pike!',lay:'Stretch!',str:'Straddle!',split:'Split!'}[sh],tw?'core':sh==='lay'?'knees':'core')}
    this.P+=R*this.f;this.x+=0;const W=tw*360*(o.td||1);this.x+=dx/(N+1)*this.f;this.W+=W;const mir=Math.abs(tw%1)>.4;
    if(o.step)return this.add(T/(N+1),{a:90,b:40,lr:mir?-30:30,kr:24,ll:-40}).add(.25,{a:172,lr:8,ll:-16}).mk('l','Finish!','bal');
    this.add(T/(N+1),{a:80,l:40,k:50,p:(mir?-1:1)*8*1});if(o.through)return this;this.mk('l','Stick it!','land');return this}
  fhs(o={}){this.lunge(.28).add(.24,{p:125,a:175,lr:118,kr:12,ll:-20},.35).add(.17,{p:178,a:182,ll:-40,lr:24},.68).mk('t','Block!','arms').air(.2,{p:285,a:182,sp:-32,ll:o.step?-60:-22,lr:o.step?0:-22},.55,.22);
    this.spin(360);if(o.step)this.add(.18,{p:-14,a:178,ll:8,kl:14,lr:46},.45).add(.25,{a:172,lr:30,kr:20,ll:-14},.3);else this.add(.17,{p:-10,a:172,l:6,k:14,sp:-10},.45);return this}
  walkF(o={}){this.lunge().dive();if(o.air)this.x+=.2*this.f,this.add(.14,{p:115,a:60,b:40,lr:112,kr:25,ll:-30},.2).air(.26,{p:185,a:35,b:55,ll:-76,lr:76},.45,.3).mk('t','Pull!','core').air(.16,{p:255,a:40,b:55,ll:-88,lr:40,sp:-30},.35);else this.add(.42,{p:182,a:182,ll:-76,lr:74},.68).mk('f','','knees').add(.36,{p:238,a:190,ll:-104,kl:20,lr:40,sp:-62},.42);
    this.add(.34,{p:322,a:190,ll:-36,kl:12,lr:66,sp:-26},.52).add(.3,{p:360,a:172,lr:26},.1);this.spin(360);return this}
  walkB(){this.up().add(.3,{a:176,lr:34,p:-4}).add(.42,{p:-58,a:192,sp:-74,ll:-56,kl:14,lr:28},-.1).add(.38,{p:-178,a:182,lr:78,ll:-70},-.72).mk('f','','knees').add(.36,{p:-236,a:174,lr:122,ll:-24},-.5).add(.32,{p:-330,a:172,lr:34,kr:10,ll:-44},-.3).add(.28,{p:-360,a:172,ll:-10},0);this.spin(-360);return this}
  rollF(){this.squat().add(.24,{p:105,l:120,k:80,a:135,sp:48},.25).add(.22,{p:185,l:122,k:110,a:120,sp:58,hd:50},.45).add(.25,{p:285,l:122,k:125,a:85,sp:50},.35).mk('t','Tuck!','core').add(.25,{p:382-22,l:118,k:128,a:75,sp:20},.3);this.spin(360);return this.up(.35)}
  rollB(o={}){this.squat().add(.24,{p:-75,l:122,k:120,a:150,e:110,sp:50},-.3).add(.24,{p:-165,l:124,k:70,a:165,e:95,sp:58,hd:45},-.4).mk('t',o.hs?'Push!':'Push!','arms');
    if(o.hs)this.add(.32,{p:-180,a:180},-.1).mk('b','Hold it!','bal').add(.25,{p:-180,a:180}).add(.3,{p:-236,a:174,lr:122,ll:-10},-.6).add(.35,{p:-352,a:172,lr:12,ll:-16},-.25);
    else if(o.push)this.add(.3,{p:-225,a:140,l:18},-.35).add(.3,{p:-277,a:88,sp:0},-.3).add(.4,{p:-277,a:88}).mk('f','','core');
    else this.add(.28,{p:-300,l:120,k:125,a:90,sp:30},-.35).add(.28,{p:-348,l:110,k:120,a:80,sp:15});
    this.spin(-360);return this.up(.4)}
  /* --- dance --- */
  jump(sh,o={}){const S={straight:{a:172},tuck:{l:112,k:118,a:90,b:30},split:{lr:o.amp/2,ll:-o.amp/2,a:20,b:86},straddle:{l:78,c:Math.min(76,o.amp/2),a:60,b:62},wolf:{lr:92,ll:98,kl:128,a:20,b:86},pike:{l:100,a:80},ring:{lr:80,ll:-86,kl:62,sp:-36,a:150,b:40,hd:-30}}[sh];const tw=o.tw||0;
    this.up(.25).add(.26,{a:-24,b:24,l:44,k:62,p:12}).air(.24,{...S,tw:tw*.5},.12,o.H||.42).mk('f','',sh==='straight'?'toes':'toes').air(.06,{...S,tw:tw*.62},.03);this.x+=.1*this.f;this.W+=tw;const m=Math.abs(tw%360)>90;return this.add(.24,{a:60,b:50,l:36,k:46,p:m?-0:8}).mk('l','Land soft!','land').up(.3)}
  leap(amp,o={}){const h=amp/2;this.up(.25).add(.24,{lr:32,ll:-22,b:80},.45).add(.2,{ll:42,lr:-14,kl:20,b:50,kr:22,p:4},.45);
    if(o.sw)this.air(.12,{lr:58,ll:-30,b:80},.25,.5).air(.16,{lr:-h,ll:h,b:86,tw:(o.tw||0)*.6,...(o.ring?{kr:66,sp:-34,hd:-30,a:120}:{})},.35).mk('f','','knees').air(.12,{lr:-h*.7,ll:h*.7,b:86,tw:o.tw||0},.3);
    else this.air(.2,{lr:h,ll:-h,b:86,tw:o.tw?o.tw*.7:0},.45,.46).mk('f','','knees').air(.12,{lr:h*.8,ll:-h*.8,b:86,tw:o.tw||0},.3);
    this.x+=.3*this.f;this.W+=o.tw||0;const L=o.sw||o.tw?{ll:o.tw?-34:18,kl:18,lr:o.tw?16:-44}:{lr:18,kr:18,ll:-44};return this.add(.16,{b:86,...L}).mk('l','Control!','bal').add(.3,{a:172,lr:4,ll:-10},.15)}
  turn(deg,o={}){const L=o.leg?{lr:92}:o.wolf?{lr:88,ll:118,kl:134}:{lr:82,kr:112},A=o.wolf?{a:80,b:30}:{a:88,b:22,e:42};this.up(.25).add(.3,{lr:26,kr:26,ll:-22,al:80,bl:10,ar:0,br:86},.15);this.add(.22,{...L,...A,rv:1,tw:0},.05);const n=Math.max(2,Math.round(deg/120)),b=this.W;for(let i=1;i<=n;i++){this.add(.2,{...L,...A,rv:1,tw:-deg*i/n});if(i===Math.ceil(n/2))this.mk('t','Spot!','bal')}this.W-=deg;return this.add(.25,{b:84,lr:6,ll:-12}).mk('b','Balance!','bal').up(.3)}
  hold(o,lab='Hold it!',d=.45){this.up(.3).add(d,o);this.mk('b',lab,'bal');return this.add(.35,o).up(.4)}
  kick(fr){this.up(.25).add(.25,{b:88,...(fr?{ll:-20}:{lr:16})},.1).add(.24,fr?{b:88,ll:92,rv:.4}:{b:88,p:14,lr:14,ll:-62,sp:-14}).mk('f','','knees').add(.3,{b:88,ll:4}).add(.24,fr?{b:88,lr:92,rv:.4}:{b:88,p:14,ll:14,lr:-62,sp:-14}).mk('t','Control!','bal').add(.3,{b:88});return this.up(.3)}
  /* --- bars --- */
  sup(d=.3,b='b0'){return this.bar(d,{a:12,p:4},b)}
  mount(b='b0'){this.x=-.75;return this.add(.01,{a:4}).add(.25,{a:120,l:30,k:40,p:8}).bar(.3,{a:120,p:10,l:22,k:20},b).bar(.2,{a:14,p:4},b)}
  glide(){this.x=-.95;return this.add(.01,{a:60}).add(.28,{a:130,l:28,k:40,p:12}).bar(.3,{p:44,a:158,l:76}).bar(.34,{p:4,a:168,l:88}).bar(.34,{p:-44,a:180,l:26}).mk('t','Extend!','core')}
  glideBack(){return this.bar(.36,{p:2,a:168,l:88}).bar(.34,{p:40,a:158,l:74}).mk('f','','knees')}
  kip(b='b0'){return this.bar(.24,{p:-38,a:152,l:124},b).bar(.26,{p:-24,a:92,l:86},b).mk('t','Kip!','arms').bar(.24,{p:6,a:28,l:26},b).sup(.2,b)}
  pull(b='b0'){return this.bar(.3,{p:-28,a:138,e:78,l:62},b).bar(.32,{p:-120,a:72,e:88,l:72},b).mk('t','Pull!','arms').bar(.32,{p:-232,a:36,e:50,l:62},b).bar(.32,{p:-346,a:18,l:16},b).spinB().sup(.24,b)}
  spinB(n=-360){this.P+=n*this.f;return this}
  cast(th=60,b='b0',o={}){this.bar(.24,{p:24,a:26,l:44},b).bar(.36,{p:th,a:Math.max(26,th*.98),sp:3,c:o.str||0},b).mk('t','Push!','arms');if(th>=170)return this.bar(.25,{p:180,a:180},b).mk('b','Hold it!','bal').bar(.2,{p:180,a:180},b);return o.keep?this:this.bar(.3,{p:6,a:14},b)}
  bhc(b='b0',hs){this.bar(.2,{p:-20,a:14,l:16},b).bar(.25,{p:-130,a:14,l:26},b).mk('t','Whip!','core').bar(.25,{p:-250,a:16,l:24},b).bar(.24,{p:-356,a:12,l:6},b).spinB();return this}
  fhc(b='b0'){this.bar(.22,{p:42,a:6,sp:-6},b).bar(.26,{p:140,a:26,l:76},b).mk('t','Fold!','core').bar(.25,{p:250,a:34,l:88},b).bar(.24,{p:352,a:16,l:32},b);this.P+=360*this.f;return this.sup(.2,b)}
  under(b='b0'){this.bar(.2,{p:-10,a:16,l:22},b).bar(.28,{p:-64,a:100,l:106},b).bar(.24,{p:-86,a:168,l:42},b).mk('t','Shoot!','core');this.x+=(b==='b1'?1.2:1.35)*this.f;this.s=0;return this.air(.2,{p:-36,a:176,sp:-16},-.6,.3).add(.24,{p:0,a:140,l:34,k:42},.6).mk('l','Stick it!','land')}
  sole(b='b0'){this.cast(48,b,{keep:1}).bar(.3,{p:42,a:96,l:112,c:58},b).bar(.3,{p:-42,a:112,l:124,c:56},b).mk('f','','knees').bar(.2,{p:-82,a:160,l:58,c:14},b).mk('t','Shoot!','core');this.x+=1.4*this.f;this.s=0;return this.air(.2,{p:-36,a:172,sp:-14},-.6,.28).add(.24,{p:0,a:140,l:34,k:42},.6).mk('l','Stick it!','land')}
  squatOn(){this.cast(62,'b0',{keep:1});this.s=LB;this.x=.0;return this.add(.32,{l:122,k:132,p:26,a:86,sp:12},-.02).mk('t','Snap!','core')}
  toHigh(){this.add(.22,{l:60,k:70,a:150,p:18});return this.air(.22,{a:176,p:28,l:-5},.2,.12).bar(.24,{a:178,p:32,l:-4},'b1').mk('t','Catch!','arms')}
  swing(b='b1'){return this.bar(.32,{p:0,a:180,sp:-14},b).bar(.32,{p:-56,a:178,l:24},b).bar(.36,{p:-2,a:180,l:6},b).bar(.32,{p:52,a:180,sp:-6,l:-4},b)}
  tap(){return this.bar(.34,{p:4,a:180,sp:-20,l:-10},'b1').mk('t','Tap!','core').bar(.26,{p:-58,a:178,l:28},'b1')}
  fly(sh,o={}){this.tap().bar(.16,{p:-92,a:176,l:6},'b1');const n=o.n||1,tw=o.tw||0,S={tuck:{l:122,k:128,a:60,e:46},pike:{l:112,a:66},lay:{l:-4,a:28,b:22,sp:-8}}[sh],shp=tw?{...S,a:62,e:112,b:-4}:S;const X0=this.x,N=4*n+1,T=.62+.22*(n-1),X1=HBX+1.9;this.s=0;
    for(let i=1;i<=N;i++){const u=i/(N+1);this.x=lerp(X0,X1,u);this.air(T/(N+1),{...(u>.85?{a:120,l:16}:shp),p:lerp(-92,-360*n,clamp(u*1.06,0,1)),tw:tw*360*clamp((u-.1)/.75,0,1)},0,i===1?(.55+.22*(n-1)):0);if(i===Math.ceil(N/2))this.mk('f','','toes')}
    this.x=X1;this.P-=360*n;this.W+=tw*360;return this.add(T/(N+1),{a:84,l:40,k:50,p:8}).mk('l','Stick it!','land')}
  hsBar(b='b1'){this.x=BARS[b][0];return this.bar(.01,{p:180,a:180},b).bar(.3,{p:180,a:180},b)}
  giantB(b='b1'){return this.bar(.28,{p:112,a:178},b).bar(.24,{p:44,a:180,l:14},b).bar(.2,{p:-4,a:180,sp:-20,l:-8},b).mk('t','Tap!','core').bar(.22,{p:-72,a:178,l:30},b).bar(.26,{p:-135,a:180,l:8},b).bar(.24,{p:-180,a:180},b).spinB()}
  giantF(b='b1'){this.bar(.28,{p:248,a:182},b).bar(.24,{p:316,a:182,l:-14},b).bar(.2,{p:364,a:180,l:22,sp:10},b).mk('t','Tap!','core').bar(.22,{p:430,a:182,l:-28,sp:-10},b).bar(.26,{p:495,a:180},b).bar(.24,{p:540,a:180},b);this.P+=360*this.f;return this}
  clear(b='b0'){return this.bar(.28,{p:104,a:108},b).bar(.24,{p:20,a:32,l:18},b).bar(.24,{p:-70,a:36,l:38},b).mk('t','Open!','core').bar(.28,{p:-150,a:138,l:8},b).bar(.24,{p:-180,a:180},b).spinB().mk('b','Hold it!','bal')}
  toe(b='b0',str,o={}){this.bar(.28,{p:112,a:118,l:60,c:str?50:0},b).bar(.26,{p:42,a:116,l:132,c:str?62:0,sp:18},b).mk('f','','knees').bar(.26,{p:-48,a:124,l:138,c:str?62:0,sp:18},b).bar(.26,{p:-122,a:150,l:96,c:str?46:0},b).mk('t','Open!','core');if(o.go)return this;return this.bar(.28,{p:-180,a:180},b).spinB()}
  pir(deg,b='b1'){const n=Math.max(2,deg/90);for(let i=1;i<=n;i++)this.bar(.16,{p:180,a:180,tw:deg*i/n},b);this.mk('b','Line!','bal');this.P+=(deg/180%2)?360*this.f:0;this.W+=deg;return this}
  dropOff(){/* controlled finish from bars */const b=BARS.b1;this.s=0;this.bar(.3,{p:0,a:180},'b1');return this.add(.38,{a:90,l:36,k:46}).mk('l','Stick it!','land')}
  /* --- vault --- */
  run(n=7){this.x=-1.05-n*.82-.5;this.add(.01,{a:172}).add(.35,{a:10,p:6});for(let i=0;i<n;i++){const r=i%2;this.add(.17,{p:12,[r?'lr':'ll']:58,[r?'kr':'kl']:62,[r?'ll':'lr']:-28,[r?'kl':'kr']:24,[r?'al':'ar']:44,[r?'ar':'al']:-38,e:82},.82)}return this}
  board(){this.air(.18,{a:60,b:30,lr:30,kr:30,ll:10},.35,.16);this.s=.14;this.add(.15,{a:120,l:20,k:26,p:4},.25).mk('t','Punch!','core');return this}
}
/* finalize a sequence: times, centring */
function done(q,ev){let t=0;q.K.forEach((k,i)=>{t+=i?Math.max(.02,k.d):0;k.t=t});q.T=t;q.M.forEach(m=>{m.t=q.K[m.i].t});q.M.sort((a,b)=>a.t-b.t);
  if(ev==='f'||ev==='b'){let on=q.K.filter(k=>ev==='f'||k.s>0),xs=on.map(k=>k.q.x),lo=Math.min(...xs),hi=Math.max(...xs),off=q.K[q.K.length-1].s;let sh=-(lo+hi)/2;if(ev==='b'&&off===0&&!q.side){sh=2.25-hi}for(const k of q.K)k.q.x+=sh}
  // hermite tangents
  const K=q.K;for(let i=0;i<K.length;i++){const m={};for(const p of PK){if(!i||i===K.length-1){m[p]=0;continue}const a=(K[i].q[p]-K[i-1].q[p])/(K[i].t-K[i-1].t),b=(K[i+1].q[p]-K[i].q[p])/(K[i+1].t-K[i].t);m[p]=a*b>0?2*a*b/(a+b):0}K[i].mm=m}
  return q}
const PO=P({});
function sample(q,t,out,fixed){const K=q.K;let i=0;while(i<K.length-2&&K[i+1].t<=t)i++;const A=K[i],B=K[i+1]||A,h=Math.max(.001,B.t-A.t),u=clamp((t-A.t)/h,0,1),u2=u*u,u3=u2*u;const a=2*u3-3*u2+1,b=u3-2*u2+u,c=1-a,d=u3-u2;
  for(const p of PK)out[p]=a*A.q[p]+b*h*A.mm[p]+c*B.q[p]+d*h*B.mm[p];return[i,A,B,u]}
function contactPos(fig,k,q,s,out){fig.joints(q);if(k==='g'){const y=s-fig.low()+q.rv*.05;return out.set(q.x,y,q.z)}const b=BARS[k];fig.hands(HV);return out.set(b[0]-HV.x,b[1]-HV.y,q.z-HV.z)}
const A1=new V3(),A2=new V3();
function playAt(fig,q,t,dt){fig.t+=dt;const[i,A,B,u]=sample(q,t,PO),K=q.K;fig.hh=PO.h*RAD;const lean=PO;
  if(A.m==='a'||B.m==='a'){let a=i,b=i+1;while(K[a].m==='a')a--;while(K[b].m==='a')b++;const sf=fig.f;fig.f={};contactPos(fig,K[a].m,K[a].q,K[a].s,A1);contactPos(fig,K[b].m,K[b].q,K[b].s,A2);fig.f=sf;const w=clamp((t-K[a].t)/(K[b].t-K[a].t),0,1);fig.joints(PO);PV.lerpVectors(A1,A2,w);PV.y+=K[a+1].H*4*w*(1-w);fig.finish(PV,-9,dt);return}
  if(A.m===B.m)contactPos(fig,A.m,PO,lerp(A.s,B.s,u),PV);else{contactPos(fig,A.m,PO,A.s,A1);contactPos(fig,B.m,PO,B.s,A2);const w=u*u*(3-2*u);PV.lerpVectors(A1,A2,w)}
  fig.finish(PV,A.m==='g'?lerp(A.s,B.s,u):-9,dt)}
