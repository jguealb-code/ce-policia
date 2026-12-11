(function(){
'use strict';
var css=[
'button{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
'details.tnode summary{display:block}',
'details.tnode summary .rng{margin-right:8px;vertical-align:1px}',
'details.tnode summary .mbw{margin-top:8px}',
'.panel{overscroll-behavior:contain}',
'@supports (height:100dvh){.panel{max-height:90dvh}.fb{max-height:75dvh}}',
'.sg{cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}',
'.sg i{font-style:normal;font-weight:800;color:var(--pri);font-size:.75em;vertical-align:super;margin-left:1px}',
'.sg .sgx{display:none;white-space:normal;color:var(--muted);font-weight:600}',
'.sg.open{white-space:normal}.sg.open .sgx{display:inline}.sg.open i{display:none}'
].join('\n');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* Safari solo aplica :active si hay algún listener táctil */
document.addEventListener('touchstart',function(){},{passive:true});

/* Icono PNG para "Añadir a pantalla de inicio" */
try{
 var c=document.createElement('canvas');c.width=c.height=180;var x=c.getContext('2d');
 x.fillStyle='#1d4ed8';x.fillRect(0,0,180,180);
 x.fillStyle='#ffffff';x.font='800 72px -apple-system,Helvetica,Arial,sans-serif';
 x.textAlign='center';x.textBaseline='middle';x.fillText('CE',90,82);
 x.fillStyle='#fbbf24';x.fillRect(50,124,80,10);
 var l=document.createElement('link');l.rel='apple-touch-icon';l.href=c.toDataURL('image/png');document.head.appendChild(l);
}catch(e){}

/* Exportar con el menú de compartir (Archivos, iCloud, AirDrop...) */
document.addEventListener('click',function(e){
 var el=e.target.closest&&e.target.closest('[data-a="exp"]');if(!el)return;
 var raw=null;try{raw=localStorage.getItem('ce-policia-v1')}catch(err){}
 if(!raw||!navigator.canShare||typeof File==='undefined')return;
 var d=new Date(),f=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
 var file=new File([raw],'progreso-ce-policia-'+f+'.json',{type:'application/json'});
 if(!navigator.canShare({files:[file]}))return;
 e.preventDefault();e.stopPropagation();
 navigator.share({files:[file],title:'Progreso CE Policía'}).catch(function(){});
},true);

/* Siglas: se ven solas con asterisco y se despliegan al tocarlas */
var SIG={
 UCD:'Unión de Centro Democrático',PSOE:'Partido Socialista Obrero Español',PCE:'Partido Comunista de España',AP:'Alianza Popular',
 BOE:'Boletín Oficial del Estado',LO:'Ley Orgánica',
 LODP:'Ley Orgánica 3/1981, del Defensor del Pueblo',LOTC:'Ley Orgánica 2/1979, del Tribunal Constitucional',
 LOPJ:'Ley Orgánica 6/1985, del Poder Judicial',LOREG:'Ley Orgánica 5/1985, del Régimen Electoral General',
 LECrim:'Ley de Enjuiciamiento Criminal',CGPJ:'Consejo General del Poder Judicial',TC:'Tribunal Constitucional',TS:'Tribunal Supremo',
 TEDH:'Tribunal Europeo de Derechos Humanos',CEDH:'Convenio Europeo de Derechos Humanos',
 FCS:'Fuerzas y Cuerpos de Seguridad',FFAA:'Fuerzas Armadas',CCAA:'Comunidades Autónomas',
 DP:'Defensor del Pueblo',MF:'Ministerio Fiscal',PG:'Presidente del Gobierno',CM:'Consejo de Ministros',
 MA:'Mayoría absoluta',MS:'Mayoría simple',UE:'Unión Europea'
};
var RE=new RegExp('\\b('+Object.keys(SIG).sort(function(a,b){return b.length-a.length}).join('|')+')\\b','g');
var ROOTS='.ficha, .q-text, .fb .cmp, .fb .path, .panel p';
var SKIP='button, .sg, .num, .rng, textarea, input, a, .lit';
function wrapNode(t){
 var s=t.nodeValue;RE.lastIndex=0;if(!RE.test(s))return;RE.lastIndex=0;
 var f=document.createDocumentFragment(),last=0,m;
 while((m=RE.exec(s))){
  if(m.index>last)f.appendChild(document.createTextNode(s.slice(last,m.index)));
  var sp=document.createElement('span');sp.className='sg';sp.setAttribute('role','button');sp.setAttribute('tabindex','0');
  sp.appendChild(document.createTextNode(m[1]));
  var i=document.createElement('i');i.textContent='*';sp.appendChild(i);
  var xx=document.createElement('span');xx.className='sgx';xx.textContent=' ('+SIG[m[1]]+')';sp.appendChild(xx);
  f.appendChild(sp);last=m.index+m[0].length}
 if(last<s.length)f.appendChild(document.createTextNode(s.slice(last)));
 t.parentNode.replaceChild(f,t)}
function scan(){
 var rs=document.querySelectorAll(ROOTS);
 for(var r=0;r<rs.length;r++){
  var w=document.createTreeWalker(rs[r],NodeFilter.SHOW_TEXT,null),list=[],n;
  while((n=w.nextNode())){if(n.parentNode&&n.parentNode.closest&&!n.parentNode.closest(SKIP))list.push(n)}
  list.forEach(wrapNode)}}
var appEl=document.getElementById('app'),shEl=document.getElementById('sheet'),pend=false,mo;
function obs(){if(appEl)mo.observe(appEl,{childList:true,subtree:true});if(shEl)mo.observe(shEl,{childList:true,subtree:true})}
function run(){pend=false;mo.disconnect();try{scan()}catch(e){}obs()}
if(window.MutationObserver){mo=new MutationObserver(function(){if(!pend){pend=true;requestAnimationFrame(run)}});obs();requestAnimationFrame(run)}
document.addEventListener('click',function(e){
 var s=e.target.closest&&e.target.closest('.sg');if(!s)return;
 e.preventDefault();e.stopPropagation();s.classList.toggle('open')},true);
document.addEventListener('keydown',function(e){
 var t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.classList&&t.classList.contains('sg')){e.preventDefault();e.stopPropagation();t.classList.toggle('open')}},true);
})();
