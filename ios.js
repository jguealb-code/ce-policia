(function(){
'use strict';
var css=[
'button{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
'details.tnode summary{display:block}',
'details.tnode summary .rng{margin-right:8px;vertical-align:1px}',
'details.tnode summary .mbw{margin-top:8px}',
'.panel{overscroll-behavior:contain}',
'@supports (height:100dvh){.panel{max-height:90dvh}.fb{max-height:75dvh}}'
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
})();
