/* ===== Lyric timing by pins (admin only) =====
   Hold a lyric bar on the phone (or use ⋮ / right-click on PC) -> "Set to NOW".
   The bar is pinned to the song's current time and the bars between pins are re-stretched.
   Every change is a local draft; one "Save changes" button publishes all changed songs together. */
(()=>{
const ADM=()=>get('kemo_is_admin')==='true';
let dirty=LS('kemo_sdirty',[])||[];if(!Array.isArray(dirty))dirty=[];const saveD=()=>set('kemo_sdirty',JSON.stringify(dirty));
let react=get('kemo_react')==null?.2:+get('kemo_react');if(isNaN(react))react=.2;
const undo=[],SU=()=>LS('kemo_sync',{}),fmt=v=>Math.floor(v/60)+':'+(v%60).toFixed(1).padStart(4,'0');
const clone=o=>o?JSON.parse(JSON.stringify(o)):null;

/* a starting timeline for a song that has none: spread by line length over the song */
function baseFor(t){const L=t.lyrics.split('\n'),d=isFinite(A.duration)&&A.duration>20?A.duration:200,w=L.map(x=>x.trim()?Math.max(8,x.trim().length)+6:2),W=w.reduce((a,b)=>a+b,0),s0=Math.min(10,d*.05),e0=d-12;let c=0;return w.map(x=>{const v=+(s0+c/W*(e0-s0)).toFixed(2);c+=x;return v})}

function pin(i,v){
 const t=TR[cur];if(!t)return false;
 if(!SY){const u=SU();u[t.id]={t:baseFor(t),o:0,auto:1};set('kemo_sync',JSON.stringify(u));renderLyrics();if(!SY){toast('This song has no lyrics to time');return false}}
 const u=SU(),old=SY.t.slice(),arr=old.slice(),n=arr.length,nv=+Math.max(0,v-SY.o).toFixed(2),prevU=u[t.id]||{};
 const an=(prevU.an||[]).filter(x=>x!==i&&x<n).sort((a,b)=>a-b),pv=an.filter(x=>x<i).pop(),nx=an.find(x=>x>i),a0=pv!==undefined?pv:0;
 if(i>0&&nv<=arr[i-1]+.02&&(pv===i-1||SY.t[i-1]>=nv)){toast('⚠️ That is before the previous bar ('+fmt(SY.t[i-1]+SY.o)+'). Play further, or pick the right bar.');return false}
 undo.push({id:t.id,prev:clone(u[t.id])});if(undo.length>60)undo.shift();
 if(a0<i){const dn=old[i]-old[a0],dm=nv-arr[a0];for(let j=a0+1;j<i;j++)arr[j]=dn>.01?+(arr[a0]+(old[j]-old[a0])*dm/dn).toFixed(2):+(arr[a0]+.05*(j-a0)).toFixed(2)}
 arr[i]=nv;
 if(nx!==undefined){const dn=old[nx]-old[i],dm=arr[nx]-nv;for(let j=i+1;j<nx;j++)arr[j]=dn>.01?+(nv+(old[j]-old[i])*dm/dn).toFixed(2):+(nv+.05*(j-i)).toFixed(2)}
 else{const dl=nv-old[i];for(let j=i+1;j<n;j++)arr[j]=+(old[j]+dl).toFixed(2)}
 for(let j=1;j<n;j++)if(arr[j]<=arr[j-1])arr[j]=+(arr[j-1]+.05).toFixed(2);
 an.push(i);an.sort((a,b)=>a-b);u[t.id]={t:arr,o:SY.o,auto:0,an};set('kemo_sync',JSON.stringify(u));
 SY.t=arr;SY.auto=0;if(!dirty.includes(t.id)){dirty.push(t.id);saveD()}
 try{lyMarkPins()}catch(e){}barUI();return true}

function unpin(i){const t=TR[cur],u=SU(),x=u[t.id];if(!x||!x.an)return;undo.push({id:t.id,prev:clone(x)});x.an=x.an.filter(k=>k!==i);set('kemo_sync',JSON.stringify(u));try{lyMarkPins()}catch(e){}}

/* ---- menu ---- */
const M=document.createElement('div');M.id='sp-menu';M.hidden=true;
M.innerHTML='<div class="sp-h"><b id="sp-t"></b><small id="sp-s"></small></div>'+
 '<button class="main" data-a="now"><span>📍 Set this bar to NOW</span><b id="sp-now">0:00.0</b></button>'+
 '<button data-a="play">▶ Play from this bar</button>'+
 '<div class="sp-r"><button data-a="m">− 0.2s</button><span id="sp-i">bar time</span><button data-a="p">+ 0.2s</button></div>'+
 '<div class="sp-r"><button data-a="rm">−</button><span id="sp-rd">hearing delay 0.2s</span><button data-a="rp">+</button></div>'+
 '<div class="sp-r"><button data-a="unpin">📌 Remove pin</button><button data-a="reset">↺ Reset song</button></div>'+
 '<button data-a="x">Close</button>';
document.body.append(M);
let mi=-1,tick=0,noClick=0;
const lineNow=()=>Math.max(0,A.currentTime-react*(A.playbackRate||1));
function refreshMenu(){if(M.hidden)return;$('#sp-now').textContent=fmt(lineNow());const S=SY;$('#sp-i').textContent=S&&S.t[mi]!==undefined?'bar at '+fmt(S.t[mi]+S.o):'no timing yet';$('#sp-rd').textContent='hearing delay '+react.toFixed(1)+'s';
 const an=((SU()[TR[cur]&&TR[cur].id]||{}).an||[]);$('#sp-s').textContent=an.includes(mi)?'📌 pinned':'not pinned'}
function openMenu(i){if(!ADM()||i<0||!TR[cur])return;mi=i;const l=(lines[i]||'').trim();$('#sp-t').textContent='Bar '+(i+1)+(l?' · '+l.slice(0,34):'');M.hidden=false;hideDots();refreshMenu();clearInterval(tick);tick=setInterval(refreshMenu,150)}
function closeMenu(){M.hidden=true;clearInterval(tick);mi=-1}
M.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,t=TR[cur];
 if(a==='x'){closeMenu();return}
 if(a==='now'){if(A.paused&&A.currentTime<1){toast('▶ Play the song first, then press this when the singer starts the bar');return}const v=lineNow();if(pin(mi,v)){toast('📌 Bar '+(mi+1)+' → '+fmt(v));closeMenu()}return}
 if(a==='play'){if(SY){A.currentTime=Math.max(0,SY.t[mi]+SY.o-.25);if(A.paused)doPlay()}return}
 if(a==='m'||a==='p'){if(SY)pin(mi,SY.t[mi]+SY.o+(a==='m'?-.2:.2));refreshMenu();return}
 if(a==='rm'||a==='rp'){react=Math.max(0,Math.min(1,+(react+(a==='rm'?-.1:.1)).toFixed(1)));set('kemo_react',String(react));refreshMenu();return}
 if(a==='unpin'){unpin(mi);refreshMenu();return}
 if(a==='reset'){if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again';setTimeout(()=>{b.dataset.c='';b.textContent='↺ Reset song'},2500);return}const u=SU();delete u[t.id];set('kemo_sync',JSON.stringify(u));dirty=dirty.filter(x=>x!==t.id);saveD();renderLyrics();barUI();closeMenu();toast('Song timing reset to the published one')}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden){closeMenu();e.stopPropagation()}},true);
document.addEventListener('pointerdown',e=>{if(!M.hidden&&!M.contains(e.target))closeMenu()},true);

/* ---- triggers: long-press (touch), right-click (PC), ⋮ (PC hover) ---- */
const lineIdx=e=>{const l=e.target.closest&&e.target.closest('#lyrics-text .ln');return l?lineEls.indexOf(l):-1};
let lp=0,lx=0,ly=0;
lyr.addEventListener('pointerdown',e=>{if(!ADM()||e.pointerType==='mouse')return;const i=lineIdx(e);if(i<0)return;lx=e.clientX;ly=e.clientY;clearTimeout(lp);lp=setTimeout(()=>{noClick=Date.now()+700;try{navigator.vibrate&&navigator.vibrate(18)}catch(x){}openMenu(i)},520)});
['pointerup','pointercancel','pointerleave'].forEach(ev=>lyr.addEventListener(ev,()=>clearTimeout(lp)));
lyr.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lx,e.clientY-ly)>9)clearTimeout(lp)});
lyr.addEventListener('contextmenu',e=>{if(!ADM())return;const i=lineIdx(e);if(i<0)return;e.preventDefault();noClick=Date.now()+700;openMenu(i)});
lyr.addEventListener('click',e=>{if(Date.now()<noClick){e.stopPropagation();e.preventDefault()}},true);
const D=document.createElement('button');D.id='sp-dots';D.hidden=true;D.textContent='⋮';D.setAttribute('aria-label','Fix this bar timing');document.body.append(D);
let dI=-1,dT=0;
function hideDots(){D.hidden=true;dI=-1}
function placeDots(){if(dI<0||!lineEls[dI]){hideDots();return}const r=lineEls[dI].getBoundingClientRect(),q=lyr.getBoundingClientRect();if(r.bottom<q.top||r.top>q.bottom){hideDots();return}const rtl=getComputedStyle(lineEls[dI]).direction==='rtl';D.style.top=(r.top+r.height/2-15)+'px';D.style.left=(rtl?r.left+6:r.right-36)+'px';D.hidden=false}
if(matchMedia('(hover:hover)').matches){lyr.addEventListener('mouseover',e=>{if(!ADM()||!M.hidden)return;const i=lineIdx(e);if(i>=0){dI=i;clearTimeout(dT);placeDots()}});
 lyr.addEventListener('mouseleave',()=>{dT=setTimeout(hideDots,350)});D.addEventListener('mouseenter',()=>clearTimeout(dT));D.addEventListener('mouseleave',()=>{dT=setTimeout(hideDots,350)});
 setInterval(()=>{if(!D.hidden)placeDots()},120);D.onclick=()=>{const i=dI;openMenu(i)}}

/* ---- draft bar: unsaved count + undo + one Save for everything ---- */
const B=document.createElement('div');B.id='sp-bar';B.hidden=true;
B.innerHTML='<span id="sp-n">🎯 0 unsaved</span><button id="sp-un" title="Undo last pin">↩ Undo</button><button id="sp-dis" title="Throw away all unsaved timing">🗑</button><button id="sp-save" class="gold">💾 Save changes</button>';
document.body.append(B);
function barUI(){const su=SU();dirty=dirty.filter(id=>su[id]);saveD();const n=dirty.length;B.hidden=!(ADM()&&n);$('#sp-n').textContent='🎯 '+n+(n===1?' song':' songs')+' changed'}
$('#sp-un').onclick=()=>{const x=undo.pop();if(!x){toast('Nothing to undo');return}const u=SU();if(x.prev)u[x.id]=x.prev;else delete u[x.id];set('kemo_sync',JSON.stringify(u));if(TR[cur]&&TR[cur].id===x.id)renderLyrics();barUI();toast('↩ Undone')};
let dc=0;$('#sp-dis').onclick=()=>{const b=$('#sp-dis');if(!dc){dc=1;b.textContent='Tap again';setTimeout(()=>{dc=0;b.textContent='🗑'},2500);return}dc=0;b.textContent='🗑';const u=SU();dirty.forEach(id=>delete u[id]);set('kemo_sync',JSON.stringify(u));dirty=[];saveD();undo.length=0;renderLyrics();barUI();toast('Unsaved timing discarded')};
$('#sp-save').onclick=async()=>{const b=$('#sp-save'),su=SU(),ids=dirty.filter(id=>su[id]);if(!ids.length){barUI();return}if(!ghTok()){toast('Add your GitHub token first: Admin → Studio → GitHub setup');return}
 await pubRun(ids,b);b.textContent='💾 Save changes';b.disabled=false;barUI()};
setInterval(()=>{const a=ADM();if(!a&&(!B.hidden||!M.hidden)){B.hidden=true;closeMenu()}else if(a&&B.hidden)barUI()},1500);
addEventListener('storage',barUI);
barUI();
setTimeout(()=>{if(ADM()&&!get('kemo_sp_hint')){set('kemo_sp_hint','1');toast('🎯 Admin: hold a lyric bar (⋮ on PC) → "Set to NOW" to fix its timing')}},5000);
})();
