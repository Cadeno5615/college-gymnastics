/* ===== PERFORMANCE MODEL =====
   Decides how well a gymnast does each skill. Nothing here picks a score. It picks specific mistakes, from her ratings, the
   difficulty of the skill, how tired she is and how steady she is. The judges then add those mistakes up.
   Same gymnast + same routine + same meet always gives the same result (hash, not Math.random). */
function hash(...a){let h=2166136261;for(const c of a.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)/4294967296}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const FORM={knees:'Bent knees',toes:'Flexed feet',arms:'Bent arms',apart:'Leg separation',core:'Loose body position',head:'Head position',amp:'Lacks height or distance',split:'Split under 180\u00b0',angle:'Handstand short of vertical',bal:'Balance check',under:'Under-rotated, chest down',hop:'Hop on landing',step:'Step on landing',big:'Large step on landing',hold:'Finish position not held'};
function errPool(s){if(s.ev==='v')return['knees','toes','apart','core','amp'];if(s.ev==='u')return s.hs?['angle','angle','toes','arms','apart']:s.flight?['knees','amp','toes','apart']:['toes','apart','knees'];if(s.turn)return['bal','toes','core'];if(s.dance)return s.s180?['split','toes','knees','core']:['toes','knees','core','amp'];return s.salto||s.dis?['knees','apart','toes','core','amp']:['knees','toes','arms','core']}
function power(g,ev,ctx){const day=(hash(ctx.seed,g.id,'day',ev)-.5)*(108-g.con)*.32;return .5*g[ev]+.26*g.ex+.24*g.con+(g.pr&&g.pr[ev]||0)-(g.fat||0)*.06+day+(ctx.home?.6:0)-(ctx.pressure||0)*(100-g.con)*.05}
const quant=x=>x<.034?0:x<.078?.05:x<.128?.1:x<.178?.15:x<.26?.2:.3;
function perform(g,ev,items,ctx){const P=power(g,ev,ctx),els=[],n=items.length;let k=0;
  items.forEach((it,i)=>{const s=SKILL[it.id],u=t=>hash(ctx.seed,g.id,ev,i,it.id,t);const{E,pf,land}=odds(P,s,it,i,ev,items);const ded=[];const add=(k,v,j)=>{v=Math.min(v,ACTIVE_RULES.exec.max[k]||.3);if(v>0)ded.push({k,t:FORM[k],v,j})};const J=x=>x<.3?1:x<.6?2:3;
    const rolls=ev==='v'?2:1;for(let r=0;r<rolls;r++){const v=quant(E*(ev==='v'?1.15:1)*(.25+1.75*Math.pow(u('a'+r),1.5)));if(v){const pool=errPool(s);const k=pool[u('k'+r)*pool.length|0];if(!ded.some(d=>d.k===k))add(k,v,v<=.05?J(u('j'+r)):3)}}
    if(ev==='b'&&(s.acro||s.turn)&&!s.dis){const v=quant(E*1.1*(.1+2*Math.pow(u('bal'),2.4)));if(v>=.1&&!ded.some(d=>d.k==='bal'))add('bal',v,3)}
    const fall=u('fall')<pf;
    if(land){const L=E*1.5*(.1+2.1*Math.pow(u('land'),1.35));if(!fall){if(L>.24)add('under',.15,3);if(L>.2)add('big',.2,3);else if(L>.125)add('step',.1,3);else if(L>.045)add('hop',.05,3);if((ev==='v'||s.dis)&&u('hold')>.93)add('hold',.05,3)}}
    els.push({ded,fall,back:s.dir==='b'||ev==='u'||s.fam==='yur'||s.fam==='tsuk'})});return{els,gen:[]}}
const score=(g,ev,items,ctx)=>judge(ev,items,perform(g,ev,items,ctx));
/* what she usually scores: start value minus the average mistakes for her level. No simulation, so it is quick */
const gridM={};function meanQ(E,p){const k=p+(E*400|0);if(gridM[k]===undefined){let t=0;for(let i=0;i<40;i++){const u=(i+.5)/40;if(p==='f')t+=quant(E*(.25+1.75*Math.pow(u,1.5)));else if(p==='b'){const v=quant(E*1.1*(.1+2*Math.pow(u,2.4)));t+=v>=.1?v:0}else{const L=E*1.5*(.1+2.1*Math.pow(u,1.35));t+=L>.24?.35:L>.2?.2:L>.125?.1:L>.045?.05:0}}gridM[k]=t/40}return gridM[k]}
const itC={};const itemsOf=t=>itC[t]||(itC[t]=parseR(t));
function expected(g,ev,txt){const items=itemsOf(txt);if(!items.length)return 0;const P=.5*g[ev]+.26*g.ex+.24*g.con+(g.pr&&g.pr[ev]||0)-(g.fat||0)*.06,A=paper(ev,items);let t=A.sv-A.struct.reduce((a,x)=>a+x.v,0);items.forEach((it,i)=>{const s=SKILL[it.id],{E,pf,land}=odds(P,s,it,i,ev,items);t-=meanQ(E*(ev==='v'?1.15:1),'f')*(ev==='v'?1.8:.9)+(ev==='b'&&(s.acro||s.turn)&&!s.dis?meanQ(E,'b'):0)+(land?meanQ(E,'l'):0)+pf*(ev==='v'?1:.62)});return r3(cl(t,0,10))}
function odds(P,s,it,i,ev,items){const mg=P-s.d-(it.link?3:0)-(ev==='f'?i*.5:i*.25),E=.056*Math.exp(-(mg-14)/24)*(s.fill?.45:s.val==='A'&&!s.salto?.6:1),risk=s.fill?.0012:(s.flight||s.salto||s.dis||ev==='v'||ev==='b'&&s.acro||s.turn&&RK[s.val]>=4)?.0085:.0008;let land=ev==='v'||!!s.dis;if(ev==='f'&&s.salto){const nx=items[i+1];land=!(nx&&nx.link&&SKILL[nx.id].acro)}return{mg,E,pf:cl(risk*Math.exp(-(mg-12)/15),0,.6),land}}
const canDo=(g,s)=>s.d<=capOf(g,s.ev);const capOf=(g,ev)=>g[ev]*.62+g.diff*.3+7;
if(typeof module!=='undefined')module.exports={perform,hash,expected};
