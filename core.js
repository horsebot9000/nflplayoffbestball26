// Shared model for the research page and the draft companion: teams, default odds and ADP, season + playoff sim, live odds, nflverse player data.
const DIVS={AFC:{E:['BUF','NE','NYJ','MIA'],N:['PIT','CIN','CLE','BAL'],S:['JAC','HOU','IND','TEN'],W:['DEN','KC','LV','LAC']},NFC:{E:['NYG','WAS','DAL','PHI'],N:['CHI','DET','MIN','GB'],S:['CAR','TB','ATL','NO'],W:['SF','SEA','LAR','ARI']}};
const CONF={};for(const c in DIVS)for(const d in DIVS[c])for(const t of DIVS[c][d])CONF[t]=c;
// Names only. No saved odds or records here on purpose: without live data the pages show blanks, never old numbers.
const TEAMS={BUF:{n:'Bills'},DEN:{n:'Broncos'},JAC:{n:'Jaguars'},PIT:{n:'Steelers'},KC:{n:'Chiefs'},CIN:{n:'Bengals'},NE:{n:'Patriots'},CLE:{n:'Browns'},HOU:{n:'Texans'},LV:{n:'Raiders'},BAL:{n:'Ravens'},NYJ:{n:'Jets'},IND:{n:'Colts'},TEN:{n:'Titans'},LAC:{n:'Chargers'},MIA:{n:'Dolphins'},SF:{n:'49ers'},CHI:{n:'Bears'},NYG:{n:'Giants'},CAR:{n:'Panthers'},DET:{n:'Lions'},MIN:{n:'Vikings'},GB:{n:'Packers'},SEA:{n:'Seahawks'},LAR:{n:'Rams'},TB:{n:'Buccaneers'},WAS:{n:'Commanders'},DAL:{n:'Cowboys'},ATL:{n:'Falcons'},PHI:{n:'Eagles'},NO:{n:'Saints'},ARI:{n:'Cardinals'}};

const ADP_DATE='2027-01-01'; // day of the DK export below; change it with every ADP update
const ADP=[["Jahmyr Gibbs","RB","DET",1.2],["Christian McCaffrey","RB","SF",2.7],["Ja'Marr Chase","WR","CIN",3.7],["Josh Allen","QB","BUF",4.3],["Jaxon Smith-Njigba","WR","SEA",4.4],["Kenneth Walker III","RB","KC",5.9],["James Cook III","RB","BUF",7.6],["Amon-Ra St. Brown","WR","DET",8.2],["Brock Purdy","QB","SF",10.5],["D'Andre Swift","RB","CHI",11.5],["Chuba Hubbard","RB","CAR",11.8],["Tee Higgins","WR","CIN",11.8],["Parker Washington","WR","JAX",13.2],["Joe Burrow","QB","CIN",15.7],["George Kittle","TE","SF",16.0],["Caleb Williams","QB","CHI",17.2],["Justin Jefferson","WR","MIN",17.3],["Bhayshul Tuten","RB","JAX",18.2],["DJ Moore","WR","BUF",20.2],["Tetairoa McMillan","WR","CAR",21.0],["Rome Odunze","WR","CHI",21.2],["Travis Kelce","TE","KC",23.1],["Jameson Williams","WR","DET",23.5],["Trevor Lawrence","QB","JAX",23.9],["Pat Bryant","WR","DEN",24.1],["Luther Burden III","WR","CHI",27.2],["Mike Evans","WR","SF",28.4],["Jonah Coleman","RB","DEN",29.0],["Jared Goff","QB","DET",29.3],["Chase Brown","RB","CIN",30.1],["Khalil Shakir","WR","BUF",30.9],["Patrick Mahomes","QB","KC",31.2],["Colston Loveland","TE","CHI",32.0],["Zach Charbonnet","RB","SEA",32.8],["Sam LaPorta","TE","DET",35.2],["Jakobi Meyers","WR","JAX",36.6],["Dalton Kincaid","TE","BUF",37.6],["Bo Nix","QB","DEN",39.2],["Rashee Rice","WR","KC",40.4],["Malik Nabers","WR","NYG",40.9],["RJ Harvey","RB","DEN",41.7],["Deebo Samuel Sr.","WR","SF",41.9],["Isaiah Likely","TE","NYG",43.6],["Bryce Young","QB","CAR",44.3],["Brenton Strange","TE","JAX",45.9],["T.J. Hockenson","TE","MIN",47.2],["Josh Downs","WR","KC",47.9],["Jalen Coker","WR","CAR",49.0],["Jaylen Waddle","WR","DEN",49.6],["Kyle Monangai","RB","CHI",49.8],["Sam Darnold","QB","SEA",50.8],["Keenan Allen","WR","SF",51.8],["Samaje Perine","RB","CIN",52.8],["Mike Gesicki","TE","CIN",52.9],["Jordan Addison","WR","MIN",55.8],["Blake Corum","RB","LAR",56.6],["AJ Barner","TE","SEA",56.8],["Rhamondre Stevenson","RB","NE",57.2],["Kirk Cousins","QB","MIN",57.8],["Kaelon Black","RB","SF",58.7],["Aaron Jones Sr.","RB","MIN",59.2],["Tommy Tremble","TE","CAR",60.5],["Kalif Raymond","WR","CHI",60.7],["J.K. Dobbins","RB","JAX",61.1],["Cam Skattebo","RB","NYG",61.7],["Emmett Johnson","RB","KC",61.9],["Josh Jacobs","RB","GB",62.1],["Jordan Love","QB","GB",62.1],["Drake Maye","QB","NE",62.5],["Kyren Williams","RB","LAR",63.1],["Christian Watson","WR","GB",63.1],["Matthew Golden","WR","GB",63.4],["Ty Johnson","RB","BUF",63.5],["Jayden Daniels","QB","WAS",63.9],["Puka Nacua","WR","LAR",63.9],["Konata Mumpfield","WR","LAR",64.1],["Brian Thomas Jr.","WR","JAX",64.2],["Evan Engram","TE","DEN",64.2],["Keon Coleman","WR","BUF",64.6],["Harold Fannin Jr.","TE","CLE",65.0],["Drew Allar","QB","PIT",65.0],["Matthew Stafford","QB","LAR",65.0],["De'Zhaun Stribling","WR","SF",65.1],["J.J. McCarthy","QB","NYG",65.2],["Davante Adams","WR","LAR",65.2],["TreVeyon Henderson","RB","NE",65.3],["Emanuel Wilson","RB","SEA",65.4],["Shedeur Sanders","QB","CLE",65.6],["Courtland Sutton","WR","DEN",65.7],["Sione Vaki","RB","DET",65.8],["Jaylen Warren","RB","PIT",65.8],["A.J. Brown","WR","NE",65.9],["Darren Waller","TE","CAR",66.1],["Jameis Winston","QB","NYG",66.1],["Jacory Croskey-Merritt","RB","WAS",66.2],["Cyrus Allen","WR","KC",66.2],["Hunter Henry","TE","NE",66.3],["Xavier Worthy","WR","KC",66.3],["Cooper Kupp","WR","SEA",66.4],["Chris Rodriguez Jr.","RB","JAX",66.4],["Dawson Knox","TE","BUF",66.5],["Isiah Pacheco","RB","DET",66.5],["Roschon Johnson","RB","CHI",66.5],["Mack Hollins","WR","NE",66.6],["Stefon Diggs","WR","WAS",66.6],["Rashid Shaheed","WR","SEA",66.6],["Antonio Williams","WR","WAS",66.7],["Salvon Ahmed","RB","CHI",66.7],["DK Metcalf","WR","PIT",66.7],["Jordan Mason","RB","MIN",66.8],["Isaac TeSlaa","WR","DET",66.9],["Romeo Doubs","WR","NE",66.9],["Brock Wright","TE","DET",67.0],["KC Concepcion Jr.","WR","CLE",67.0],["Quinshon Judkins","RB","CLE",67.1],["Noah Gray","TE","KC",67.1],["Josh Cameron","WR","JAX",67.2],["Sam Roush","TE","CHI",67.2],["Tyrone Tracy Jr.","RB","NYG",67.3],["Tucker Kraft","TE","GB",67.3],["Tyler Higbee","TE","LAR",67.4],["Cedrick Wilson Jr.","WR","DET",67.4],["Malachi Fields","WR","NYG",67.6],["Tommy DeVito","QB","NE",67.6],["Dohnte Meyers","WR","CIN",67.7],["DeMario Douglas","WR","NE",67.7],["Pat Freiermuth","TE","PIT",67.8],["Myles Price","WR","MIN",67.8],["Demarcus Robinson","WR","SF",67.8],["Andrei Iosivas","WR","CIN",67.8],["Zavion Thomas","WR","CHI",67.8],["Denzel Boston","WR","CLE",67.9],["Eli Raridon","TE","NE",67.9],["Troy Franklin","WR","DEN",68.0],["Tyquan Thornton","WR","KC",68.0],["Marvin Mims Jr.","WR","DEN",68.1],["Jonathon Brooks","RB","CAR",68.2],["Ray Davis","RB","BUF",68.2],["Drew Sample","TE","CIN",68.2],["Mac Jones","QB","SF",68.2],["Joshua Palmer","WR","BUF",68.4],["John Metchie III","WR","CAR",68.4],["Jordan Watkins","WR","SF",68.4],["Jack Endries","TE","CIN",68.5],["Germie Bernard","WR","PIT",68.5],["Tyrell Shavers","WR","BUF",68.7],["Luke Farrell","TE","SF",68.7],["Travis Hunter","WR","JAX",68.8],["Adam Trautman","TE","DEN",68.9],["Jaxson Dart","QB","NYG",69.0],["Kyle Juszczyk","RB","SF",69.0],["Nate Boerkircher","TE","JAX",69.1],["Jahdae Walker","WR","CHI",69.5]];
const HFA=1.5,SCALE=7;const CONFOF={};for(const cf in DIVS)for(const d in DIVS[cf])for(const t of DIVS[cf][d])CONFOF[t]=cf;
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function pWin(a,b,home){return 1/(1+Math.exp(-((a-b)+(home?HFA:0))/SCALE))}
function makeModel(teams){ // teams: {code:{w,l,t,make,sb}}
  const T={};for(const c in teams){const x=teams[c],gp=x.w+x.l+(x.t||0),rem=Math.max(0,17-gp);
    T[c]={...x,base:x.w+0.5*(x.t||0)+0.5*rem,sd:Math.sqrt(rem*0.25)+0.35,a:x.make<=0?-99:0,r:0}}
  return T}
function season(T){
  const out={};for(const conf of ['AFC','NFC']){
    const s={};for(const d in DIVS[conf])for(const c of DIVS[conf][d]){const t=T[c];s[c]=t?t.base+t.a+gauss()*t.sd:-999}
    const winners=Object.values(DIVS[conf]).map(d=>d.reduce((b,c)=>s[c]>s[b]?c:b));
    winners.sort((x,y)=>s[y]-s[x]);
    const rest=Object.values(DIVS[conf]).flat().filter(c=>!winners.includes(c)).sort((x,y)=>s[y]-s[x]).slice(0,3);
    out[conf]=winners.concat(rest).filter(c=>s[c]>-500)}
  return out}
function seasonSeeds(T){
  const out={};for(const conf of ['AFC','NFC']){const pool=Object.values(DIVS[conf]).flat().filter(c=>T[c]&&T[c].W),used=new Set(),S=[];
    for(let k=0;k<7;k++){let tot=0;for(const c of pool)if(!used.has(c))tot+=T[c].W[k];if(tot<=0)continue;
      let x=Math.random()*tot,pick=null;for(const c of pool){if(used.has(c))continue;x-=T[c].W[k];if(x<=0){pick=c;break}}
      if(!pick)pick=pool.find(c=>!used.has(c)&&T[c].W[k]>0);used.add(pick);S.push(pick)}
    out[conf]=S}
  return out}
// ---- Regular-season sim: play every remaining game, apply tiebreakers, seed 1-7 ----
// Game odds: Kalshi game market when listed, else the sportsbook spread from the schedule, else team ratings.
let SCHED=null,KGAMES=[],SEEDOU=[],SEASON=null;
const TIX=Object.keys(CONF),TI={};TIX.forEach((c,i)=>TI[c]=i);
const DIVOF={};for(const cf in DIVS)for(const d in DIVS[cf])for(const t of DIVS[cf][d])DIVOF[t]=cf+' '+d;
const MON={JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12'};
function kalshiGameP(g){ // [wk,date,away,home,...] -> {p: P(home wins), src} from Kalshi game markets
  const ev={};for(const m of KGAMES){(ev[m.event]=ev[m.event]||{})[m.team]=m.p}
  for(const e in ev){const x=ev[e];if(x[g[2]]===undefined||x[g[3]]===undefined)continue;
    const mm=e.match(/-(\d\d)([A-Z]{3})(\d\d)/);if(mm){const d=`20${mm[1]}-${MON[mm[2]]}-${mm[3]}`,dt=Math.abs(new Date(d)-new Date(g[1]))/864e5;if(dt>2)continue}
    const s=x[g[2]]+x[g[3]];if(s>0)return x[g[3]]/s}
  return null}
function buildSeason(){
  if(!SCHED)return null;const n=TIX.length,b={w:new Float64Array(n),l:new Float64Array(n),t:new Float64Array(n),dw:new Float64Array(n),dg:new Float64Array(n),cw:new Float64Array(n),cg:new Float64Array(n),h:new Float64Array(n*n),hg:new Float64Array(n*n)},rem=[];
  const add=(B,hi,ai,hw)=>{ // hw: home win share 1, 0 or .5
    B.w[hi]+=hw===1;B.l[hi]+=hw===0;B.t[hi]+=hw===.5;B.w[ai]+=hw===0;B.l[ai]+=hw===1;B.t[ai]+=hw===.5;
    B.h[hi*n+ai]+=hw;B.h[ai*n+hi]+=1-hw;B.hg[hi*n+ai]++;B.hg[ai*n+hi]++};
  for(const g of SCHED.games){const hi=TI[g[3]],ai=TI[g[2]];if(hi===undefined||ai===undefined)continue;
    const sd=DIVOF[g[2]]===DIVOF[g[3]],sc=CONF[g[2]]===CONF[g[3]];
    if(g[4]!==null){const hw=g[5]>g[4]?1:g[5]<g[4]?0:.5;add(b,hi,ai,hw);if(sd){b.dw[hi]+=hw;b.dw[ai]+=1-hw;b.dg[hi]++;b.dg[ai]++}if(sc){b.cw[hi]+=hw;b.cw[ai]+=1-hw;b.cg[hi]++;b.cg[ai]++}}
    else{let p=kalshiGameP(g),src='Kalshi';if(p===null&&g[6]!==null){p=1/(1+Math.exp(-g[6]/6.8));src='Line'}if(p===null)src='Model (no market yet)';rem.push({g,hi,ai,p,src,sd,sc,nt:g[8]})}}
  const S={b,rem,n,add};S.pow=fitPower(S);return S}
function seasonDraw(T,S,acc){
  const {b,rem,n}=S,w=b.w.slice(),l=b.l.slice(),t=b.t,dw=b.dw.slice(),dg=b.dg.slice(),cw=b.cw.slice(),cg=b.cg.slice(),h=b.h.slice(),hg=b.hg.slice(),rnd=new Float64Array(n);
  for(let i=0;i<n;i++)rnd[i]=Math.random();
  for(const x of rem){const H=T[TIX[x.hi]],A=T[TIX[x.ai]];const p=x.p!==null?x.p:pWin(S.pow[x.hi]+H.a,S.pow[x.ai]+A.a,!x.nt);const hw=Math.random()<p?1:0;
    w[x.hi]+=hw;l[x.hi]+=1-hw;w[x.ai]+=1-hw;l[x.ai]+=hw;h[x.hi*n+x.ai]+=hw;h[x.ai*n+x.hi]+=1-hw;hg[x.hi*n+x.ai]++;hg[x.ai*n+x.hi]++;
    if(x.sd){dw[x.hi]+=hw;dw[x.ai]+=1-hw;dg[x.hi]++;dg[x.ai]++}if(x.sc){cw[x.hi]+=hw;cw[x.ai]+=1-hw;cg[x.hi]++;cg[x.ai]++}}
  const wp=i=>(w[i]+.5*t[i])/Math.max(1,w[i]+l[i]+t[i]);
  const cmp=(a,c)=>{const i=TI[a],j=TI[c];let d=wp(j)-wp(i);if(Math.abs(d)>1e-9)return d;
    const g=hg[i*n+j];if(g>0){d=(h[j*n+i]-h[i*n+j]);if(d)return d}
    if(DIVOF[a]===DIVOF[c]){d=dw[j]/Math.max(1,dg[j])-dw[i]/Math.max(1,dg[i]);if(Math.abs(d)>1e-9)return d}
    d=cw[j]/Math.max(1,cg[j])-cw[i]/Math.max(1,cg[i]);if(Math.abs(d)>1e-9)return d;return rnd[j]-rnd[i]};
  if(acc)for(let i=0;i<n;i++)acc[TIX[i]].wins+=w[i]+.5*t[i];
  const out={};for(const cf of ['AFC','NFC']){
    const winners=Object.values(DIVS[cf]).map(d=>d.slice().sort(cmp)[0]).sort(cmp);
    const rest=Object.values(DIVS[cf]).flat().filter(c=>!winners.includes(c)).sort(cmp);out[cf]=winners.concat(rest.slice(0,3));out['_'+cf]=winners.concat(rest)}
  return out}
// Seeds the market has settled (or prices at 99%+) are fixed: Kalshi knows the real tiebreakers, the sim only goes as far as conference record.
// L[cf][k] = team locked at seed k+1. Division winners fill open seeds 1-4, the best remaining teams fill open seeds 5-7.
function seedLocks(teams){const L={AFC:Array(7).fill(null),NFC:Array(7).fill(null)};let n=0;
  for(const c in teams){const sd=teams[c].seed;if(!CONF[c]||!sd)continue;sd.forEach((v,k)=>{if(v>=.99&&!L[CONF[c]][k]){L[CONF[c]][k]=c;n++}})}
  return n?L:null}
function lockSeeds(field,L){if(!L)return field;const out={};
  for(const cf of ['AFC','NFC']){const lk=L[cf],full=field['_'+cf]||field[cf];if(!lk.some(Boolean)){out[cf]=field[cf];continue}
    const res=lk.slice(),fixed=new Set(lk.filter(Boolean)),divDone=new Set(lk.slice(0,4).filter(Boolean).map(t=>DIVOF[t])),wins=[];
    for(const t of full){const d=DIVOF[t];if(fixed.has(t)||divDone.has(d))continue;divDone.add(d);wins.push(t)}   // best team left in each open division
    for(let k=0;k<4;k++)if(!res[k])res[k]=wins.shift()||null;
    const used=new Set(res.filter(Boolean)),wc=full.filter(t=>!used.has(t));
    for(let k=4;k<7;k++)if(!res[k])res[k]=wc.shift()||null;
    out[cf]=res.filter(Boolean)}
  return out}
function fitPower(S){ // points-scale power ratings from priced games (Kalshi or spread), shrunk toward a record-based prior
  const n=TIX.length,rec=recordsFromSched(),m=TIX.map(c=>{const x=rec[c],g=x.w+x.l+x.t;return g?((x.w+.5*x.t)/g-.5)*16:0}),r=m.slice(),obs=[];
  for(const x of S.rem)if(x.p!==null){const q=Math.min(.97,Math.max(.03,x.p));obs.push([x.hi,x.ai,6.8*Math.log(q/(1-q))-(x.nt?0:HFA)])}
  for(let it=0;it<100;it++)for(let i=0;i<n;i++){let num=1.5*m[i],den=1.5;for(const [h,a,d] of obs){if(h===i){num+=d+r[a];den++}else if(a===i){num+=r[h]-d;den++}}r[i]=num/den}
  return r}
function recordsFromSched(){if(!SCHED)return null;const r={};for(const c of TIX)r[c]={w:0,l:0,t:0};
  for(const g of SCHED.games){if(g[4]===null||!r[g[2]]||!r[g[3]])continue;const hw=g[5]>g[4]?1:g[5]<g[4]?0:.5;
    if(hw===.5){r[g[2]].t++;r[g[3]].t++}else{r[g[3]][hw?'w':'l']++;r[g[2]][hw?'l':'w']++}}
  return r}
function seedOuTargets(){ // KXNFLSEEDOU-27-<TEAM><k>: P(seed k or better)
  const o={};for(const m of SEEDOU){const mm=(m.ticker||'').match(/-([A-Z]+?)(\d)$/);if(!mm)continue;let c=ALIAS[mm[1]]||mm[1];if(!CONF[c])continue;(o[c]=o[c]||[]).push([+mm[2],m.p])}
  return o}
async function getData(f){for(const u of [f,'data/'+f]){try{const r=await fetch(u+'?t='+Date.now(),{cache:'no-store'});if(r.ok)return await r.json()}catch(e){}}throw new Error(f+' not found')}
function game(T,h,a,neutral){return Math.random()<pWin(T[h].r,T[a].r,!neutral)?h:a}
function playoffs(T,field,acc){
  const champ={};
  for(const conf of ['AFC','NFC']){const S=field[conf];if(acc._br){const k=S.join(',');acc._br[conf][k]=(acc._br[conf][k]||0)+1}
    S.forEach((c,i)=>{const A=acc[c];A.make++;A.seed[i]++;if(i===0)A.bye++;else{A.wc++;A.g++}});
    let alive=[S[0]];
    for(const [h,a] of [[1,6],[2,5],[3,4]]){const w=game(T,S[h],S[a]);alive.push(w);if(acc._wc){const k=S[h]+'|'+S[a];acc._wc[k]=(acc._wc[k]||0)+1}}
    alive.sort((x,y)=>S.indexOf(x)-S.indexOf(y));
    alive.forEach(c=>{acc[c].div++;acc[c].g++});
    if(acc._dv)for(const [x,y] of [[alive[0],alive[3]],[alive[1],alive[2]]]){const k=x+'|'+y;acc._dv[k]=(acc._dv[k]||0)+1}
    const w1=game(T,alive[0],alive[3]),w2=game(T,alive[1],alive[2]);
    const cf=[w1,w2].sort((x,y)=>S.indexOf(x)-S.indexOf(y));
    cf.forEach(c=>{acc[c].conf++;acc[c].g++});
    champ[conf]=game(T,cf[0],cf[1]);acc[champ[conf]].sb++;acc[champ[conf]].g++}
  const w=game(T,champ.AFC,champ.NFC,true);acc[w].win++;
  return champ.AFC+'-'+champ.NFC}
function blank(T){const a={};for(const c in T)a[c]={wins:0,make:0,bye:0,wc:0,div:0,conf:0,sb:0,win:0,g:0,seed:[0,0,0,0,0,0,0]};return a}
const clampP=p=>Math.min(.995,Math.max(.003,p)),logit=p=>Math.log(p/(1-p));
function run(teams,{iters=14,calN=3000,N=20000,onProgress}={}){
  const T=makeModel(teams);SEASON=buildSeason();
  if(SEASON)for(const c in T)T[c].a=0;
  const seedMode=!SEASON&&Object.values(teams).some(x=>x.seed&&x.seed.some(v=>v>0));
  const OU=SEASON?seedOuTargets():{};
  if(seedMode)for(const c in T){const sd=teams[c].seed||[0,0,0,0,0,0,0];T[c].W=sd.map(v=>Math.max(0,v||0));T[c].W0=T[c].W.slice()}
  const LOCK=SEASON?seedLocks(teams):null;
  const draw=acc=>SEASON?lockSeeds(seasonDraw(T,SEASON,acc),LOCK):seedMode?seasonSeeds(T):season(T);
  const confTot={AFC:0,NFC:0};for(const c in teams){const x=teams[c];if(x.conf>0&&CONFOF[c])confTot[CONFOF[c]]+=x.conf}
  const sbTot=Object.values(teams).reduce((s,x)=>s+(x.make>0?x.sb:0),0);
  for(let it=0;it<iters;it++){
    const acc=blank(T);for(let k=0;k<calN;k++)playoffs(T,draw(acc),acc);
    for(const c in T){const t=T[c];if(t.make<=0)continue;
      if(seedMode){for(let k=0;k<7;k++){const tg=t.W0?t.W0[k]:(t.W0=t.W.slice())[k];if(tg<=0)continue;const sm=Math.max(.5,acc[c].seed[k])/calN;t.W[k]*=Math.pow(tg/sm,0.8)}}
      else if(SEASON){const er=[],mid=v=>v>0.03&&v<0.97;if(mid(t.make))er.push(logit(clampP(t.make))-logit(clampP(acc[c].make/calN)));
        if(t.seed&&mid(t.seed[0]))er.push(logit(clampP(t.seed[0]))-logit(clampP(acc[c].seed[0]/calN)));
        for(const [k,pv] of OU[c]||[]){if(!mid(pv))continue;const sm=acc[c].seed.slice(0,k).reduce((x,y)=>x+y,0)/calN;er.push(logit(clampP(pv))-logit(clampP(sm)))}
        if(er.length)t.a=Math.max(-8,Math.min(8,t.a+Math.max(-3,Math.min(3,2.5*er.reduce((x,y)=>x+y,0)/er.length))))}
      else{const sm=clampP(acc[c].make/calN);t.a+=Math.max(-2,Math.min(2,0.9*(logit(clampP(t.make))-logit(sm))))}
      const tgt=Math.max(.0015,t.sb/sbTot),sw=Math.max(.5,acc[c].win)/calN;let e=Math.log(tgt/sw);
      if(t.conf>0&&confTot[CONFOF[c]]>0.5){const tc=Math.max(.002,t.conf/confTot[CONFOF[c]]),sc=Math.max(.5,acc[c].sb)/calN;e=0.5*e+0.5*Math.log(tc/sc)}
      {const pr=[e];if(t.cg>0.005)pr.push(Math.log(Math.max(.002,t.cg)/(Math.max(.5,acc[c].conf)/calN)));if(t.div>0.005)pr.push(0.5*Math.log(Math.max(.002,t.div)/(Math.max(.5,acc[c].div)/calN)));e=pr.reduce((x,y)=>x+y,0)/pr.length}
      t.r=Math.max(-9,Math.min(9,t.r+2.2*e))}
    onProgress&&onProgress((it+1)/(iters+1))}
  const acc=blank(T),mu={};acc._wc={};acc._br={AFC:{},NFC:{}};acc._dv={};
  for(let k=0;k<N;k++){const m=playoffs(T,draw(acc),acc);mu[m]=(mu[m]||0)+1}
  // Wild Card opponents: wcOpp[team][opp] = chance they meet in the Wild Card round; wcWin[team] = chance to win that game when playing in it
  const wcOpp={},wcWin={};for(const c in T){wcOpp[c]={};wcWin[c]=0}
  for(const k in acc._wc){const [h,a]=k.split('|'),pr=acc._wc[k]/N,ph=pWin(T[h].r,T[a].r,true);wcOpp[h][a]=pr;wcOpp[a][h]=pr;wcWin[h]+=pr*ph;wcWin[a]+=pr*(1-ph)}
  const res={};for(const c in T){const a=acc[c];res[c]={a:T[c].a||0,rs:SEASON?SEASON.pow[TI[c]]:0,wins:a.wins/N,make:a.make/N,bye:a.bye/N,wc:a.wc/N,div:a.div/N,conf:a.conf/N,sb:a.sb/N,win:a.win/N,eg:a.g/N,seed:a.seed.map(x=>x/N),r:T[c].r,wcOpp:wcOpp[c],wcWin:a.wc?wcWin[c]/(a.wc/N):0}}
  const matchups=Object.entries(mu).map(([k,v])=>[k,v/N]).sort((x,y)=>y[1]-x[1]);
  // most likely seedings per conference, and Divisional-round meetings (after reseeding)
  const brackets={};for(const cf of ['AFC','NFC'])brackets[cf]=Object.entries(acc._br[cf]).map(([k,v])=>[k.split(','),v/N]).sort((x,y)=>y[1]-x[1]).slice(0,4);
  const divOpp={};for(const c in T)divOpp[c]={};for(const k in acc._dv){const [a,b]=k.split('|'),pr=acc._dv[k]/N;divOpp[a][b]=(divOpp[a][b]||0)+pr;divOpp[b][a]=(divOpp[b][a]||0)+pr}
  return {res,matchups,N,seedMode,brackets,divOpp,wcOpp}}


const $=id=>document.getElementById(id);
// The three page buttons at the top right. Every page draws them from here, so they always look the same: <div data-site></div> + siteNav('draft'|'mock'|'research').
const SITE=[['draft','draft.html','Draft Companion'],['mock','draft.html#mock','Mock Draft'],['research','./','Research Station']];
function siteNav(on){const el=document.querySelector('[data-site]');if(!el)return;
  if(!$('sitecss')){const st=document.createElement('style');st.id='sitecss';st.textContent=`.sitenav{display:flex;gap:6px;flex:none}.sitenav a{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;height:34px;padding:0 12px;border:1px solid #53d337;border-radius:4px;background:#000;color:#53d337;font:700 14px/1 Calibri,Carlito,"Segoe UI",Arial,sans-serif;text-decoration:none;text-transform:none;white-space:nowrap}.sitenav a:hover{background:#16320f}.sitenav a[aria-current]{background:#53d337;color:#000}
@media(max-width:600px){.sitenav{flex:1 0 100%;gap:5px}.sitenav a{flex:1;height:38px;padding:0 4px;font-size:13px}}`;document.head.append(st)}
  el.className='sitenav';el.innerHTML=SITE.map(([k,h,l])=>`<a href="${h}" data-nav="${k}"${k===on?' aria-current="page"':''}>${l}</a>`).join('')}
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const pct=(x,d=0)=>x<0.0005?'–':x<0.01&&d===0?'<1%':(x*100).toFixed(d)+'%';
const heat=x=>`background:rgba(var(--heat),${(x*0.55).toFixed(3)})`;
const ALIAS={JAX:'JAC',LA:'LAR',WSH:'WAS',LVR:'LV'};
function fromLive(d){KGAMES=d.games||[];SEEDOU=d.seedou||[];const rec=recordsFromSched()||{};const src=d.teams||{},sum={AFC:[0,0,0,0,0,0,0],NFC:[0,0,0,0,0,0,0]},T={};
  for(const c in CONF){const x=src[c]||{};const sd=[0,1,2,3,4,5,6].map(k=>Math.max(0,+((x.seed||[])[k])||0));sd.forEach((v,k)=>sum[CONF[c]][k]+=v);T[c]={...TEAMS[c],w:0,l:0,t:0,...(rec[c]||{}),div:+x.div||0,cg:+x.cg||0,sb:+x.sb||0,conf:+x.conf||0,make:+x.make||0,seed:sd}}
  const haveSeeds=Object.values(sum).every(a=>a.every(v=>v>0.3));
  if(haveSeeds){for(let it=0;it<30;it++){const col={AFC:[0,0,0,0,0,0,0],NFC:[0,0,0,0,0,0,0]};for(const c in T)T[c].seed.forEach((v,k)=>col[CONF[c]][k]+=v);
    for(const c in T){const t=T[c];t.seed=t.seed.map((v,k)=>col[CONF[c]][k]>0?v/col[CONF[c]][k]:0);const rs=t.seed.reduce((a,b)=>a+b,0);if(t.make>0&&rs>0&&it<29)t.seed=t.seed.map(v=>v*Math.min(1,t.make)/rs)}}}
  for(const c in T){const t=T[c];if(haveSeeds)t.make=Math.min(1,t.seed.reduce((a,b)=>a+b,0));else delete t.seed}
  return T}
// Live relay: a Google Apps Script web app that fetches Kalshi server side (Kalshi refuses calls from web pages).
// Paste the web app's /exec URL here, or open the page with ?relay=<url> to try one out.
const RELAY_URL='https://script.google.com/macros/s/AKfycbxxxhv4smUW4HNPakfgIkW_QxZdgyFQITz8l95uRC0y7XUM_OvvDtIoCAQ08BpZb3uy/exec';
// ?relay= applies to that page load only. Earlier versions saved it in the browser, which could pin an old address.
try{localStorage.removeItem('oddsRelay')}catch(e){}
const relayUrl=new URLSearchParams(location.search).get('relay')||RELAY_URL;
async function getJSON(u){const r=await fetch(u,{cache:'no-store'});const d=await r.json().catch(()=>({error:'not JSON (HTTP '+r.status+')'}));
  if(!r.ok||d.error)throw new Error(d.error||('HTTP '+r.status));return d}
async function getOddsFile(){try{return await getJSON('odds.json?t='+Date.now())}catch(e){return getJSON('data/odds.json?t='+Date.now()).catch(()=>{throw e})}}
async function getOdds(){
  let why='';
  if(relayUrl){try{const d=await getJSON(relayUrl);d.via='relay';
    FR.fileAt=null;if(Object.values(d.teams||{}).some(x=>x.div==null||x.cg==null))try{const f=await getOddsFile();if(!(Date.now()-new Date(f.updated)<ODDS_MAX))throw 0;FR.fileAt=new Date(f.updated);for(const c in f.teams||{}){const x=d.teams[c]=d.teams[c]||{};for(const k of ['div','cg'])if(x[k]==null)x[k]=f.teams[c][k]}if(!d.games)d.games=f.games;if(!d.seedou)d.seedou=f.seedou}catch(e){}
    return d}catch(e){why='live relay: '+(e.message||e)}}
  try{const d=await getOddsFile();d.via='file';d.why=why;return d}
  catch(e){throw new Error((why?why+'; ':'')+'odds.json: '+e.message)}}
// ---- Freshness: old data is labeled with its age or not used at all ----
const ODDS_MAX=6*36e5,ODDS_WARN=30*6e4,DATA_WARN=12*36e5; // odds past 6 hours are dropped; past 30 minutes they get a warning
const FR={oddsAt:null,via:'',fileAt:null,players:null,inj:null,plErr:'',sched:null,schedErr:'',newAdp:'',adp:ADP_DATE};
const etDay=d=>d.toLocaleDateString('en-CA',{timeZone:'America/New_York'});
const ageOf=d=>d?Date.now()-d:Infinity;
const fmtAt=d=>!d?'unknown':d.toLocaleString([],{...(d.toDateString()===new Date().toDateString()?{}:{month:'short',day:'numeric'}),hour:'numeric',minute:'2-digit'});
const asDate=u=>{const d=u?new Date(u):null;return d&&!isNaN(d)?d:null};
const oddsOK=()=>ageOf(FR.oddsAt)<ODDS_MAX;
// Pull odds. Returns the new team odds, or null when nothing newer and usable came back.
async function pullOdds(){
  try{const d=await getOdds(),at=asDate(d.updated),n=Object.values(d.teams||{}).filter(x=>x.make!=null&&x.sb!=null).length;
    if(!at||n<30)throw new Error('incomplete odds');
    if(ageOf(at)>=ODDS_MAX||(FR.oddsAt&&at<FR.oddsAt))return null;
    FR.oddsAt=at;FR.via=d.via;return fromLive(d)}
  catch(e){console.warn('odds',e);return null}}
async function pullPlayers(){
  try{const d=await getData('players.json'),at=asDate(d.updated);if(PD.ready&&(!at||(FR.players&&at<=FR.players)))return false;
    PD.byId=d.players;PD.idx={};PD.ini={};PD.lastWeek=d.last_week;
    for(const id in PD.byId){const x=PD.byId[id];x.pr=projOf(x);const k=nkey(x.n);(PD.idx[k]=PD.idx[k]||[]).push(id);
      const w=k.split(' ');if(w.length>1){const ik=x.pos+'|'+w[0][0]+'|'+w.slice(1).join(' ');(PD.ini[ik]=PD.ini[ik]||[]).push(id)}}
    FR.players=at;FR.inj=asDate(d.inj_updated);FR.plErr='';PD.ready=true;return true}
  catch(e){if(!PD.ready)FR.plErr=e.message;return false}}
async function pullSched(){
  try{const d=await getData('schedule.json'),at=asDate(d.updated);if(SCHED&&(!at||(FR.sched&&at<=FR.sched)))return false;
    SCHED=d;FR.sched=at;FR.schedErr='';return true}
  catch(e){if(!SCHED)FR.schedErr=e.message;return false}}
// An open tab or the browser cache can hold an older ADP list than the site has.
async function checkAdp(){const src=document.querySelector('script[src^="core.js"]').getAttribute('src');
  try{const t=await(await fetch(src,{cache:'reload'})).text(),m=t.match(/^const ADP_DATE='([\d-]+)'/m);if(m&&m[1]>ADP_DATE)FR.newAdp=m[1]}catch(e){}}
function freshIssues(){const o=[],h=d=>{const x=ageOf(d)/36e5;return x<1?Math.round(x*60)+' min':x<48?Math.round(x)+' hr':Math.round(x/24)+' days'};
  if(!oddsOK())o.push(FR.oddsAt?`Odds from ${fmtAt(FR.oddsAt)} are too old to use. Team odds are off until new ones load.`:'No current odds. Team odds are off until they load.');
  else if(ageOf(FR.oddsAt)>ODDS_WARN)o.push(`Odds are ${h(FR.oddsAt)} old`);
  if(FR.plErr)o.push('Player data didn\'t load: no injuries, stats or team changes');
  else if(PD.ready){if(ageOf(FR.inj)>DATA_WARN)o.push(`Injuries last updated ${fmtAt(FR.inj)}`);
    if(ageOf(FR.players)>DATA_WARN)o.push(`Player stats last updated ${fmtAt(FR.players)}`)}
  if(FR.schedErr)o.push('Schedule didn\'t load: no records or results');
  else if(SCHED){const td=etDay(new Date()),miss=SCHED.games.filter(g=>g[4]===null&&g[1]<td).length;
    if(miss)o.push(`${miss} final score${miss>1?'s':''} missing, so records and odds are behind`);
    else if(ageOf(FR.sched)>DATA_WARN)o.push(`Schedule last updated ${fmtAt(FR.sched)}`);
    if(PD.ready){const wk=Math.max(0,...SCHED.games.filter(g=>g[4]!==null&&g[1]<td).map(g=>g[0]));if(wk>PD.lastWeek)o.push(`Week ${wk} player stats aren't in yet`)}}
  if(!FR.newAdp&&(new Date(etDay(new Date()))-new Date(FR.adp))/864e5>=2)o.push(`ADP is from ${dayStr(FR.adp)}`);
  return o}
function showFresh(){
  const L=$('live');L.textContent=(oddsOK()?`Kalshi ${ageOf(FR.oddsAt)<=ODDS_WARN&&FR.via==='relay'?'live · ':'· '}${fmtAt(FR.oddsAt)}`:'Kalshi · no current odds')+(PD.ready?` | Injuries · ${fmtAt(FR.inj)}`:'')+` | ADP · ${dayStr(FR.adp)}`;
  let b=$('fresh');if(!b){b=document.createElement('div');b.id='fresh';b.setAttribute('role','status');b.style.cssText='flex:1 0 100%;background:#f5c542;color:#111;font-size:13px;font-weight:700;padding:4px 12px;border-radius:3px';document.querySelector('header.top').append(b)}
  const x=freshIssues(),html=(FR.newAdp?`New ADP is out (${dayStr(FR.newAdp)}). <button id="freshgo" style="min-height:0;padding:1px 10px;font-size:13px;background:#111;color:#fff;border:0">Reload</button> `:'')+x.map(esc).join(' · ');
  if(b.dataset.h!==html){b.dataset.h=html;b.innerHTML=html;b.hidden=!html;b.style.display=html?'':'none';const g=$('freshgo');if(g)g.onclick=()=>location.reload();dispatchEvent(new Event('resize'))}}
// Keep both pages current: odds every 5 min, player data and schedule every 30, and right away when the tab is reopened.
function keepFresh(odds,data){let last=Date.now();
  setInterval(odds,5*6e4);setInterval(data,30*6e4);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>6e4){last=Date.now();odds();data()}})}
// ---- nflverse player data: current teams, game logs, projections ----
const PD={ready:false,byId:{},idx:{},ini:{},updated:null,lastWeek:0};
const SCORING={passYd:.04,passTd:4,int:-1,pass300:3,rushYd:.1,rushTd:6,rush100:3,rec:1,recYd:.1,recTd:6,rec100:3,fl:-1,two:2}; // DK playoff best ball rules (08/13/2026): +3 for 100+ rushing yards
const STATUS={RES:'IR/reserve',CUT:'released'};
function nkey(n){return n.toLowerCase().replace(/[.'’]/g,'').replace(/-/g,' ').split(/\s+/).filter(w=>w&&!['jr','sr','ii','iii','iv','v'].includes(w)).join(' ')}
function dkPts(l){const S=SCORING;return l[5]*S.passYd+l[6]*S.passTd+l[7]*S.int+(l[5]>=300?S.pass300:0)+l[9]*S.rushYd+l[10]*S.rushTd+(l[9]>=100?S.rush100:0)
  +l[12]*S.rec+l[13]*S.recYd+l[14]*S.recTd+(l[13]>=100?S.rec100:0)+l[15]*S.fl+(l[16]||0)*S.two}
function quant(a,q){if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),i=(s.length-1)*q,lo=Math.floor(i);return s[lo]+(s[Math.ceil(i)]-s[lo])*(i-lo)}
function projOf(p){ // In-house estimate: recency-weighted DK points per game (each older game counts 15% less), floor/ceiling = 20th/85th percentile
  const g=p.logs.filter(l=>l[4]+l[8]+l[11]+l[12]>0).map(dkPts);if(!g.length)return {pg:0,fl:0,cl:0,gp:0,avg:0};
  let w=0,s=0;g.slice().reverse().forEach((x,i)=>{const k=Math.pow(.85,i);w+=k;s+=k*x});
  return {pg:s/w,fl:quant(g,.2),cl:quant(g,.85),gp:g.length,avg:g.reduce((a,b)=>a+b,0)/g.length}}
function matchPlayer(name,pos){const k=nkey(name);let c=(PD.idx[k]||[]);const byPos=c.filter(id=>PD.byId[id].pos===pos);if(byPos.length)c=byPos;
  if(c.length===1)return c[0];
  if(!c.length){const w=k.split(' '),ik=pos+'|'+w[0][0]+'|'+w.slice(1).join(' ');c=(PD.ini[ik]||[]);if(c.length===1)return c[0]}
  if(c.length>1)return c.slice().sort((a,b)=>PD.byId[b].logs.length-PD.byId[a].logs.length)[0];return null}
// ---- player tags and card, shared by both pages ----
const INJ={Q:'Questionable',D:'Doubtful',O:'Out',IR:'Injured reserve',PUP:'PUP list',SUS:'Suspended'};
// Reserve/IR counts as out for the playoffs only when ESPN's expected return is after the Super Bowl, or there is no return date.
const SB_DATE='2027-02-14'; // Super Bowl LXI; update each season
const onIR=x=>!!x&&(x.status==='RES'||(x.inj&&x.inj.s==='IR'));
const mayReturn=x=>onIR(x)&&!!(x.inj&&x.inj.ret)&&x.inj.ret<SB_DATE;
const isOut=x=>!!x&&(x.status==='CUT'||(onIR(x)&&!mayReturn(x)));
function playerTags(x){if(!x)return '';const t=[];
  if(STATUS[x.status])t.push(`<span class="tag st">${x.status==='RES'&&mayReturn(x)?'IR, may return':STATUS[x.status]}</span>`);
  const i=x.inj;if(i&&i.s&&!(i.s==='IR'&&x.status==='RES'))t.push(`<span class="tag inj i${esc(i.s)}" title="${esc([INJ[i.s]||i.s,i.what,i.prac].filter(Boolean).join(' · '))}">${esc(i.s)}${i.old&&i.date?' '+dayStr(i.date):''}</span>`);
  if(x.off)t.push(`<span class="tag st">off roster since wk ${esc(x.off)}</span>`);
  return t.join('')}
const dayStr=d=>new Date(d+'T12:00:00').toLocaleDateString([],{month:'short',day:'numeric'});
function injHTML(x){const i=x&&x.inj;if(!i)return '';
  const head=[i.s?`<b class="i${esc(i.s)}">${esc(INJ[i.s]||i.s)}</b>`:'',i.what?esc(i.what):'',i.prac?esc(i.prac):'',i.wk?`week ${i.wk} report`:''].filter(Boolean).join(' · ');
  return `<div class="injbox">${head}${i.ret?` · est. return ${esc(i.ret)}`:''}${i.note?`<p>${esc(i.note)}</p>`:''}${i.date?`<span class="sub">Updated ${dayStr(i.date)}${i.old?', before the last game':''}</span>`:''}</div>`}
function roundsHTML(r){if(!r)return '';
  return `<div class="rounds">${[['Bye',r.bye],['Wild Card',r.wc],['Divisional',r.div],['Conf Champ',r.conf],['Super Bowl',r.sb]].map(([h,v])=>`<span><b>${pct(v||0)}</b>${h}</span>`).join('')}</div>`}
function cardHTML(id,TR,teamBtn){const x=PD.byId[id];if(!x)return '';const pr=x.pr,sbp=TR?TR.sb:null,up=TR?pr.cl*(TR.wc+TR.div+TR.conf+2*TR.sb):0,out=isOut(x);
  const f1=v=>v.toFixed(1),logs=x.logs.slice().reverse(),isQB=x.pos==='QB';
  const head=isQB?['Wk','Opp','DK','xFP','Cmp/<wbr>Att','Pass yd','TD','INT','Car','Rush yd','TD']:['Wk','Opp','DK','xFP','Car','Rush yd','TD','Tgt','Rec','Rec yd','TD'];
  const row=l=>{const wk=(l[1]==='P'?'P':'')+l[0],dk=f1(dkPts(l)),xp=l[17]==null?'–':f1(l[17]);return isQB?[wk,l[2],dk,xp,l[3]+'/'+l[4],l[5],l[6],l[7],l[8],l[9],l[10]]:[wk,l[2],dk,xp,l[8],l[9],l[10],l[11],l[12],l[13],l[14]]};
  const xg=x.logs.filter(l=>l[4]+l[8]+l[11]+l[12]>0),xa=xg.length&&xg.every(l=>l[17]!=null)?xg.reduce((a,l)=>a+l[17],0)/xg.length:null; // same games as pr.avg
  const tot=k=>x.logs.reduce((a,l)=>a+l[k],0);
  const line=isQB?`${tot(5)} pass yd, ${tot(6)} TD, ${tot(7)} INT, ${tot(9)} rush yd, ${tot(10)} rush TD`:`${tot(8)} car, ${tot(9)} rush yd, ${tot(10)} rush TD, ${tot(12)}/${tot(11)} rec/tgt, ${tot(13)} rec yd, ${tot(14)} rec TD`;
  return `<div class="chead">${x.hs?`<img src="${esc(x.hs)}" alt="" onerror="this.remove()" width="84" height="60" loading="lazy">`:''}<div><h2 style="margin:0">${esc(x.n)}</h2>
    <div class="sub"><span class="pos">${esc(x.pos)}</span> ${teamBtn&&TEAMS[x.team]?`<button class="tn" data-t="${esc(x.team)}">${esc(x.team)}</button>`:esc(x.team)}${CONF[x.team]?' <span class="conf">'+CONF[x.team]+'</span>':''}${x.team==='FA'&&x.last_team?' (last on '+esc(x.last_team)+')':''}${playerTags(x)}</div></div></div>
    ${injHTML(x)}${roundsHTML(TR)}
    <div class="facts cf"><span><b>${f1(pr.cl)}</b>ceiling/game</span><span><b>${f1(pr.pg)}</b>proj/game</span><span><b>${out?'0.0':f1(pr.cl)}</b>SB-week ceiling</span><span><b>${out?'0.0':f1(up)}</b>upside</span></div>
    <p class="sub" style="margin:.8em 0 .3em">${pr.gp} games, ${f1(pr.avg||0)} DK pts/game${xa===null?'':`, ${f1(xa)} expected`}. ${line}.</p>
    <div class="scroll glog"><table><thead><tr>${head.map((h,i)=>`<th${i<2?' class="l"':''}>${h}</th>`).join('')}</tr></thead><tbody>${logs.map(l=>`<tr>${row(l).map((v,i)=>`<td${i<2?' class="l"':''}${i===2?' class="dk"':''}>${esc(String(v))}</td>`).join('')}</tr>`).join('')||'<tr><td class="l" colspan="11">No games this season.</td></tr>'}</tbody></table></div>`}
// Super Bowl lineup check: how many of the 6 starting slots (QB, RB, 2 WR, TE, FLEX) a roster can fill from two teams.
// Out-for-season players and backup QBs (p.bk) don't count.
function sbSlots(players,a,b){const c={QB:0,RB:0,WR:0,TE:0};
  for(const p of players)if(!p.out&&!(p.pos==='QB'&&p.bk)&&(p.team===a||p.team===b)&&p.pos in c)c[p.pos]++;
  const flex=Math.max(0,c.RB-1)+Math.max(0,c.WR-2)+Math.max(0,c.TE-1);
  return Math.min(c.QB,1)+Math.min(c.RB,1)+Math.min(c.WR,2)+Math.min(c.TE,1)+Math.min(flex,1)}
// Extra SB slots a pick fills, averaged over the Super Bowls its team plays in. Only matchups where the roster
// already has 2+ players count (the combos the roster is built around). pairs: [{a,n,pr}], pr = chance of that matchup.
function sbGain(p,mine,pairs){let g=0,tot=0;const add=mine.concat([p]);
  for(const x of pairs){if(x.a!==p.team&&x.n!==p.team)continue;tot+=x.pr;
    if(mine.filter(q=>q.team===x.a||q.team===x.n).length<2)continue;
    g+=x.pr*(sbSlots(add,x.a,x.n)-sbSlots(mine,x.a,x.n))}
  return tot>0?g/tot:0}
