/* ===== EVALUATION: how good was the timing, and what does that mean for the skill? No drawing, no input ===== */
const LEVELS={beginner:{n:'Beginner',w:1.65,rate:.9,bal:.6},intermediate:{n:'Intermediate',w:1,rate:1,bal:1},advanced:{n:'Advanced',w:.72,rate:1.06,bal:1.35}};
const GRADES=[['Perfect',1,.058],['Good',.8,.125],['Okay',.55,.2],['Poor',.25,.3]];/* seconds from the ideal moment, before the level and the gymnast widen or narrow them */
/* ability: how well this skill suits her today. Training, tiredness, specialties and difficulty are all inside power() */
function ability(g,ev,s,items,i){const P=.5*g[ev]+.26*g.ex+.24*g.con+(g.pr&&g.pr[ev]||0)-(g.fat||0)*.06;return P-s.d-(items[i].link?3:0)}
const windowOf=(lv,mg,flow)=>LEVELS[lv].w*cl(1+(mg-10)/70,.78,1.28)*cl(.86+flow*.2,.86,1.06);
function gradeOf(err,w){const e=Math.abs(err);for(const[n,q,t]of GRADES)if(e<=t*w)return{n,q,early:err<0};return{n:'Missed',q:0,early:err<0}}
const ROLE={kip:['knees','Bent knees in the kip'],take:['amp','Late or low takeoff'],catch:['arms','Rough catch, bent arms'],twist:['twist','Twist not finished on time'],shape:['core','Loose body position'],hs:['angle','Handstand short of vertical'],board:['knees','Poor board contact'],block:['amp','Weak block, low flight'],hurdle:['amp','Short of speed'],split:['split','Split under 180\u00b0'],spin:['toes','Unsteady turn'],finish:['bal','Wobble to finish the turn'],hands:['arms','Bent arms'],beat:['dance','Dance off the music']};
/* turn a finished skill's inputs into deductions. Graduated: one small slip is a small deduction, never a fall */
function settle(ev,s,i,hits,mg,lv,bal){const ded=[],a=cl(1.05-(mg-8)/70,.6,1.35),put=(k,t,v,j=3)=>{v=quant(v*a);if(v>0&&!ded.some(d=>d.t===t))ded.push({k,t,v,j})};let bad=0,good=0,fall=false;
  for(const h of hits){if(h.q>=1)continue;if(h.role==='land'){if(h.q>=.8)put('hop','Hop on landing',.05,i%2+1);else if(h.q>=.55)put('hop','Hop on landing',.06);else if(h.q>0)put('step','Step on landing',.11);else put('big','Large step on landing',.21);if(h.q<.3)bad+=h.q?.6:1;continue}
    const r=ROLE[h.role]||ROLE.take;if(h.role==='beat'){if(h.q<.5)put('dance',r[1],.045,i%2+1);continue}if(h.q>=.8){if(!good++&&!s.fill)put(r[0],r[1],.05,i%2+1);continue}if(s.fill){put(r[0],r[1],h.q>=.5?0:h.q?.05:.1);continue}put(r[0],r[1],h.q>=.55?.09:h.q?.17:.26);if(h.q<.3)bad+=h.q?.5:1}
  if(!s.fill&&mg<3)ded.push({k:'core',t:'Straining at the edge of her ability',v:mg<-5?.1:.05,j:3});
  if(bal>.8)put('bal','Large balance check',.2);else if(bal>.55)put('bal','Balance check',.1);
  const risky=s.flight||s.salto||s.dis||ev==='v'||s.acro;if(risky&&bad>=(lv==='beginner'?1.7:lv==='advanced'?1.35:1.5)+(mg>14?.2:0))fall=true;if(bal>=1)fall=true;
  const big={};for(const d of ded)d.v=Math.min(d.v,.3);return{ded,fall,back:s.dir==='b'||ev==='u'||s.fam==='yur'||s.fam==='tsuk'}}
