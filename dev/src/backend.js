/* Login, storage and sync. Gives the app the same small interface it already uses (window.claude.use). */
(()=>{
const C=window.UA_CONFIG||{},UID='ua:uid',MAIL='ua:mail',ADM='ua:admin',LS='planner:';
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const ES=()=>{const l=document.documentElement.lang;return get(UID)&&l?l.startsWith('es'):/^es/i.test(navigator.language||'')};
const T=(a,b)=>ES()?b:a;
const sb=C.url&&C.key?supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'ua:auth'}}):null;
let ready,isReady=new Promise(r=>ready=r),leaving=false;
/* keep: device settings such as text size and layout stay when the account changes */
const KEEP=['bg','calmode','phoneview','pcview','device','fsz'].map(k=>LS+k);
const wipe=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith(LS)&&!KEEP.includes(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}};
const enter=async(u,fresh)=>{
 if(get(UID)&&get(UID)!==u.id)wipe();
 put(UID,u.id);put(MAIL,u.email||'');
 if(fresh||get(ADM)==null){try{const r=await sb.rpc('is_admin');if(!r.error)put(ADM,r.data?'1':'0')}catch(e){}}
 hideLogin();ready()};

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
 if(!box){const s=document.createElement('style');s.textContent=css;box=document.createElement('div');box.id='ual';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('translate','no');const w=document.createElement('div');w.className='in';w.innerHTML='<div class="hd"><svg viewBox="110 74 292 372" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"><path d="M152 404L256 150L360 404"/><path d="M152 116V212a104 104 0 0 0 208 0V116"/></g></svg><h1>Ultimate App</h1></div>';w.append(document.createElement('form'));box.append(s,w);const add=()=>{document.body.appendChild(box);document.documentElement.classList.add('ualock')};document.body?add():addEventListener('DOMContentLoaded',add)}
 const f=box.querySelector('form'),np=mode==='new';
 const eye=`<button type="button" class="eye" data-x="eye" aria-pressed="false" aria-label="${T('Show password','Mostrar contraseña')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path class="x" d="M4 4l16 16"/></svg></button>`,fi=(l,a)=>`<label><span>${l}</span><input placeholder="${l}" ${a} required></label>`;
 f.innerHTML=!sb?`<p>${T('This copy isn’t connected to its database yet.','Esta copia aún no está conectada a su base de datos.')}</p>`:np?
  `<div class="pw">${fi(T('New password','Contraseña nueva'),'name="p" type="password" autocomplete="new-password"').replace('</label>',eye+'</label>')}</div><p role="alert"></p><button class="go">${T('Save password','Guardar contraseña')}</button>${get(UID)?`<button type="button" class="sm" data-x="close">${T('Cancel','Cancelar')}</button>`:''}`:
  `${fi(T('Email','Correo'),'name="e" type="email" inputmode="email" autocapitalize="none" autocomplete="username"')}<div class="pw">${fi(T('Password','Contraseña'),'name="p" type="password" autocomplete="current-password"').replace('</label>',eye+'</label>')}</div><p role="alert"></p><button class="go">${T('Sign in','Entrar')}</button><button type="button" class="sm" data-x="forgot">${T('Forgot password?','¿Contraseña olvidada?')}</button>`;
 const msg=(t,ok)=>{const p=f.querySelector('p');p.textContent=t;p.className=ok?'ok':''};
 f.onsubmit=async ev=>{ev.preventDefault();const b=f.querySelector('.go');b.disabled=true;msg('');
  try{if(np){const r=await sb.auth.updateUser({password:f.p.value});if(r.error)throw r.error;await enter(r.data.user);}
   else{const r=await sb.auth.signInWithPassword({email:f.e.value.trim(),password:f.p.value});if(r.error)throw r.error;await enter(r.data.user,true)}}
  catch(e){const c=e&&e.code,s=e&&e.status;msg(c==='invalid_credentials'?T('Wrong email or password.','Correo o contraseña incorrectos.'):c==='weak_password'?T('Choose a longer or less common password.','Elige una contraseña más larga o menos común.'):c==='same_password'?T('That’s already your password.','Esa ya es tu contraseña.'):s===429?T('Too many attempts. Wait a few minutes.','Demasiados intentos. Espera unos minutos.'):!s?T('No connection. Try again.','Sin conexión. Inténtalo de nuevo.'):T('That didn’t work. Try again.','No ha funcionado. Inténtalo de nuevo.'))}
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
const give=L=>cb&&cb({metadata:{fromCache:false},docs:L.map(d=>({id:d.id,data:()=>d.data}))});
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
 set:async v=>{const r=await sb.from('docs').upsert({user_id:uid(),id,data:v},{onConflict:'user_id,id'}).select('updated_at').single();if(r.error)throw r.error;known[id]=r.data.updated_at},
 delete:async()=>{const r=await sb.from('docs').delete().eq('user_id',uid()).eq('id',id);if(r.error)throw r.error}});
const sugRef=u=>({
 get:async()=>{const r=await sb.from('suggestions').select('items').eq('user_id',u).maybeSingle();if(r.error)throw r.error;return{exists:!!r.data,data:()=>r.data?{items:r.data.items}:undefined}},
 set:async v=>{const items=v.items||[];const r=u===uid()?await sb.from('suggestions').upsert({user_id:u,items},{onConflict:'user_id'}):await sb.from('suggestions').update({items}).eq('user_id',u);if(r.error)throw r.error;if(sugGo)sugGo()}});
let sugGo=null;
const sugs={onSnapshot:(f,err)=>{const go=sugGo=()=>sb.from('suggestions').select('user_id,items').then(r=>r.error?err&&err(r.error):f({docs:r.data.map(x=>({id:x.user_id,data:()=>({items:x.items})}))}));go();
  const c=sb.channel('sug').on('postgres_changes',{event:'*',schema:'public',table:'suggestions'},go).subscribe();return()=>sb.removeChannel(c)}};
const db={collection:p=>p==='suggestions'?sugs:docs,doc:p=>{const a=p.split('/'),id=a.pop();return a[0]==='suggestions'?sugRef(id):docRef(id)}};
const user={id:async()=>uid(),admin:()=>get(ADM)==='1'};
window.claude={use:async n=>{if(n!=='db'&&n!=='user')return null;await isReady;return n==='db'?db:user}};

/* ---------- weather (Open-Meteo, free, no account) ---------- */
const wc=c=>c===0||c===1?'clear':c===2?'partly':c===3?'cloudy':c===45||c===48?'fog':c>=51&&c<=57?'drizzle':c>=61&&c<=67||c>=80&&c<=82?'rain':c>=71&&c<=77||c===85||c===86?'snow':c>=95?'storm':'cloudy';
const weather=async(loc,signal)=>{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${(+loc.lat).toFixed(3)}&longitude=${(+loc.lon).toFixed(3)}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,{signal});if(!r.ok)throw{code:r.status===429?'rate_limited':'error'};const j=await r.json();return{temp:j.current.temperature_2m,hi:j.daily.temperature_2m_max[0],lo:j.daily.temperature_2m_min[0],code:wc(j.current.weather_code),src:'Open-Meteo',obs:String(j.current.time||'').slice(11,16)}};

/* ---------- account ---------- */
const say=(t,o)=>window.uaToast?window.uaToast(t,o):alert(t);
const unsent=()=>{try{return Object.keys(JSON.parse(get(LS+'outbox')||'{}')||{}).length}catch(e){return 0}};
let armed=0;
const UA=window.UA={mail:()=>get(MAIL)||'',weather,
 newPassword:()=>login('new'),
 signOut:async()=>{if(unsent()&&Date.now()-armed>6000){armed=Date.now();return say(T('Some changes haven’t synced yet and would be lost. Tap again to sign out anyway.','Hay cambios sin sincronizar que se perderían. Toca otra vez para salir igualmente.'))}
  leaving=true;try{await sb.auth.signOut({scope:'local'})}catch(e){}wipe();put(UID);put(MAIL);put(ADM);put('ua:auth');location.reload()},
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
