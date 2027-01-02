/* Login, storage and sync. Gives the app the same small interface it already uses (window.claude.use). */
(()=>{
const C=window.UA_CONFIG||{},UID='ua:uid',MAIL='ua:mail',ADM='ua:admin',LS='planner:';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const ES=()=>{const l=document.documentElement.lang;return get(UID)&&l?l.startsWith('es'):/^es/i.test(navigator.language||'')};
const T=(a,b)=>ES()?b:a;
let back=null,go='',stOld=false;try{const q=new URLSearchParams(location.search);stOld=q.get('st')==='1';if(q.get('go')){go=/^[a-z]{2,6}$/.test(q.get('go'))?q.get('go'):'';history.replaceState(null,'',location.pathname)}if((q.get('state')||'').startsWith('g.')){back={state:q.get('state'),code:q.get('code'),error:q.get('error')};history.replaceState(null,'',location.pathname)}}catch(e){}
const sb=C.url&&C.key?supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'ua:auth'}}):null;
let ready,isReady=new Promise(r=>ready=r),leaving=false;
/* keep: device settings such as text size and layout stay when the account changes */
const KEEP=['bg','calmode','phoneview','pcview','device','fsz'].map(k=>LS+k);
const wipe=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith(LS)&&!KEEP.includes(k)||k.startsWith('ua:b:')).forEach(k=>localStorage.removeItem(k))}catch(e){}};
const enter=async(u,fresh)=>{
 if(noPw(u)){try{if(fresh)sb.auth.updateUser({data:{pw:true}}).catch(()=>{});else{const r=await Promise.race([sb.auth.getUser(),new Promise(r=>setTimeout(r,3000))]);if(r&&r.data&&r.data.user)u=r.data.user}}catch(e){}}
 put(NP,!fresh&&noPw(u)?'1':null);
 if(get(UID)&&get(UID)!==u.id)wipe();
 put(UID,u.id);put(MAIL,u.email||'');
 if(fresh||get(ADM)==null){try{const r=await sb.rpc('is_admin');if(!r.error)put(ADM,r.data?'1':'0')}catch(e){}}
 hideLogin();ready();gBack();pCheck();cCheck()};

/* An invited person has no password of their own: accepting the invitation gives the account a random one that nobody knows. Until they create theirs, 'ua:np' makes the guided setup ask for it. user_metadata.pw marks it as created; invitations accepted before this existed are left alone. */
const NP='ua:np',noPw=u=>!!(u&&u.invited_at&&String(u.confirmed_at||u.email_confirmed_at||'')>='2027-01-02T17:30'&&!(u.user_metadata&&u.user_metadata.pw));
const pwErr=e=>{const c=e&&e.code,s=e&&e.status;return c==='invalid_credentials'?T('Wrong email or password.','Correo o contraseña incorrectos.'):c==='weak_password'?T('Choose a longer or less common password.','Elige una contraseña más larga o menos común.'):c==='same_password'?T('That’s already your password.','Esa ya es tu contraseña.'):s===429?T('Too many attempts. Wait a few minutes.','Demasiados intentos. Espera unos minutos.'):!s?T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'):T('That didn’t work. Try again.','No ha funcionado. Inténtalo de nuevo.')};

/* ---------- login ---------- */
let box=null;const hideLogin=()=>{if(box){box.remove();box=null}document.documentElement.classList.remove('ualock')};
const css=`.ualock{zoom:1!important}.ualock,.ualock body{overflow:hidden}
#ual{--b:#fff;--i:#14171c;--m:#667080;--l:#d9dee5;--f:#f4f6f8;--k:#14171c;--kt:#fff;--e:#c0362c;--g:#1d7a4c;position:fixed;inset:0;height:100dvh;z-index:99999;display:grid;overflow:auto;overscroll-behavior:contain;background:var(--b);color:var(--i);font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:max(24px,env(safe-area-inset-top)) max(24px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(24px,env(safe-area-inset-left));-webkit-text-size-adjust:100%}
@media(prefers-color-scheme:dark){#ual{--b:#0d0f13;--i:#f2f4f7;--m:#98a2b0;--l:#2a2f38;--f:#15181e;--k:#f2f4f7;--kt:#0d0f13;--e:#ff8a7a;--g:#6fd3a0}}
#ual *{box-sizing:border-box}
#ual .in{margin:auto;width:min(100%,360px);display:grid;gap:clamp(24px,5vh,40px)}
#ual .hd{display:grid;gap:16px;justify-items:center;text-align:center}
#ual .hd svg{height:clamp(64px,10vh,88px);width:auto}
#ual h1{margin:0;font-size:22px;font-weight:600;letter-spacing:-.01em}
#ual form{display:grid;gap:12px}
#ual label{display:block;position:relative}#ual label>span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#ual input{font:inherit;width:100%;height:52px;padding:0 16px;border-radius:14px;border:1px solid var(--l);background:var(--f);color:var(--i)}
#ual input::placeholder{color:var(--m);opacity:1}#ual .pw input{padding-right:52px}
#ual input:focus{outline:none;border-color:var(--i)}
#ual button{font:inherit;cursor:pointer;border:0;background:none;color:var(--m);min-height:44px;border-radius:14px}
#ual button.go{height:52px;background:var(--k);color:var(--kt);font-weight:600}#ual button:disabled{opacity:.55}
#ual button:focus-visible{outline:2px solid var(--i);outline-offset:2px}
#ual .eye{position:absolute;right:4px;top:4px;width:44px;height:44px;display:grid;place-items:center}#ual .eye svg{width:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#ual .eye[aria-pressed=false] .x{display:none}
#ual p{margin:0;font-size:14px;color:var(--e);text-align:center}#ual p:empty{display:none}#ual p.ok{color:var(--g)}
#ual .sm{font-size:14px;justify-self:center;padding:0 16px}
@media(min-width:700px) and (min-height:561px){#ual .in{width:400px}#ual h1{font-size:26px}}
@media(min-width:1600px) and (min-height:900px){#ual{font-size:18px}#ual .in{width:460px}#ual .hd svg{height:104px}#ual h1{font-size:32px}#ual input,#ual button.go{height:60px}#ual .eye{top:8px}#ual p,#ual .sm{font-size:16px}}
@media(max-height:560px) and (min-width:560px){#ual .in{width:min(100%,680px);grid-template-columns:1fr 1.3fr;align-items:center;gap:32px}}`;
const login=mode=>{
 if(!box){const s=document.createElement('style');s.textContent=css;box=document.createElement('div');box.id='ual';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('translate','no');const w=document.createElement('div');w.className='in';w.innerHTML='<div class="hd">'+(get('ua:logo')?tile(get('ua:logo')):'<svg viewBox="110 74 292 372" aria-hidden="true">'+MARK+'</svg>')+'<h1>Ultimate App</h1></div>';w.append(document.createElement('form'));box.append(s,w);const add=()=>{document.body.appendChild(box);document.documentElement.classList.add('ualock')};document.body?add():addEventListener('DOMContentLoaded',add)}
 const f=box.querySelector('form'),np=mode==='new';
 const eye=`<button type="button" class="eye" data-x="eye" aria-pressed="false" aria-label="${T('Show password','Mostrar contraseña')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path class="x" d="M4 4l16 16"/></svg></button>`,fi=(l,a)=>`<label><span>${l}</span><input placeholder="${l}" ${a} required></label>`;
 f.innerHTML=!sb?`<p>${T('This copy isn’t connected to its database yet.','Esta copia aún no está conectada a su base de datos.')}</p>`:np?
  `<div class="pw">${fi(T('New password','Contraseña nueva'),'name="p" type="password" autocomplete="new-password"').replace('</label>',eye+'</label>')}</div><p role="alert"></p><button class="go">${T('Save password','Guardar contraseña')}</button>${get(UID)?`<button type="button" class="sm" data-x="close">${T('Cancel','Cancelar')}</button>`:''}`:
  `${fi(T('Email','Correo'),'name="e" type="email" inputmode="email" autocapitalize="none" autocomplete="username"')}<div class="pw">${fi(T('Password','Contraseña'),'name="p" type="password" autocomplete="current-password"').replace('</label>',eye+'</label>')}</div><p role="alert"></p><button class="go">${T('Sign in','Entrar')}</button><button type="button" class="sm" data-x="forgot">${T('Forgot password?','¿Contraseña olvidada?')}</button>`;
 const msg=(t,ok)=>{const p=f.querySelector('p');p.textContent=t;p.className=ok?'ok':''};
 f.onsubmit=async ev=>{ev.preventDefault();const b=f.querySelector('.go');b.disabled=true;msg('');
  try{if(np){const r=await sb.auth.updateUser({password:f.p.value,data:{pw:true}});if(r.error)throw r.error;await enter(r.data.user);}
   else{const r=await sb.auth.signInWithPassword({email:f.e.value.trim(),password:f.p.value});if(r.error)throw r.error;await enter(r.data.user,true)}}
  catch(e){msg(pwErr(e))}
  b.disabled=false};
 f.onclick=async ev=>{const tb=ev.target.closest('[data-x]'),x=tb&&tb.dataset.x;if(x==='eye'){ev.preventDefault();const on=f.p.type==='password';f.p.type=on?'text':'password';tb.setAttribute('aria-pressed',on);tb.setAttribute('aria-label',on?T('Hide password','Ocultar contraseña'):T('Show password','Mostrar contraseña'));return}if(x==='close')return hideLogin();if(x!=='forgot')return;const e=f.e.value.trim();if(!e){f.e.focus();return msg(T('Type your email first.','Escribe primero tu correo.'))}
  tb.disabled=true;try{const r=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.href.split(/[?#]/)[0]});if(r.error)throw r.error;msg(T('If that account exists, an email is on its way.','Si esa cuenta existe, el correo está en camino.'),1)}catch(q){msg(T('That didn’t work. Try again in a while.','No ha funcionado. Inténtalo en un rato.'))}tb.disabled=false};
 const i=f.querySelector('input');if(i&&matchMedia('(hover:hover)').matches)setTimeout(()=>i.focus(),50)};

/* ---------- documents ---------- */
const known={};let last='',cb=null,ecb=null,chan=null,busy=null,again=false,timer=null;
const uid=()=>get(UID);
const pull=async all=>{ /* everything the first time, then only what changed */
 const out=[],size=500;let from=0;
 for(;;){let q=sb.from('docs').select('id,data,updated_at').eq('user_id',uid());if(!all&&last)q=q.gte('updated_at',new Date(Date.parse(last)-10000).toISOString());
  const r=await q.order('updated_at').order('id').range(from,from+size-1);if(r.error)throw r.error;
  for(const d of r.data){if(!last||Date.parse(d.updated_at)>Date.parse(last))last=d.updated_at;if(known[d.id]!==d.updated_at){known[d.id]=d.updated_at;out.push(d)}}
  if(r.data.length<size)return out;from+=size}};
/* Two devices at once. B keeps, for each document, the last version this device and the server agreed on. Saving only works on top of that version; if somebody else saved in between, both changes are combined. */
const BK='ua:b:',B={},H={};let hT=null;
const bGet=id=>{if(!B[id])try{B[id]=JSON.parse(get(BK+id)||'null')}catch(e){}return B[id]||null},bSet=(id,v,d)=>{B[id]={v,d};put(BK+id,JSON.stringify(B[id]))};
const same=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>x in b&&same(a[x],b[x]))};
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const keyed=L=>{const M=new Map();for(const x of L){const k=obj(x)?(typeof x.id==='string'||typeof x.id==='number'?'#'+x.id:null):typeof x==='string'?'s'+x:Array.isArray(x)?'a'+JSON.stringify(x):null;if(k===null||M.has(k))return null;M.set(k,x)}return M};
const merge=(b,m,t)=>{if(same(m,b)||same(m,t))return t;if(same(t,b))return m;
 if(obj(m)&&obj(t)){const o={},q=obj(b)?b:{};for(const k of new Set([...Object.keys(t),...Object.keys(m)])){const im=k in m,it=k in t,ib=k in q;if(im&&it)o[k]=merge(q[k],m[k],t[k]);else if(im){if(!ib||!same(m[k],q[k]))o[k]=m[k]}else if(!ib||!same(t[k],q[k]))o[k]=t[k]}return o}
 if(Array.isArray(m)&&Array.isArray(t)){const q=keyed(Array.isArray(b)?b:[]),M=keyed(m),W=keyed(t);if(!q||!M||!W)return m;const o=[],ks=[...M.keys()],kt=[...W.keys()],kb=[...q.keys()],mine=!same(ks.filter(k=>q.has(k)),kb.filter(k=>M.has(k))),[F,S]=mine?[ks,kt]:[kt,ks],all=F.slice();
  S.forEach((k,i)=>{if(all.includes(k))return;let at=-1;for(let n=i-1;n>=0&&at<0;n--)at=all.indexOf(S[n]);all.splice(at+1,0,k)});
  for(const k of all){const im=M.has(k),it=W.has(k),ib=q.has(k);if(im&&it)o.push(merge(q.get(k),M.get(k),W.get(k)));else if(im){if(!ib||!same(M.get(k),q.get(k)))o.push(M.get(k))}else if(!ib||!same(W.get(k),q.get(k)))o.push(W.get(k))}return o}
 return m};
const held=id=>!!(window.uaHeld&&uaHeld(id)),ms=x=>Date.parse(x)||0;
const give=L=>{if(!cb)return;const ok=[];for(const d of L){if(held(d.id)){H[d.id]=d;continue}delete H[d.id];bSet(d.id,d.updated_at,d.data);ok.push(d)}cb({metadata:{fromCache:false},docs:ok.map(d=>({id:d.id,data:()=>d.data}))});later()};
/* what arrived while this device was saving the same document is shown right after */
const later=()=>{if(hT||!Object.keys(H).length)return;hT=setTimeout(()=>{hT=null;const L=[];for(const id in H){const d=H[id],b=bGet(id);if(b&&b.v&&(b.v===d.updated_at||ms(b.v)>ms(d.updated_at))){delete H[id];continue}if(!held(id)){delete H[id];L.push(d)}}if(L.length)give(L);else later()},400)};
const changes=()=>{if(!cb||leaving)return;if(window.uaFlush&&unsent()&&navigator.onLine)uaFlush();if(busy){again=true;return}
 busy=pull(false).then(L=>{if(L.length)give(L)}).catch(()=>{}).finally(()=>{busy=null;if(again){again=false;changes()}})};
let live=false;
const listen=()=>{if(chan)return;const soon=()=>{clearTimeout(timer);timer=setTimeout(changes,250)};
 chan=sb.channel('docs').on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'user_id=eq.'+uid()},soon).subscribe(s=>{live=s==='SUBSCRIBED';if(live)soon()})};
setInterval(()=>{if((!live||unsent())&&document.visibilityState==='visible')changes()},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')changes()});
addEventListener('online',changes);

const docs={onSnapshot:(f,err)=>{let dead=false;cb=s=>{if(!dead)f(s)};
  pull(true).then(L=>{if(dead)return;listen();give(L)}).catch(e=>{if(!dead)err&&err(e)});
  return()=>{dead=true;for(const k in known)delete known[k];last=''}}};
const docRef=id=>({
 get:async()=>{const r=await sb.from('docs').select('data').eq('user_id',uid()).eq('id',id).maybeSingle();if(r.error)throw r.error;return{exists:!!r.data,data:()=>r.data?r.data.data:undefined}},
 set:async v=>{const T0=()=>sb.from('docs'),chk=r=>{if(r.error)throw r.error;return r.data},put1=(d,ver)=>T0().update({data:d}).eq('user_id',uid()).eq('id',id).eq('updated_at',ver).select('updated_at').then(chk);
  for(let n=0;n<6;n++){let b=bGet(id);
   if(!b){const r=await T0().insert({user_id:uid(),id,data:v}).select('updated_at').single();if(!r.error){known[id]=r.data.updated_at;bSet(id,r.data.updated_at,v);return}if(r.error.code!=='23505')throw r.error}
   else if(b.v){const r=await put1(v,b.v);if(r.length){known[id]=r[0].updated_at;bSet(id,r[0].updated_at,v);return}}
   const t=chk(await T0().select('data,updated_at').eq('user_id',uid()).eq('id',id).maybeSingle());if(!t){delete B[id];put(BK+id);continue}
   const m=merge(b?b.d:undefined,v,t.data);let ver=t.updated_at;if(!same(m,t.data)){const r=await put1(m,ver);if(!r.length)continue;ver=r[0].updated_at}
   known[id]=ver;if(same(m,v))bSet(id,ver,v);else{bSet(id,'',v);H[id]={id,data:m,updated_at:ver};later()}return}
  throw Error('busy')},
 delete:async()=>{const r=await sb.from('docs').delete().eq('user_id',uid()).eq('id',id);if(r.error)throw r.error}});
const sugRef=u=>({
 get:async()=>{const r=await sb.from('suggestions').select('items').eq('user_id',u).maybeSingle();if(r.error)throw r.error;return{exists:!!r.data,data:()=>r.data?{items:r.data.items}:undefined}},
 set:async v=>{const items=v.items||[];const r=u===uid()?await sb.from('suggestions').upsert({user_id:u,items},{onConflict:'user_id'}):await sb.from('suggestions').update({items}).eq('user_id',u);if(r.error)throw r.error;if(sugGo)sugGo()},
 delete(){return this.set({items:[]})}});
let sugGo=null;
const sugs={onSnapshot:(f,err)=>{const go=sugGo=()=>sb.from('suggestions').select('user_id,items').then(r=>r.error?err&&err(r.error):f({docs:r.data.map(x=>({id:x.user_id,data:()=>({items:x.items})}))}));go();
  const c=sb.channel('sug').on('postgres_changes',{event:'*',schema:'public',table:'suggestions'},go).subscribe();return()=>sb.removeChannel(c)}};
const db={collection:p=>p==='suggestions'?sugs:docs,doc:p=>{const a=p.split('/'),id=a.pop();return a[0]==='suggestions'?sugRef(id):docRef(id)}};
const user={id:async()=>uid(),admin:()=>get(ADM)==='1'};
window.claude={use:async n=>{if(n!=='db'&&n!=='user'&&n!=='mcp')return null;await isReady;return n==='db'?db:n==='user'?user:mcp}};

/* ---------- Google Calendar ---------- */
let gPr=false,gt=null,gx=0,gState=null,gMail='',gAt=0,gWait=null; /* gState: null unknown, 'on', 'off', 'again', 'none' */
const gFn=async(action,b)=>{const r=await sb.functions.invoke('google',{body:{action,...b}});if(r.error)throw{code:'error'};return r.data||{}};
const gSet=j=>{const o=gState;if(j.connected){gt=j.token;gx=Date.now()+(j.expires-120)*1e3;gMail=j.email||'';gPr=!!j.prices;gState='on'}else{gPr=false;gt=null;gMail=j.email||'';gState=j.error==='not_configured'?'none':j.again?'again':'off'}gAt=Date.now();if(o!==gState&&window.uaDraw)uaDraw()};
const gTok=()=>{if(gt&&Date.now()<gx)return Promise.resolve(gt);
 if(gState&&gState!=='on'&&Date.now()-gAt<3e5)return Promise.reject({code:gState==='again'?'approval_required':'unavailable'});
 return gWait=gWait||gFn('token').then(j=>{if(j.error&&j.error!=='not_configured')throw{code:'error'};gSet(j);if(!gt)throw{code:gState==='again'?'approval_required':'unavailable'};return gt}).finally(()=>{gWait=null})};
const nap=t=>new Promise(r=>setTimeout(r,t));
const gApi=async(method,path,q,body,n=0)=>{const t=await gTok(),u=new URL(/^https:/.test(path)?path:'https://www.googleapis.com/calendar/v3/'+path);for(const k in q||{})for(const v of[].concat(q[k]))if(v!=null&&v!=='')u.searchParams.append(k,v);
 let r;try{r=await fetch(u,{method,headers:{Authorization:'Bearer '+t,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}catch(e){throw{code:'error'}}
 if(r.ok)return r.status===204?{}:r.json();
 const j=await r.json().catch(()=>({})),why=(((j.error||{}).errors||[])[0]||{}).reason||'';
 if(r.status===401&&!n){gt=null;return gApi(method,path,q,body,n+1)}
 if((r.status===429||r.status>=500||/rateLimit/i.test(why))&&n<3){await nap(600*2**n+Math.random()*300);return gApi(method,path,q,body,n+1)}
 if(r.status===403&&/SERVICE_DISABLED|has not been used in project/.test(JSON.stringify(j.error||'')))throw{code:'api_off',status:403};
 throw{code:r.status===403&&/insufficient/i.test(why+JSON.stringify(j.error||''))?'approval_required':'error',status:r.status}};
const TZ=()=>Intl.DateTimeFormat().resolvedOptions().timeZone,iso=x=>new Date(x).toISOString(),cal=i=>'calendars/'+encodeURIComponent(i.calendarId||'primary')+'/events';
const gBody=i=>{const b={};for(const f of['summary','description','location'])if(i[f]!==undefined)b[f]=i[f];
 if(i.startTime){const all=!!i.allDay;for(const[f,v]of[['start',i.startTime],['end',i.endTime]])if(v)b[f]=all?{date:v.slice(0,10),dateTime:null,timeZone:null}:{dateTime:v,date:null,timeZone:TZ()}}
 if(i.overrideReminders)b.reminders={useDefault:false,overrides:i.overrideReminders.map(x=>({method:x.method,minutes:x.minutes}))};else if(i.useDefaultReminders!==undefined)b.reminders={useDefault:!!i.useDefaultReminders};
 if(i.recurrenceData)b.recurrence=i.recurrenceData;if(i.availability)b.transparency=/FREE/.test(i.availability)?'transparent':'opaque';if(i.colorId)b.colorId=i.colorId;return b};
/* Google may refuse a reminder set after the start of an all-day event: keep the others, or use the calendar's own */
const gSend=async(m,p,i)=>{const b=gBody(i),q={sendUpdates:i.notificationLevel==='NONE'?'none':'all'};if(m==='POST')for(const f of['start','end'])if(b[f])for(const k in b[f])if(b[f][k]===null)delete b[f][k];
 try{return await gApi(m,p,q,b)}catch(e){const o=b.reminders&&b.reminders.overrides;if(e.status===400&&o&&o.some(x=>x.minutes<0)){const k=o.filter(x=>x.minutes>=0);b.reminders=k.length?{useDefault:false,overrides:k}:{useDefault:true};return gApi(m,p,q,b)}throw e}};
const TY={DEFAULT:'default',BIRTHDAY:'birthday',OUT_OF_OFFICE:'outOfOffice',FOCUS_TIME:'focusTime',WORKING_LOCATION:'workingLocation',FROM_GMAIL:'fromGmail'};
const TOOLS={
 list_events:async i=>{const j=await gApi('GET',cal(i),{singleEvents:true,orderBy:'startTime',maxResults:i.pageSize||250,timeMin:i.startTime&&iso(i.startTime),timeMax:i.endTime&&iso(i.endTime),timeZone:TZ(),pageToken:i.pageToken,eventTypes:(i.eventType||[]).map(x=>TY[x])});
  return{nextPageToken:j.nextPageToken,events:(j.items||[]).map(e=>({...e,eventType:e.eventType==='birthday'?'BIRTHDAY':'DEFAULT',useDefaultReminders:e.reminders?!!e.reminders.useDefault:undefined,overrideReminders:e.reminders&&e.reminders.overrides}))}},
 list_calendars:async()=>{const j=await gApi('GET','users/me/calendarList',{maxResults:250});return{calendars:(j.items||[]).map(c=>({...c,summary:c.summaryOverride||c.summary}))}},
 create_event:i=>gSend('POST',cal(i),i),update_event:i=>gSend('PATCH',cal(i)+'/'+encodeURIComponent(i.eventId),i),
 delete_event:async i=>{try{await gApi('DELETE',cal(i)+'/'+encodeURIComponent(i.eventId),{sendUpdates:i.notificationLevel==='NONE'?'none':'all'})}catch(e){if(e.status!==404&&e.status!==410)throw e}return{}}};
/* The price sheet: the app creates it and can only open that one */
const shT=(id,x='')=>'https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(id)+x,shV=(i,x='')=>shT(i.spreadsheetId,'/values/'+encodeURIComponent(i.range)+x);
const SHEETS={
 create_spreadsheet:i=>gApi('POST','https://sheets.googleapis.com/v4/spreadsheets',{fields:'spreadsheetId'},{properties:{title:i.title,locale:'en_US',autoRecalc:'MINUTE'},sheets:[{properties:{title:i.tab}}]}),
 get_values:i=>gApi('GET',shV(i),{valueRenderOption:'UNFORMATTED_VALUE'}),
 update_values:i=>gApi('PUT',shV(i),{valueInputOption:'RAW'},{values:i.values}),
 update_formulas:i=>gApi('PUT',shV(i),{valueInputOption:'USER_ENTERED'},{values:i.formulas}),
 batch_clear_values:i=>gApi('POST',shT(i.spreadsheetId,'/values:batchClear'),{},{ranges:i.ranges})};
const mcp={callTool:async(server,tool,input)=>{if(server==='Google Sheets'&&SHEETS[tool]){try{return{payload:await SHEETS[tool](input||{})}}catch(e){throw e.status===404?{code:'gone'}:e}}if(server!=='Google Calendar'||!TOOLS[tool])throw{code:'unavailable'};return{payload:await TOOLS[tool](input||{})}}};
const gBack=async()=>{const b=back;back=null;if(!b)return;const no=t=>setTimeout(()=>say(t),1200);
 if(b.error||!b.code)return no(b.error==='access_denied'?T('Google wasn’t connected.','No se conectó Google.'):T('Google didn’t finish the connection. Try again.','Google no terminó la conexión. Inténtalo otra vez.'));
 try{const j=await gFn('finish',{code:b.code,state:b.state});if(j.connected){gSet(j);if(window.uaGoogle)uaGoogle(1);const w=get('ua:pr');put('ua:pr');if(w&&j.prices&&window.uaPrices)return uaPrices();if(w)return no(T('Tick the Google Drive box on Google’s page to get prices, then try again.','Marca la casilla de Google Drive en la página de Google para tener precios, e inténtalo otra vez.'));no(T('Google Calendar connected','Google Calendar conectado'))}
  else no(j.error==='scope'?T('Tick the calendar boxes on Google’s page so it can sync, then try again.','Marca las casillas del calendario en la página de Google para que sincronice, e inténtalo otra vez.'):T('Google didn’t finish the connection. Try again.','Google no terminó la conexión. Inténtalo otra vez.'))}
 catch(e){no(T('Google didn’t finish the connection. Try again.','Google no terminó la conexión. Inténtalo otra vez.'))}};

/* ---------- notifications on this device ---------- */
const PK='ua:push';let pState=null; /* 'none' not possible here, 'blocked', 'off', 'on' */
const pSet=v=>{const o=pState;pState=v;if(o!==v&&window.uaDraw)uaDraw()},pCan=()=>'Notification'in window&&'PushManager'in window&&'serviceWorker'in navigator;
const pReg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,x)=>setTimeout(()=>x(Error('worker')),10000))]);
const pFn=async b=>{const r=await sb.functions.invoke('notify',{body:b});if(r.error)throw r.error;return r.data||{}};
const pNew=async reg=>{const k=(await pFn({action:'key'})).key,b=Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b})};
const pSave=async(reg,s)=>{const row=x=>{const j=x.toJSON();return{endpoint:x.endpoint,user_id:uid(),p256dh:j.keys.p256dh,auth:j.keys.auth,tz:TZ(),seen_at:new Date().toISOString()}};let r=await sb.from('push_subs').upsert(row(s),{onConflict:'endpoint'});
 if(r.error&&r.error.code==='42501'){await s.unsubscribe();s=await pNew(reg);r=await sb.from('push_subs').upsert(row(s),{onConflict:'endpoint'})} /* this browser belonged to another account */
 if(r.error)throw r.error;put(PK,JSON.stringify([s.endpoint,TZ(),new Date().toLocaleDateString('sv')]));return s};
const pCheck=async()=>{if(!pCan())return pSet('none');if(Notification.permission==='denied')return pSet('blocked');if(Notification.permission!=='granted'||!get(PK))return pSet('off');pSet('on');
 try{const reg=await pReg(),s=await reg.pushManager.getSubscription();if(!s)await pSave(reg,await pNew(reg));else if(JSON.stringify([s.endpoint,TZ(),new Date().toLocaleDateString('sv')])!==get(PK))await pSave(reg,s)}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&pState&&!leaving)pCheck()});
const pStop=async()=>{const reg=await pReg(),s=await reg.pushManager.getSubscription();if(s){await sb.from('push_subs').delete().eq('endpoint',s.endpoint);await s.unsubscribe()}put(PK)};
if(pCan())navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&typeof e.data.go==='string'&&window.uaGo)uaGo(e.data.go)});

/* ---------- prices Google Finance doesn't have: crypto (CoinGecko) and metals (gold-api.com) ---------- */
const COIN={BTC:'bitcoin',ETH:'ethereum',SOL:'solana',HYPE:'hyperliquid',XRP:'ripple',BNB:'binancecoin',DOGE:'dogecoin',ADA:'cardano',AVAX:'avalanche-2',LINK:'chainlink',DOT:'polkadot',LTC:'litecoin',TRX:'tron',TON:'the-open-network',SUI:'sui',NEAR:'near',ATOM:'cosmos',UNI:'uniswap',XLM:'stellar',BCH:'bitcoin-cash',USDT:'tether',USDC:'usd-coin'};
const quotes=async(L,signal)=>{const out={},J=async u=>{const r=await fetch(u,{signal});if(!r.ok)throw 0;return r.json()},C=[],jobs=[];
 for(const x of L){const mt=x.k==='gold'?'XAU':x.k==='silver'?'XAG':'';if(mt){jobs.push(J('https://api.gold-api.com/price/'+mt).then(j=>{if(+j.price>0)out[x.id]={p:+j.price,c:null,pc:null,cur:'USD',src:'gold-api.com'}}));continue}
  const m=x.k==='crypto'&&x.q.match(/^([A-Z0-9]{2,10}?)(USDT|USDC|USD|EUR)?$/);if(m)C.push({x,s:m[1],cur:m[2]==='EUR'?'eur':'usd'})}
 const ask=(by,A,key)=>A.length&&jobs.push(J('https://api.coingecko.com/api/v3/simple/price?'+new URLSearchParams({[by]:[...new Set(A.map(key))].join(','),vs_currencies:'usd,eur',include_24hr_change:'true'})).then(j=>A.forEach(a=>{const r=j[key(a)]||{},p=+r[a.cur],q=r[a.cur+'_24h_change'];if(p>0){const pc=typeof q==='number'?q:null;out[a.x.id]={p,pc,c:pc==null?null:p-p/(1+pc/100),cur:a.cur.toUpperCase(),src:'CoinGecko'}}})));
 ask('ids',C.filter(a=>COIN[a.s]),a=>COIN[a.s]);ask('symbols',C.filter(a=>!COIN[a.s]),a=>a.s.toLowerCase());
 await Promise.allSettled(jobs);return out};

/* ---------- automatic steps ---------- */
const ST='ua:st';let stRow,stAt=0,stWait=0;try{stRow=JSON.parse(get('ua:sr')||'null')||undefined}catch(e){} /* undefined: not known yet, null: not set up */
const stCheck=async()=>{stAt=Date.now();try{const r=await sb.from('step_links').select('created_at,seen_at').eq('user_id',uid()).maybeSingle();if(r.error)throw r.error;const o=JSON.stringify(stRow||null);stRow=r.data||null;put('ua:sr',stRow&&stRow.seen_at?JSON.stringify(stRow):null);if(stRow&&stRow.seen_at)put(ST);if(JSON.stringify(stRow)!==o){const w=stWait;stWait=0;if(w)changes();if(window.uaStep)uaStep()}}catch(e){}};
/* asks Ultimate Steps on this phone to send right now, and waits for it up to 15 seconds */
const stPull=async()=>{if(stWait)return;stWait=1;uaStep();location.href='intent://refresh#Intent;scheme=ultimatesteps;package=app.ultimate.steps;S.browser_fallback_url='+encodeURIComponent(location.origin+location.pathname+'?go=me&st=1')+';end';for(let i=0;i<10&&stWait;i++){await nap(1500);if(stWait)await stCheck()}if(stWait){stWait=0;uaStep();say(T('Your phone didn’t send them. Open Ultimate Steps to see why.','Tu móvil no los envió. Abre Ultimate Steps para ver por qué.'))}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&stRow&&sb&&get(UID)&&!leaving)stCheck()});
setTimeout(()=>{if(stRow===undefined&&sb&&get(UID)&&!leaving)stCheck()},2500);
setInterval(()=>{if(stRow&&!stRow.seen_at&&document.visibilityState==='visible'&&sb&&get(UID)&&!leaving)stCheck()},10000);

/* ---------- Claude ---------- */
const CL='ua:cl',MCP=(C.url||'').replace(/\/+$/,'')+'/functions/v1/mcp';let cIds=null; /* null: not known yet */
const cCheck=async()=>{try{const r=await sb.auth.oauth.listGrants();if(r.error)throw r.error;const o=cIds;cIds=(r.data||[]).map(g=>g.client&&(g.client.id||g.client.client_id)).filter(Boolean);put(CL,cIds.length?'1':null);if((!o||o.length!==cIds.length)&&window.uaDraw)uaDraw()}catch(e){}};
const cGo=t=>{const q='claude.ai/new?q='+encodeURIComponent(t),w='https://'+q,u=/Android/i.test(navigator.userAgent)?'intent://'+q+'#Intent;scheme=https;package=com.anthropic.claude;S.browser_fallback_url='+encodeURIComponent(w)+';end':w;if(u!==w){location.href=u;return}const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};

/* ---------- weather (Open-Meteo, free, no account) ---------- */
const wc=c=>c===0||c===1?'clear':c===2?'partly':c===3?'cloudy':c===45||c===48?'fog':c>=51&&c<=57?'drizzle':c>=61&&c<=67||c>=80&&c<=82?'rain':c>=71&&c<=77||c===85||c===86?'snow':c>=95?'storm':'cloudy';
const weather=async(loc,signal)=>{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${(+loc.lat).toFixed(3)}&longitude=${(+loc.lon).toFixed(3)}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,{signal});if(!r.ok)throw{code:r.status===429?'rate_limited':'error'};const j=await r.json();return{temp:j.current.temperature_2m,hi:j.daily.temperature_2m_max[0],lo:j.daily.temperature_2m_min[0],code:wc(j.current.weather_code),src:'Open-Meteo',obs:String(j.current.time||'').slice(11,16)}};

/* ---------- account ---------- */
const say=(t,o)=>window.uaToast?window.uaToast(t,o):alert(t);
const unsent=()=>{try{return Object.keys(JSON.parse(get(LS+'outbox')||'{}')||{}).length}catch(e){return 0}};
let armed=0;
const LC={black:'#000000',white:'#ffffff',pink:'#ff5f7a',orange:'#ff8a3d',yellow:'#ffb23f',green:'#3ddc97',teal:'#2ed3c6',blue:'#36a3ff',indigo:'#7c7cff',purple:'#a77bff',magenta:'#ff5fd2',gray:'#8a94a6'},LK='ua:logo';
const MARK='<g fill="none" stroke="currentColor" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"><path d="M152 404L256 150L360 404"/><path d="M152 116V212a104 104 0 0 0 208 0V116"/></g>';
const lgOf=v=>{const[a,b]=String(v||'').split('-');return LC[a]&&LC[b]&&a!==b?[a,b]:['black','white']},tile=v=>{const[a,b]=lgOf(v);return`<svg viewBox="0 0 512 512" class="lgt" style="color:${LC[b]}" aria-hidden="true"><rect width="512" height="512" rx="116" fill="${LC[a]}"/><g transform="translate(256 260) scale(.8) translate(-256 -260)">${MARK}</g></svg>`};
let lgNow='';const logo=v=>{const k=lgOf(v).join('-');if(k===lgNow)return;lgNow=k;put(LK,k==='black-white'?null:k);const d=k==='black-white'?'':k,h=(q,x)=>{const e=document.querySelector(q);if(e)e.href=x};h('link[rel=manifest]',d?`icons/u/${d}.webmanifest`:'manifest.webmanifest');h('link[rel=icon]',d?`icons/u/${d}-192.png`:'icons/icon-192.png');h('link[rel=apple-touch-icon]',d?`icons/u/${d}-192.png`:'icons/icon-192.png')};
/* load screen: the logo in its colors with the name below, until the planner or the sign-in page is there */
const load=()=>{const[a,b]=lgOf(get(LK)),t0=Date.now(),d=document.createElement('div');d.id='uald';d.setAttribute('translate','no');
 d.style.cssText=`position:fixed;inset:0;z-index:99998;background:${LC[a]};color:${LC[b]};zoom:calc(1/var(--z,1));transition:opacity .25s`;
 d.innerHTML='<svg viewBox="110 74 292 372" aria-hidden="true" style="position:absolute;left:50%;top:50%;height:112px;translate:-50% -50%">'+MARK+'</svg><div style="position:absolute;left:0;right:0;top:calc(50% + 84px);text-align:center;font:600 22px/1.2 Sora,system-ui,sans-serif">Ultimate App</div>';document.body.prepend(d);
 let out=0;const end=()=>{if(out)return;out=1;clearInterval(t);setTimeout(()=>{d.style.opacity=0;d.style.pointerEvents='none';setTimeout(()=>d.remove(),280)},Math.max(0,700-(Date.now()-t0)))},
 t=setInterval(()=>{const m=document.getElementById('app');if(document.documentElement.classList.contains('ualock')||m&&!m.querySelector(':scope>.loading')||Date.now()-t0>1e4)end()},60)};
const UA=window.UA={load,mail:()=>get(MAIL)||'',weather,logo,tile,lgOf,LC,
 gUI:()=>{if(gState===null&&!gWait)gTok().catch(()=>{});const b=(a,t)=>`<button type="button" class="btn g" onclick="UA.${a}()">${t}</button>`;
  return gState==='on'?`<div class="row" style="justify-content:space-between"><span class="mut" translate="no" style="overflow-wrap:anywhere">${gMail.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')}</span>${b('gOff',T('Disconnect','Desconectar'))}</div>`:gState==='none'?'':b('gOn',gState==='again'?T('Reconnect Google','Volver a conectar Google'):T('Connect Google','Conectar Google'))},
 gIs:()=>gState,
 gOn:async()=>{try{const j=await gFn('start');if(j.url)return location.assign(j.url);say(T('Google isn’t set up yet.','Google aún no está configurado.'))}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 gPr:()=>gPr,
 gPrices:async()=>{if(!gPr)try{await gTok()}catch(e){}if(gPr)return uaPrices();try{const j=await gFn('start',{prices:true});if(j.url){put('ua:pr','1');return location.assign(j.url)}say(T('Google isn’t set up yet.','Google aún no está configurado.'))}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 quotes,
 gOff:async()=>{try{await gFn('disconnect');gSet({connected:false});if(window.uaGoogle)uaGoogle(0)}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 cOn:()=>!!get(CL),cUrl:MCP,cAsk:t=>cGo(t),cLook:cCheck,
 cCopy:async()=>{try{await navigator.clipboard.writeText(MCP);say(T('Address copied','Dirección copiada'))}catch(e){say(T('Hold the address to copy it','Mantén pulsada la dirección para copiarla'))}},
 cOff:async()=>{try{if(!cIds)await cCheck();for(const id of cIds||[]){const r=await sb.auth.oauth.revokeGrant({clientId:id});if(r.error)throw r.error}cIds=[];put(CL);uaDraw();say(T('Claude is disconnected','Claude está desconectado'))}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 stIs:()=>{if(Date.now()-stAt>30000&&get(UID))setTimeout(stCheck,0);return stRow},stUrl:()=>{const t=get(ST);return t?(C.url||'').replace(/\/+$/,'')+'/functions/v1/steps/'+t:''},
 stNew:async()=>{try{const b=crypto.getRandomValues(new Uint8Array(32)),t=btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');let r=await sb.from('step_links').delete().eq('user_id',uid());if(r.error)throw r.error;r=await sb.from('step_links').insert({user_id:uid(),hash:h});if(r.error)throw r.error;put(ST,t);stRow={seen_at:null};stAt=Date.now();uaDraw()}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 stLook:stCheck,stPull,stBusy:()=>!!stWait,stOld:stOld,
 stCopy:async()=>{try{await navigator.clipboard.writeText(UA.stUrl());say(T('Address copied','Dirección copiada'))}catch(e){say(T('Hold the address to copy it','Mantén pulsada la dirección para copiarla'))}},
 stOff:async()=>{try{const r=await sb.from('step_links').delete().eq('user_id',uid());if(r.error)throw r.error;put(ST);put('ua:sr');stRow=null;uaDraw()}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 go,pIs:()=>pState,
 pOn:async()=>{let p='';try{p=await Notification.requestPermission()}catch(e){}if(p!=='granted')return pCheck();
  try{const reg=await pReg();await pSave(reg,await reg.pushManager.getSubscription()||await pNew(reg));pSet('on');say(T('This device will get your notifications','Este dispositivo recibirá tus notificaciones'))}
  catch(e){say(T('It couldn’t be set up. Check your connection and try again.','No se pudo activar. Comprueba tu conexión e inténtalo otra vez.'))}},
 pOff:async()=>{try{await pStop();pSet('off')}catch(e){say(T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'))}},
 pTest:async()=>{try{const reg=await pReg(),s=await reg.pushManager.getSubscription(),j=s?await pFn({action:'test',endpoint:s.endpoint}):{};if(j.result==='ok')return say(T('Test sent','Prueba enviada'));if(j.result==='gone'||j.error==='device'||!s){await pSave(reg,await pNew(reg));return say(T('Renewed on this device. Send the test again.','Renovado en este dispositivo. Envía la prueba otra vez.'))}throw 0}catch(e){say(T('The test didn’t go out. Try again.','La prueba no salió. Inténtalo de nuevo.'))}},
 newPassword:()=>login('new'),
 needPw:()=>get(NP)==='1',
 /* creates the first password: '' = done, 'mail' = the login is old and the email link finishes it, other text = what went wrong */
 firstPw:async p=>{try{const r=await sb.auth.updateUser({password:p,data:{pw:true}});if(r.error)throw r.error;put(NP);return''}catch(e){const c=e&&e.code;
  if(c==='same_password'){try{await sb.auth.updateUser({data:{pw:true}})}catch(q){}put(NP);return''}
  if(/reauthentication|current_password/.test(c||'')){try{const r=await sb.auth.resetPasswordForEmail(get(MAIL),{redirectTo:location.href.split(/[?#]/)[0]});if(!r.error)return'mail'}catch(q){}}return pwErr(e)}},
 signOut:async()=>{if(unsent()&&Date.now()-armed>6000){armed=Date.now();return say(T('Some changes haven’t synced yet and would be lost. Tap again to sign out anyway.','Hay cambios sin sincronizar que se perderían. Toca otra vez para salir igualmente.'))}
  leaving=true;if(get(PK))try{await Promise.race([pStop(),nap(4000)])}catch(e){}put(PK);try{await sb.auth.signOut({scope:'local'})}catch(e){}wipe();put(UID);put(MAIL);put(ADM);put(NP);put(CL);put(ST);put('ua:sr');put('ua:auth');location.reload()},
 download:async()=>{try{const D={};let from=0;for(;;){const r=await sb.from('docs').select('id,data').eq('user_id',uid()).order('id').range(from,from+499);if(r.error)throw r.error;r.data.forEach(d=>D[d.id]=d.data);if(r.data.length<500)break;from+=500}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'ultimate-app',v:1,docs:D})],{type:'application/json'}));a.download='ultimate-app-backup-'+new Date().toLocaleDateString('sv')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  catch(e){say(T('Couldn’t download it. Check your connection.','No se pudo descargar. Comprueba tu conexión.'))}},
 pick:()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>i.files[0]&&UA.restore(i.files[0]);i.click()},
 restore:async file=>{let j;try{j=JSON.parse(await file.text())}catch(e){}
  const ok=j&&j.app==='ultimate-app'&&j.docs&&typeof j.docs==='object'&&Object.entries(j.docs).every(([k,v])=>k.length<=80&&v&&typeof v==='object');if(!ok)return say(T('That file isn’t a backup of this app.','Ese archivo no es una copia de esta app.'));
  const E=Object.entries(j.docs);say(T('Restoring your data','Restaurando tus datos'));
  try{let L=[],n=0;const send=async()=>{if(!L.length)return;const r=await sb.from('docs').upsert(L,{onConflict:'user_id,id'});if(r.error)throw r.error;L=[];n=0};
   for(const [id,data] of E){const z=JSON.stringify(data).length;if(L.length&&(n+z>7e5||L.length>=100))await send();L.push({user_id:uid(),id,data});n+=z}await send();
   leaving=true;wipe();location.reload()}
  catch(e){say(T('It stopped halfway. Check your connection and restore the file again.','Se paró a medias. Comprueba tu conexión y restaura el archivo otra vez.'))}}};

/* ---------- start ---------- */
if(!sb)login();else{
 const known0=get(UID);let recover=false;
 sb.auth.onAuthStateChange((e,s)=>{if(e==='PASSWORD_RECOVERY'){recover=true;setTimeout(()=>login('new'),0)}else if(e==='SIGNED_OUT'&&!leaving&&get(UID)){setTimeout(()=>login(),0)}});

 sb.auth.getSession().then(({data,error})=>{const s=data&&data.session;if(s){if(!recover)enter(s.user);return}
  if(known0&&(error||!navigator.onLine)&&get('ua:auth')){hideLogin();return ready()} /* offline: open with what's saved here */
  login()})}
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
