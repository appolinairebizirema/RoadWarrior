// The button is stationary. Only its suspended shoe moves into the footwell.
(function(R){
'use strict';
function pedal(id,label){
 const gas=id==='gas',w=gas?65:122,h=gas?124:80;
 const shape=gas?'M16 1H54Q64 1 64 12L59 111Q58 123 47 123H10Q1 123 1 114L6 12Q7 1 16 1Z':
  'M13 2Q61 -1 109 2Q122 3 120 16L115 68Q114 79 104 79H18Q8 79 7 68L2 16Q0 3 13 2Z';
 function metal(key,palette){
   return '<linearGradient id="'+id+key+'" x2="'+(key==='grip'?0:1)+'" y2="'+(key==='grip'?1:.22)+'">'+
    palette.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
 }
 const paint=k=>'url(#'+id+k+')';
 let pad='',grain='';
 for(let y=2;y<h;y+=1.45)grain+='<path d="M0 '+y+'h'+w+'" stroke="'+(Math.sin(y*7)>0?'#fff':'#162039')+'" stroke-opacity=".19" stroke-width=".6"/>';
 for(let j=0;j<(gas?8:5);j++){
   const y=gas?14+j*12.48:12+j*11.55;
   for(const x of gas?[13-.64*j]:[15+.55*j,64]){
     const n=gas?43:43-.55*j;
     pad+='<rect x="'+(x-1)+'" y="'+(y-.6)+'" width="'+(n+2)+'" height="9.8" rx="4" fill="#080c10" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/>'+
      '<rect x="'+x+'" y="'+y+'" width="'+n+'" height="8" rx="3.6" fill="'+paint('grip')+'"/>'+
      '<path d="M'+(x+3)+' '+(y+2)+'h'+(n-6)+'" stroke="#889098" stroke-opacity=".5" stroke-width=".8"/>';
   }
 }
 let bolts='';
 for(const [x,y] of (gas?[[17,8],[52,8],[12,116],[47,116]]:[[12,10],[110,10],[17,70],[105,70]])){
   bolts+='<g transform="translate('+x+' '+y+')"><circle r="4" fill="#26303a" stroke="#eee" stroke-width=".7"/><circle r="3.1" fill="'+paint('chrome')+'"/><path fill="#171b20" d="M-1 -1.7H1L2 0 1 1.7H-1L-2 0Z"/></g>';
 }
 const svg='<svg aria-hidden="true" viewBox="-2 -2 '+(w+4)+' '+(h+11)+'"><defs>'+
   metal('chrome','4e5861 ffffff 747f89 c6d1da ffffff 6e7982 313841')+
   metal('face','939ea9 e2e8eb ffffff cbd3d8 9da9b5 c3cbd3 747f8c')+
   metal('grip','5c636a 292d31 191e22 101316 07090c')+
   '<clipPath id="'+id+'cut"><path d="'+shape+'"/></clipPath></defs>'+
   '<path d="'+shape+'" transform="translate(0 5)" fill="'+paint('chrome')+'" stroke="#151c24" stroke-width="2"/>'+
   '<path d="'+shape+'" fill="'+paint('face')+'" stroke="'+paint('chrome')+'" stroke-width="3"/>'+
   '<g clip-path="'+paint('cut')+'">'+grain+'<path d="'+shape+'" stroke="#fff8" stroke-width="4" fill="none"/></g>'+
   pad+bolts+'</svg>';
 return '<button aria-label="'+label+'" data-hold="'+id+'" class="'+id+'"><span class="arm"></span><span class="shoe">'+svg+'</span><span class="etch">'+label+'</span></button>';
}
R.pedals=function(tr,urban){
 const fuel='<svg viewBox="0 0 24 24"><path d="M3 21h13M5 20V4q0-2 2-2h6q2 0 2 2v16M5 10h10m0 3q3-1 3 2v2a2 2 0 0 0 4 0V8l-4-4m4 7h-2V7"/></svg>';
 let ticks='';
 for(let j=-10;j<=10;j++){
   ticks+='<path d="M60 13v'+(j%2?2:4)+'" stroke="'+(j>5?'#f4775e':'#9bb1c3')+'" stroke-width="1.3" transform="rotate('+j*10.55+' 60 60.58)"/>';
 }
 const panel='<div class="cluster"><div class="dial"><svg class="tach" viewBox="0 0 120 89">'+
  '<path stroke="#33404e" d="M9 75A53 53 0 1 1 111 75"/><path stroke="#ff6952" d="M96 21A53 53 0 0 1 111 75"/>'+
  '<path id="rev" stroke="#4bffdc" pathLength="100" stroke-dasharray="0 100" d="M9 75A53 53 0 1 1 111 75"/>'+ticks+
  '<path id="velocity" pathLength="350" stroke="#ffbd43" stroke-width="3" stroke-dasharray="0 350" d="M16 72A46 46 0 1 1 104 72"/>'+
  '<g stroke="none" fill="#ffd785" font-size="8.5" font-weight="800"><text x="12" y="85">0</text><text x="92" y="85">350</text></g></svg>'+
  '<div id="speed" class="face">0</div><small>KM/H</small><b id="gear"></b></div>'+
  '<div class="meters">'+(urban?'<button data-act="fuel" id="fuel">'+fuel+'<span></span></button>':'')+
  '<span id="temp"></span></div></div>';
 return (urban?'<div id="ranges" hidden>'+[...'PRNDS'].map(k=>'<button data-act="range-'+k+'">'+k+'</button>').join('')+'</div>':'')+
 '<div id="pedals">'+pedal('brake',tr('FERI','BRAKE','FREIN'))+panel+pedal('gas',tr('GAZI','GAS','GAZ'))+'</div>';
};
})(RW);
