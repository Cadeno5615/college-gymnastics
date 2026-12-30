/* ===== NCAA WOMEN'S GYMNASTICS RULES, 2026-27 (2027 season) =====
   Data only. To change season, copy this file, edit the numbers, and point ACTIVE_RULES at the new one.
   src: N = NCAA 2026-27 Women's Gymnastics Rules Modifications (Sept 2026)
        C = College Gym News code of points reference
        U = USAG Level 10 convention, not independently verified here  -> shown as PROVISIONAL in the game
        G = game rule, not an NCAA rule */
const RULES_2027={
 season:'2027',label:'NCAA 2026-27',
 team:{up:6,count:5,events:['v','u','b','f'],max:200},
 sv:{base:9.2,max:10,ccMax:.2,bonusMax:.6,minDV:.1,minCV:.1,src:'N'},
 dv:{D:.1,E:.2,src:'C'},
 dvExtra:{barRelease:.1,floorLastPass:.1,src:'N'},
 vp:{need:{A:3,B:3,C:2},miss:{A:.1,B:.3,C:.5},src:'C'},
 sr:.2,cc:.1,
 struct:{variety:.1,squat:.1,src:'N'},
 fall:{v:1.0,other:.5,src:{v:'N',other:'U'}},
 finishHold:.05,
 exec:{src:'U',max:{knees:.3,toes:.1,arms:.3,apart:.2,core:.2,head:.1,amp:.2,split:.2,angle:.2,bal:.3,under:.2,hop:.1,step:.2,big:.3}},
 cvBars:{CC:.1,CD:.1,DD:.2,src:'C'},
 cvBeamAcro:{'B+D':.2,'C+C':.2,'BBC':.1,'BCC':.2,'BxD':.2,triple:.1,src:'C'},
 cvBeamDance:{'A+D':.1,'B+C':.1,'B+D':.2,'C+C':.2,turnCA:.1,src:'C'},cvBeamDismount:{v:.1,src:'N'},
 cvFloorDirect:{'B+B':.1,'A+C':.1,'AAC':.1,'B+C':.2,'A+D':.2,'AAD':.2,'C+C':.3,'C+D':.3,src:'C'},
 cvFloorIndirect:{'B+C':.1,'A+D':.1,'AAC':.1,'AAD':.2,'A+E':.2,'C+C':.2,'B+D':.3,'C+D':.3,src:'C'},
 cvFloorDance:{'C+C':.1,'B+D':.1,'C+D':.2,'D+D':.2,mixed:.1,src:'C'},
 nqs:{min:9,homeMax:5,src:'N'},indNqs:{take:6,away:3,src:'N'},averageUntilWeek:6
};
let ACTIVE_RULES=RULES_2027;
if(typeof module!=='undefined')module.exports={RULES_2027};
