const fs=require('fs'),root=process.argv[2]+'/js/';
function edit(file,a,b){
 const path=root+file+'.js',s=fs.readFileSync(path,'utf8');
 if(!s.includes(a))throw Error('Race menu not found: '+file);
 fs.writeFileSync(path,s.replace(a,b));
}
edit('desktop',"link('events',icon('flag'),tr('Amarushanwa','Events','Épreuves'))","link('club',icon('flag'),'Rush Link')");
edit('app',"title(tr('Hitamo','Events','Épreuves'))","title('Classic · Highway')");
edit('app',"html+=btn('club','Rush Link · Online','card urbanEntry');","html+=btn('back41','← SIGANWA · MANUAL','card urbanEntry');");
edit('app',"if(['home','garage','settings','scores','events'","if(id==='back41'){change('home');document.getElementById('cup25').click();return}if(['home','garage','settings','scores','events'");
edit('drive14','clearcoat:.32,clearcoatRoughness:.27,...maps','clearcoat:style32?.82:.32,clearcoatRoughness:style32?.115:.27,...maps');
edit('app',"<small>'+R.cars[selected][0]+'</small>","<small>Base · '+R.cars[selected][0]+'</small>");
