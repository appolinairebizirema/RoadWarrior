const fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||'build/PC/Game';
function edit(file,from,to){
 const p=path.join(root,file),s=fs.readFileSync(p,'utf8');
 if(!s.includes(from))throw Error(file+' expected '+from);
 fs.writeFileSync(p,s.replace(from,()=>to));
}
fs.copyFileSync(path.join(__dirname,'kigali40.webp'),path.join(root,'kigali40.webp'));
edit('index.html','href="kigali.webp"','href="kigali40.webp"');
edit('index.html','class="art" src="kigali.webp" alt=""','class="art" src="kigali40.webp" alt="Kigali Convention Centre at dusk and an orange supercar"');
edit('index.html','<div class="titlemark">','<div class="start40"><div class="mark40"><img src="appo.svg" alt="Appo"><strong>KIGALI<br><em>RUSH</em></strong></div><div class="boot40"><span>LOADING</span><b>V41</b></div></div><div class="titlemark">');
edit('js/launch.js','previousFocus = document.activeElement;',`clearTimeout(timer);
    cover.classList.add('author40');
    art.src='kigali.webp';art.alt='Appolinaire Bizi-P';
    previousFocus = document.activeElement;`);
edit('js/launch.js','first + 3200','first + 4200');
fs.appendFileSync(path.join(root,'pc.css'),`
.desktop #intro{z-index:9999}
.desktop #intro:not(.author40) .art{width:100%;height:100%;object-fit:cover;object-position:60% 50%;mask:none;-webkit-mask:none}
#intro:not(.author40) .signature,#intro:not(.author40) .titlemark,.author40 .start40{display:none}
#intro:not(.author40):after{background:linear-gradient(90deg,#010a21ab,transparent 55%),linear-gradient(0deg,#030916cc,transparent 26%)}
.start40{position:absolute;inset:0;z-index:1;pointer-events:none;text-align:left}
.mark40{position:absolute;left:6%;top:19%;filter:drop-shadow(0 4px 12px #00112885);font-size:min(8.75vw,15.3vh);transform:skew(-9deg)}
.mark40 img{width:2.62em;display:block;margin:0 0 .14em .018em;transform:skew(9deg)}
.mark40 strong{display:block;font:1000 1em/.83 system-ui,sans-serif;letter-spacing:-.065em;color:white}
.mark40 em{font-style:normal;font-size:1.22em;color:#ff871a}
.boot40{position:absolute;bottom:6%;left:5%;right:5%;display:flex;justify-content:space-between;color:#fff;letter-spacing:.22em;font:800 clamp(10px,1.5vh,18px) system-ui;padding-bottom:12px;border-bottom:3px solid #ffffff42}
.boot40:after{content:"";position:absolute;bottom:-3px;height:3px;background:#ff8f27;width:100%;transform-origin:left;animation:start40 4s ease-out both}
@media(prefers-reduced-motion:no-preference){.desktop #intro:not(.author40) .art{animation:rush41 5s ease-out both}}
@keyframes rush41{from{transform:scale(1.07)}to{transform:scale(1)}}
@keyframes start40{from{transform:scaleX(.025)}to{transform:scaleX(1)}}
.desktop #intro.author40 .art{object-fit:contain;width:100%;height:100%;mask:none}
@media(max-aspect-ratio:4/3){.mark40{left:5%;top:12%;font-size:8vw}.desktop #intro:not(.author40) .art{object-position:66% center}}
@media(prefers-reduced-motion:reduce){.boot40:after{animation:none}}
`);
