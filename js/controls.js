/* ===== CONTROLS: turns touches and keys into game actions. Knows nothing about gymnastics =====
   Actions: press, release, swipe(left/right/up/down), bal(-1/0/1) */
const CKEY='collegegym.ctl',KEYS0={action:' ',left:'a',right:'d',up:'w',down:'s',balL:'ArrowLeft',balR:'ArrowRight'},KEYN={action:'Action (tap and hold)',left:'Swipe left',right:'Swipe right',up:'Swipe up',down:'Swipe down',balL:'Balance left',balR:'Balance right'};
let CTL={keys:{...KEYS0},level:'beginner',voice:0,gfx:''};try{const d=JSON.parse(localStorage.getItem(CKEY)||'{}');CTL={...CTL,...d,keys:{...KEYS0,...(d.keys||{})}}}catch(e){}
const saveCtl=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CTL))}catch(e){}},keyName=k=>k===' '?'Space':(k.length===1?k.toUpperCase():k.replace('Arrow',''))+(k.startsWith('Arrow')?' arrow':'');
const Controls={h:null,held:{},bal:{l:0,r:0},
  on(h){this.h=h;this.held={};this.bal={l:0,r:0}},off(){this.h=null},
  key(e,dn){if(!Controls.h||document.querySelector('.sheet'))return;const k=e.key.length===1?e.key.toLowerCase():e.key,a=Object.keys(CTL.keys).find(x=>CTL.keys[x]===k);if(!a)return;e.preventDefault();if(dn&&Controls.held[k])return;Controls.held[k]=dn;
    if(a==='action')dn?Controls.h.press():Controls.h.release();else if(a==='balL'||a==='balR'){if(Controls.h.balance){Controls.bal[a==='balL'?'l':'r']=dn?1:0;Controls.h.bal(Controls.bal.r-Controls.bal.l)}else if(dn)Controls.h.swipe(a==='balL'?'left':'right')}else if(dn)Controls.h.swipe(a)},
  /* the whole stage is the touch area. A quick move of 26 px counts as a swipe in that direction */
  attach(el){let id=null,x=0,y=0,done=0;el.onpointerdown=e=>{if(!Controls.h||e.target.closest('button'))return;e.preventDefault();id=e.pointerId;x=e.clientX;y=e.clientY;done=0;try{el.setPointerCapture(id)}catch(_){}Controls.h.press()};el.onpointermove=e=>{if(e.pointerId!==id||done||!Controls.h)return;const dx=e.clientX-x,dy=e.clientY-y;if(Math.hypot(dx,dy)>26){done=1;Controls.h.swipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))}};const up=e=>{if(e.pointerId!==id)return;id=null;Controls.h&&Controls.h.release()};el.onpointerup=up;el.onpointercancel=up;el.oncontextmenu=e=>e.preventDefault()},
  balBtn(b,s){const k=s<0?'l':'r',set=v=>{Controls.bal[k]=v;b.classList.toggle('on',!!v);Controls.h&&Controls.h.bal(Controls.bal.r-Controls.bal.l)};b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();set(1)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>set(0);b.oncontextmenu=e=>e.preventDefault()}};
/* leaving the page pauses the music clock, so the beat still matches when the player comes back */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(typeof AC!=='undefined'&&AC)document.hidden?AC.suspend():AC.resume()});
addEventListener('keydown',e=>Controls.key(e,1));addEventListener('keyup',e=>Controls.key(e,0));
