/* ===== SKILL DATABASE =====
   val = letter value (vault: start value). src N/C as in the rules file; P = PROVISIONAL (not verified, always labelled in the game).
   d = how hard the skill is for a gymnast in this game (0-100, a game number, never used as an NCAA value).
   anim = builds that skill's own keyframes on a sequence q. */
const EVN={v:'Vault',u:'Bars',b:'Beam',f:'Floor'},EVF={v:'Vault',u:'Uneven bars',b:'Balance beam',f:'Floor exercise'};
const DB_=[];const def=(ev,cat,rows)=>rows.forEach(r=>DB_.push({ev,cat,id:r[0],name:r[1],val:r[2],src:r[3],d:r[4],...r[5],anim:r[6]}));
/* ---------- VAULT: [id,name,start value,source,difficulty,flags,anim] ---------- */
def('v','Front handspring',[
 ['v_fhs','Front handspring',8.8,'N',30,{fam:'fhs'},q=>vFront(q,'hs')],
 ['v_fhstuck','Handspring front tuck',9.8,'C',62,{fam:'fhs'},q=>vFront(q,'tuck')],
 ['v_fhspike','Handspring front pike',9.9,'C',68,{fam:'fhs'},q=>vFront(q,'pike')],
 ['v_fhstuckh','Handspring front tuck half',9.9,'C',70,{fam:'fhs'},q=>vFront(q,'tuck',.5)],
 ['v_fhspikeh','Handspring front pike half',10,'C',78,{fam:'fhs'},q=>vFront(q,'pike',.5)],
 ['v_fhslay','Handspring front layout',10,'N',84,{fam:'fhs'},q=>vFront(q,'lay')],
 ['v_fhstuckf','Handspring front tuck full',10,'C',88,{fam:'fhs'},q=>vFront(q,'tuck',1)]]);
def('v','Tsukahara',[
 ['v_tsuktuck','Tsukahara tuck',9.5,'N',50,{fam:'tsuk'},q=>vTsuk(q,'tuck',0)],
 ['v_tsuklay','Tsukahara layout',9.8,'N',62,{fam:'tsuk'},q=>vTsuk(q,'lay',0)],
 ['v_tsuktuckf','Tsukahara tuck full',9.9,'C',70,{fam:'tsuk'},q=>vTsuk(q,'tuck',1)],
 ['v_tsuklayh','Tsukahara layout half',10,'N',78,{fam:'tsuk'},q=>vTsuk(q,'lay',.5)],
 ['v_tsuklayf','Tsukahara layout full',10,'N',83,{fam:'tsuk'},q=>vTsuk(q,'lay',1)]]);
def('v','Yurchenko',[
 ['v_yurlay','Yurchenko layout',9.75,'N',56,{fam:'yur'},q=>vYur(q,'lay',0)],
 ['v_yurtuckf','Yurchenko tuck full',9.9,'C',62,{fam:'yur'},q=>vYur(q,'tuck',1)],
 ['v_yurhalf','Yurchenko layout half',9.95,'N',68,{fam:'yur'},q=>vYur(q,'lay',.5)],
 ['v_yurfull','Yurchenko layout full',9.95,'N',69,{fam:'yur'},q=>vYur(q,'lay',1)],
 ['v_yurtuck15','Yurchenko tuck 1\u00bd',10,'C',78,{fam:'yur'},q=>vYur(q,'tuck',1.5)],
 ['v_yur15','Yurchenko layout 1\u00bd',10,'N',81,{fam:'yur'},q=>vYur(q,'lay',1.5)],
 ['v_yur2','Yurchenko double full',10,'N',92,{fam:'yur'},q=>vYur(q,'lay',2)]]);
def('v','Yurchenko half-on',[
 ['v_yhtuck','Yurchenko half-on, front tuck',9.95,'C',74,{fam:'yurh'},q=>vYurH(q,'tuck',0)],
 ['v_yhtuckh','Yurchenko half-on, front tuck half',10,'C',80,{fam:'yurh'},q=>vYurH(q,'tuck',.5)],
 ['v_yhpike','Yurchenko half-on, front pike',10,'C',82,{fam:'yurh'},q=>vYurH(q,'pike',0)],
 ['v_yhlay','Yurchenko half-on, front layout',10,'C',89,{fam:'yurh'},q=>vYurH(q,'lay',0)]]);
/* ---------- BARS. st: state needed -> state after. L/H bar; 0 hang, s support, h handstand. fc: +1 facing out, -1 facing the low bar ---------- */
def('u','Mounts',[
 ['u_mglide','Glide kip mount','A','P',18,{mount:1,st:['G','Ls'],fill:1},q=>{q.uStart('L');q.uGlide();q.kip('b0')}],
 ['u_mhigh','Jump to high bar, kip','A','P',20,{mount:1,st:['G','Hs'],fill:1},q=>{q.uStart('H');q.uSwingKip()}]]);
def('u','Kips and casts',[
 ['u_kipL','Glide kip','A','P',18,{st:['L0','Ls'],fill:1},q=>{q.uGlide();q.kip('b0')}],
 ['u_kipH','Long hang kip','A','P',22,{st:['H0','Hs'],fill:1},q=>q.uSwingKip()],
 ['u_castL','Cast handstand (low bar)','B','P',34,{st:['Ls','Lh'],fill:1,hs:1},q=>q.uCast('b0')],
 ['u_castH','Cast handstand (high bar)','B','P',34,{st:['Hs','Hh'],fill:1,hs:1},q=>q.uCast('b1')],
 ['u_castLt','Cast handstand half turn (low bar)','B','P',42,{st:['Ls','Lh'],turnF:1,hs:1},q=>{q.uCast('b0');q.pir(180,'b0')}]]);
def('u','Giants and circles',[
 ['u_giant','Back giant','B','P',36,{st:['Hh','Hh'],hs:1},q=>q.giantB()],
 ['u_fgiant','Front giant','B','P',40,{st:['Hh','Hh'],hs:1},q=>q.giantF()],
 ['u_clear','Clear hip to handstand','C','C',52,{st:['*h','*h'],circle:1,hs:1},(q,b)=>q.clear(b)],
 ['u_toe','Toe-on to handstand','C','C',54,{st:['*h','*h'],circle:1,hs:1},(q,b)=>{q.toe(b)}],
 ['u_stalder','Stalder to handstand','D','N',70,{st:['*h','*h'],circle:1,hs:1},(q,b)=>{q.toe(b,1)}]]);
def('u','Pirouettes and hops',[
 ['u_ghalf','Giant half','C','C',52,{st:['Hh','Hh'],turnF:1,la:1,hs:1},q=>{q.giantB();q.pir(180)}],
 ['u_hop','Hop grip change','C','C',50,{st:['Hh','Hh'],la:1,hs:1},q=>{q.giantB();q.uHop(0)}],
 ['u_gfull','Giant full','D','C',69,{st:['Hh','Hh'],la:1,hs:1},q=>{q.giantB();q.pir(360)}],
 ['u_healy','Healy','D','N',72,{st:['Hh','Hh'],la:1,hs:1},q=>{q.giantF();q.pir(360)}],
 ['u_hopfull','Hop full','E','C',84,{st:['Hh','Hh'],la:1,flight:1,rel:1,hs:1},q=>{q.giantB();q.uHop(360)}],
 ['u_g15','Giant 1\u00bd pirouette','E','N',84,{st:['Hh','Hh'],la:1,turnF:1,hs:1},q=>{q.giantB();q.pir(540)}]]);
def('u','Release moves',[
 ['u_tkat','Tkatchev (straddle)','D','C',72,{st:['Hh','H0'],flight:1,rel:1},q=>q.uTkat('str')],
 ['u_jaeger','Jaeger (straddle)','D','C',72,{st:['Hh','H0'],flight:1,rel:1},q=>q.uJaeger('str')],
 ['u_gienger','Gienger','D','C',74,{st:['Hh','H0'],flight:1,rel:1,turnF:1},q=>q.uGienger()],
 ['u_tkatp','Piked Tkatchev','E','C',83,{st:['Hh','H0'],flight:1,rel:1},q=>q.uTkat('pike')],
 ['u_jaegerp','Piked Jaeger','E','C',84,{st:['Hh','H0'],flight:1,rel:1},q=>q.uJaeger('pike')],
 ['u_tkatl','Layout Tkatchev','E','C',92,{st:['Hh','H0'],flight:1,rel:1},q=>q.uTkat('lay')]]);
def('u','Transitions, low to high',[
 ['u_squat','Squat on, jump to high bar','A','P',16,{st:['Ls','H0'],change:1,squat:1,free:1},q=>q.uSquatJump()],
 ['u_shoot','Toe shoot','C','C',50,{st:['Lh','H0'],fc:1,change:1,flight:1},q=>q.uShoot(0)],
 ['u_ray','Stalder shoot (Ray)','C','C',58,{st:['Lh','H0'],fc:1,change:1,flight:1},q=>q.uShoot(1)],
 ['u_maloney','Toe-on Shaposhnikova (Maloney)','D','C',68,{st:['Lh','H0'],fc:-1,change:1,flight:1},q=>q.uShap('toe',0)],
 ['u_shap','Clear hip Shaposhnikova','E','N',82,{st:['Lh','H0'],fc:-1,change:1,flight:1},q=>q.uShap('clear',0)],
 ['u_vanl','Shaposhnikova half (Van Leeuwen)','E','C',84,{st:['Lh','H0'],fc:-1,change:1,flight:1,turnF:1},q=>q.uShap('toe',1)]]);
def('u','Transitions, high to low',[
 ['u_bail','Bail to handstand','D','C',68,{st:['Hx','Lh'],fc:-1,change:1,flight:1,turnF:1,hs:1},(q,b,s)=>q.uBail(s)],
 ['u_pak','Pak salto','D','C',70,{st:['Hx','L0'],fc:-1,change:1,flight:1},(q,b,s)=>q.uPak(s,0)],
 ['u_bhar','Bhardwaj (Pak full)','E','C',88,{st:['Hx','L0'],fc:-1,change:1,flight:1},(q,b,s)=>q.uPak(s,1)]]);
def('u','Dismounts',[
 ['u_dfull','Flyaway full twist','B','P',44,{dis:1,st:['Hh','X'],fc:1},q=>q.uFly('lay',1,1)],
 ['u_ddtuck','Double tuck','C','C',56,{dis:1,st:['Hh','X'],fc:1},q=>q.uFly('tuck',2,0)],
 ['u_ddfull','Flyaway double full','D','N',70,{dis:1,st:['Hh','X'],fc:1},q=>q.uFly('lay',1,2)],
 ['u_dfullin','Full-twisting double tuck','E','C',80,{dis:1,st:['Hh','X'],fc:1},q=>q.uFly('tuck',2,1)],
 ['u_ddlay','Double layout','E','C',82,{dis:1,st:['Hh','X'],fc:1},q=>q.uFly('lay',2,0)]]);
/* ---------- BEAM ---------- */
def('b','Mounts',[
 ['b_mjump','Jump to squat stand','A','P',16,{mount:1},q=>q.bMount('squat')],
 ['b_mpress','Press handstand mount','B','P',44,{mount:1,acro:1,hold:1},q=>q.bMount('press')],
 ['b_mcandle','Candle mount','D','C',70,{mount:1,acro:1,flight:1},q=>q.bMount('candle')]]);
def('b','Acrobatics',[
 ['b_cart','Cartwheel','A','N',24,{acro:1,dir:'f'},q=>q.cart()],
 ['b_bwo','Back walkover','A','N',28,{acro:1,dir:'b'},q=>q.walkB()],
 ['b_fwo','Front walkover','A','N',28,{acro:1,dir:'f'},q=>q.walkF()],
 ['b_bhs','Back handspring step-out','B','C',46,{acro:1,flight:1,dir:'b',bhs:1},q=>q.bhs({step:1,beam:1})],
 ['b_btuck','Back tuck','C','C',60,{acro:1,flight:1,dir:'b'},q=>{q.bDip();q.salto(-1,'tuck',{H:.62,T:.62,dx:.35});q.up(.3)}],
 ['b_bpike','Back pike','C','C',64,{acro:1,flight:1,dir:'b'},q=>{q.bDip();q.salto(-1,'pike',{H:.66,T:.62,dx:.4});q.up(.3)}],
 ['b_loso','Layout step-out','D','C',66,{acro:1,flight:1,dir:'b',asC:1},q=>q.salto(-1,'split',{H:.5,T:.56,dx:.75,step:1})],
 ['b_saer','Side aerial','D','C',68,{acro:1,flight:1,dir:'f'},q=>q.cart({air:1})],
 ['b_faer','Front aerial','D','C',69,{acro:1,flight:1,dir:'f',asC:1},q=>q.walkF({air:1})],
 ['b_blay','Back layout, two feet','E','C',84,{acro:1,flight:1,dir:'b'},q=>{q.bDip();q.salto(-1,'lay',{H:.7,T:.66,dx:.7});q.up(.3)}],
 ['b_ftuck','Front tuck','E','C',84,{acro:1,flight:1,dir:'f'},q=>{q.bDip();q.salto(1,'tuck',{H:.62,T:.6,dx:.7});q.up(.3)}],
 ['b_btfull','Back tuck full','E','C',92,{acro:1,flight:1,dir:'b'},q=>{q.bDip();q.salto(-1,'tuck',{H:.8,T:.68,dx:.4,tw:1});q.up(.3)}]]);
def('b','Leaps and jumps',[
 ['b_tuckj','Tuck jump','A','C',18,{dance:1,g1:1},q=>q.jump('tuck')],
 ['b_wolfj','Wolf jump','A','C',22,{dance:1,g1:1},q=>q.jump('wolf')],
 ['b_split','Split leap','B','C',36,{dance:1,g1:1,s180:1},q=>q.leap(180)],
 ['b_splitj','Split jump','B','C',38,{dance:1,g1:1,s180:1},q=>q.jump('split',{amp:180,H:.46})],
 ['b_strj','Straddle jump','B','C',38,{dance:1,g1:1},q=>q.jump('straddle',{amp:160})],
 ['b_pikej','Pike jump','B','C',36,{dance:1,g1:1},q=>q.jump('pike')],
 ['b_switch','Switch leap','C','C',52,{dance:1,g1:1,s180:1},q=>q.leap(180,{sw:1})],
 ['b_splith','Split jump half','C','C',58,{dance:1,g1:1,s180:1},q=>q.jump('split',{amp:178,H:.5,tw:-180})],
 ['b_ringl','Ring leap','D','N',70,{dance:1,g1:1,s180:1},q=>q.leap(180,{ringF:1})],
 ['b_ringj','Split ring jump','D','C',71,{dance:1,g1:1,s180:1},q=>q.jump('ring',{H:.48})],
 ['b_sheep','Sheep jump','D','C',70,{dance:1,g1:1},q=>q.jump('sheep',{H:.48})],
 ['b_swring','Switch ring leap','E','C',86,{dance:1,g1:1,s180:1},q=>q.leap(180,{sw:1,ring:1})],
 ['b_swhalf','Switch leap half','E','C',84,{dance:1,g1:1,s180:1},q=>q.leap(178,{sw:1,tw:180})],
 ['b_splitf','Split jump full','E','C',87,{dance:1,g1:1,s180:1},q=>q.jump('split',{amp:172,H:.56,tw:-360})]]);
def('b','Turns',[
 ['b_turn1','Full turn','A','C',26,{dance:1,turn:1},q=>q.turn(360)],
 ['b_turnh','Full turn, leg at horizontal','B','C',44,{dance:1,turn:1},q=>q.turn(360,{leg:1})],
 ['b_turn15','One and a half turn','B','C',46,{dance:1,turn:1},q=>q.turn(540)],
 ['b_turn2','Double turn','E','N',82,{dance:1,turn:1},q=>q.turn(720)],
 ['b_wolf2','Double wolf turn','E','N',83,{dance:1,turn:1},q=>q.turn(720,{wolf:1})]]);
def('b','Dismounts',[
 ['b_dlay','Round-off back layout','A','C',36,{dis:1,acro:1,dir:'b'},q=>q.bOff('ro','lay',1,0)],
 ['b_dfull','Round-off back full','B','P',46,{dis:1,acro:1,dir:'b'},q=>q.bOff('ro','lay',1,1)],
 ['b_dffull','Front layout full','C','C',58,{dis:1,acro:1,dir:'f'},q=>q.bOff('fr','lay',1,1)],
 ['b_dgain','Gainer layout full','C','C',58,{dis:1,acro:1,dir:'b'},q=>q.bOff('ga','lay',1,1)],
 ['b_d15','Round-off back 1\u00bd','C','C',57,{dis:1,acro:1,dir:'b'},q=>q.bOff('ro','lay',1,1.5)],
 ['b_d2','Round-off double twist','D','C',70,{dis:1,acro:1,dir:'b'},q=>q.bOff('ro','lay',1,2)],
 ['b_drudi','Rudi (front 1\u00bd)','D','C',71,{dis:1,acro:1,dir:'f'},q=>q.bOff('fr','lay',1,1.5)],
 ['b_d25','Round-off 2\u00bd twist','E','C',84,{dis:1,acro:1,dir:'b'},q=>q.bOff('ro','lay',1,2.5)],
 ['b_ddbl','Round-off double tuck','E','C',82,{dis:1,acro:1,dir:'b'},q=>q.bOff('ro','tuck',2,0)]]);
/* ---------- FLOOR. go: momentum needed (f/b), end: way she faces after ---------- */
def('f','Handsprings',[
 ['f_ro','Round-off','A','P',18,{acro:1,hand:1,dir:'f',go:'f',end:'b'},q=>q.round()],
 ['f_bhs','Back handspring','A','P',22,{acro:1,hand:1,dir:'b',go:'b',end:'b'},q=>q.bhs()],
 ['f_fhs','Front handspring','A','P',22,{acro:1,hand:1,dir:'f',go:'f',end:'f'},q=>q.fhs()]]);
const FS=(dir,sh,o)=>q=>q.salto(dir,sh,{...o,through:1});
def('f','Back tumbling',[
 ['f_btuck','Back tuck','A','P',28,{acro:1,salto:1,dir:'b',go:'b',end:'b'},FS(-1,'tuck',{H:.7})],
 ['f_blay','Back layout','A','C',36,{acro:1,salto:1,dir:'b',go:'b',end:'b'},FS(-1,'lay',{H:.75,T:.7})],
 ['f_bhalf','Back layout half','B','C',42,{acro:1,salto:1,dir:'b',go:'b',end:'f'},FS(-1,'lay',{tw:.5,H:.8,T:.72})],
 ['f_bfull','Back full','B','C',44,{acro:1,salto:1,dir:'b',go:'b',end:'b'},FS(-1,'lay',{tw:1,H:.85,T:.75})],
 ['f_b15','Back 1\u00bd','C','C',54,{acro:1,salto:1,dir:'b',go:'b',end:'f'},FS(-1,'lay',{tw:1.5,H:.92,T:.78})],
 ['f_b2','Double full','C','C',58,{acro:1,salto:1,dir:'b',go:'b',end:'b'},FS(-1,'lay',{tw:2,H:1,T:.84})],
 ['f_b25','Back 2\u00bd','D','C',70,{acro:1,salto:1,dir:'b',go:'b',end:'f'},FS(-1,'lay',{tw:2.5,H:1.08,T:.88})],
 ['f_b3','Triple full','E','C',88,{acro:1,salto:1,dir:'b',go:'b',end:'b'},FS(-1,'lay',{tw:3,H:1.18,T:.92})]]);
def('f','Front tumbling',[
 ['f_ftuck','Front tuck','A','C',32,{acro:1,salto:1,dir:'f',go:'f',end:'f'},FS(1,'tuck',{H:.62,T:.6})],
 ['f_fpike','Front pike','A','N',36,{acro:1,salto:1,dir:'f',go:'f',end:'f'},FS(1,'pike',{H:.68,T:.62})],
 ['f_flay','Front layout','B','C',46,{acro:1,salto:1,dir:'f',go:'f',end:'f'},FS(1,'lay',{H:.74,T:.7})],
 ['f_ffull','Front full','C','C',56,{acro:1,salto:1,dir:'f',go:'f',end:'f'},FS(1,'lay',{tw:1,H:.84,T:.75})],
 ['f_rudi','Rudi (front 1\u00bd)','D','C',69,{acro:1,salto:1,dir:'f',go:'f',end:'b',rudi:1},FS(1,'lay',{tw:1.5,H:.92,T:.8})],
 ['f_f2','Front double full','E','C',86,{acro:1,salto:1,dir:'f',go:'f',end:'f'},FS(1,'lay',{tw:2,H:1.05,T:.86})]]);
def('f','Double saltos',[
 ['f_dtuck','Double tuck','D','C',69,{acro:1,salto:1,dbl:1,dir:'b',go:'b',end:'b'},FS(-1,'tuck',{n:2,H:1.15,T:.62})],
 ['f_dpike','Double pike','D','C',72,{acro:1,salto:1,dbl:1,dir:'b',go:'b',end:'b'},FS(-1,'pike',{n:2,H:1.25,T:.64})],
 ['f_fullin','Full-in (tucked)','E','C',82,{acro:1,salto:1,dbl:1,dir:'b',go:'b',end:'b'},FS(-1,'tuck',{n:2,tw:1,H:1.3,T:.66})],
 ['f_dfront','Double front tuck','E','C',86,{acro:1,salto:1,dbl:1,dir:'f',go:'f',end:'f'},FS(1,'tuck',{n:2,H:1.2,T:.63})],
 ['f_dlay','Double layout','E','C',88,{acro:1,salto:1,dbl:1,dir:'b',go:'b',end:'b'},FS(-1,'lay',{n:2,H:1.4,T:.7})]]);
def('f','Leaps and jumps',[
 ['f_split','Split leap','A','P',24,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(180)],
 ['f_strj','Straddle jump','A','P',26,{dance:1,g1:1},q=>q.jump('straddle',{amp:165})],
 ['f_switch','Switch leap','B','C',38,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(180,{sw:1})],
 ['f_ring','Ring leap','B','C',44,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(180,{ringF:1})],
 ['f_swhalf','Switch leap half','C','C',52,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(180,{sw:1,tw:180})],
 ['f_swring','Switch ring leap','C','C',56,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(180,{sw:1,ring:1})],
 ['f_tour','Tour jet\u00e9 half','C','C',52,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(178,{tw:360})],
 ['f_popa','Straddle jump full (Popa)','C','C',54,{dance:1,g1:1},q=>q.jump('straddle',{amp:165,tw:-360,H:.56})],
 ['f_wolff','Wolf jump full','C','C',50,{dance:1,g1:1},q=>q.jump('wolf',{tw:-360,H:.52})],
 ['f_splitf','Split jump full','C','C',55,{dance:1,g1:1,s180:1},q=>q.jump('split',{amp:176,tw:-360,H:.56})],
 ['f_swfull','Switch leap full','D','C',72,{dance:1,g1:1,s180:1,leap:1},q=>q.leap(178,{sw:1,tw:360})],
 ['f_wolf15','Wolf jump 1\u00bd','D','C',68,{dance:1,g1:1},q=>q.jump('wolf',{tw:-540,H:.6})]]);
def('f','Turns',[
 ['f_turn1','Full turn','A','P',22,{dance:1,turn:1},q=>q.turn(360)],
 ['f_turn2','Double turn','C','N',50,{dance:1,turn:1},q=>q.turn(720)],
 ['f_wolf2','Double wolf turn','D','C',66,{dance:1,turn:1},q=>q.turn(720,{wolf:1})],
 ['f_turn3','Triple turn','D','C',70,{dance:1,turn:1},q=>q.turn(1080)],
 ['f_wolf3','Triple wolf turn','E','C',82,{dance:1,turn:1},q=>q.turn(1080,{wolf:1})]]);
const SKILL=Object.fromEntries(DB_.map(s=>[s.id,s]));
/* text form of a routine: space = separate, > = direct connection, ~ = indirect connection */
function parseR(t){if(!t)return[];const out=[];for(const m of t.matchAll(/([>~ ]?)\s*([a-z_0-9A-Z]+)/g))if(SKILL[m[2]])out.push({id:m[2],link:m[1]==='>'?1:m[1]==='~'?2:0});if(out[0])out[0].link=0;return out}
const textR=a=>a.map((x,i)=>(i?(x.link===1?'>':x.link===2?'~':' '):'')+x.id).join('');
if(typeof module!=='undefined')module.exports={DB_,SKILL,parseR,textR};
