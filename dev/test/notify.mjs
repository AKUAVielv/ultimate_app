// node --experimental-strip-types notify.mjs   (needs http_ece in $NM)
import{createRequire}from'module';import assert from'assert';import crypto from'crypto';
const F='../functions/notify/';const P=await import(F+'push.ts'),N=await import(F+'notice.js'),L=await import(F+'logic.js'),C=await import(F+'core.ts'),G=await import(F+'gday.ts'),O=await import(F+'google.ts');
const ece=createRequire(process.env.NM||'/home/claude/web2/')('http_ece');let n=0;const ok=(t,v,x)=>{n++;if(!v){console.log('BAD',t,x??'');process.exitCode=1}else console.log('ok ',t)};
{ // the example in the standard (RFC 8291, appendix A)
 const pub='BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8',b=P.un64(pub),j={kty:'EC',crv:'P-256',x:P.url64(b.slice(1,33)),y:P.url64(b.slice(33)),d:'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw'},E={name:'ECDH',namedCurve:'P-256'};
 const keys={privateKey:await globalThis.crypto.subtle.importKey('jwk',j,E,true,['deriveBits']),publicKey:await globalThis.crypto.subtle.importKey('raw',b,E,true,[])};
 const r=P.url64(await P.seal('When I grow up, I want to be a watermelon','BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4','BTBZMqHH6r4Tts7J_aSIgg',{salt:P.un64('DGv6ra1nlYgDCS1FRnbzlw'),keys}));
 ok('standard example',r==='DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',r)}
const dev=()=>{const e=crypto.createECDH('prime256v1');e.generateKeys();const a=crypto.randomBytes(16);return{e,a,s:{endpoint:'https://fcm.googleapis.com/fcm/send/'+crypto.randomUUID(),p256dh:e.getPublicKey('base64url'),auth:a.toString('base64url')},read:b=>JSON.parse(ece.decrypt(Buffer.from(b),{version:'aes128gcm',privateKey:e,authSecret:a.toString('base64url')}).toString())}};
const D=dev(),K=await P.newKeys();let last=[];const net=async(u,o)=>{last.push([u,o]);return new Response('',{status:201})};
ok('sent',await P.send(D.s,{t:'Hola ñ'},K,net)==='ok');ok('a real device can read it',D.read(last[0][1].body).t==='Hola ñ');
{const[,t,k]=last[0][1].headers.Authorization.match(/^vapid t=(.+), k=(.+)$/),[h,b,s]=t.split('.'),raw=P.un64(k),key=await globalThis.crypto.subtle.importKey('raw',raw,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);ok('signature',await globalThis.crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,P.un64(s),new TextEncoder().encode(h+'.'+b))&&JSON.parse(Buffer.from(b,'base64url')).aud==='https://fcm.googleapis.com')}
ok('other addresses refused',await P.send({...D.s,endpoint:'https://evil.example/fcm.googleapis.com/'},{},K,net)==='gone'&&await P.send({...D.s,endpoint:'https://fcm.googleapis.com.evil.example/'},{},K,net)==='gone'&&last.length===1);
// rules
const H=(i,x={})=>({id:'h'+i,name:'Habit '+i,days:[0,1,2,3,4,5,6],created:'2026-12-01',...x}),K0='2026-12-31',all={h1:true,h2:true,h3:true,h4:true};
const mk=(m={},days={})=>({meta:{lang:'en',habits:[H(1),H(2),H(3),H(4)],birthdays:[{id:'b',name:'Ana',md:'12-31'}],inc:[{id:'r',t:'Rent',a:500,kind:'m',from:'2026-01',d:1,neg:true},{id:'n',t:'Net',a:9.99,kind:'m',from:'2026-01',d:1,neg:true},{id:'e',t:'Ended',a:1,kind:'m',from:'2026-01',to:'2026-12',d:1,neg:true},{id:'i',t:'Pay',a:99,kind:'m',from:'2026-01',d:1}],...m},'d2026-12-28':{habits:all},'d2026-12-29':{habits:all},'d2026-12-30':{habits:all},...days});
const say=(kind,docs,t='21:00',o={})=>{N.begin(docs,{k:K0,t});return N.notice(kind,{es:docs.meta.lang==='es',...o})};
let r=say('h',mk({}, {['d'+K0]:{habits:{h1:true}}}));ok('habits left',r.t==='2 habits left for a green day'&&r.b==='Habit 2, Habit 3, Habit 4',r);
r=say('h',mk({lang:'es'},{['d'+K0]:{habits:{h1:true,h2:true}}}));ok('Spanish, one',r.t==='Queda 1 hábito para un día verde',r);
ok('green: silent',say('h',mk({}, {['d'+K0]:{habits:{h1:1,h2:1,h3:1}}}))===null&&say('s',mk({}, {['d'+K0]:{habits:{h1:1,h2:1,h3:1}}}))===null);
ok('frozen day: silent',say('h',mk({frz:{'2026-12':[K0]}}))===null&&say('s',mk({frz:{'2026-12':[K0]}}))===null);
r=say('s',mk());ok('streak',r.t==='Your habits streak ends tonight'&&r.b==='3 habits to go to keep 3 days',r);
ok('no streak: silent',say('s',mk({},{'d2026-12-30':{habits:{}}}))===null);
r=say('b',mk());ok('payments tomorrow',r.t==='Tomorrow: €509.99'&&r.b==='Rent €500, Net €9.99',r);ok('hidden details',!/Rent|500/.test(JSON.stringify(say('b',mk(),'10:00',{hide:true}))));ok('expenses off: silent',say('b',mk({featOff:['exp']}))===null);
r=say('m',mk({}, {['d'+K0]:{tasks:[{id:1,t:'Call the dentist',time:'10:00'},{id:2,t:'Class',kind:'event',time:'09:00'},{id:3,t:'x',done:true}]}}),'08:00',{g:[{t:'Lunch',time:'13:00'}],gb:['Ana','Leo']});ok('morning',r.t==='Today · 2 events · 1 task · 4 habits'&&r.b==='09:00 Class, 13:00 Lunch\n10:00 Call the dentist\nBirthday: Ana, Leo',r);
ok('birthday',say('d',mk()).t==='Birthday today: Ana');ok('nothing at all: silent',say('m',{meta:{habits:[]}})===null);
ok('time zones',N.local('Europe/Madrid',new Date('2026-12-31T23:05:00Z')).k==='2027-01-01'&&N.local('America/New_York',new Date('2026-12-31T23:05:00Z')).t==='18:05'&&N.local('no/no',new Date()).k);
ok('due',N.due({},'08:00')+''==='m'&&N.due({},'08:10')+''==='m'&&N.due({},'08:11')+''===''&&N.due({},'07:59')+''===''&&N.due({m:{on:false}},'08:00')+''===''&&N.due({d:{on:true}},'09:03')+''==='d'&&N.due({h:{t:'21:45'}},'21:45')+''==='h');
// reminders of single habits
const rem=(ids,m={},d={},o={})=>{const docs=mk({habits:[H(1),H(2),{...H(3),name:'Steps',sys:'steps',target:10000},{...H(4),name:'Read',target:20,unit:'min',days:[1]}],trackers:[{id:'t1',name:'Coffee',target:2,unit:'cups'}],acts:[{id:'a1',name:'Swim'}],...m},{['d'+K0]:d});N.begin(docs,{k:K0,t:'20:00'});return N.remNote(ids,{es:docs.meta.lang==='es',...o})};
r=rem(['h3'],{},{habits:{h3:7700}});ok('reminder with a number',r.t==='Steps'&&r.b==='2,300 left · 7,700 of 10,000',r);
r=rem(['h3'],{lang:'es'},{habits:{h3:7700}});ok('in Spanish',r.t==='Pasos'&&/^Faltan 2\.300 · 7\.700 de 10\.000$/.test(r.b),r);
ok('reminder to tick',rem(['h1']).b==='Not done yet today');ok('done, not due, frozen or deleted: silent',rem(['h1'],{},{habits:{h1:true}})===null&&rem(['h3'],{},{habits:{h3:10000}})===null&&rem(['h4'])===null&&rem(['h1'],{frz:{'2026-12':[K0]}})===null&&rem(['h1'],{hfrz:{'2026-12':[[K0,'h1']]}})===null&&rem(['zz'])===null);
r=rem(['h1','h3','t1','a1','__water','__sleep'],{},{water:10,sleep:6.5,track:{t1:1}});ok('several together',r.t==='5 things left today'&&r.b==='Habit 1, Steps (10,000), Coffee (1 cups), Swim, Sleep (1.5 h)',r);
ok('hidden',JSON.stringify(rem(['h3'],{},{},{hide:true}))==='{"t":"A habit is waiting","b":"","go":"day"}');
ok('tracking off or done: silent',rem(['__water'],{trOff:['water']})===null&&rem(['a1'],{},{habits:{a1:true}})===null&&rem(['t1'],{},{track:{t1:2}})===null);
ok('times',JSON.stringify(N.remsAt({a:{on:true,t:'20:00'},b:{on:false,t:'20:00'},c:{on:true,t:'21:00'},d:{on:true}},'20:05'))==='[["a","20:00"],["d","20:00"]]');
// the whole round, with two people
const log=new Set(),D2=dev(),users={A:mk({ntf:{t:{on:true},d:{on:true,t:'08:00'}}},{['d'+K0]:{tasks:[{id:'q',t:'Call',time:'08:02'}]}}),B:mk({lang:'es',ntf:{hide:true}})};let now='2026-12-31T07:00:10Z',gone=[];const msgs=[],who={[D.s.endpoint]:D,[D2.s.endpoint]:D2};let status=201;
const deps={fetch:async(u,o)=>{msgs.push([u===D.s.endpoint?'A':'B',who[u].read(o.body)]);return new Response('',{status})},now:()=>new Date(now),user:async j=>j==='A'?'A':null,cron:async k=>k==='right',keys:async()=>K,subs:async u=>[{...D.s,user_id:'A',tz:'Europe/Madrid',seen_at:'2'},{...D2.s,user_id:'B',tz:'Europe/Lisbon',seen_at:'2'}].filter(x=>!u||x.user_id===u),gone:async e=>gone.push(e),prefs:async()=>({A:{ntf:users.A.meta.ntf,lang:'en'},B:{ntf:users.B.meta.ntf,lang:'es'}}),day:async(u,k)=>users[u]['d'+k],docs:async u=>users[u],claim:async(...a)=>{const k=a.join('|');if(log.has(k))return false;log.add(k);return true},google:async()=>({g:[],gb:[]})};
const call=async(h,b={})=>{const q=await C.handle(new Request('https://x/',{method:'POST',headers:h,body:JSON.stringify(b)}),deps);return[q.status,await q.json()]};
ok('wrong key',(await call({'x-ua-cron':'nope'}))[0]===401&&(await call({}))[0]===401);
await call({'x-ua-cron':'right'});ok('08:00 in Madrid only',msgs.map(m=>m[0]+m[1].k).sort().join()==='Ad,Am',msgs);msgs.length=0;now='2026-12-31T07:02:01Z';await call({'x-ua-cron':'right'});ok('task at its time, nothing twice',msgs.length===1&&msgs[0][1].t==='Call',msgs);
msgs.length=0;now='2026-12-31T08:01:00Z';await call({'x-ua-cron':'right'});ok('Lisbon an hour later, hidden, Spanish',msgs.length===1&&msgs[0][0]==='B'&&msgs[0][1].t==='Hoy · 4 hábitos'&&msgs[0][1].b==='',msgs);
msgs.length=0;ok('test',(await call({authorization:'Bearer A'},{action:'test',endpoint:D.s.endpoint}))[1].result==='ok'&&msgs[0][1].t==='Notifications are working');ok('not somebody else’s device',(await call({authorization:'Bearer A'},{action:'test',endpoint:D2.s.endpoint}))[1].error==='device');
status=410;await call({authorization:'Bearer A'},{action:'test',endpoint:D.s.endpoint});ok('removed when the device is gone',gone[0]===D.s.endpoint);
msgs.length=0;status=201;now='2026-12-31T19:00:00Z';users.A.meta.rem={h1:{on:true,t:'20:00'},h2:{on:true,t:'20:00'},h3:{on:false,t:'20:00'}};const pf=deps.prefs;deps.prefs=async()=>{const o=await pf();o.A.rem=users.A.meta.rem;return o};await call({'x-ua-cron':'right'});await call({'x-ua-cron':'right'});ok('reminders together, once',msgs.length===1&&msgs[0][1].t==='2 things left today',msgs);
msgs.length=0;log.clear();users.A.meta.ntf.r={on:false};await call({'x-ua-cron':'right'});ok('reminders off',!msgs.length,msgs);
// Google
const sl=await O.seal('RT','sec','A');const ev=[{id:'1',summary:'Lecture',start:{dateTime:'2026-12-31T11:00:00Z'}},{id:'2',summary:'Copy',start:{dateTime:'2026-12-31T11:00:00Z'}},{id:'3',summary:'Tomorrow',start:{dateTime:'2026-12-31T23:30:00Z'}},{id:'4',summary:"Leo's birthday",eventType:'birthday',start:{date:K0},end:{date:'2027-01-01'}},{id:'5',summary:'Hidden',start:{date:K0},end:{date:'2027-01-01'}}];
r=await G.today(sl,'A',K0,'Europe/Madrid',{evo:{'p|5':{hide:true}},gcals:[{id:'off',on:false}]},new Set(['2']),{id:'i',secret:'sec',fetch:async u=>Response.json(String(u).includes('/token')?{access_token:'AT'}:{items:ev})});ok('Google events of the day',JSON.stringify(r)==='{"g":[{"t":"Lecture","time":"12:00"}],"gb":["Leo"]}',r);
console.log(n,'checks');
