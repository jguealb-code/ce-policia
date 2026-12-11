(function(){
'use strict';
const CE=window.CE;
if(!CE){document.getElementById('app').innerHTML='<p style="padding:24px">Falta el archivo datos.js en la misma carpeta que index.html.</p>';return}
const TX=()=>window.CE_TEXTO||{};
const ART={};CE.arts.forEach(a=>{ART[a[0]]={n:a[0],c:a[1],r:a[2]}});
const NUMS=CE.arts.map(a=>a[0]);
const NODE={};CE.estructura.forEach(x=>{NODE[x.id]=x});
CE.estructura.forEach(x=>{let d=0,p=x.p;while(p){d++;p=NODE[p].p}x.dep=d});
const TITS=CE.estructura.filter(x=>!x.p);
const loc=n=>CE.estructura.filter(x=>n>=x.d&&n<=x.h).sort((a,b)=>a.dep-b.dep);
const tit=n=>TITS.find(x=>n>=x.d&&n<=x.h);
const leaf=n=>{const l=loc(n);return l[l.length-1]};
const locTxt=n=>loc(n).map(x=>x.n).join(' › ');
const locShort=n=>{const L=leaf(n);return L.s+' ('+L.d+'-'+L.h+')'};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dkey(new Date());
const DAY=864e5,MIN=6e4,IVL=[0,1,3,7,16,35,80],LEN=15;
const fdate=t=>{const d=new Date(t);if(dkey(d)===today())return 'hoy a las '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});return d.toLocaleDateString('es-ES',{day:'numeric',month:'short'})};
const mask=(r,n)=>r.replace(new RegExp('\\b'+n+'\\b','g'),'···');
const exN=n=>((CE.examen||{})[n]||[]).length;

/* ---------- temario y datos ---------- */
let DT=[],DTI={},TEM=[],TB={};
const blkName=b=>TB[b]?TB[b].t:'';
function blkArts(B){if(!B)return [];if(B.a)return NUMS.filter(n=>n>=B.a[0]&&n<=B.a[1]);return (B.l||[]).filter(n=>ART[n])}
function blkOf(n){if(!n)return '';const B=TEM.find(x=>x.a&&n>=x.a[0]&&n<=x.a[1])||TEM.find(x=>x.l&&x.l.includes(n));return B?B.id:''}
function initData(){TEM=(window.CE_TEMARIO||[]).filter(x=>x&&x.id);TB={};TEM.forEach(x=>{TB[x.id]=x});
 DT=(window.CE_DATOS||[]).filter(x=>x&&(x.n===0||ART[x.n]));DTI={};DT.forEach(x=>{if(!x.b)x.b=blkOf(x.n);DTI[x.id]=x})}
function fichaHtml(h){return String(h||'')
 .replace(/\[\[b:([\w-]+)\]\]/g,(m,b)=>'<button class="chip" data-a="blk" data-v="'+b+'">'+esc(blkName(b)||'ficha')+'</button>')
 .replace(/\[\[(\d+)\]\]/g,(m,n)=>'<button class="chip" data-a="art" data-v="'+n+'">art. '+n+'</button>')
 .replace(/<table>/g,'<div class="tw"><table>').replace(/<\/table>/g,'</table></div>')}

/* ---------- estado ---------- */
const KEY='ce-policia-v1';
let S,persist=true;
const blank=()=>({v:1,a:{},dt:{},mn:{},fav:[],xp:0,days:{},best:{},goal:40,newPer:8,cronoDur:60,cardDir:'mix',ubicar:true,theme:'auto',scope:{t:'todo',nodes:[],d:1,h:169,lista:''},newDay:{d:'',c:0},leido:{},lastBlk:''});
function load(){try{const r=localStorage.getItem(KEY);S=r?Object.assign(blank(),JSON.parse(r)):blank();localStorage.setItem(KEY+'-t','1')}catch(e){persist=false;S=blank()}}
function save(){if(!persist)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){persist=false;toast('No se ha podido guardar. Exporta tu progreso.')}}
function A(n){let a=S.a[n];if(!a)a=S.a[n]={ok:0,ko:0,st:0,bx:0,due:0,cf:{}};if(!a.cf)a.cf={};return a}
const seen=n=>{const a=S.a[n];return !!(a&&(a.ok+a.ko||a.due))};
const lvl=()=>Math.floor(Math.sqrt(S.xp/150))+1;
function racha(){let c=0;const d=new Date();if((S.days[dkey(d)]||0)<S.goal)d.setDate(d.getDate()-1);while((S.days[dkey(d)]||0)>=S.goal){c++;d.setDate(d.getDate()-1)}return c}
function bumpDay(){const t=today();S.days[t]=(S.days[t]||0)+1}
function record(n,ok,o){o=o||{};const a=A(n),now=Date.now();a.last=now;
 if(ok){a.ok++;a.st++}else{a.ko++;a.st=0;if(o.chose&&o.chose!==n&&ART[o.chose])a.cf[o.chose]=(a.cf[o.chose]||0)+1}
 if(o.srs!==false){if(ok){if(!a.due||a.due<=now){a.bx=Math.min(6,a.bx+(o.easy?2:1));a.due=now+IVL[a.bx]*DAY}}else{a.bx=a.bx>=3?1:0;a.due=now+10*MIN}}
 bumpDay();if(ok)S.xp+=(o.xp||10);save()}

/* ---------- datos y plazos ---------- */
function D(id){if(!S.dt)S.dt={};let d=S.dt[id];if(!d)d=S.dt[id]={ok:0,ko:0,bx:0,due:0};return d}
function dUpd(id,ok){const d=D(id),now=Date.now();d.last=now;
 if(ok){d.ok++;if(!d.due||d.due<=now){d.bx=Math.min(6,d.bx+1);d.due=now+IVL[d.bx]*DAY}}else{d.ko++;d.bx=d.bx>=3?1:0;d.due=now+10*MIN}}
function dWeight(x){const d=(S.dt||{})[x.id],m=(1+.2*exN(x.n))*(x.ex?1.3:1);if(!d||!(d.ok+d.ko))return 2.5*m;const e=d.ko/(d.ok+d.ko);let w=1+e*4+(6-d.bx)*.35;if(d.due&&d.due<=Date.now())w+=1.5;return w*m}
function pickD(list,k){const arr=list.slice(),ws=arr.map(dWeight),out=[];
 while(out.length<k&&arr.length){let t=0;ws.forEach(x=>t+=x);let r=Math.random()*t,i=0;for(;i<arr.length-1;i++){r-=ws[i];if(r<=0)break}out.push(arr[i]);arr.splice(i,1);ws.splice(i,1)}return out}
const dDue=(x,now)=>{const d=(S.dt||{})[x.id];return !!(d&&d.due&&d.due<=now)};
function genOk(b){const t=S.scope.t;return t==='todo'||(!!TB[b]&&t==='tema'+TB[b].tema)}
function dIn(x,set){return x.n?set.has(x.n):!(sess&&sess.custom)&&genOk(x.b)}

/* ---------- ámbito ---------- */
function parseList(s){const out=new Set();String(s||'').split(/[\s,;]+/).forEach(tok=>{const m=tok.match(/^(\d+)(?:-(\d+))?$/);if(m){let a=+m[1],b=m[2]?+m[2]:a;if(a>b)[a,b]=[b,a];for(let i=Math.max(1,a);i<=Math.min(169,b);i++)out.add(i)}});return [...out].sort((x,y)=>x-y)}
function rawPool(){const s=S.scope;let r=[];
 if(s.t==='rango')r=NUMS.filter(n=>n>=s.d&&n<=s.h);
 else if(s.t==='lista')r=parseList(s.lista);
 else if(s.t==='estructura'){const st=new Set();(s.nodes||[]).forEach(id=>{const x=NODE[id];if(x)for(let i=x.d;i<=x.h;i++)st.add(i)});r=[...st].sort((a,b)=>a-b)}
 else if(s.t==='tema2')r=NUMS.filter(n=>n<=55);
 else if(s.t==='tema3')r=NUMS.filter(n=>n>=56);
 else if(s.t==='policial')r=CE.policial.slice();
 else if(s.t==='examen')r=NUMS.filter(n=>exN(n));
 else if(s.t==='favoritos')r=S.fav.slice().sort((a,b)=>a-b);
 else r=NUMS.slice();
 return r}
const pool=()=>{const r=rawPool();return r.length?r:NUMS.slice()};
function scopeLabel(){const s=S.scope;switch(s.t){case 'rango':return 'Artículos '+s.d+' a '+s.h;case 'lista':return 'Lista: '+(s.lista||'vacía');case 'estructura':return s.nodes.length?s.nodes.map(id=>NODE[id]?NODE[id].s:'').join(', '):'Selección vacía';case 'tema2':return 'Tema 2 (arts. 1 a 55)';case 'tema3':return 'Tema 3 (arts. 56 a 169)';case 'policial':return 'Materias policiales';case 'examen':return 'Salidos en examen';case 'favoritos':return 'Marcados ('+S.fav.length+')';default:return 'Toda la Constitución'}}

/* ---------- selección y distractores ---------- */
function weight(n){const a=S.a[n],x=1+.2*exN(n);if(!a||!(a.ok+a.ko))return 2.5*x;const e=a.ko/(a.ok+a.ko);let w=1+e*4+(6-a.bx)*.35;if(a.due&&a.due<=Date.now())w+=1.5;return w*x}
function pickW(list,k,ex){ex=ex||new Set();const arr=list.filter(n=>!ex.has(n)),ws=arr.map(weight),out=[];
 while(out.length<k&&arr.length){let t=0;ws.forEach(x=>t+=x);let r=Math.random()*t,i=0;for(;i<arr.length-1;i++){r-=ws[i];if(r<=0)break}out.push(arr[i]);arr.splice(i,1);ws.splice(i,1)}return out}
function seq(p,k){const out=[];let g=0;while(out.length<k&&g++<30){out.push(...pickW(p,Math.min(k-out.length,p.length),new Set(out.length?[out[out.length-1]]:[])))}return out}
function distract(n,k){const m=new Map(),add=(x,w)=>{if(x>=1&&x<=169&&x!==n)m.set(x,(m.get(x)||0)+w)};
 const cf=(S.a[n]&&S.a[n].cf)||{};for(const x in cf)add(+x,3+cf[x]);
 [1,2,3].forEach(d=>{add(n+d,3/d);add(n-d,3/d)});
 const L=leaf(n);for(let i=L.d;i<=L.h;i++)add(i,.5);
 for(let j=0;j<6;j++)add(1+Math.floor(Math.random()*169),.4);
 const arr=[...m.entries()],out=[];
 while(out.length<k&&arr.length){let t=0;arr.forEach(x=>t+=x[1]);let r=Math.random()*t,i=0;for(;i<arr.length-1;i++){r-=arr[i][1];if(r<=0)break}out.push(arr[i][0]);arr.splice(i,1)}
 return out}
const errScore=n=>{const a=S.a[n],t=a.ok+a.ko;return a.ko/t+a.ko*.05+(a.st===0?.3:0)};
function confPairs(list){const m=new Map();list.forEach(c=>{const cf=(S.a[c]&&S.a[c].cf)||{};for(const k in cf){const o=+k,key=c<o?c+'-'+o:o+'-'+c;m.set(key,(m.get(key)||0)+cf[k])}});
 return [...m.entries()].sort((a,b)=>b[1]-a[1]).map(([k,v])=>{const p=k.split('-').map(Number);return {a:p[0],b:p[1],v}})}

/* ---------- constructores de preguntas ---------- */
function mkMC(n,show){show=show||(Math.random()<.65?'num':'con');const opts=shuf([n,...distract(n,2)]);
 return show==='num'?{t:'mc',n,show,opts,kick:'¿Qué artículo regula?',q:ART[n].c}:{t:'mc',n,show,opts,kick:'¿Qué regula el artículo?',big:n}}
function mkEsc(n,ub){const w=6;let lo=Math.max(1,n-Math.floor(Math.random()*(w+1)));const hi=Math.min(169,lo+w);if(hi-lo<w)lo=Math.max(1,hi-w);return {t:'esc',n,ub:!!ub,step:ub?0:1,h:0,win:[lo,hi]}}
function escHints(it){const T=tit(it.n),L=leaf(it.n),l=[];if(!it.tmsg)l.push(T.s+' ('+T.d+'-'+T.h+')');if(L!==T)l.push(L.s+' ('+L.d+'-'+L.h+')');l.push('Entre el '+it.win[0]+' y el '+it.win[1]);return l}
function mkDato(x){return {t:'dmc',n:x.n,d:x,opts:shuf([x.a,...x.d])}}
function mkDatoArt(x){return {t:'mc',n:x.n,show:'num',opts:shuf([x.n,...distract(x.n,2)]),kick:'¿En qué artículo está?',q:x.q+': '+x.a,dId:x.id,srs:false}}

const BUILD={
 srs(p){const now=Date.now();if(S.newDay.d!==today())S.newDay={d:today(),c:0};
  const due=p.filter(n=>S.a[n]&&S.a[n].due&&S.a[n].due<=now).sort((a,b)=>S.a[a].due-S.a[b].due).slice(0,40);
  const room=Math.max(0,S.newPer-S.newDay.c);
  const fresh=p.filter(n=>!S.a[n]||!S.a[n].due).sort((a,b)=>exN(b)-exN(a)).slice(0,room);
  const set=new Set(p),dd=DT.filter(x=>dIn(x,set)&&dDue(x,now)).slice(0,20).map(mkDato);
  if(!due.length&&!fresh.length&&!dd.length){const next=p.filter(n=>S.a[n]&&S.a[n].due).map(n=>S.a[n].due);
   return {title:'Repaso al día',empty:room===0&&p.some(n=>!S.a[n]||!S.a[n].due)?'Has visto hoy todos los artículos nuevos que tienes configurados. Puedes subir el límite en Ajustes.':'No tienes artículos pendientes en este ámbito.'+(next.length?' El siguiente vence '+fdate(Math.min(...next))+'.':'')+' Mientras tanto puedes practicar en cualquier otro modo.'}}
  const items=[];
  for(let i=0;i<fresh.length;i+=3){const g=fresh.slice(i,i+3);g.forEach(n=>items.push({t:'card',n,dir:'con',nuevo:true,flip:true}));g.forEach(n=>items.push(mkMC(n,'num')))}
  const dueItems=shuf([...due.map(n=>S.a[n].bx>=2?mkEsc(n,false):mkMC(n)),...dd]);
  const out=[];let a=0,b=0;while(a<items.length||b<dueItems.length){if(a<items.length&&(b>=dueItems.length||Math.random()<.5))out.push(items[a++]);else out.push(dueItems[b++])}
  return out},
 tarjetas:p=>seq(p,20).map(n=>({t:'card',n,dir:S.cardDir==='mix'?(Math.random()<.5?'num':'con'):S.cardDir})),
 test:p=>seq(p,LEN).map(n=>mkMC(n)),
 datos(p){if(!DT.length)return {title:'Faltan los datos',empty:'No se ha cargado el archivo plazos.js. Súbelo a la misma carpeta que index.html.'};
  const set=new Set(p);let l=DT.filter(x=>dIn(x,set));if(l.length<5)l=DT;
  return pickD(l,Math.min(LEN,l.length)).map(x=>x.n&&Math.random()>=.75?mkDatoArt(x):mkDato(x))},
 escrito:p=>seq(p,LEN).map(n=>mkEsc(n,S.ubicar)),
 emparejar(p){const pk=pickW(p,Math.min(15,p.length)),items=[];for(let i=0,r=1;i<pk.length;i+=5,r++){const ns=pk.slice(i,i+5);if(ns.length<2)break;items.push({t:'match',L:shuf(ns),R:shuf(ns),done:[],sl:null,sr:null,round:r})}
  return items.length?items:{empty:'Necesitas al menos dos artículos en el ámbito de estudio.'}},
 crono(p){sess.crono={dur:S.cronoDur,end:0};return [mkMC(pickW(p,1)[0],'num')]},
 errores(p){const l=p.filter(n=>S.a[n]&&S.a[n].ko>0).sort((a,b)=>errScore(b)-errScore(a)).slice(0,LEN);
  if(!l.length)return {title:'Sin errores',empty:'No hay fallos registrados en este ámbito. Cuando falles alguno, aparecerá aquí ordenado por porcentaje de error.'};
  return shuf(l).map(n=>S.a[n].ok/(S.a[n].ok+S.a[n].ko)<.4?mkMC(n,'num'):mkEsc(n,false))},
 confusiones(p){const prs=confPairs(p).slice(0,8);
  if(!prs.length)return {title:'Sin confusiones todavía',empty:'Aquí salen las parejas de artículos que mezclas. Cada vez que respondes un número por otro, la app lo apunta. Practica en Test o en Respuesta escrita y vuelve.'};
  const items=[];prs.forEach(({a,b})=>{[a,b].forEach(n=>{const o=n===a?b:a;const third=distract(n,4).find(x=>x!==o)||(n<169?n+1:n-1);items.push({t:'mc',n,show:'num',opts:shuf([n,o,third]),kick:'¿Cuál de los dos es?',q:ART[n].c,pair:[a,b]})})});return items},
 escalera(p){const items=[];for(let k=0;k<LEN;k++){const n=rnd(p);const dir=n>=169?'prev':n<=1?'next':(Math.random()<.6?'next':'prev');const tg=dir==='next'?n+1:n-1;const ds=distract(tg,4).filter(x=>x!==n).slice(0,2);
  items.push({t:'mc',n:tg,show:'con',opts:shuf([tg,...ds]),kick:'Escalera',base:n,q:'¿Qué regula el '+tg+', el '+(dir==='next'?'siguiente':'anterior')+'?',reveal:true})}return items},
 intruso(p){const set=new Set(p);const cnt=x=>{let c=0;for(let i=x.d;i<=x.h;i++)if(set.has(i))c++;return c};
  let nodes=CE.estructura.filter(x=>cnt(x)>=3);const useAll=!nodes.length;if(useAll)nodes=CE.estructura.filter(x=>x.h-x.d>=3);
  const items=[];for(let k=0;k<10;k++){const nd=rnd(nodes);const inside=[];for(let i=nd.d;i<=nd.h;i++)if(useAll||set.has(i))inside.push(i);
   const three=shuf(inside).slice(0,3);const out=[];for(let i=Math.max(1,nd.d-12);i<=Math.min(169,nd.h+12);i++)if(i<nd.d||i>nd.h)out.push(i);
   const intr=rnd(out.length?out:NUMS.filter(i=>i<nd.d||i>nd.h));
   items.push({t:'mc',n:intr,show:'con',opts:shuf([...three,intr]),kick:'El intruso',node:nd.id,q:'¿Cuál no pertenece a este bloque?',srs:false,noCf:true,reveal:true})}return items},
 ubicar:p=>seq(p,LEN).map(n=>({t:'tit',n,srs:false,noCf:true})),
 bloque(){const B=TB[sess.blk];if(!B)return {empty:'No se encuentra el bloque.'};
  const ds=DT.filter(x=>x.b===B.id),ar=blkArts(B);
  const items=pickD(ds,Math.min(12,ds.length)).map(mkDato);
  if(ar.length)seq(ar,Math.min(8,ar.length*2)).forEach((n,i)=>items.push(i%2?mkEsc(n,false):mkMC(n)));
  return items.length?shuf(items):{title:B.t,empty:'Este bloque todavía no tiene ejercicios.'}}
};
const MODES=[
 {id:'tarjetas',nom:'Tarjetas',d:'Número y contenido, te autoevalúas',ic:'⇄',col:'#7c3aed'},
 {id:'test',nom:'Test',d:'Tres opciones',ic:'ABC',col:'#0891b2'},
 {id:'datos',nom:'Datos y plazos',d:'Cifras, plazos y mayorías',ic:'72h',col:'#0369a1'},
 {id:'escrito',nom:'Respuesta escrita',d:'Escribe el número, con pistas',ic:'123',col:'#0f766e'},
 {id:'emparejar',nom:'Emparejar',d:'Une números y contenidos',ic:'⇌',col:'#c2410c'},
 {id:'crono',nom:'Contrarreloj',d:'',ic:'60s',col:'#be123c'},
 {id:'errores',nom:'Repaso de errores',d:'Tus artículos más fallados',ic:'✕',col:'#b91c1c'},
 {id:'confusiones',nom:'Confusiones',d:'Las parejas que mezclas',ic:'≈',col:'#a16207'},
 {id:'escalera',nom:'Escalera',d:'El anterior y el siguiente',ic:'↕',col:'#4d7c0f'},
 {id:'intruso',nom:'El intruso',d:'Cuál no es de ese bloque',ic:'◇',col:'#6d28d9'},
 {id:'ubicar',nom:'Ubicar',d:'En qué título está',ic:'▤',col:'#334155'}
];

/* ---------- sesión ---------- */
let view='inicio',sess=null,mapQ='';
const mapOpen=new Set();
const cur=()=>sess&&sess.items[sess.i];
function startMode(m,o){o=o||{};const cu=!!(o.pool&&o.pool.length),p=cu?o.pool:pool();
 if(sess)clearInterval(sess.timer);
 sess={m,items:[],i:0,ok:0,ko:0,xp:0,combo:0,best:0,failed:[],fb:null,pool:p,anim:-1,custom:cu||!!o.blk,blk:o.blk||''};
 const r=BUILD[m](p);
 if(r&&r.empty){sess=null;openSheet('<h2>'+esc(r.title||'Nada por aquí')+'</h2><p>'+esc(r.empty)+'</p><button class="btn" data-a="close">Entendido</button>');return}
 sess.items=r;if(!sess.items.length){sess=null;return}
 if(m==='crono'){sess.crono.end=Date.now()+sess.crono.dur*1000;sess.timer=setInterval(tick,200)}
 render();window.scrollTo(0,0)}
function tick(){if(!sess||sess.m!=='crono'||sess.end)return;const left=Math.max(0,sess.crono.end-Date.now());const pb=$('#pbar');if(pb)pb.style.width=(left/(sess.crono.dur*10))+'%';const ct=$('#ctime');if(ct)ct.textContent=Math.ceil(left/1000)+' s';if(left<=0)finish()}
function fail(n){if(n&&!sess.failed.includes(n))sess.failed.push(n)}
const RQ=['srs','test','datos','escrito','errores','tarjetas','confusiones','bloque'];
function requeue(it){if(!RQ.includes(sess.m)||(it.rq||0)>=2)return;
 const c=it.t==='dmc'?mkDato(it.d):it.dId&&DTI[it.dId]?mkDatoArt(DTI[it.dId]):it.t==='card'?{t:'card',n:it.n,dir:it.dir}:mkMC(it.n,'num');
 c.rq=(it.rq||0)+1;if(it.pair)c.pair=it.pair;sess.items.splice(Math.min(sess.items.length,sess.i+4),0,c)}
function result(it,ok,o){o=o||{};const xp=ok?(o.xp||10)+(sess.combo>=4?3:0):0;
 if(it.dId)dUpd(it.dId,ok);
 record(it.n,ok,{chose:it.noCf?null:o.chose,xp,srs:it.srs!==false});
 if(ok){sess.ok++;sess.combo++;sess.best=Math.max(sess.best,sess.combo);sess.xp+=xp}else{sess.ko++;sess.combo=0;fail(it.n);requeue(it)}
 sess.fb={st:ok?'ok':o.near?'near':'ko',n:it.n,chose:o.chose,ttl:ok?rnd(['Correcto','Bien','Eso es']):o.near?'Muy cerca':'No era ese'};render()}
function answerMC(v){const it=cur();if(!it||it.t!=='mc'||it.ans!=null)return;it.ans=v;const ok=v===it.n;
 if(sess.m==='crono'){record(it.n,ok,{chose:v,xp:8});if(ok){sess.ok++;sess.combo++;sess.best=Math.max(sess.best,sess.combo);sess.xp+=8}else{sess.ko++;sess.combo=0;fail(it.n)}render();
  setTimeout(()=>{if(!sess||sess.end||cur()!==it)return;const nx=pickW(sess.pool,1,new Set([it.n]))[0]||it.n;sess.items.push(mkMC(nx,'num'));sess.i++;render()},ok?300:1100);return}
 result(it,ok,{chose:v})}
function answerDMC(i){const it=cur();if(!it||it.t!=='dmc'||it.ans!=null||it.opts[i]==null)return;it.ans=i;const x=it.d,v=it.opts[i],ok=v===x.a;
 const xp=ok?10+(sess.combo>=4?3:0):0;
 dUpd(x.id,ok);bumpDay();if(ok)S.xp+=xp;save();
 if(ok){sess.ok++;sess.combo++;sess.best=Math.max(sess.best,sess.combo);sess.xp+=xp}else{sess.ko++;sess.combo=0;fail(x.n);requeue(it)}
 sess.fb={st:ok?'ok':'ko',n:x.n,d:x,chose:v,ttl:ok?rnd(['Correcto','Bien','Eso es']):'No era eso'};render()}
function answerEsc(){const it=cur();if(!it||it.t!=='esc'||it.ans!=null)return;const v=parseInt(($('#ans')||{}).value,10);
 if(!(v>=1&&v<=169)){toast('Escribe un número del 1 al 169');return}
 it.ans=v;const ok=v===it.n;result(it,ok,{chose:v,xp:Math.max(5,15-it.h*4),near:!ok&&Math.abs(v-it.n)<=2})}
function gradeCard(g){const it=cur();if(!it||it.t!=='card'||!it.flip||it.nuevo)return;const n=it.n;
 if(g==='again'){record(n,false,{});sess.ko++;sess.combo=0;fail(n);requeue(it)}
 else if(g==='hard'){const a=A(n),now=Date.now();a.ok++;a.st++;a.last=now;a.due=now+(a.bx?Math.max(1,IVL[a.bx]/2)*DAY:30*MIN);bumpDay();S.xp+=5;sess.xp+=5;sess.ok++;save()}
 else{const x=g==='easy'?10:8;record(n,true,{easy:g==='easy',xp:x});sess.ok++;sess.combo++;sess.best=Math.max(sess.best,sess.combo);sess.xp+=x}
 next()}
function seenCard(){const it=cur();const a=A(it.n);if(!a.due)a.due=Date.now();if(S.newDay.d!==today())S.newDay={d:today(),c:0};S.newDay.c++;save();next()}
function matchPick(side,n){const it=cur();if(!it||it.t!=='match'||it.done.includes(n)||it.lock)return;
 if(side==='l')it.sl=it.sl===n?null:n;else it.sr=it.sr===n?null:n;
 if(it.sl!=null&&it.sr!=null){const a=it.sl,b=it.sr;it.sl=it.sr=null;
  if(a===b){it.done.push(a);record(a,true,{xp:6});sess.ok++;sess.combo++;sess.best=Math.max(sess.best,sess.combo);sess.xp+=6;
   if(it.done.length===it.L.length){render();setTimeout(()=>{if(sess&&cur()===it)next()},450);return}}
  else{record(a,false,{chose:b});sess.ko++;sess.combo=0;fail(a);it.bad=[a,b];it.lock=true;render();setTimeout(()=>{it.bad=null;it.lock=false;if(sess&&cur()===it)render()},550);return}}
 render()}
function next(){if(!sess)return;if(sess.end){quit();return}sess.fb=null;sess.i++;if(sess.i>=sess.items.length){finish();return}render();window.scrollTo(0,0)}
function finish(){if(!sess||sess.end)return;clearInterval(sess.timer);if(sess.m==='crono'){const k='c'+sess.crono.dur;sess.prevBest=S.best[k]||0;if(sess.ok>sess.prevBest){S.best[k]=sess.ok;save()}}sess.end=true;sess.fb=null;render();window.scrollTo(0,0)}
function quit(){if(sess)clearInterval(sess.timer);sess=null;render();window.scrollTo(0,0)}

/* ---------- vistas de sesión ---------- */
function vMC(it){const ans=it.ans,cls=o=>ans==null?'':o===it.n?'ok':o===ans?'ko':'dim',dis=ans!=null?'disabled':'';
 let h='<div class="kick">'+esc(it.kick)+'</div>';
 if(it.base)h+='<div class="pre"><span class="num lvn">'+it.base+'</span><span>'+esc(ART[it.base].c)+'</span></div>';
 if(it.node){const nd=NODE[it.node];h+='<div class="pre"><span class="rng">'+nd.d+'-'+nd.h+'</span><span>'+esc(nd.n)+'</span></div>'}
 h+=it.big?'<div class="big-num">'+it.big+'</div>':'<div class="q-text">'+esc(it.q)+'</div>';
 if(it.show==='num')h+='<div class="opts3">'+it.opts.map((o,i)=>'<button class="opt num '+cls(o)+'" data-a="mc" data-v="'+o+'" '+dis+'><small>'+(i+1)+'</small>'+o+'</button>').join('')+'</div>';
 else h+=it.opts.map((o,i)=>'<button class="opt '+cls(o)+'" data-a="mc" data-v="'+o+'" '+dis+'><small>'+(i+1)+'</small>'+esc(ART[o].c)+(ans!=null&&it.reveal?' <em>· art. '+o+'</em>':'')+'</button>').join('');
 return h}
function vDMC(it){const x=it.d,ans=it.ans,cls=i=>ans==null?'':it.opts[i]===x.a?'ok':i===ans?'ko':'dim',dis=ans!=null?'disabled':'';
 return '<div class="kick">Datos y plazos</div><div class="pre"><span class="num lvn">'+esc(x.ap)+'</span><span>'+esc(ART[x.n]?ART[x.n].c:blkName(x.b))+'</span></div><div class="q-text">'+esc(x.q)+'</div>'
 +it.opts.map((o,i)=>'<button class="opt '+cls(i)+'" data-a="dmc" data-v="'+i+'" '+dis+'><small>'+(i+1)+'</small>'+esc(o)+'</button>').join('')}
function vEsc(it){const a=ART[it.n],T=tit(it.n);
 let h='<div class="kick">Escribe el número del artículo</div><div class="q-text">'+esc(a.c)+'</div>';
 h+=it.showR?'<p class="resum">'+esc(mask(a.r,it.n))+'</p>':'<button class="link" data-a="showr">Ver resumen</button>';
 if(it.step===0)return h+'<div class="kick mt">Primero, ¿en qué título está?</div><div class="tits mt">'+TITS.map(x=>'<button class="opt sm" data-a="ubt" data-v="'+x.id+'">'+esc(x.c)+'</button>').join('')+'</div>';
 if(it.tmsg)h+='<div class="note '+(it.tok?'ok':'ko')+'">'+(it.tok?'Bien, está en ':'No, está en ')+esc(T.n)+' ('+T.d+'-'+T.h+')</div>';
 const hs=escHints(it);if(it.h)h+='<div class="hints">'+hs.slice(0,it.h).map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>';
 const done=it.ans!=null;
 h+='<form data-f="esc"><input id="ans" class="inp" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" placeholder="Nº" '+(done?'disabled value="'+it.ans+'"':'')+'>'
 +'<div class="row2"><button type="button" class="btn ghost" data-a="hint" '+(it.h>=hs.length||done?'disabled':'')+'>Pista'+(it.h?' ('+it.h+'/'+hs.length+')':'')+'</button><button class="btn" type="submit" '+(done?'disabled':'')+'>Comprobar</button></div></form>';
 return h}
function cardBack(n){const a=ART[n],mn=S.mn[n]||CE.mnemo[n];return '<div class="big-num sm">'+n+'</div><div class="q-text c">'+esc(a.c)+'</div><p class="resum c" style="margin:6px 0 0">'+esc(a.r)+'</p><div class="path c">'+esc(locShort(n))+'</div>'+(mn?'<div class="mn">'+esc(mn)+'</div>':'')}
function vCard(it){const a=ART[it.n];
 if(it.nuevo)return '<div class="kick">Artículo nuevo</div><div class="fcard flip">'+cardBack(it.n)+'</div><button class="btn" data-a="seen">Lo tengo, siguiente</button>';
 const front=it.dir==='num'?'<div class="big-num">'+it.n+'</div><div class="muted c">¿Qué regula?</div>':'<div class="q-text c">'+esc(a.c)+'</div><div class="muted c">¿Qué artículo es?</div>';
 return '<div class="kick">Tarjeta</div><div class="fcard '+(it.flip?'flip':'')+'" data-a="flip">'+(it.flip?cardBack(it.n):front+'<div class="tap">Toca para girar</div>')+'</div>'
 +(it.flip?'<div class="grades"><button class="g again" data-a="grade" data-v="again"><b>Otra vez</b><small>No lo sabía</small></button><button class="g hard" data-a="grade" data-v="hard"><b>Difícil</b><small>Con dudas</small></button><button class="g good" data-a="grade" data-v="good"><b>Bien</b><small>Lo sabía</small></button><button class="g easy" data-a="grade" data-v="easy"><b>Fácil</b><small>Sin pensar</small></button></div>':'')}
function vMatch(it){const st=n=>it.done.includes(n)?'done':'';
 return '<div class="kick">Une cada número con su contenido · ronda '+it.round+'</div><div class="match"><div>'
 +it.L.map(n=>'<button class="mtile num '+st(n)+(it.sl===n?' sel':'')+(it.bad&&it.bad[0]===n?' bad':'')+'" data-a="ml" data-v="'+n+'" '+(it.done.includes(n)?'disabled':'')+'>'+n+'</button>').join('')
 +'</div><div>'+it.R.map(n=>'<button class="mtile '+st(n)+(it.sr===n?' sel':'')+(it.bad&&it.bad[1]===n?' bad':'')+'" data-a="mr" data-v="'+n+'" '+(it.done.includes(n)?'disabled':'')+'>'+esc(ART[n].c)+'</button>').join('')+'</div></div>'}
function vTit(it){const T=tit(it.n),ans=it.ans;
 return '<div class="kick">¿En qué título está?</div><div class="q-text">'+esc(ART[it.n].c)+'</div><div class="tits">'+TITS.map(x=>'<button class="opt sm '+(ans==null?'':x.id===T.id?'ok':x.id===ans?'ko':'dim')+'" data-a="tit" data-v="'+x.id+'" '+(ans!=null?'disabled':'')+'>'+esc(x.c)+'</button>').join('')+'</div>'}
function vFb(){const f=sess.fb,it=cur();
 const head='<div class="fb '+f.st+'"><div class="in"><div class="fbt">'+f.ttl+(f.st==='ok'&&sess.combo>=3?'<small>'+sess.combo+' seguidas</small>':'')+'</div>';
 const fbtn=f.n?'<button class="btn ghost" data-a="art" data-v="'+f.n+'">Ver artículo</button>':(f.d&&TB[f.d.b]?'<button class="btn ghost" data-a="blk" data-v="'+f.d.b+'">Ver ficha</button>':'');
 const foot='<div class="row2">'+fbtn+'<button class="btn '+f.st+'" data-a="next">Continuar</button></div></div></div>';
 if(f.d){const x=f.d;
  return head+'<div class="cmp"><span class="num lvok">'+esc(x.ap)+'</span><span>'+esc(x.a)+'</span></div>'
  +(f.st!=='ok'?'<div class="cmp"><span class="num lvko">✕</span><span>'+esc(f.chose)+'</span></div>':'')
  +'<div class="path">'+esc(x.q)+' · '+esc(x.n?locShort(x.n):blkName(x.b))+'</div>'+foot}
 const rows=[[f.n,'lvok']];
 if(it.pair){const o=it.pair[0]===f.n?it.pair[1]:it.pair[0];rows.push([o,f.st==='ok'?'lvn':'lvko'])}
 else if(f.st!=='ok'&&f.chose&&ART[f.chose]&&f.chose!==f.n)rows.push([f.chose,'lvko']);
 const mn=f.st!=='ok'?(S.mn[f.n]||CE.mnemo[f.n]):'';
 return head+rows.map(([n,c])=>'<div class="cmp"><span class="num '+c+'">'+n+'</span><span>'+esc(ART[n].c)+'</span></div>').join('')
 +(it.dId&&DTI[it.dId]?'<div class="path">'+esc(DTI[it.dId].q)+': '+esc(DTI[it.dId].a)+' (art. '+esc(DTI[it.dId].ap)+')</div>':'')
 +'<div class="path">'+esc(locShort(f.n))+'</div>'+(mn?'<div class="mn">'+esc(mn)+'</div>':'')+foot}
function vEnd(){const t=sess.ok+sess.ko,p=t?Math.round(sess.ok/t*100):0,cr=sess.m==='crono';
 return '<div class="endw anim"><div class="kick">Sesión terminada'+(sess.blk?' · '+esc(blkName(sess.blk)):'')+'</div><div class="end-big">'+(cr?sess.ok:p+'%')+'</div>'
 +'<div class="kpis"><div><b>'+sess.ok+'</b><small>aciertos</small></div><div><b>'+sess.ko+'</b><small>errores</small></div><div><b>+'+sess.xp+'</b><small>XP</small></div><div><b>'+sess.best+'</b><small>mejor racha</small></div></div>'
 +(cr?'<p class="muted">'+sess.ok+' aciertos en '+sess.crono.dur+' s. '+(sess.ok>sess.prevBest?'Nuevo récord.':'Tu récord: '+sess.prevBest+'.')+'</p>':'')
 +(sess.failed.length?'<h3>Para repasar</h3><div class="chips">'+sess.failed.map(n=>'<button class="chip" data-a="art" data-v="'+n+'">'+n+'</button>').join('')+'</div><button class="btn sec" data-a="refail">Practicar estos '+sess.failed.length+' por escrito</button>':'')
 +(sess.blk?'<button class="btn sec" data-a="endblk" data-v="'+sess.blk+'">Volver a la ficha</button>':'')
 +'<button class="btn" data-a="quit">Volver al inicio</button></div>'}
function vSess(){if(sess.end)return vEnd();const it=cur(),cr=sess.m==='crono';
 const left=cr?Math.max(0,sess.crono.end-Date.now()):0;const pr=cr?left/(sess.crono.dur*10):Math.round(sess.i/sess.items.length*100);
 const right=cr?'<span class="chip hot" id="ctime">'+Math.ceil(left/1000)+' s</span>':sess.combo>=3?'<span class="chip hot">'+sess.combo+' seguidas</span>':'<span class="chip ghost">'+sess.ok+' ✓</span>';
 const body={mc:vMC,dmc:vDMC,esc:vEsc,card:vCard,match:vMatch,tit:vTit}[it.t](it);
 const an=sess.anim!==sess.i?' anim':'';sess.anim=sess.i;
 return '<div class="stop"><button class="x" data-a="quit" aria-label="Salir">×</button><div class="bar"><i id="pbar" style="width:'+pr+'%"></i></div>'+right+'</div><div class="qwrap'+an+'">'+body+'</div>'+(sess.fb?vFb():'')}

/* ---------- vistas principales ---------- */
function miniBar(d,h){let s=0,c=0;for(let i=d;i<=h;i++){c++;const a=S.a[i];if(a)s+=a.bx}const p=Math.round(s/(6*c)*100);return '<span class="mbw"><span class="mb"><i style="width:'+p+'%"></i></span><span class="mbp">'+p+'%</span></span>'}
const lvc=n=>seen(n)?'lv'+S.a[n].bx:'lvn';
function blkPct(B){const ar=blkArts(B),ds=DT.filter(x=>x.b===B.id);let s=0,c=0;ar.forEach(n=>{c++;const a=S.a[n];if(a)s+=a.bx});ds.forEach(x=>{c++;const d=(S.dt||{})[x.id];if(d)s+=d.bx});return c?Math.round(s/(6*c)*100):0}
function nextBlk(){return TEM.find(x=>!S.leido[x.id])||TB[S.lastBlk]||TEM[0]}
function vInicio(){const p=pool(),now=Date.now(),set=new Set(p);let due=0,nuevos=0,dom=0;
 p.forEach(n=>{const a=S.a[n];if(!a||!a.due)nuevos++;else{if(a.due<=now)due++;if(a.bx>=4)dom++}});
 DT.forEach(x=>{if(dIn(x,set)&&dDue(x,now))due++});
 const hoy=S.days[today()]||0,pct=Math.min(100,Math.round(hoy/S.goal*100));
 const room=S.newDay.d===today()?Math.max(0,S.newPer-S.newDay.c):S.newPer,nv=Math.min(nuevos,room);
 const nb=TEM.length?nextBlk():null;
 return '<header class="top"><div class="brand">CE <span>Policía</span></div><span class="chip">Nivel '+lvl()+' · '+S.xp+' XP</span></header>'
 +'<section class="card"><div class="hero-row"><div><div class="kick">Meta de hoy</div><div class="h1">'+hoy+' <small>/ '+S.goal+' respuestas</small></div></div><div class="streak"><b>'+racha()+'</b><small>días seguidos</small></div></div>'
 +'<div class="bar big"><i style="width:'+pct+'%"></i></div>'
 +'<div class="kpis"><div><b>'+due+'</b><small>para repasar</small></div><div><b>'+nv+'</b><small>nuevos hoy</small></div><div><b>'+dom+'<span>/'+p.length+'</span></b><small>dominados</small></div></div>'
 +'<button class="btn" data-a="start" data-v="srs">'+(due+nv?'Empezar repaso del día':'Repaso al día')+'</button></section>'
 +(nb?'<button class="tcont" data-a="blk" data-v="'+nb.id+'"><span><small>Temario · Tema '+nb.tema+'</small><b>'+(S.leido[nb.id]?'Repasa: ':'Sigue con: ')+esc(nb.t)+'</b></span><i>›</i></button>':'')
 +'<div class="scopebar"><div><small>Ámbito</small><b>'+esc(scopeLabel())+'</b> <span class="muted">· '+p.length+' art.</span></div><button class="link" data-a="scope">Cambiar</button></div>'
 +'<div class="grid">'+MODES.map(m=>'<button class="mode" data-a="start" data-v="'+m.id+'"><span class="badge" style="--c:'+m.col+'">'+m.ic+'</span><b>'+m.nom+'</b><small>'+(m.id==='crono'?'Aciertos en '+S.cronoDur+' s':m.d)+'</small></button>').join('')+'</div>'
 +(persist?'':'<p class="warn mt">Este navegador no permite guardar datos. Exporta el progreso antes de cerrar.</p>')}
function vTemario(){
 if(!TEM.length)return '<header class="top"><div class="brand">Temario</div></header><p class="warn">Falta el archivo temario.js en la misma carpeta que index.html.</p>';
 const nr=TEM.filter(x=>S.leido[x.id]).length;
 return '<header class="top"><div class="brand">Temario</div><span class="chip ghost">'+nr+'/'+TEM.length+' leídos</span></header>'
 +['2','3'].map(t=>'<h3>Tema '+t+(t==='2'?' · La Constitución I':' · La Constitución II')+'</h3><div class="card list">'+TEM.filter(x=>x.tema===t).map(B=>{const p=blkPct(B),rd=!!S.leido[B.id];
  return '<button class="brow" data-a="blk" data-v="'+B.id+'"><span class="bck'+(rd?' on':'')+'">'+(rd?'✓':'')+'</span><span class="bt"><b>'+esc(B.t)+'</b><small>'+esc(B.r||'')+'</small></span><span class="mbw"><span class="mb"><i style="width:'+p+'%"></i></span><span class="mbp">'+p+'%</span></span></button>'}).join('')+'</div>').join('')
 +'<p class="muted small">El porcentaje es el dominio de los artículos y datos de cada bloque. Orden de trabajo: lee la ficha, practica el bloque y márcalo como leído. Lo que practiques entra después en el repaso del día.</p>'}
function artRow(n){return '<button class="arow" data-a="art" data-v="'+n+'"><span class="num '+lvc(n)+'">'+n+'</span><span>'+esc(ART[n].c)+'</span>'+(S.fav.includes(n)?'<i class="star">★</i>':'')+'</button>'}
function nodeBody(nd){const kids=CE.estructura.filter(x=>x.p===nd.id);let h='',i=nd.d;
 kids.forEach(k=>{for(;i<k.d;i++)h+=artRow(i);h+='<div class="sub"><div class="subh"><span class="rng">'+k.d+'-'+k.h+'</span>'+esc(k.n)+'</div>'+nodeBody(k)+'</div>';i=k.h+1});
 for(;i<=nd.h;i++)h+=artRow(i);return h}
function mapBody(){const q=mapQ.trim();
 if(q){const num=/^\d+$/.test(q)?+q:0,t=TX(),nq=norm(q);const res=num?NUMS.filter(n=>n===num):NUMS.filter(n=>norm(ART[n].c+' '+ART[n].r+' '+(t[n]||'')).includes(nq));
  return res.length?'<div class="card list">'+res.map(artRow).join('')+'</div>':'<p class="muted">Sin resultados.</p>'}
 return TITS.map(T=>'<details class="card tnode" data-id="'+T.id+'" '+(mapOpen.has(T.id)?'open':'')+'><summary><span class="rng">'+T.d+'-'+T.h+'</span><b>'+esc(T.n)+'</b>'+miniBar(T.d,T.h)+'</summary>'+nodeBody(T)+'</details>').join('')}
function vMapa(){return '<header class="top"><div class="brand">Mapa</div><span class="chip ghost">Toca un artículo</span></header><input id="q" class="search" type="search" placeholder="Busca por número o por palabra" value="'+esc(mapQ)+'" autocomplete="off"><div id="mapres">'+mapBody()+'</div>'}
function vProg(){let sn=0,dom=0,ok=0,ko=0,sb=0;NUMS.forEach(n=>{const a=S.a[n];if(!a)return;if(a.ok+a.ko)sn++;ok+=a.ok;ko+=a.ko;sb+=a.bx;if(a.bx>=4)dom++});
 const tot=ok+ko,worst=NUMS.filter(n=>S.a[n]&&S.a[n].ko).sort((a,b)=>errScore(b)-errScore(a)).slice(0,10),pairs=confPairs(NUMS).slice(0,8);
 const ds=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dkey(d);ds.push({v:S.days[k]||0,l:d.getDate()})}const mx=Math.max(S.goal,...ds.map(x=>x.v));
 const dst=S.dt||{},dS=DT.map(x=>dst[x.id]).filter(Boolean),dSeen=dS.filter(d=>d.ok+d.ko).length,dDom=dS.filter(d=>d.bx>=4).length,dOk=dS.reduce((s,d)=>s+d.ok,0),dKo=dS.reduce((s,d)=>s+d.ko,0);
 const dWorst=DT.filter(x=>dst[x.id]&&dst[x.id].ko).sort((a,b)=>{const A=dst[a.id],B=dst[b.id];return (B.ko/(B.ok+B.ko))-(A.ko/(A.ok+A.ko))||B.ko-A.ko}).slice(0,6);
 return '<header class="top"><div class="brand">Progreso</div></header>'
 +'<div class="card"><div class="kpis"><div><b>'+Math.round(sb/(6*169)*100)+'%</b><small>dominio global</small></div><div><b>'+dom+'</b><small>dominados</small></div><div><b>'+sn+'</b><small>vistos</small></div><div><b>'+(tot?Math.round(ok/tot*100)+'%':'-')+'</b><small>aciertos</small></div></div>'
 +'<div class="kpis sm" style="margin:0"><div><b>'+racha()+'</b><small>racha de días</small></div><div><b>'+S.xp+'</b><small>XP</small></div><div><b>'+(S.best['c'+S.cronoDur]||0)+'</b><small>récord '+S.cronoDur+' s</small></div></div></div>'
 +'<div class="card"><h3>Los 169 artículos</h3><div class="heat">'+NUMS.map(n=>'<button class="hc '+lvc(n)+'" data-a="art" data-v="'+n+'">'+n+'</button>').join('')+'</div>'
 +'<div class="legend"><i class="lvn"></i>sin ver <i class="lv0"></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><i class="lv4"></i><i class="lv5"></i><i class="lv6"></i>nivel 0 a 6</div></div>'
 +'<div class="card"><h3>Datos y plazos</h3><div class="kpis sm"><div><b>'+dSeen+'<span>/'+DT.length+'</span></b><small>vistos</small></div><div><b>'+dDom+'</b><small>dominados</small></div><div><b>'+(dOk+dKo?Math.round(dOk/(dOk+dKo)*100)+'%':'-')+'</b><small>aciertos</small></div></div>'
 +(dWorst.length?dWorst.map(x=>'<button class="arow" data-a="'+(x.n?'art':'blk')+'" data-v="'+(x.n||x.b)+'"><span class="num lvko">'+esc(x.ap)+'</span><span>'+esc(x.q)+': '+esc(x.a)+'</span></button>').join(''):'<p class="muted small">Todavía sin fallos en este modo.</p>')+'</div>'
 +'<div class="card"><h3>Por títulos</h3>'+TITS.map(T=>'<div class="tb"><span>'+esc(T.c)+'</span>'+miniBar(T.d,T.h)+'</div>').join('')+'</div>'
 +'<div class="card"><h3>Más fallados</h3>'+(worst.length?worst.map(n=>{const a=S.a[n];return '<button class="arow" data-a="art" data-v="'+n+'"><span class="num '+lvc(n)+'">'+n+'</span><span>'+esc(ART[n].c)+'</span><em>'+a.ko+' fallos · '+Math.round(a.ok/(a.ok+a.ko)*100)+'%</em></button>'}).join(''):'<p class="muted small">Todavía sin fallos registrados.</p>')+'</div>'
 +'<div class="card"><h3>Parejas que confundes</h3>'+(pairs.length?pairs.map(x=>'<div class="pair"><button class="chip" data-a="art" data-v="'+x.a+'">'+x.a+'</button><span>y</span><button class="chip" data-a="art" data-v="'+x.b+'">'+x.b+'</button><small>'+x.v+(x.v===1?' vez':' veces')+'</small></div>').join(''):'<p class="muted small">Aparecen cuando respondes un número por otro.</p>')+'</div>'
 +'<div class="card"><h3>Últimos 14 días</h3><div class="days">'+ds.map(x=>'<div class="d"><i class="'+(x.v>=S.goal?'met':'')+'" style="height:'+Math.round(x.v/mx*100)+'%"></i><small>'+x.l+'</small></div>').join('')+'</div></div>'}
function seg(k,opts,num){return '<div class="seg">'+opts.map(([v,l])=>'<button class="'+(String(S[k])===String(v)?'on':'')+'" data-a="set" data-k="'+k+'" '+(num?'data-num="1"':'')+' data-v="'+v+'">'+l+'</button>').join('')+'</div>'}
function vAjustes(){return '<header class="top"><div class="brand">Ajustes</div></header>'
 +'<div class="card"><h3>Apariencia</h3>'+seg('theme',[['auto','Sistema'],['light','Claro'],['dark','Oscuro']])+'</div>'
 +'<div class="card"><h3>Estudio</h3><label class="lbl">Meta diaria (respuestas)</label>'+seg('goal',[[20,'20'],[40,'40'],[60,'60'],[100,'100']],1)
 +'<label class="lbl">Artículos nuevos por día</label>'+seg('newPer',[[5,'5'],[8,'8'],[12,'12'],[20,'20']],1)
 +'<label class="lbl">Contrarreloj</label>'+seg('cronoDur',[[60,'60 s'],[90,'90 s'],[120,'120 s']],1)
 +'<label class="lbl">Tarjetas: qué ves primero</label>'+seg('cardDir',[['num','Número'],['con','Contenido'],['mix','Mezcla']])
 +'<label class="lbl">Respuesta escrita: ubicar antes el título</label>'+seg('ubicar',[[true,'Sí'],[false,'No']])
 +'<button class="btn sec mt" data-a="scope">Ámbito: '+esc(scopeLabel())+'</button></div>'
 +'<div class="card"><h3>Copia de seguridad</h3><p class="muted small">'+(persist?'El progreso se guarda en este navegador. Si cambias de dispositivo o borras los datos de Safari, se pierde. Expórtalo de vez en cuando.':'Este navegador no deja guardar datos. Exporta antes de cerrar.')+'</p>'
 +'<div class="row2"><button class="btn sec" data-a="exp">Exportar archivo</button><button class="btn sec" data-a="imp">Importar archivo</button></div>'
 +'<div class="row2"><button class="btn ghost" data-a="copy">Copiar como texto</button><button class="btn ghost" data-a="pastesheet">Pegar texto</button></div>'
 +'<button class="btn ghost danger" data-a="reset">Borrar todo el progreso</button></div>'
 +'<div class="card"><h3>Cómo funciona</h3><p class="small">En Temario tienes el Tema 2 y el Tema 3 divididos en bloques, en el orden del libro. Cada bloque tiene su ficha de teoría, sus artículos y un botón para practicar solo ese bloque. Lo que practicas ahí entra después en el repaso del día.</p>'
 +'<p class="small">Cada artículo tiene un nivel de 0 a 6. Si aciertas cuando le toca repaso, sube de nivel y el siguiente repaso se aleja (1, 3, 7, 16, 35 y 80 días). Si fallas, baja y vuelve a salir a los 10 minutos. Practicar fuera de plazo en otros modos registra aciertos y fallos, pero no sube el nivel, para que repetir el mismo día no infle el dominio. Un artículo cuenta como dominado a partir del nivel 4.</p>'
 +'<p class="small">Cuando respondes un número por otro, la app guarda la pareja y la usa en el modo Confusiones y como distractor en los test.</p>'
 +'<p class="small">Los artículos que han salido en exámenes oficiales aparecen algo más en todos los modos, y en el repaso del día los nuevos empiezan por ellos.</p>'
 +'<p class="small">En Datos y plazos cada dato tiene su propio nivel, con los mismos intervalos. Cuando a un dato le toca repaso, entra también en el repaso del día. Los datos que ya han caído en algún examen salen más a menudo. Los datos generales (fechas, ponentes, caracteres) entran cuando estudias toda la Constitución o el Tema 2.</p></div>'
 +'<div class="card"><h3>Fuentes</h3><p class="small">Texto: Constitución Española, versión consolidada del BOE (BOE-A-1978-31229), con las reformas de 1992 (art. 13.2), 2011 (art. 135), 2024 (art. 49) y 2026 (art. 69.3). Los resúmenes y las reglas mnemotécnicas son material de estudio propio. Los artículos de la Constitución no tienen título oficial.</p>'
 +'<p class="small">Temario: tablas del libro de estudio pasadas a limpio y revisadas. Datos de leyes de desarrollo: LO 3/1981 del Defensor del Pueblo, LO 2/1979 del Tribunal Constitucional, LO 6/1985 del Poder Judicial, LO 5/1985 de Régimen Electoral General, LO 9/1983 del derecho de reunión, LO 4/1981 de los estados de alarma, excepción y sitio y Ley de Enjuiciamiento Criminal (art. 520 bis).</p>'
 +'<p class="small">Artículos salidos en examen: cuestionarios oficiales de Escala Básica de las promociones XXXIX a XLIII completos y preguntas sueltas de las promociones XXXI a XXXVIII. La asignación de cada pregunta a un artículo es criterio propio.</p></div>'}
const ICON={
 inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
 temario:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h7"/></svg>',
 mapa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
 progreso:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 20V11M12 20V4M19 20v-6M3 20h18"/></svg>',
 ajustes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg>'};
const tabs=()=>[['inicio','Inicio'],['temario','Temario'],['mapa','Mapa'],['progreso','Progreso'],['ajustes','Ajustes']].map(([k,l])=>'<button class="'+(view===k?'on':'')+'" data-a="go" data-v="'+k+'">'+ICON[k]+'<span>'+l+'</span></button>').join('');
function render(){const app=$('#app');
 if(sess){document.body.classList.add('in-sess');app.innerHTML=vSess();const it=!sess.end&&cur();if(it&&it.t==='esc'&&it.step===1&&it.ans==null&&!sess.fb){const i=$('#ans');if(i)i.focus({preventScroll:true})}}
 else{document.body.classList.remove('in-sess');app.innerHTML=({inicio:vInicio,temario:vTemario,mapa:vMapa,progreso:vProg,ajustes:vAjustes}[view]||vInicio)()}
 $('#tabs').innerHTML=tabs()}

/* ---------- hojas ---------- */
function openSheet(html){const el=$('#sheet');el.innerHTML='<div class="ov" data-a="close"></div><div class="panel"><button class="x sx" data-a="close" aria-label="Cerrar">×</button>'+html+'</div>';el.classList.add('on');document.body.style.overflow='hidden'}
function closeSheet(){const el=$('#sheet');el.classList.remove('on');el.innerHTML='';document.body.style.overflow='';if(!sess)render()}
function openArt(n){if(!(n>=1&&n<=169))return;const a=S.a[n]||{ok:0,ko:0,st:0,bx:0,due:0,cf:{}},tot=a.ok+a.ko,lit=TX()[n],seed=CE.mnemo[n],bk=blkOf(n);
 const cf=Object.entries(a.cf||{}).sort((x,y)=>y[1]-x[1]).slice(0,5),dl=DT.filter(x=>x.n===n);
 openSheet('<div class="sh-nav"><button class="ib" data-a="art" data-v="'+(n-1)+'" '+(n<=1?'disabled':'')+'>‹</button><div class="sh-num">Art. '+n+'</div><button class="ib" data-a="art" data-v="'+(n+1)+'" '+(n>=169?'disabled':'')+'>›</button></div>'
 +'<h2>'+esc(ART[n].c)+'</h2><p class="path">'+esc(locTxt(n))+'</p>'
 +(bk&&TB[bk]?'<button class="link" data-a="blk" data-v="'+bk+'">Ficha del temario: '+esc(blkName(bk))+' ›</button>':'')
 +(exN(n)?'<p class="small">Ha salido en examen: '+(exN(n)>1?'promociones ':'promoción ')+CE.examen[n].join(', ')+'.</p>':'')
 +'<h3>Resumen</h3><p>'+esc(ART[n].r)+'</p><p class="muted small">Resumen orientativo. Los artículos no tienen título oficial.</p>'
 +(dl.length?'<h3>Datos que se preguntan</h3>'+dl.map(x=>'<p class="small"><span class="rng">'+esc(x.ap)+'</span> '+esc(x.q)+': '+esc(x.a)+'</p>').join(''):'')
 +'<h3>Texto literal</h3>'+(lit?'<div class="lit">'+esc(lit)+'</div>':'<p class="muted small">El texto literal todavía no está cargado en esta copia de la app.</p>')
 +'<a class="link" href="https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a'+n+'" target="_blank" rel="noopener">Ver en el BOE</a>'
 +'<h3>Regla mnemotécnica</h3>'+(seed?'<p class="seed"><small>Sugerencia</small>'+esc(seed)+'</p>':'')
 +'<textarea class="txt" data-mn="'+n+'" rows="2" placeholder="Escribe tu propia regla para recordarlo">'+esc(S.mn[n]||'')+'</textarea>'
 +'<h3>Tus datos</h3><div class="kpis sm"><div><b>'+tot+'</b><small>intentos</small></div><div><b>'+(tot?Math.round(a.ok/tot*100)+'%':'-')+'</b><small>aciertos</small></div><div><b>'+a.st+'</b><small>racha</small></div><div><b>'+a.bx+'/6</b><small>nivel</small></div></div>'
 +'<p class="muted small">'+(a.due?'Próximo repaso: '+fdate(a.due):'Aún no lo has estudiado.')+'</p>'
 +(cf.length?'<p class="small">Lo confundes con: '+cf.map(([m,c])=>'<button class="chip" data-a="art" data-v="'+m+'">'+m+' ('+c+')</button>').join(' ')+'</p>':'')
 +'<button class="btn sec mt" data-a="fav" data-v="'+n+'">'+(S.fav.includes(n)?'Quitar estrella':'Marcar con estrella')+'</button>')}
function openBlk(id){const B=TB[id];if(!B)return;S.lastBlk=id;save();
 const i=TEM.indexOf(B),nx=TEM[i+1],pv=TEM[i-1],ar=blkArts(B),nd=DT.filter(x=>x.b===id).length,rd=!!S.leido[id];
 openSheet('<div class="kick">Tema '+B.tema+(B.r?' · '+esc(B.r):'')+'</div><h2>'+esc(B.t)+'</h2>'
 +'<div class="ficha">'+fichaHtml(B.h)+'</div>'
 +(ar.length?'<h3>Artículos del bloque</h3><div class="list blist">'+ar.map(artRow).join('')+'</div>':'')
 +(sess?'':'<button class="btn mt" data-a="pblk" data-v="'+id+'">Practicar este bloque'+(nd||ar.length?' ('+[nd?nd+' datos':'',ar.length?ar.length+' artículos':''].filter(Boolean).join(' y ')+')':'')+'</button>')
 +'<button class="btn sec mt" data-a="leido" data-v="'+id+'">'+(rd?'Leído ✓ (quitar marca)':'Marcar como leído')+'</button>'
 +'<div class="row2">'+(pv?'<button class="btn ghost" data-a="blk" data-v="'+pv.id+'">‹ Anterior</button>':'<span></span>')+(nx?'<button class="btn ghost" data-a="blk" data-v="'+nx.id+'">Siguiente ›</button>':'<span></span>')+'</div>')}
function scopeSheet(){const s=S.scope,opt=(t,l)=>'<label class="radio"><input type="radio" name="sc" value="'+t+'" '+(s.t===t?'checked':'')+'> '+l+'</label>';
 openSheet('<h2>Qué quieres estudiar</h2>'+opt('todo','Toda la Constitución (1-169)')
 +opt('tema2','Tema 2: Título preliminar, Título I y Defensor del Pueblo (1-55)')
 +opt('tema3','Tema 3: de la Corona a la reforma constitucional (56-169)')
 +'<p class="muted small">Con toda la Constitución o con el Tema 2 entran también los datos generales: fechas, ponentes, caracteres y estructura.</p>'
 +opt('estructura','Por títulos, capítulos y secciones')
 +'<div class="nodes">'+CE.estructura.map(x=>'<label class="chk" style="padding-left:'+(x.dep*18)+'px"><input type="checkbox" value="'+x.id+'" '+(s.nodes.includes(x.id)?'checked':'')+'> <span class="rng">'+x.d+'-'+x.h+'</span> '+esc(x.n)+'</label>').join('')+'</div>'
 +opt('rango','Rango de artículos')+'<div class="row2"><input id="sd" type="number" min="1" max="169" inputmode="numeric" value="'+s.d+'"><span>a</span><input id="sh" type="number" min="1" max="169" inputmode="numeric" value="'+s.h+'"></div>'
 +opt('lista','Artículos concretos')+'<input id="sl" class="txt" placeholder="Ej.: 17, 18, 55, 104-116" value="'+esc(s.lista)+'">'
 +opt('policial','Materias policiales')+'<p class="muted small">'+CE.policial.join(', ')+'. Seleccionados por materia, no por frecuencia en el examen.</p>'
 +opt('examen','Salidos en exámenes oficiales ('+NUMS.filter(n=>exN(n)).length+')')+'<p class="muted small">Artículos preguntados en los exámenes de Escala Básica revisados (promociones XXXI a XLIII). Los que más se repiten salen también más a menudo en el resto de modos.</p>'
 +opt('favoritos','Marcados con estrella ('+S.fav.length+')')+'<button class="btn mt" data-a="scopeok">Aplicar</button>')}
function applyScope(){const r=document.querySelector('input[name=sc]:checked'),t=r?r.value:'todo';
 const nodes=[...document.querySelectorAll('.nodes input:checked')].map(x=>x.value);
 const cl=v=>Math.min(169,Math.max(1,v||1));let d=cl(+$('#sd').value),h=cl(+$('#sh').value||169);if(d>h)[d,h]=[h,d];
 S.scope={t,nodes,d,h,lista:$('#sl').value};save();closeSheet();render();
 toast(rawPool().length?pool().length+' artículos en estudio':'Selección vacía: se usará toda la Constitución')}

/* ---------- copia de seguridad ---------- */
function exportar(){try{const b=new Blob([JSON.stringify(S)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='progreso-ce-policia-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500);toast('Archivo generado')}catch(e){toast('No se ha podido exportar')}}
function copiar(){const t=JSON.stringify(S);const fb=()=>openSheet('<h2>Copia este texto</h2><textarea class="txt" rows="8" readonly>'+esc(t)+'</textarea>');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Progreso copiado al portapapeles')).catch(fb);else fb()}
function importText(txt){let o;try{o=JSON.parse(txt)}catch(e){toast('El contenido no es un progreso válido');return}
 if(!o||o.v!==1||typeof o.a!=='object'){toast('El contenido no es un progreso válido');return}
 if(!confirm('Esto sustituye tu progreso actual. ¿Continuar?'))return;S=Object.assign(blank(),o);save();applyTheme();closeSheet();render();toast('Progreso importado')}
function resetAll(){if(!confirm('Se borrará todo tu progreso de este navegador. ¿Seguro?'))return;S=Object.assign(blank(),{theme:S.theme});save();render();toast('Progreso borrado')}

/* ---------- tema y aviso ---------- */
const mq=window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){const t=S.theme==='auto'?(mq.matches?'dark':'light'):S.theme;document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0b1020':'#f5f6fa'}
if(mq.addEventListener)mq.addEventListener('change',applyTheme);else if(mq.addListener)mq.addListener(applyTheme);
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}

/* ---------- eventos ---------- */
const ACT={
 go:v=>{view=v;render();window.scrollTo(0,0)},
 start:v=>startMode(v),
 scope:()=>scopeSheet(),scopeok:()=>applyScope(),
 art:v=>openArt(+v),close:()=>closeSheet(),quit:()=>quit(),
 blk:v=>openBlk(v),
 pblk:v=>{const B=TB[v];if(!B)return;closeSheet();startMode('bloque',{pool:blkArts(B),blk:v})},
 leido:v=>{if(S.leido[v])delete S.leido[v];else S.leido[v]=Date.now();save();openBlk(v)},
 endblk:v=>{quit();openBlk(v)},
 next:()=>next(),mc:v=>answerMC(+v),dmc:v=>answerDMC(+v),
 flip:()=>{const it=cur();if(it&&!it.flip){it.flip=true;render()}},
 grade:v=>gradeCard(v),seen:()=>seenCard(),
 hint:()=>{const it=cur();if(it&&it.ans==null&&it.h<escHints(it).length){it.h++;render()}},
 showr:()=>{cur().showR=true;render()},
 ubt:v=>{const it=cur();it.tok=v===tit(it.n).id;it.tmsg=true;it.step=1;render()},
 tit:v=>{const it=cur();if(!it||it.ans!=null)return;it.ans=v;result(it,v===tit(it.n).id,{})},
 ml:v=>matchPick('l',+v),mr:v=>matchPick('r',+v),
 refail:()=>{const f=sess.failed.slice();clearInterval(sess.timer);sess=null;startMode('escrito',{pool:f})},
 fav:v=>{v=+v;const i=S.fav.indexOf(v);if(i<0)S.fav.push(v);else S.fav.splice(i,1);save();openArt(v)},
 set:(v,el)=>{S[el.dataset.k]=el.dataset.num?+v:v==='true'?true:v==='false'?false:v;save();applyTheme();render()},
 exp:()=>exportar(),copy:()=>copiar(),imp:()=>$('#impf').click(),reset:()=>resetAll(),
 pastesheet:()=>openSheet('<h2>Pegar progreso</h2><p class="muted small">Pega el texto que copiaste desde otro dispositivo.</p><textarea id="imptxt" class="txt" rows="6"></textarea><button class="btn mt" data-a="imptxt">Importar</button>'),
 imptxt:()=>importText($('#imptxt').value)
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=ACT[el.dataset.a];if(f){e.preventDefault();f(el.dataset.v,el,e)}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.f==='esc')answerEsc()});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){mapQ=t.value;const r=$('#mapres');if(r)r.innerHTML=mapBody()}
 else if(t.dataset&&t.dataset.mn){const n=+t.dataset.mn,v=t.value.trim();if(v)S.mn[n]=v;else delete S.mn[n];save()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='impf'&&t.files&&t.files[0]){const r=new FileReader();r.onload=()=>importText(r.result);r.readAsText(t.files[0]);t.value=''}
 else if(t.closest&&t.closest('.nodes')){const r=document.querySelector('input[name=sc][value=estructura]');if(r)r.checked=true}});
document.addEventListener('focusin',e=>{const m={sd:'rango',sh:'rango',sl:'lista'}[e.target.id];if(m){const r=document.querySelector('input[name=sc][value='+m+']');if(r)r.checked=true}});
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.id){if(d.open)mapOpen.add(d.dataset.id);else mapOpen.delete(d.dataset.id)}},true);
document.addEventListener('keydown',e=>{
 if($('#sheet').classList.contains('on')){if(e.key==='Escape')closeSheet();return}
 if(!sess)return;
 if(sess.end){if(e.key==='Enter'){e.preventDefault();quit()}return}
 if(sess.fb){if(e.key==='Enter'){e.preventDefault();next()}return}
 const it=cur();if(!it)return;
 if(it.t==='mc'&&it.ans==null&&/^[1-4]$/.test(e.key)){const o=it.opts[+e.key-1];if(o!=null)answerMC(o)}
 else if(it.t==='dmc'&&it.ans==null&&/^[1-3]$/.test(e.key))answerDMC(+e.key-1);
 else if(it.t==='card'){if(it.nuevo){if(e.key==='Enter'){e.preventDefault();seenCard()}}
  else if(!it.flip&&(e.key===' '||e.key==='Enter')){e.preventDefault();it.flip=true;render()}
  else if(it.flip&&/^[1-4]$/.test(e.key))gradeCard(['again','hard','good','easy'][+e.key-1])}
});

/* ---------- estilos del temario ---------- */
(function(){const st=document.createElement('style');st.textContent=[
'.ficha{font-size:15px;line-height:1.5}',
'.ficha h4{font-size:15px;margin:18px 0 6px;color:var(--pri)}',
'.ficha p{margin:6px 0}',
'.ficha ul,.ficha ol{margin:6px 0;padding-left:20px}.ficha li{margin:4px 0}',
'.ficha .chip{padding:2px 8px;font-size:12.5px;vertical-align:1px}',
'.tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:8px 0;border:1px solid var(--line);border-radius:12px}',
'.ficha table{border-collapse:collapse;width:100%;font-size:13.5px;min-width:440px}',
'.ficha th{background:var(--pri2);color:var(--pri);text-align:left;padding:7px 8px;font-size:12.5px}',
'.ficha td{border-top:1px solid var(--line);padding:7px 8px;vertical-align:top}',
'.ficha .rg{background:var(--nearbg);border-radius:12px;padding:10px 12px;margin:10px 0;font-size:14.5px}',
'.blist{border:1px solid var(--line);border-radius:12px}.blist .arow{padding:10px 12px}',
'.brow{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:12px 16px}',
'.brow:first-child{border-top:0}',
'.bt{flex:1;min-width:0}.bt b{display:block;font-size:15px;line-height:1.3}.bt small{color:var(--muted);font-size:12.5px}',
'.brow .mbw{width:96px;flex-shrink:0}',
'.bck{width:24px;height:24px;border-radius:7px;border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;flex-shrink:0;color:#fff}',
'.bck.on{background:var(--ok);border-color:var(--ok)}',
'.tcont{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);padding:13px 16px;margin:0 0 12px}',
'.tcont small{display:block;color:var(--muted);font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;font-weight:700}',
'.tcont b{font-size:15px}.tcont i{font-style:normal;font-size:24px;color:var(--pri)}',
'.tabs button{max-width:120px}'
].join('\n');document.head.appendChild(st)})();

/* ---------- arranque ---------- */
load();if(!S.newDay)S.newDay={d:'',c:0};if(!S.dt)S.dt={};if(!S.leido)S.leido={};applyTheme();
let booted=false;const boot=()=>{if(booted)return;booted=true;initData();render()};
const scT=document.createElement('script');scT.src='temario.js';scT.onload=boot;scT.onerror=boot;document.head.appendChild(scT);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
/* ---------- Revisión del 11/12/2026: resumen del 53 y modo Simulacro ---------- */
ART[53].r='Los derechos del capítulo segundo vinculan a todos los poderes públicos y solo una ley que respete su contenido esencial puede regularlos. El art. 14 y la sección 1.ª se protegen ante los tribunales ordinarios con un procedimiento preferente y sumario y con recurso de amparo ante el Tribunal Constitucional. El amparo se aplica también a la objeción de conciencia del art. 30. Los principios rectores informan la legislación y la actuación de los poderes públicos.';
const SIM_S=30;
const fmtN=v=>v.toFixed(2).replace('.',',');
const mmss=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
MODES.push({id:'simulacro',nom:'Simulacro',ic:'50′',col:'#111827',get d(){const s=(S.sims||[])[0];return s?'Última nota: '+fmtN(s.nota):'Como el examen: los fallos restan'}});
const simOk=it=>{const s=it.src;return s.t==='dmc'?s.opts.indexOf(s.d.a):s.opts.indexOf(s.n)};
const simQ=s=>s.t==='dmc'?s.d.q:s.show==='num'?ART[s.n].c:'¿Qué regula el artículo '+s.n+'?';
const simLab=(s,o)=>s.t==='dmc'?o:s.show==='num'?'Artículo '+o:ART[o].c;
BUILD.simulacro=function(p){
 const N=S.simN||20,set=new Set(p),ds=DT.filter(x=>dIn(x,set));
 let nd=Math.min(ds.length,Math.round(N/2));const na=Math.min(p.length,N-nd);nd=Math.min(ds.length,N-na);
 const items=pickD(ds,nd).map(x=>({t:'sim',src:mkDato(x)})).concat(pickW(p,na).map(n=>({t:'sim',src:mkMC(n)})));
 if(!items.length)return {title:'Simulacro',empty:'No hay preguntas en este ámbito.'};
 sess.simN=items.length;sess.simEnd=Date.now()+items.length*SIM_S*1000;sess.timer=setInterval(simTick,500);
 return shuf(items)};
function simTick(){if(!sess||sess.m!=='simulacro'||sess.end)return;const left=Math.max(0,sess.simEnd-Date.now());
 const ct=$('#ctime');if(ct)ct.textContent=mmss(left);const pb=$('#pbar');if(pb)pb.style.width=(left/(sess.simN*SIM_S*10))+'%';
 if(left<=0){simFinish();toast('Se acabó el tiempo')}}
function simFinish(){if(!sess||sess.end)return;clearInterval(sess.timer);let A=0,E=0,B=0;
 sess.items.forEach(it=>{const s=it.src,c=simOk(it);if(it.sel==null){B++;return}const ok=it.sel===c;it.ok=ok;if(ok)A++;else E++;
  if(s.t==='dmc'){dUpd(s.d.id,ok);bumpDay();if(ok)S.xp+=8}else record(s.n,ok,{chose:s.opts[it.sel],xp:8});
  if(!ok)fail(s.t==='dmc'?s.d.n:s.n)});
 const N=sess.items.length,nota=Math.max(0,(A-E/2)*10/N);
 sess.res={A,E,B,N,nota};S.sims=[{t:Date.now(),N,A,E,B,nota}].concat(S.sims||[]).slice(0,30);save();
 sess.end=true;sess.i=0;render();window.scrollTo(0,0)}
function vSim(){if(sess.end)return vSimEnd();
 const it=cur(),s=it.src,n=sess.items.length,i=sess.i,left=Math.max(0,sess.simEnd-Date.now());
 const resp=sess.items.filter(x=>x.sel!=null).length,last=i===n-1;
 const ctx=s.t==='dmc'?(ART[s.d.n]?ART[s.d.n].c:blkName(s.d.b)):'';
 return '<div class="stop"><button class="x" data-a="simquit" aria-label="Salir">×</button><div class="bar"><i id="pbar" style="width:'+(left/(sess.simN*SIM_S*10))+'%"></i></div><span class="chip hot" id="ctime">'+mmss(left)+'</span></div>'
 +'<div class="qwrap"><div class="kick">Simulacro · '+(i+1)+' de '+n+' · '+resp+' respondidas</div>'
 +(ctx?'<div class="pre"><span>'+esc(ctx)+'</span></div>':'')
 +(s.t!=='dmc'&&s.show==='num'?'<p class="muted small" style="margin:10px 0 0">¿Qué artículo regula esto?</p>':'')
 +'<div class="q-text">'+esc(simQ(s))+'</div>'
 +s.opts.map((o,k)=>'<button class="opt'+(it.sel===k?' sel':'')+'" data-a="simsel" data-v="'+k+'"><small>'+'abc'[k]+'</small>'+esc(simLab(s,o))+'</button>').join('')
 +'<div class="row2"><button class="btn ghost" data-a="simprev" '+(i?'':'disabled')+'>‹ Anterior</button><button class="btn ghost" data-a="simblank">En blanco</button></div>'
 +'<button class="btn mt" data-a="'+(last?'simfin':'simnext')+'">'+(last?'Terminar y corregir':'Siguiente ›')+'</button>'
 +(last?'':'<div class="c"><button class="link" data-a="simfin">Terminar ya y corregir</button></div>')+'</div>'}
function vSimEnd(){const r=sess.res,prev=(S.sims||[]).slice(1,6);
 const rows=sess.items.map((it,k)=>{if(it.ok)return '';const s=it.src,c=simOk(it);
  return '<div class="card simr"><div class="kick">Pregunta '+(k+1)+(it.sel==null?' · en blanco':'')+'</div><p class="small"><b>'+esc(s.t!=='dmc'&&s.show==='num'?'¿Qué artículo regula? '+ART[s.n].c:simQ(s))+'</b></p>'
  +(it.sel!=null?'<div class="cmp"><span class="num lvko">✕</span><span>'+esc(simLab(s,s.opts[it.sel]))+'</span></div>':'')
  +'<div class="cmp"><span class="num lvok">✓</span><span>'+esc(simLab(s,s.opts[c]))+'</span></div>'
  +'<div class="path">'+esc(s.t==='dmc'?s.d.ap:'Art. '+s.n)+'</div></div>'}).join('');
 return '<div class="endw anim"><div class="kick">Simulacro corregido</div><div class="end-big">'+fmtN(r.nota)+'</div><p class="muted">sobre 10 · fórmula oficial: (aciertos − errores/2) × 10 / preguntas</p>'
 +'<div class="kpis"><div><b>'+r.A+'</b><small>aciertos</small></div><div><b>'+r.E+'</b><small>errores</small></div><div><b>'+r.B+'</b><small>en blanco</small></div><div><b>'+r.N+'</b><small>preguntas</small></div></div>'
 +(r.E?'<p class="small">Los '+r.E+' errores te han quitado '+fmtN(r.E/2*10/r.N)+' puntos.</p>':'')
 +(prev.length?'<p class="muted small">Notas anteriores: '+prev.map(x=>fmtN(x.nota)).join(' · ')+'</p>':'')+'</div>'
 +(rows?'<h3>Repaso de fallos y blancos</h3>'+rows:'')
 +(sess.failed.length?'<button class="btn sec mt" data-a="refail">Practicar por escrito los artículos fallados</button>':'')
 +'<button class="btn mt" data-a="quit">Volver al inicio</button>'}
function simSheet(){const p=pool(),nd=DT.filter(x=>dIn(x,new Set(p))).length;
 openSheet('<h2>Simulacro</h2><p>Mismas reglas que el examen: tres opciones, 30 segundos por pregunta y cada fallo resta medio acierto. Las preguntas en blanco no suman ni restan. No verás la corrección hasta el final.</p><p class="muted small">Ámbito: '+esc(scopeLabel())+' ('+p.length+' artículos y '+nd+' datos).</p>'
 +[[20,'20 preguntas · 10 min'],[40,'40 preguntas · 20 min'],[100,'100 preguntas · 50 min']].map(([v,l])=>'<button class="btn '+(v===20?'':'sec ')+'mt" data-a="simgo" data-v="'+v+'">'+l+'</button>').join(''))}
const vSess0=vSess;
vSess=function(){return sess&&sess.m==='simulacro'?vSim():vSess0()};
const start0=ACT.start;
ACT.start=v=>v==='simulacro'?simSheet():start0(v);
ACT.simgo=v=>{S.simN=+v;save();closeSheet();startMode('simulacro')};
ACT.simsel=v=>{const it=cur();if(!it||it.t!=='sim')return;v=+v;it.sel=it.sel===v?null:v;render()};
ACT.simnext=()=>{if(sess&&sess.i<sess.items.length-1){sess.i++;render();window.scrollTo(0,0)}};
ACT.simprev=()=>{if(sess&&sess.i>0){sess.i--;render();window.scrollTo(0,0)}};
ACT.simblank=()=>{const it=cur();if(!it)return;it.sel=null;if(sess.i<sess.items.length-1)ACT.simnext();else render()};
ACT.simfin=()=>{const bl=sess.items.filter(x=>x.sel==null).length;if(!confirm(bl?'Te quedan '+bl+' en blanco. ¿Terminar y corregir?':'¿Terminar y corregir?'))return;simFinish()};
ACT.simquit=()=>{if(confirm('Si sales ahora, el simulacro no se corrige. ¿Salir?'))quit()};
document.addEventListener('keydown',e=>{if(!sess||sess.m!=='simulacro'||sess.end||$('#sheet').classList.contains('on'))return;
 const k={'1':0,'2':1,'3':2,a:0,b:1,c:2}[String(e.key).toLowerCase()];
 if(k!=null){e.preventDefault();ACT.simsel(k)}
 else if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();if(sess.i<sess.items.length-1)ACT.simnext();else ACT.simfin()}
 else if(e.key==='ArrowLeft'){e.preventDefault();ACT.simprev()}},true);
(function(){const st=document.createElement('style');st.textContent='.opt.sel{border-color:var(--pri);background:var(--pri2)}.opt.sel small{border-color:var(--pri);color:var(--pri)}.simr{text-align:left}.simr p{margin:6px 0}';document.head.appendChild(st)})();
})();
