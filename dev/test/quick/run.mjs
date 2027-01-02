import fs from 'fs';const L=await import(process.argv[2]);const all=process.argv.includes('-v');L.load({meta:{lang:'en'}},new Date(2027,0,2,11,0),'en');L.catSync();
let n=0,bad=0;const out=(s,got,exp)=>{n++;const ok=got===exp;if(!ok){bad++;console.log('✗',s,'\n     got ',got,'\n     want',exp)}else if(all)console.log('✓',s,'→',got)};
const sp=L.lsSplit||(raw=>raw.split(/\n|;|,/).map(x=>x.trim().replace(/^[-•*\d.)\s]+/,'')).filter(Boolean).map(t=>({t})));
for(const f of['cases.txt','cases2.txt','cases3.txt'])if(fs.existsSync(f))for(const l of fs.readFileSync(f,'utf8').split('\n')){if(!l.trim()||l[0]==='#')continue;const i=l.indexOf(' => '),k=l[0],s=l.slice(2,i),w=l.slice(i+4).trim();
 if(k==='L'){const x=L.listAdd(s,null,false);out(l.slice(0,i),x.cat+' | '+x.t+(x.cat==='watch'&&x.kind==='s'?' | s':''),w)}
 if(k==='K'){const[c,...r]=s.split(' ');out(l.slice(0,i),c+' | '+L.listAdd(r.join(' '),c,false).t,w)}
 if(k==='M')out(l.slice(0,i),sp(s).map(q=>{const x=L.listAdd(q.t,q.c||null,false);return x.cat+':'+x.t}).join(' ; '),w);
 if(k==='P'){const p=L.parse(s,null);out(l.slice(0,i),[p.date||'-',p.time||'-',p.title].join(' | '),w)}
 if(k==='E'){L.S.expTab='d';const q=L.qxParse(s);out(l.slice(0,i),[q.tab+' '+q.c,q.a,q.t,q.k].join(' | '),w)}
 if(k==='H'){L.S.expTab='d';const c=L.dpClass(s),it={l:s,kind:c.kind},g=L.dpFinal(it);const cat=c.kind==='list'?':'+L.listAdd(L.parse(s,null).title||s,null,false).cat:'';out(l.slice(0,i),[c.kind+cat,g.t,g.sub].join(' | ').trim(),w)}}
console.log('checked',n,'wrong',bad);
