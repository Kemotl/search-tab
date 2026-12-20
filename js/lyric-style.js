/* ===== Lyric Studio: neon / liquid-glass / classic, per-song or global ===== */
(()=>{
const DEF={st:'neon',col:'auto',hue:190,glow:60,anim:'none',bg:'dark',font:'def',wt:700,lh:1.5,al:'auto',io:44,ib:100,as:104,gb:26,gt:10};
const FONTSL={def:null,cairo:"'Cairo','Chakra Petch',sans-serif",sys:"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",mono:"'Courier New',ui-monospace,monospace",serif:"Georgia,'Times New Roman',serif"};
let G=LS('kemo_lys',{})||{},P=LS('kemo_lyps',{})||{},scope='all';
if(!get('kemo_ly2')){set('kemo_ly2','1');delete G.anim;set('kemo_lys',JSON.stringify(G));Object.keys(P).forEach(k=>delete P[k].anim);set('kemo_lyps',JSON.stringify(P))}
const saveG=()=>set('kemo_lys',JSON.stringify(G)),saveP=()=>set('kemo_lyps',JSON.stringify(P));
const T=()=>TR[cur];
const eff=t=>Object.assign({},DEF,G,(t&&P[t.id])||{});
const val=k=>{const t=T();return scope==='song'&&t?eff(t)[k]:Object.assign({},DEF,G)[k]};
const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const hsl=hex=>{const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}const s=d?d/(1-Math.abs(2*l-1)):0;return[h,s,l]};
function autoHue(t){const c=typeof ART!=='undefined'&&ART[t.id];if(c){const a=hsl(c[0]),b=hsl(c[1]),p=b[1]>a[1]?b:a;if(p[1]>.15)return Math.round(p[0])}return hash((t.title||'')+(t.artist||''))%360}
function applyLy(t){t=t||T();const b=$('#lyrics-box');if(!b||!t)return;const s=eff(t),h=s.col==='custom'?s.hue:autoHue(t);
 b.dataset.lys=s.st;b.dataset.bg=s.bg;b.dataset.lya=s.anim;if(s.al==='auto')delete b.dataset.al;else b.dataset.al=s.al;
 const v=(k,x)=>b.style.setProperty(k,x);
 v('--lyc','hsl('+h+' 100% 62%)');document.documentElement.style.setProperty('--spkc','hsl('+autoHue(t)+' 100% 66%)');v('--lyg',(s.glow/60).toFixed(2));v('--lya',(s.as/100).toFixed(3));v('--lyo',(s.io/100).toFixed(2));v('--lyb',(s.ib/100).toFixed(2));
 v('--lyw',s.wt);v('--lyl',s.lh);v('--lygb',s.gb+'px');v('--lygt',(s.gt/100).toFixed(2));
 if(FONTSL[s.font])v('--lyf',FONTSL[s.font]);else b.style.removeProperty('--lyf');
 if(typeof lyGo==='function'&&typeof SY!=='undefined'&&SY)requestAnimationFrame(()=>lyGo(true))}
window.applyLy=applyLy;
const _art=window.artUI;window.artUI=function(t){_art.apply(this,arguments);applyLy(t)};
applyLy();

/* ---- settings tab ---- */
const syncs=[];
const put=(k,x)=>{const t=T();if(scope==='song'&&t){(P[t.id]=P[t.id]||{})[k]=x;saveP()}else{G[k]=x;saveG()}applyLy()};
const slider=(k,label,min,max,step,fmt,sub)=>{const w=el('span','row');w.style.cssText='flex-wrap:nowrap;gap:8px;justify-content:flex-end';const i=el('input');i.type='range';i.min=min;i.max=max;i.step=step;const o=el('span','cv');const f=x=>fmt?fmt(x):x;
 const sy=()=>{i.value=val(k);o.textContent=f(+i.value)};i.oninput=()=>{o.textContent=f(+i.value);put(k,+i.value)};syncs.push(sy);sy();w.append(i,o);return crow(label,sub,w)};
const pick=(k,label,opts,sub)=>{const s=sel(opts,val(k),x=>put(k,x));const sy=()=>{s.value=val(k)};syncs.push(sy);return crow(label,sub,s)};
const pct=x=>x+'%';
function swatches(){const w=el('div','lysw');w.style.cssText='display:flex;gap:8px;flex-wrap:wrap;padding:4px 2px 10px';
 const mk=(label,css,on)=>{const b=el('button','');b.title=label;b.setAttribute('aria-label',label);b.style.cssText='flex:none;padding:0;min-width:34px;width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,255,255,.55);cursor:pointer;background:'+css;b.onclick=on;return b};
 w.append(mk('Auto from song','conic-gradient(#f0f,#0ff,#ff0,#f0f)',()=>{put('col','auto');syncs.forEach(f=>f())}));
 [[190,'Cyan'],[320,'Pink'],[275,'Purple'],[140,'Green'],[28,'Orange'],[0,'Red'],[55,'Gold'],[220,'Blue']].forEach(([h,n])=>w.append(mk(n,'hsl('+h+' 100% 60%)',()=>{const t=T();if(scope==='song'&&t){const o=P[t.id]=P[t.id]||{};o.col='custom';o.hue=h;saveP()}else{G.col='custom';G.hue=h;saveG()}applyLy();syncs.forEach(f=>f())})));return w}
CFGTABS.lyrics=['🎤 Lyrics',()=>{syncs.length=0;const L=[];const t=T();
 const sc=cbtn('',()=>{scope=scope==='all'?'song':'all';up();syncs.forEach(f=>f())});const up=()=>{sc.textContent=scope==='all'?'👥 Changes apply to: ALL songs':'🎵 Changes apply to: THIS song only'+(t?' ('+t.title+')':'')};up();
 L.push(grp('Lyric style'),el('p','cnote','Pick a style, then change anything below. The lyrics behind this window update live. Use "this song only" to give one song its own look.'),sc);
 const pr=el('div','cbtns');pr.append(cbtn('💜 Neon',()=>{put('st','neon');syncs.forEach(f=>f())}),cbtn('🫧 Liquid glass',()=>{put('st','glass');put('anim','shimmer');put('bg','cover');syncs.forEach(f=>f())}),cbtn('▫️ Classic',()=>{put('st','classic');put('anim','none');syncs.forEach(f=>f())}));L.push(pr);
 L.push(pick('st','Style',[['neon','💜 Neon'],['glass','🫧 Liquid glass'],['classic','▫️ Classic']]),
  pick('anim','Animation',[['none','None'],['pulse','Glow pulse'],['flicker','Neon flicker'],['breathe','Breathe'],['shimmer','Glass shimmer']],'Animations use more battery. Off is smoothest'),
  pick('bg','Background',[['dark','Dark'],['cover','Song colours']],'Song colours come from the cover'));
 L.push(grp('Colour'),el('p','cnote','Auto picks the colour from each song’s cover, so every song gets its own glow.'),swatches(),slider('hue','Custom hue',0,360,1,x=>x+'°'),slider('glow','Glow strength',0,150,5,pct));
 L.push(grp('Liquid glass'),slider('gb','Glass blur',0,50,2,x=>x+'px'),slider('gt','Glass brightness',0,40,1,pct));
 L.push(grp('Text'),pick('font','Font',[['def','Default'],['cairo','Cairo'],['sys','System'],['serif','Serif'],['mono','Mono']]),pick('wt','Weight',[['400','Regular'],['500','Medium'],['600','Semi-bold'],['700','Bold'],['900','Black']]),slider('lh','Line height',1.1,2.2,.1,x=>x.toFixed?x.toFixed(1):x),pick('al','Alignment',[['auto','Auto'],['center','Center'],['start','Start'],['end','End']]),
  slider('as','Active line size',100,140,2,pct),slider('io','Other lines brightness',8,80,2,pct),slider('ib','Blur on other lines',0,200,10,pct));
 const rs=cbtn('↩️ Reset this song',()=>{const t=T();if(t){delete P[t.id];saveP();applyLy();syncs.forEach(f=>f());toast('Song style reset')}});
 let ar=0;const ra=cbtn('🗑 Reset all lyric styles',()=>{if(!ar){ar=1;ra.textContent='Tap again to confirm';setTimeout(()=>{ar=0;ra.textContent='🗑 Reset all lyric styles'},3000);return}G={};P={};saveG();saveP();applyLy();syncs.forEach(f=>f());ar=0;ra.textContent='🗑 Reset all lyric styles';toast('Lyric styles reset')});
 const rb=el('div','cbtns');rb.append(rs,ra);L.push(grp('Reset'),rb);return L}];
/* quick entry in the ⋯ More menu */
try{const mo=$('#more-ov'),box=mo&&mo.firstElementChild;if(box){const r=el('div','pls-row more-row'),b=el('button','sm','🎤');b.onclick=()=>{mo.hidden=true;cfgTab='lyrics';openCfg()};r.append(b,el('span','mlab','Lyric style (neon, glass…)'));box.insertBefore(r,box.lastElementChild)}}catch(e){}
})();
