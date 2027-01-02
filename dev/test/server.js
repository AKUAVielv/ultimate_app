// Stand-in for the online service: same calls, real Postgres, real row security.
const http=require('http'),fs=require('fs'),path=require('path'),{Pool}=require('pg');require('pg').types.setTypeParser(1184,x=>x.replace(' ','T').replace(/([+-]\d\d)$/,'$1:00'));const pool=new Pool({host:'/tmp',port:5599,user:'postgres',database:'postgres'});
const SITE=path.join(__dirname,'../site'),b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let down=false;
const tok=u=>b({alg:'none'})+'.'+b({sub:u.id,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated'})+'.x';
const us=u=>({id:u.id,email:u.email,aud:'authenticated',invited_at:u.invited?u.created_at:undefined,confirmed_at:u.created_at,user_metadata:u.meta||{}});
const sess=u=>({access_token:tok(u),token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'r'+u.id,user:us(u)});
const MT={html:'text/html',js:'application/javascript',json:'application/json',png:'image/png',webmanifest:'application/manifest+json'};
http.createServer((q,s)=>{const u=new URL(q.url,'http://x');let body='';q.on('data',d=>body+=d);q.on('end',async()=>{
 const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},send=(c,o)=>{s.writeHead(c,{...H,'content-type':'application/json'});s.end(o===undefined?'':JSON.stringify(o))};
 try{if(q.method==='OPTIONS')return send(200);
 if(u.pathname==='/__down'){down=u.searchParams.get('v')==='1';return send(200,{down})}
 if(u.pathname.startsWith('/auth/')||u.pathname.startsWith('/rest/')){if(down)return q.socket.destroy();
  const J=body?JSON.parse(body):{};let sub='';try{sub=JSON.parse(Buffer.from((q.headers.authorization||'').split('.')[1],'base64url')).sub||''}catch(e){}
  if(u.pathname==='/auth/v1/token'){const r=u.searchParams.get('grant_type')==='password'?await pool.query('select * from auth.users where email=$1 and pw=$2',[J.email,J.password]):await pool.query('select * from auth.users where id=$1',[String(J.refresh_token).slice(1)]);return r.rows[0]?send(200,sess(r.rows[0])):send(400,{code:'invalid_credentials',error_code:'invalid_credentials',msg:'Invalid login credentials'})}
  if(u.pathname==='/auth/v1/user'){if(q.method==='PUT'){if(J.password==='password')return send(422,{code:'weak_password',error_code:'weak_password',msg:'weak'});if(J.password)await pool.query('update auth.users set pw=$1 where id=$2',[J.password,sub]);if(J.data)await pool.query('update auth.users set meta=meta||$1 where id=$2',[J.data,sub])}const r=await pool.query('select * from auth.users where id=$1',[sub]);return send(200,us(r.rows[0]))}
  if(u.pathname==='/auth/v1/testinvite'){const r=await pool.query("insert into auth.users(email,pw,invited,created_at) values($1,gen_random_uuid()::text,true,'2027-01-03') returning *",[u.searchParams.get('e')]);return send(200,sess(r.rows[0]))}
  if(u.pathname.startsWith('/auth/'))return send(200,{});
  const c=await pool.connect();try{await c.query('begin');await c.query('set local role '+(sub?'authenticated':'anon'));await c.query("select set_config('request.jwt.sub',$1,true)",[sub]);
   const t=u.pathname.split('/')[3];let out;if(t==='rpc')out=(await c.query('select public.is_admin() v')).rows[0].v;
   else{if(!['docs','suggestions','admins'].includes(t))throw Error('table');const w=[],a=[];for(const[k,v]of u.searchParams){if(['select','order','offset','limit','on_conflict','columns'].includes(k))continue;const[op,...x]=v.split('.');a.push(x.join('.'));w.push(k+({eq:'=',gte:'>='})[op]+'$'+a.length)}const W=w.length?' where '+w.join(' and '):'',sel=u.searchParams.get('select')||'*';
    if(q.method==='GET')out=(await c.query(`select ${sel} from public.${t}${W}${u.searchParams.get('order')?' order by '+u.searchParams.get('order').replace(/\.asc/g,''):''} limit ${Math.min(1000,+(u.searchParams.get('limit')||1000))} offset ${+(u.searchParams.get('offset')||0)}`,a)).rows;
    else if(q.method==='POST'){out=[];for(const r of [].concat(J)){const k=Object.keys(r),cf=u.searchParams.get('on_conflict');out.push((await c.query(`insert into public.${t}(${k}) values(${k.map((_,i)=>'$'+(i+1))}) ${cf?`on conflict(${cf}) do update set ${k.map(x=>x+'=excluded.'+x)}`:''} returning *`,k.map(x=>typeof r[x]==='object'?JSON.stringify(r[x]):r[x]))).rows[0])}}
    else if(q.method==='PATCH'){const k=Object.keys(J);out=(await c.query(`update public.${t} set ${k.map((x,i)=>x+'=$'+(a.length+i+1))}${W} returning *`,[...a,...k.map(x=>JSON.stringify(J[x]))])).rows}
    else if(q.method==='DELETE')out=(await c.query(`delete from public.${t}${W} returning *`,a)).rows;
    if((q.headers.accept||'').includes('pgrst.object'))out=out[0]}
   await c.query('commit');return send(200,out===undefined?null:out)}catch(e){await c.query('rollback');return send(403,{code:e.code,message:e.message})}finally{c.release()}}
 const f=path.join(SITE,u.pathname==='/'?'index.html':u.pathname);if(down)return q.socket.destroy();
 if(u.pathname==='/config.js'){s.writeHead(200,{'content-type':MT.js});return s.end("window.UA_CONFIG={url:location.origin,key:'test'}")}
 fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MT[f.split('.').pop()]||'text/plain'});s.end(d)})
 }catch(e){send(500,{message:e.message})}})}).listen(8770);
