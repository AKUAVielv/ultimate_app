/* Takes the app's own rules (green days, streaks, freezes, payments) out of index.html so the server reaches the same results. node logic.mjs <index.html> <out.js> */
import fs from 'fs';import{createRequire}from'module';const rq=createRequire(process.env.ACORN||'/home/claude/web2/');const A=rq('acorn'),W=rq('acorn-walk');
const h=fs.readFileSync(process.argv[2],'utf8'),js=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];
const B=A.parse(js,{ecmaVersion:'latest'}).body.find(n=>n.type==='BlockStatement').body,D={};
B.forEach((n,i)=>{if(n.type==='VariableDeclaration')n.declarations.forEach(d=>{if(d.id.type==='Identifier')D[d.id.name]={i,s:d.start,e:d.end,kind:n.kind,node:d}})});
const ROOTS='hState,runStreak,frzOk,greenOk,stepsOk,dueHabits,hDone,wkIn,incOn,bdaysOnLocal,featOn,utx,CUR,nm,isTask,trkAll,hGet,tVal,hVal,frzOn'.split(','),MCP=process.argv[4]==='mcp',seen=new Set();if(MCP)ROOTS.push(...'parse,lcRead,lsSplit,habRead,wRead,listAdd,dpClass,dpFinal,dpBd,rmQuery,XN,LCAT0,parseRem,hPut,expRows0,flowRows,catSync,EXC,LCAT,guessCat,wItem,qxParse,classify,rems,frzL,hfL,frzMax,hfMax,grAt,nrm,isSteps,incFor,fixFor,spentFor,bdRemG,bdNext,uid,exState,EXPSEED,QX_LM,hCold,monFrac'.split(','));const q=[...ROOTS];
while(q.length){const x=q.pop();if(seen.has(x)||/^(h|A|ENTER|CHANGE)$/.test(x))continue;if(!D[x]){if(ROOTS.includes(x))throw Error('missing '+x);continue}seen.add(x);if(x==='ENTER'||x==='CHANGE'||x==='A')continue;W.simple(D[x].node,{Identifier(y){if(D[y.name])q.push(y.name)}})}
const no=/\b(document|window|localStorage|persist|render)\b/;
const L=[...seen].sort((a,b)=>D[a].s-D[b].s).map(x=>{let t=js.slice(D[x].s,D[x].e);if(x==='S')t='S={meta:defMeta(),days:{},exp:{},notes:{notes:[]},expTab:"d"}';if(x==='expRows')t='expRows=tab=>expRows0(tab)';if(no.test(t)){};return D[x].kind+' '+t+';'});
const ES={};for(const n of['Steps','Water','Sleep','Push-ups','Pull-ups','Dips','Calf raises','Shin raises','Morning supplements','Evening supplements','Read (min)','Stretch']){const m=js.match(new RegExp('"'+n.replace(/[()]/g,'\\$&')+'": ?"([^"]+)"'));if(m)ES[n]=m[1]}
fs.writeFileSync(process.argv[3],`// Made by dev/logic.mjs from the app's own code. Don't edit by hand.
const RealDate=globalThis.Date;let NOW=null;
// "Now" is the person's own date and time, whatever the server's clock says
class Date extends RealDate{constructor(...a){if(a.length)super(...a);else super(NOW??RealDate.now())}static now(){return NOW??RealDate.now()}}
${L.join('\n')}
const NAMES=${JSON.stringify(ES)};
export const load=(docs,now,lang)=>{NOW=now?now.getTime():null;LANG=lang==='es'?'es':'en';S.days={};S.runs=null;firstK=null;${MCP?'S.exp={};S.notes={notes:[]};EXPSEED=null;QX_LM=null;':''}for(const k in HIST)delete HIST[k];for(const l of['en','es'])for(const k in UTD[l])delete UTD[l][k];
 S.meta=Object.assign(defMeta(),docs.meta||{});S.meta.targets=Object.assign(defMeta().targets,(docs.meta||{}).targets||{});if(!Array.isArray(S.meta.habits))S.meta.habits=[];
 for(const id in docs){const v=docs[id]||{};if(id==='runs')S.runs=v;${MCP?"else if(id==='exp')S.exp=v;else if(id==='notes')S.notes=v;else if(id==='xseed')EXPSEED=v;":''}else if(id==='xutd'){for(const l of['en','es'])Object.assign(UTD[l],v[l]||{})}else if(id.startsWith('hist')){for(const k in v.days||{}){HIST[k]=v.days[k];if(!firstK||k<firstK)firstK=k}}else if(/^d\\d{4}-/.test(id))S.days[id.slice(1)]=tagD(Object.assign(defDay(),v),id.slice(1))}${MCP?'catSync();':''}};
export const nameOf=t=>(LANG==='es'&&NAMES[t])||utx(t)||String(t||'');
export{S,defDay,tagD,pad,ymd,fromYmd,addD,todayK,peek,${ROOTS.join(',')}};
`);console.log('logic:',L.length,'pieces');
