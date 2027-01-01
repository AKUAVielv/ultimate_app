// Made by dev/logic.mjs from the app's own code. Don't edit by hand.
const RealDate=globalThis.Date;let NOW=null;
// "Now" is the person's own date and time, whatever the server's clock says
class Date extends RealDate{constructor(...a){if(a.length)super(...a);else super(NOW??RealDate.now())}static now(){return NOW??RealDate.now()}}
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fromYmd=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const todayK=()=>ymd(new Date());
const CARDS=[['hero','Day & progress'],['dump','Clear your head'],['note','Take a note'],['streak','Streaks'],['next','Up next'],['bday','Birthdays'],['plan',"Today's plan"],['water','Water'],['sleep','Sleep'],['streaks','Days since'],['list','The list'],['goals','Goals']];
const AREAS=['Health','Career','Money','Relationships','Fun','Growth','Home','Mind'];
const EXH=[['Push-ups',100],['Pull-ups',50],['Dips',50],['Calf raises',50],['Shin raises',50],['Morning supplements'],['Evening supplements'],['Read (min)',20],['Stretch']];
const newHabs=()=>{const b={days:[0,1,2,3,4,5,6],created:ymd(new Date())};return[{id:'hsteps',name:'Steps',sys:'steps',target:10000,...b},...EXH.map(([name,target],i)=>({id:'hex'+i,name,...(target?{target}:{}),ex:1,...b,days:[...b.days]}))]};
const defMeta=()=>({v:4,std:1,name:'',theme:'track',acc:'',radius:18,glass:true,targets:{water:10,sleep:8,move:30,pages:20},habits:newHabs(),birthdays:[],streaks:[],goals:[],wheel:Object.fromEntries(AREAS.map(a=>[a,5])),list:[],cards:Object.fromEntries(CARDS.map(c=>[c[0],true]))});
const defDay=()=>({tasks:[],habits:{},water:0,sleep:null,move:0,pages:0,mood:null,energy:null});
const S={meta:defMeta(),days:{},exp:{},notes:{notes:[]},expTab:"d"};
const HIST={};
let firstK=null;
const fromHist=k=>HIST[k]?Object.assign(defDay(),{habits:{...HIST[k]}}):defDay();
const tagD=(d,k)=>{if(d&&d.__k!==k)Object.defineProperty(d,'__k',{value:k,enumerable:false,writable:true,configurable:true});return d};
const day=k=>tagD(S.days[k]||(S.days[k]=fromHist(k)),k);
const peek=k=>tagD(S.days[k]||fromHist(k),k);
const allFirst=()=>{let f=null;for(const k in S.days)if(!f||k<f)f=k;if(firstK&&(!f||firstK<f))f=firstK;return f};
const PF=()=>(S.meta&&S.meta.pf)||{};
const nm=(v,o)=>(+v||0).toLocaleString(LANG==='es'?'es-ES':'en-GB',{useGrouping:'always',maximumFractionDigits:0,...o});
const MI=()=>PF().dist==='mi';
const kmD=v=>MI()?v/1.609344:v;
const CUR=()=>PF().cur||'€';
const grAt=k=>{let v=75;for(const g of S.meta.grh||[])if(g.from<=k)v=g.v;else break;return v};
const grF=k=>grAt(k)/100-1e-9;
const tgt=(h,k)=>{if(!h.th||!h.th.length||!k)return h.target;let t=h.th[0].target;for(const e of h.th)if(e.from<=k)t=e.target;else break;return t??undefined};
const atK=(h,k)=>{if(!h.th||!h.th.length)return h;const t=tgt(h,k);if(t===h.target)return h;const c={...h};if(t)c.target=t;else delete c.target;return c};
const daysAt=(h,k)=>{let d=h.days||[0,1,2,3,4,5,6];if(h.dh&&h.dh.length){d=h.dh[0].days;for(const e of h.dh)if(e.from<=k)d=e.days;else break}return d||[0,1,2,3,4,5,6]};
const hPaused=(h,k)=>!!h.pau&&h.pau.some(p=>k>=p[0]&&k<p[1]);
const hGet=(d,id)=>{const v=(d.habits||{})[id];return v===undefined||v===null?(d.track||{})[id]:v};
const liveH=()=>S.meta.habits.filter(h=>!h.ended||h.ended>todayK());
const dueHabits=k=>{const w=fromYmd(k).getDay();return S.meta.habits.filter(h=>daysAt(h,k).includes(w)&&(!h.created||h.created<=k)&&(!h.ended||k<h.ended)&&!hPaused(h,k)).map(h=>atK(h,k))};
const tVal=(h,d)=>h.trk==='track'?(x=>x===true?0:+x||0)((d.track||{})[h.tid]??(d.habits||{})[h.tid]):h.trk==='run'?runsL().reduce((a,x)=>x.k===d.__k?a+kmD(+x.km||0):a,0):+d[h.trk]||0;
const hVal=(h,d)=>{if(h.trk)return tVal(h,d);h=d&&d.__k?atK(h,d.__k):h;if(h.src){const q=+d[h.src]||0;return h.target?q:(q?1:0)}const v=hGet(d,h.id);return h.target?(v===true?h.target:(+v||0)):(v?1:0)};
const hfL=k=>(S.meta.hfrz||{})[k.slice(0,7)]||[];
const hfOn=(k,id)=>!!k&&hfL(k).some(x=>x[0]===k&&x[1]===id);
const hDone=(h,d)=>hRaw(h,d)||(!h.trk&&!!d&&hfOn(d.__k,h.id));
const hRaw=(h,d)=>{if(h.trk)return h.target?tVal(h,d)>=h.target:tVal(h,d)>0;h=d&&d.__k?atK(h,d.__k):h;return h.target?hVal(h,d)>=h.target:h.src?!!d[h.src]:!!hGet(d,h.id)};
const isTask=t=>t.kind!=='event';
const isLeap=y=>new Date(y,1,29).getDate()===29;
const bdaysOnLocal=k=>{const md=k.slice(5),y=+k.slice(0,4);return(S.meta.birthdays||[]).filter(b=>b.md===md||(b.md==='02-29'&&md==='02-28'&&!isLeap(y)))};
let LANG='en';
const UTD={en:{},es:{}};
const utx=t=>{const k=String(t).trim();if(!k)return null;const m=(UTD[LANG]&&UTD[LANG][k])||(S.meta&&S.meta.utr&&S.meta.utr[LANG]&&S.meta.utr[LANG][k]);return m&&m!==k?String(t).replace(k,m):null};
const runStreak=ok=>{const tk=todayK();let cur=0,best=0,run=0,started=false;const f0=allFirst();if(!f0)return{cur:0,best:0,today:false};const keys=[f0];
 for(let d=fromYmd(keys[0]);ymd(d)<=tk;d=addD(d,1)){const k=ymd(d),v=ok(k);if(v===null)continue;if(v){run++;best=Math.max(best,run)}else if(k!==tk)run=0}
 const today=ok(tk)===true;let c=0;for(let d=fromYmd(tk);;d=addD(d,-1)){const k=ymd(d);if(k<keys[0])break;const v=ok(k);if(v===null){if(k===tk)continue;continue}if(v)c++;else if(k===tk)continue;else break}
 return{cur:c,best:Math.max(best,c),today}};
const greenOk=k=>{const st=S.meta.habits.filter(h=>!isSteps(h)).reduce((m,h)=>h.created&&h.created<m?h.created:m,'9999');if(k<st)return null;const hs=dueHabits(k);if(!hs.length)return null;const d=peek(k);return hs.filter(h=>hDone(h,d)).length/hs.length>=grF(k)};
const frzL=k=>{const v=(S.meta.frz||{})[k.slice(0,7)];return!v?[]:Array.isArray(v)?v:[v]};
const frzOn=k=>frzL(k).includes(k);
const frzOk=ok=>k=>{const v=ok(k);return v===false&&frzOn(k)?true:v};
const stepsOk=k=>{const h=liveH().find(isSteps)||S.meta.habits.find(isSteps);if(!h||(h.created&&k<h.created)||(h.ended&&k>=h.ended)||hPaused(h,k))return null;return hDone(h,peek(k))};
const isSteps=h=>/step|paso/i.test(h.name)||h.id==='hsteps'||h.sys==='steps';
const trkAll=()=>{const L=[];for(const f of['water','sleep'])if(biOn(f)&&!biHab(f))L.push({id:'__'+f,k:'b',x:biItem(f)});for(const x of S.meta.trackers||[])if(!(x.sys==='steps'&&!biOn('steps')))L.push({id:x.id,k:'t',x});for(const x of actsL())L.push({id:x.id,k:'a',x});const o=S.meta.trOrd||[];return L.map((v,i)=>[v,o.indexOf(v.id)<0?1e3+i:o.indexOf(v.id)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])};
const biItem=f=>({id:'__'+f,src:f,name:f==='water'?'Water':'Sleep',target:+S.meta.targets[f]});
const isRunX=a=>!!a&&(a.id==='arun'||a.sys==='run');
const isTrX=a=>!!a&&(a.id==='atrain'||a.sys==='train');
const isRunA=a=>isRunX(a)||/run|corr|jog|trot/i.test(a.name||'');
const actsRaw=()=>Array.isArray(S.meta.acts)?S.meta.acts:[{id:'arun',name:'Running',ic:'run'},{id:'atrain',name:'Training',ic:'train'}];
const trOffs=()=>S.meta.trOff||[];
const actsL=()=>actsRaw().filter(a=>!(isRunA(a)&&(trOffs().includes('run')||!featOn('runs')))&&!(isTrX(a)&&trOffs().includes('train')));
const biHab=v=>{const L=S.meta.habits,f=v==='steps'?isSteps:v==='run'?isRunX:v==='train'?isTrX:h=>h.src===v;return liveH().find(f)||(v==='steps'?L.filter(f).pop():L.find(h=>f(h)&&h.off))};
const biOn=v=>{if(v==='run'&&!featOn('runs'))return false;const h=biHab(v);if(v==='steps'&&(S.meta.trackers||[]).some(t=>t.sys==='steps'))return!trOffs().includes('steps');if(h)return !h.off&&!(h.ended&&h.ended<=todayK());if(v==='steps')return false;if(trOffs().includes(v))return false;return v==='run'?actsRaw().some(isRunA):v==='train'?actsRaw().some(isTrX):true};
const hState=k=>{const hs=dueHabits(k);if(!hs.length)return'';const d=peek(k),r=hs.filter(h=>hDone(h,d)).length/hs.length,tk=todayK();if(k>tk)return'';if(r>=grF(k))return'g';if(frzOn(k))return'f';if(k===tk)return r>0?'p':'';const first=S.meta.habits.reduce((a,h)=>h.created&&h.created<a?h.created:a,'9999');const started=allFirst()||tk;return k>=(first<'9999'?first:started)?'r':''};
const recDates=(p,upto)=>{const out=[],end=[upto||todayK(),p.e||'9999'].sort()[0];if(!p.s||p.s>end)return out;const d0=fromYmd(p.s);
 if(p.fr==='w'&&p.md){const sh=d=>{const w=d.getDay();if(w===6)d.setDate(d.getDate()+2);else if(w===0)d.setDate(d.getDate()+1);return d};for(let i=0;i<600;i++){const y=d0.getFullYear(),m=d0.getMonth()+i;if(ymd(new Date(y,m,1))>end)break;p.md.forEach(dd=>{const k=ymd(sh(new Date(y,m,dd)));if(k>=p.s&&k<=end)out.push(k)})}}
 else if(p.fr==='w'){for(let d=new Date(d0),i=0;ymd(d)<=end&&i<1000;d.setDate(d.getDate()+7),i++)out.push(ymd(d))}
 else{const day=d0.getDate();for(let i=0;i<600;i++){const y=d0.getFullYear(),m=d0.getMonth()+i,dim=new Date(y,m+1,0).getDate(),d=new Date(y,m,Math.min(day,dim)),k=ymd(d);if(k>end)break;out.push(k)}}
 return out};
const ymEnd=ym=>ymd(new Date(+ym.slice(0,4),+ym.slice(5),0));
const wkIn=(x,ym)=>(x.skip||[]).includes(ym)?[]:recDates({fr:'w',s:x.s,e:x.e,md:x.md},ymEnd(ym)).filter(k=>k.slice(0,7)===ym);
const incOn=(x,ym)=>x.kind==='m'?(x.from||'0000-00')<=ym&&(!x.to||x.to>=ym)&&!(x.skip||[]).includes(ym):x.kind==='w'?wkIn(x,ym).length>0:x.ym===ym;
const runsL=()=>(S.runs&&Array.isArray(S.runs.list))?S.runs.list:[];
const featOn=k=>{if(k==='ai')return false;const f=S.meta&&S.meta.featOff||[];return!f.includes(k)&&!(k==='inv'&&f.includes('exp'))};
const NAMES={"Steps":"Pasos","Water":"Agua","Sleep":"Sueño","Push-ups":"Flexiones","Pull-ups":"Dominadas","Dips":"Fondos","Calf raises":"Elevaciones de gemelo","Shin raises":"Elevaciones de tibial","Morning supplements":"Suplementos de mañana","Evening supplements":"Suplementos de noche","Read (min)":"Leer (min)","Stretch":"Estirar"};
export const load=(docs,now,lang)=>{NOW=now?now.getTime():null;LANG=lang==='es'?'es':'en';S.days={};S.runs=null;firstK=null;for(const k in HIST)delete HIST[k];for(const l of['en','es'])for(const k in UTD[l])delete UTD[l][k];
 S.meta=Object.assign(defMeta(),docs.meta||{});S.meta.targets=Object.assign(defMeta().targets,(docs.meta||{}).targets||{});if(!Array.isArray(S.meta.habits))S.meta.habits=[];
 for(const id in docs){const v=docs[id]||{};if(id==='runs')S.runs=v;else if(id==='xutd'){for(const l of['en','es'])Object.assign(UTD[l],v[l]||{})}else if(id.startsWith('hist')){for(const k in v.days||{}){HIST[k]=v.days[k];if(!firstK||k<firstK)firstK=k}}else if(/^d\d{4}-/.test(id))S.days[id.slice(1)]=tagD(Object.assign(defDay(),v),id.slice(1))}};
export const nameOf=t=>(LANG==='es'&&NAMES[t])||utx(t)||String(t||'');
export{S,defDay,tagD,pad,ymd,fromYmd,addD,todayK,peek,hState,runStreak,frzOk,greenOk,stepsOk,dueHabits,hDone,wkIn,incOn,bdaysOnLocal,featOn,utx,CUR,nm,isTask,trkAll,hGet,tVal,hVal,frzOn};
