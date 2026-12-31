// What each notification says. Uses the app's own rules from logic.js. Returns null when there is nothing to say.
import{load,nameOf,S,ymd,fromYmd,addD,todayK,peek,hState,runStreak,frzOk,greenOk,stepsOk,dueHabits,hDone,wkIn,incOn,bdaysOnLocal,featOn,CUR,nm,isTask}from'./logic.js';
// on by default, and at what time. t: tasks that have a time, at that time
export const DEF={m:[1,'08:00'],h:[1,'21:00'],s:[1,'22:30'],b:[1,'10:00'],d:[0,'09:00'],t:[0,'']};
export const setOf=(n,k)=>{const v=(n||{})[k]||{};return{on:v.on===undefined?!!DEF[k][0]:!!v.on,t:/^([01]\d|2[0-3]):[0-5]\d$/.test(v.t||'')?v.t:DEF[k][1]}};
export const local=(tz,now=new Date())=>{let p;try{p=new Intl.DateTimeFormat('en-CA',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(now)}catch(e){return local('Europe/Madrid',now)}const g=t=>p.find(x=>x.type===t).value;return{k:`${g('year')}-${g('month')}-${g('day')}`,t:`${g('hour')}:${g('minute')}`}};
const min=t=>+t.slice(0,2)*60+ +t.slice(3),WAIT=10;
export const isDue=(at,t)=>{const d=min(t)-min(at);return d>=0&&d<=WAIT};
export const due=(n,t)=>['m','h','s','b','d'].filter(k=>{const o=setOf(n,k);return o.on&&isDue(o.t,t)});
export const begin=(docs,L)=>{const[y,m,d]=L.k.split('-').map(Number);load(docs,new Date(y,m-1,d,+L.t.slice(0,2),+L.t.slice(3)),(docs.meta||{}).lang)};
const cut=(s,n=60)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n+1).replace(/\s+\S*$/,'').slice(0,n):s},few=(L,n=4)=>L.length>n?L.slice(0,n).join(', ')+' +'+(L.length-n):L.join(', ');
export const billsOn=k=>{const ym=k.slice(0,7),dim=new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();return!featOn('exp')?[]:(Array.isArray(S.meta.inc)?S.meta.inc:[]).filter(x=>x&&x.neg&&(x.kind==='w'?wkIn(x,ym).includes(k):incOn(x,ym)&&k===ym+'-'+String(Math.min(x.d||1,dim)).padStart(2,'0')))};
const money=a=>CUR()+nm(Math.abs(+a||0),{maximumFractionDigits:2,minimumFractionDigits:(+a||0)%1?2:0});
/** kind, language, hide details, today's Google events [{t,time}] and birthdays [name] */
export const notice=(kind,{es,hide,g=[],gb=[]}={})=>{const T=(a,b)=>es?b:a,k=todayK(),pl=(n,a,b)=>n+' '+(n===1?a:b);
 if(kind==='m'){const own=peek(k).tasks||[],ev=[...own.filter(t=>!isTask(t)),...g].sort((a,b)=>(a.time||'').localeCompare(b.time||'')),tk=own.filter(t=>isTask(t)&&!t.done),hb=dueHabits(k).filter(h=>!hDone(h,peek(k))),bd=[...new Set([...bdaysOnLocal(k).map(b=>b.name),...gb])],bl=billsOn(k);
  if(!ev.length&&!tk.length&&!hb.length&&!bd.length&&!bl.length)return null;
  const n=[ev.length&&pl(ev.length,T('event','evento'),T('events','eventos')),tk.length&&pl(tk.length,T('task','tarea'),T('tasks','tareas')),hb.length&&pl(hb.length,T('habit','hábito'),T('habits','hábitos'))].filter(Boolean).join(' · '),L=[];
  if(!hide){const w=x=>(x.time?x.time+' ':'')+cut(x.t,40);if(ev.length)L.push(few(ev.map(w)));if(tk.length)L.push(few(tk.map(w)));if(bd.length)L.push(T('Birthday: ','Cumpleaños: ')+few(bd.map(x=>cut(x,30))));if(bl.length)L.push(T('Paid today: ','Se paga hoy: ')+few(bl.map(x=>cut(x.t,30)+' '+money(x.a))))}
  return{t:T('Today','Hoy')+(n?' · '+n:''),b:L.join('\n'),go:'home'}}
 const hs=dueHabits(k),d=peek(k),left=hs.filter(h=>!hDone(h,d)),st=hState(k);
 const G=S.meta.grh||[];let v=75;for(const x of G)if(x.from<=k)v=x.v;const need=Math.max(1,Math.ceil(v/100*hs.length-1e-9)-(hs.length-left.length));
 if(kind==='h'){if(!hs.length||st==='g'||st==='f')return null;return{t:T(`${pl(need,'habit','habits')} left for a green day`,`${need===1?'Queda':'Quedan'} ${pl(need,'hábito','hábitos')} para un día verde`),b:hide?'':few(left.map(h=>cut(nameOf(h.name),30)),6),go:'day'}}
 if(kind==='s'){const on=S.meta.habits.length&&st!=='f',a=on?runStreak(frzOk(greenOk)):{cur:0},b=on?runStreak(frzOk(stepsOk)):{cur:0},L=[],h=a.cur>1&&greenOk(k)===false,s=b.cur>1&&stepsOk(k)===false&&dueHabits(k).some(x=>/step|paso/i.test(x.name)||x.id==='hsteps'||x.sys==='steps');
  if(h)L.push(T(`${pl(need,'habit','habits')} to go to keep ${a.cur} days`,`${need===1?'Falta':'Faltan'} ${pl(need,'hábito','hábitos')} para mantener ${a.cur} días`));if(s)L.push(T(`Reach your step goal to keep ${b.cur} days`,`Llega a tu objetivo de pasos para mantener ${b.cur} días`));
  return L.length?{t:L.length>1?T('Your streaks end tonight','Tus rachas acaban esta noche'):h?T('Your habits streak ends tonight','Tu racha de hábitos acaba esta noche'):T('Your steps streak ends tonight','Tu racha de pasos acaba esta noche'),b:L.join('\n'),go:'day'}:null}
 if(kind==='b'){const L=billsOn(ymd(addD(fromYmd(k),1)));return L.length?{t:hide?T(`${pl(L.length,'payment','payments')} tomorrow`,`${pl(L.length,'pago','pagos')} mañana`):L.length===1?T('Tomorrow: ','Mañana: ')+cut(L[0].t)+' '+money(L[0].a):T('Tomorrow: ','Mañana: ')+money(L.reduce((a,x)=>a+Math.abs(+x.a||0),0)),b:hide||L.length===1?'':few(L.map(x=>cut(x.t,30)+' '+money(x.a)),6),go:'exp'}:null}
 if(kind==='d'){const L=[...new Set([...bdaysOnLocal(k).map(b=>b.name),...gb])];return L.length?{t:hide?T('Birthday today','Cumpleaños hoy'):T('Birthday today: ','Hoy cumple años: ')+few(L.map(x=>cut(x,30))),b:'',go:'week'}:null}
 return null};
export const tasksAt=(day,t)=>((day||{}).tasks||[]).filter(x=>x&&isTask(x)&&!x.done&&/^\d\d:\d\d$/.test(x.time||'')&&isDue(x.time,t));
export const taskNote=(x,{es,hide})=>({t:hide?(es?'Tarea ahora':'Task now'):cut(x.t),b:x.time,go:'week'});
export const testNote=es=>({t:es?'Las notificaciones funcionan':'Notifications are working',b:'',go:'me'});
