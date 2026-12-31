// Mock draft bots for the draft companion. No page code here: mock drafts run on this, the page only draws them.
// A bot takes the player with the lowest cost. Cost = where it thinks he goes (ADP, moved along his recent trend, plus its own
// noise) minus what it likes (stacks, Wild Card teams, ...), all in picks. Likes grow with the pick number, as ADP gaps do.
const MOCK=(()=>{
// sd: noise around ADP. stack: same-team pull. adv: Wild Card round teams and steady scorers over byes. team: playoff odds.
// few: sticks to 2-3 teams. odd: how often the build isn't the core 2 QB / 3 RB / 5 WR / 2 TE.
const TYPES={
  sharp:{n:'Sharp',sd:.55,stack:.8,adv:.7,team:1,few:.3,odd:.1,d:'Takes what falls, stacks, leans to Wild Card teams'},
  std:{n:'Standard',sd:.9,stack:.45,adv:.15,team:.7,few:0,odd:.15,d:'Near ADP, some stacking'},
  stack:{n:'Stacker',sd:.8,stack:1.7,adv:0,team:.7,few:1.6,odd:.2,d:'Builds around 2 or 3 teams'},
  adv:{n:'Advance rate',sd:.7,stack:.35,adv:2,team:1.2,few:0,odd:.1,d:'Wild Card round players first, avoids byes'},
  adp:{n:'ADP',sd:.3,stack:0,adv:0,team:0,few:0,odd:.05,d:'Next name on the list that fits the roster'},
  auto:{n:'Auto',sd:0,stack:0,adv:0,team:0,few:0,odd:0,d:'DraftKings autodraft: straight down the rankings'},
  clue:{n:'Clueless',sd:1.7,stack:.1,adv:0,team:0,few:0,odd:0,d:'Too many byes, 1 or 3 QBs, one favorite team, or another odd plan'}};
const STRONG={sharp:.34,std:.34,stack:.12,adv:.12,adp:.08};
const QUIRKS=['bye','bye','qb1','qb3','homer','rb'],QN={bye:'loads up on byes',qb1:'only 1 QB',qb3:'3 QBs',homer:'favorite team',rb:'too many RBs'};
const CORE={QB:2,RB:3,WR:5,TE:2},ODD=[{QB:2,RB:4,WR:4,TE:2},{QB:2,RB:3,WR:4,TE:3},{QB:2,RB:2,WR:6,TE:2},{QB:2,RB:4,WR:5,TE:1}],POS=['QB','RB','WR','TE'];
const DEF_SHARP=65;
function rng(a){a>>>=0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const norm=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
function wpick(w,r){let t=0;for(const k in w)t+=w[k];let x=r()*t;for(const k in w){x-=w[k];if(x<=0)return k}return Object.keys(w)[0]}
// Fill the random seats. At the default sharpness a field has 1 or 2 clueless/auto drafters; 100 has none, 0 is all of them.
// noClue: seats that would have been clueless get a normal drafter instead (autos stay).
function field(set,sharp,r,noClue){const open=set.map((t,i)=>TYPES[t]||t==='you'?-1:i).filter(i=>i>=0),out=set.slice(),s=sharp/100;
  const weak=Math.min(open.length,Math.floor(Math.pow(1-s,1.3)*open.length+r()));
  for(let i=open.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[open[i],open[j]]=[open[j],open[i]]}
  const w={...STRONG,sharp:STRONG.sharp*Math.pow(s/.65,2.5)};
  open.forEach((i,k)=>out[i]=k<weak?(r()<.6?(noClue?wpick(w,r):'clue'):'auto'):wpick(w,r));return out}
// Where each player is heading: the last 3 days (70%) and last week (30%) of ADP movement carried 2 more days.
function trendTo(players,hist,strength){const o={},ds=Object.keys(hist||{}).sort(),last=ds[ds.length-1],day=864e5;
  const near=n=>{let b=null;for(const d of ds){const x=Math.abs((new Date(last)-new Date(d))/day-n);if(d!==last&&x<=2&&(!b||x<b[1]))b=[d,x]}return b&&b[0]};
  const a=last&&near(3),b=last&&near(7);
  for(const p of players){const now=last&&hist[last][p.id];let s=0,w=0;
    if(now)for(const [d,k] of [[a,.7],[b,.3]]){const v=d&&hist[d][p.id];if(v){s+=k*Math.log(now/v)/((new Date(last)-new Date(d))/day);w+=k}}
    o[p.id]=p.e*Math.exp(Math.max(-.2,Math.min(.2,w?s/w*2*strength:0)))}
  return o}
// Late ADP bunches up near the last picks because it only counts drafts where the player was taken; use his rank to spread it out.
function price(players,to){const L={};players.slice().sort((a,b)=>to[a.id]-to[b.id]).forEach((p,i)=>L[p.id]=to[p.id]+.5*Math.max(0,i+1-to[p.id]));return L}
function bot(type,seed,env){const r=rng(seed),t=TYPES[type],b={type,t,seed,tgt:{...CORE},quirk:null};
  const f=env.R/12;if(r()<t.odd)b.tgt={...ODD[Math.floor(r()*ODD.length)]};
  if(type==='clue'){b.quirk=QUIRKS[Math.floor(r()*QUIRKS.length)];
    if(b.quirk==='qb1')b.tgt={QB:1,RB:4,WR:5,TE:2};else if(b.quirk==='qb3')b.tgt={QB:3,RB:3,WR:4,TE:2};else if(b.quirk==='rb')b.tgt={QB:2,RB:5,WR:4,TE:1};
    if(b.quirk==='homer'){const ts=Object.keys(env.td||{}).filter(x=>env.td[x].make>.5);b.fav=ts.length?ts[Math.floor(r()*ts.length)]:null}}
  if(f!==1){for(const k of POS)b.tgt[k]=Math.max(1,Math.round(b.tgt[k]*f));let d=env.R-POS.reduce((a,k)=>a+b.tgt[k],0);b.tgt.WR=Math.max(1,b.tgt.WR+d)}
  b.nz={};for(const p of env.players)b.nz[p.id]=norm(r);return b}
// roster: this seat's players so far. n: overall pick number from 1. Returns the player taken.
function choose(b,roster,taken,n,env){const {t}=b,left=env.R-roster.length,cnt={QB:0,RB:0,WR:0,TE:0},my={};let byes=0;
  for(const p of roster){cnt[p.pos]++;my[p.team]=(my[p.team]||0)+1;if((env.td?.[p.team]?.bye||0)>=.5)byes++}
  const nt=Object.keys(my).length;let miss=0;for(const k of POS)miss+=Math.max(0,b.tgt[k]-cnt[k]);
  const u=1+.1*n,prog=roster.length/env.R;let best=null,bc=Infinity,fb=null,fc=Infinity;
  for(const p of env.players){if(taken.has(p.id)||!(p.pos in cnt))continue;
    const L=env.L[p.id];if(L<fc&&cnt[p.pos]<(p.pos==='QB'||p.pos==='TE'?3:99)){fc=L;fb=p}
    if(cnt[p.pos]>=b.tgt[p.pos]&&miss>0)continue;
    if(b.type==='auto'){if(p.e<bc){bc=p.e;best=p}continue}
    if(p.out||(p.bk&&b.type!=='clue'))continue;
    const x=env.td&&env.td[p.team],k=my[p.team]||0;
    let c=L+(env.fit?.[p.id]||0)+b.nz[p.id]*t.sd*(.4+.12*Math.min(L,70));
    if(k){const same=(p.pos==='QB'||p.pos==='TE')&&roster.some(q=>q.team===p.team&&q.pos===p.pos);
      if(same)c+=u*2.5*(t.stack>0?1:0);
      else{let s=t.stack*([0,1,1.15,.8,.1][k]??-1.2);if(s>0&&(p.pos==='QB'?roster.some(q=>q.team===p.team&&q.pos!=='QB'):roster.some(q=>q.team===p.team&&q.pos==='QB')))s*=1.4;c-=u*s}}
    else if(nt>=3)c+=u*t.few*.8*(nt-2);
    if(x){c+=u*t.team*1.5*(1-x.make);if(t.adv)c+=u*t.adv*(.8*(.7-(x.wc||0))-1.5*((p.cfA||1)-1));if(t.adv&&byes>=3&&x.bye>=.5)c+=u*2}
    // spacing: don't finish a position while the rest of the roster is empty
    c+=u*1.6*Math.max(0,(cnt[p.pos]+1)/b.tgt[p.pos]-prog-.55);
    if(b.quirk==='bye'&&x&&x.bye>=.3)c-=u*2.5;else if(b.quirk==='qb3'&&p.pos==='QB')c-=u*1.6;else if(b.quirk==='rb'&&p.pos==='RB')c-=u*1.4;else if(b.quirk==='homer'&&p.team===b.fav)c-=u*3;
    if(c<bc){bc=c;best=p}}
  return best||fb}
const own=(i,T)=>{const k=i%T;return Math.floor(i/T)%2?T-1-k:k};
function draft(types,seed,env){const bots=types.map((t,s)=>bot(t,seed*31+s*7919+1,env)),ros=types.map(()=>[]),taken=new Set(),seq=[],T=types.length;
  for(let i=0;i<T*env.R;i++){const s=own(i,T),p=choose(bots[s],ros[s],taken,i+1,env);if(!p)break;taken.add(p.id);ros[s].push(p);seq.push(p.id)}
  return {seq,ros,bots}}
// Average pick when drafted (how DraftKings counts ADP) and how often each player is drafted, over n all-bot drafts.
function batch(set,sharp,n,seed,env,acc,noClue){acc=acc||{n:0,m:{}};for(let k=0;k<n;k++){const sd=seed+k*104729,d=draft(field(set,sharp,rng(sd),noClue),sd,env);d.seq.forEach((id,i)=>{const x=acc.m[id]=acc.m[id]||[0,0];x[0]++;x[1]+=i+1});acc.n++}return acc}
// Small per-player corrections so a default field of bots lands on the target ADP (stacking and roster rules shift it otherwise).
async function fit(env,rounds=9,n=60,pause){env.fit={};const set=Array(env.T).fill('rand');
  for(let r=0;r<rounds;r++){const a=batch(set,DEF_SHARP,n,1000+r*77777,env);
    for(const p of env.players){const to=env.to[p.id],x=a.m[p.id];if(to>env.T*env.R*.86)continue;const got=x&&x[0]>=n*.1?x[1]/x[0]+(1-x[0]/n)*6:env.T*env.R+4;
      env.fit[p.id]=Math.max(-14,Math.min(14,(env.fit[p.id]||0)+(r<4?.8:.45)*(to-got)))}
    if(pause)await pause()}
  return env}
function makeEnv({players,td,hist,trend=1,T=6,R=12}){const to=trendTo(players,hist,trend);return {players,td,T,R,to,L:price(players,to),fit:{}}}
return {TYPES,QN,DEF_SHARP,rng,field,bot,choose,draft,batch,fit,makeEnv,own}})();
if(typeof module!=='undefined')module.exports=MOCK;
