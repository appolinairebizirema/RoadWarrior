'use strict';
RW.fullscreen=async function(){
 if(document.fullscreenElement)await document.exitFullscreen();
 else await document.documentElement.requestFullscreen();
};
window.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='f'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target.tagName!=='INPUT'){
  e.preventDefault();RW.fullscreen().catch(()=>{});
 }
});
