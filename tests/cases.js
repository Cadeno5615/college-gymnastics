let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('FAIL',n,x===undefined?'':JSON.stringify(x)))},A=(e,t)=>analyze(e,parseR(t)),eq=(n,a,b)=>T(n+' = '+b,Math.abs(a-b)<1e-9,a);
/* rules */
eq('six up five count drops the low score',eventTotal([9.8,9.9,9.7,9.85,9.95,9.6]).total,49.2);eq('dropped score',eventTotal([9.8,9.9,9.7,9.85,9.95,9.6]).drop,9.6);
eq('perfect event is 50',eventTotal([10,10,10,10,10,10]).total,50);eq('Yurchenko full',A('v','v_yurfull').sv,9.95);eq('Yurchenko 1.5',A('v','v_yur15').sv,10);
eq('no bonus, no credit: base 9.2 less missing parts',A('f','f_ro>f_bhs>f_btuck').sv<9,true);
T('Maloney + Pak earns no connection bonus (2027)',!A('u','u_mglide u_castLt u_maloney>u_pak').cv.length);eq('but both D skills earn difficulty bonus',A('u','u_mglide u_castLt u_maloney>u_pak').D,.2);
eq('D same-bar release earns the extra 0.1',A('u','u_mhigh u_castH u_tkat').D,.2);eq('E+: indirect C + D on floor = 0.3',A('f','f_ro>f_bhs>f_b2>f_bhs>f_dtuck').C,.3);eq('direct C + C = 0.3',A('f','f_ro>f_bhs>f_b15>f_ffull').C,.3);
eq('beam B + C salto: no bonus',A('b','b_bhs>b_btuck').C,0);eq('beam BHS + LOSO: no bonus',A('b','b_bhs>b_loso').C,0);eq('beam BHS + BHS + LOSO: 0.2',A('b','b_bhs>b_bhs>b_loso').C,.2);
T('back tumbling needs a round-off',!A('f','f_dtuck').ok);T('back full cannot punch front',!A('f','f_ro>f_bhs>f_bfull>f_ftuck').ok);T('bars must start with a mount',!A('u','u_giant').ok);
const cap=A('f','f_ro>f_bhs>f_dlay f_wolf3 f_swfull>f_popa f_ro>f_bhs>f_b15>f_ffull f_ro>f_bhs>f_fullin');eq('start value is capped at 10',cap.sv,10);T('bonus is capped at 0.6',cap.bonus===.6,cap.bonus);
eq('team NQS uses lowest five home + all away, drops high and low',teamNQS([197,196,195,198,197.5,199].map(s=>({s,home:true})).concat([196.5,197.25,195.5,196.75,197.75].map(s=>({s,home:false})))),196.781);
eq('individual NQS',indNQS([[9.9,1],[9.8,1],[9.95,1],[9.7,0],[9.85,0],[9.9,0],[9.6,0]].map(x=>({s:x[0],home:!!x[1]}))),r3((9.9+9.9+9.85+9.8+9.7)/5));
{const it=parseR('v_yur15'),j=judge('v',it,{els:[{ded:[{t:'Hop',v:.05,k:'hop',j:1}],fall:false}],gen:[]});eq('two judges are averaged',j.score,9.975);const f=judge('v',it,{els:[{ded:[],fall:true}],gen:[]});eq('vault fall costs 1.0',f.score,9)}
{const it=parseR(BOOK.f[2]),clean={els:it.map(()=>({ded:[],fall:false})),gen:[]},base=judge('f',it,clean),fl={els:it.map((x,i)=>({ded:[],fall:i===it.length-1})),gen:[]},j=judge('f',it,fl);T('a fall also loses that skill\u2019s bonus',j.score<=base.score-.5&&j.sv<=base.sv,[base.score,j.score])}
/* routine books */
for(const e of EVS)for(const t of BOOK[e]){const a=A(e,t);T('legal '+e+' '+t,a.ok,a.errors);T('strong start value '+e+' '+t,e==='v'||a.sv>=9.6,[a.sv,a.sr.filter(x=>!x.ok).map(x=>x.t),a.cc.filter(x=>!x.ok).map(x=>x.t),a.D,a.C,a.mv])}
for(const e of EVS)for(const t of STARTER[e]){const a=A(e,t);T('legal starter '+t,a.ok,a.errors);console.log('starter',e,a.sv)}
/* seasons */
const S=newSave('RUT',7);T('25 colleges',TEAMS.length===25);T('rosters 12-16',Object.values(S.teams).every(t=>t.g.length>=12&&t.g.length<=16));
T('every team competes every week',S.sched.length===12&&S.sched.every(w=>new Set(w.flatMap(m=>m.t)).size===25));{const h={};S.sched.flat().forEach(m=>h[m.host]=(h[m.host]||0)+1);T('home meets shared fairly',Math.max(...Object.values(h))-Math.min(...TEAMS.map(t=>h[t.id]||0))<=2,h);T('duals, tris and quads',new Set(S.sched.flat().map(m=>m.t.length)).size===3)}
const a1=runMeet(S,S.sched[0][0]),a2=runMeet(S,S.sched[0][0]);T('same inputs give the same scores',JSON.stringify(a1)===JSON.stringify(a2));
const t0=Date.now();const all=[],ind=[];let wk=0;while(S.phase!=='off'){const reg=S.phase==='reg';playWeek(S);if(reg&&++wk===12){const r=ranking(S);console.log('NQS',r.slice(0,5).concat(r.slice(-3)).map(x=>x.id+' '+x.val.toFixed(3)).join(', '));console.log('me',r.findIndex(x=>x.id==='RUT')+1,r.find(x=>x.id==='RUT').val);for(const t of TEAMS){all.push(...S.teams[t.id].m.map(x=>x.s));for(const g of S.teams[t.id].g)for(const e of EVS)ind.push(...g.sc[e].map(x=>x[1]))}}}
all.sort((a,b)=>a-b);ind.sort((a,b)=>a-b);const q=(a,p)=>a[Math.floor((a.length-1)*p)];console.log('team scores',[0,.1,.5,.9,1].map(p=>q(all,p)).join(' '),'| routines',[0,.05,.25,.5,.75,.95,1].map(p=>q(ind,p)).join(' '),'tens',ind.filter(x=>x===10).length+'/'+ind.length);
T('a champion is crowned',!!S.champ);T('team scores never pass 200',all.every(x=>x<=200));T('scores have judge steps',ind.every(x=>Math.abs(x*40-Math.round(x*40))<1e-6));T('typical team score is realistic',q(all,.5)>194.5&&q(all,.5)<197.2,q(all,.5));
nextYear(S);T('new season keeps full rosters',Object.values(S.teams).every(t=>t.g.length>=13&&t.g.length<=16));for(let i=0;i<4;i++)playWeek(S);console.log('ms',Date.now()-t0,'save KB',JSON.stringify(S).length>>10);
console.log(`${ok} passed, ${bad} failed`);if(bad)process.exitCode=1;
