// Puts the phone's daily step totals in the person's planner. The higher number stays: the phone's or what they wrote.
import{load,S,defDay,isSteps,hCold}from'../mcp/logic.js';
const DAY=/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
/** the days and steps in what the phone sends, only from the day the address was made and never in the future */
export const totals=(b,from,to)=>{const o={};for(const x of Array.isArray(b?.daily_totals)?b.daily_totals.slice(0,400):[]){const k=String(x?.date||''),n=Math.round(+x?.steps);if(DAY.test(k)&&k>=from&&k<=to&&n>0&&n<=2e5)o[k]=Math.max(o[k]||0,n)}return o};
export const plusDay=(k,n)=>{const d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
/** where steps are kept that day: a tracker or a habit */
const item=k=>{const M=S.meta,t=(M.trackers||[]).find(x=>x.sys==='steps');if(t)return(M.trOff||[]).includes('steps')?null:{id:t.id,tr:1};const L=(M.habits||[]).filter(h=>!h.off&&(!h.ended||h.ended>k)),h=L.find(h=>h.sys==='steps'||h.id==='hsteps')||L.find(h=>isSteps(h)&&h.target);return h?{id:h.id,h}:null};
/** c: docs(ids) and change(id, f), as in the connector. Returns the days that changed. */
export const save=async(T,c,at)=>{const days=Object.keys(T).sort();if(!days.length)return[];const docs=await c.docs(['meta']);if(!docs.meta)return[];
 const now=()=>new Date(+at.k.slice(0,4),+at.k.slice(5,7)-1,+at.k.slice(8),+at.t.slice(0,2),+at.t.slice(3));load(docs,now());const plan=days.map(k=>[k,item(k)]).filter(x=>x[1]),done=[],back=[];
 for(const[k,it]of plan){let hit=false;const nd=await c.change('d'+k,d=>{hit=false;const o=Object.assign(defDay(),d||{}),v=(o.habits||{})[it.id]??(o.track||{})[it.id],cur=v===true?it.h?.target||0:+v||0;if(T[k]<=cur)return undefined;hit=true;const H={...(o.habits||{})},R={...(o.track||{})};delete H[it.id];delete R[it.id];(it.tr?R:H)[it.id]=T[k];return{...o,habits:H,...(o.track||it.tr?{track:R}:{})}});
  if(!hit)continue;done.push(k);if(it.h&&(docs.meta.hfrz?.[k.slice(0,7)]||[]).some(x=>x[0]===k&&x[1]===it.id)){load({...docs,['d'+k]:nd},now());if(!hCold(S.meta.habits.find(x=>x.id===it.id),k))back.push([k,it.id])}}
 // a habit freeze comes back when the goal is reached after all
 if(back.length)await c.change('meta',m=>{const F={...(m.hfrz||{})};for(const[k,id]of back){const q=k.slice(0,7);F[q]=(F[q]||[]).filter(x=>!(x[0]===k&&x[1]===id))}return{...m,hfrz:F}});
 return done};
