/* ============ 5. AUDIO ENGINE ============ */
const TR=window.TRACKS||[];
const custom=LS('kemo_custom_lyrics',{});TR.forEach(t=>{if(custom[t.id])t.lyrics=custom[t.id]});const TT=LS('kemo_titles',{});TR.forEach(t=>{const o=TT[t.id];if(o){t.title=o.t;t.artist=o.a;t.note=o.n||''}});
function pubIngest(j,o){PUB={lyrics:j.lyrics||{},sync:j.sync||{},titles:j.titles||{},artists:j.artists||[],tracks:j.tracks||[],pics:j.pics||{}};PUB.tracks.forEach(x=>{if(!TR.some(t=>t.id===x.id)){TR.push({id:x.id,title:x.title,artist:x.artist,src:x.file,lyrics:PUB.lyrics[x.id]||'No lyrics yet'});if(o)o.push(TR[TR.length-1].lyrics)}});TR.forEach((t,i)=>{const nt=PUB.titles[t.id];if(nt&&!TT[t.id]){t.title=nt.t;t.artist=nt.a;t.note=nt.n||''}if(PUB.lyrics[t.id]!==undefined){if(o)o[i]=PUB.lyrics[t.id];if(custom[t.id]===undefined)t.lyrics=PUB.lyrics[t.id]}})}
try{const c=localStorage.getItem('kemo_pubc');if(c)pubIngest(JSON.parse(c),null)}catch(e){}
const IC={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.6"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.6"/></svg>',
prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="5" width="2.6" height="14" rx="1.2"/><path d="M19.5 6.2v11.6a1 1 0 0 1-1.55.84L9.3 12.84a1 1 0 0 1 0-1.68l8.65-5.8a1 1 0 0 1 1.55.84z"/></svg>',next:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="16.9" y="5" width="2.6" height="14" rx="1.2"/><path d="M4.5 6.2v11.6a1 1 0 0 0 1.55.84l8.65-5.8a1 1 0 0 0 0-1.68L6.05 5.36a1 1 0 0 0-1.55.84z"/></svg>',
heart:'<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2"><path d="M12 20.3S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 8.5 1.7C20.5 15 12 20.3 12 20.3z"/></svg>',heartF:'<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#ff5c8a;filter:drop-shadow(0 0 6px #ff5c8a)"><path d="M12 20.3S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 8.5 1.7C20.5 15 12 20.3 12 20.3z"/></svg>',
shuf:'<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 3.6c1.1 1.7 2.3 2.7 4.3 2.7H21M3 17h3.5c2 0 3.2-1 4.3-2.7M13.2 8.7C14.3 7.6 15.5 7 17 7h4M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5"/></svg>',
rep:'<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/></svg>',rep1:'<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4M11 10.5l1.5-1v5"/></svg>'};
const A=$('#x-audio'),playBtn=$('#x-play'),lyr=$('#lyrics-text');
/* new aligned timings: drop older local ones so they don't hide them (kept in kemo_sync_old) */
if(!get('kemo_sync_v5')){const u=LS('kemo_sync',{});set('kemo_sync_old5',JSON.stringify(u));for(const k in u)if(u[k].auto||window.SYNC_DEFAULT&&SYNC_DEFAULT[k])delete u[k];set('kemo_sync',JSON.stringify(u));set('kemo_sync_v5','1')}
if(!get('kemo_sync_v4')){const u=LS('kemo_sync',{});set('kemo_sync_old',JSON.stringify(u));for(const k in u)if(u[k].auto||+k<=26&&!u[k].tap)delete u[k];set('kemo_sync',JSON.stringify(u));set('kemo_sync_v4','1')}
const ART={"1":["#153a7a","#5e3c31"],"2":["#35170a","#0c0c0e"],"3":["#5a1a0e","#2c130e"],"4":["#35170a","#0c0c0e"],"5":["#35170a","#0c0c0e"],"6":["#0e3749","#0e3749"],"7":["#0d0d0d","#0d0d0d"],"8":["#292929","#292929"],"9":["#292929","#242424"],"10":["#2b2d25","#24241f"],"11":["#262222","#171414"],"12":["#101010","#0d0d0d"],"13":["#500708","#500708"],"14":["#24252e","#276068"],"15":["#35170a","#0c0c0e"],"16":["#35170a","#0c0c0e"],"17":["#37301f","#37301f"],"18":["#06205a","#0d0d0d"],"19":["#2a0758","#260750"],"20":["#101010","#0d0d0d"],"21":["#692f26","#1e4746"],"22":["#111111","#0d0d0d"],"23":["#5a4b34","#372e20"],"24":["#292929","#292929"],"25":["#0b0e0e","#0b0e0e"],"26":["#0d0d0d","#0d0d0d"],"28":["#840b18","#48070e"],"29":["#840b18","#48070e"],"27":["#2a2a2d","#0c0c0e"],"30":["#700c0a","#301b27"],"31":["#1b5e1c","#1d2e1d"],"32":["#623f18","#1a2a31"],"33":["#003b7a","#351e17"],"34":["#5d1d30","#1c2130"],"35":["#5b4d1f","#2a2721"],"36":["#023678","#001f4b"],"37":["#1b405e","#132539"],"38":["#2c364e","#1e252d"],"39":["#42373e","#2a2522"],"40":["#413e39","#262923"],"41":["#5b4a1f","#410d0a"],"42":["#6f490b","#452d07"],"43":["#534226","#361616"],"45":["#3d3d3d","#272525"],"46":["#3d3d3d","#2a2222"],"47":["#3d3d3d","#2a2621"],"49":["#4e3d2c","#30261b"],"50":["#4e3d2c","#30261b"],"52":["#4e3d2c","#30261b"],"51":["#6f0a10","#392213"],"53":["#323647","#282823"],"55":["#263354","#373015"],"56":["#3d3d3d","#262626"],"57":["#263d53","#1b1f30"],"58":["#454f2a","#232729"],"59":["#5b2c1f","#41320b"],"60":["#144d66","#2b311b"],"61":["#6e0c0e","#460607"],"62":["#6e0c0e","#460607"],"44":["#3d3d3d","#2a2a2a"],"48":["#4e3d2c","#30261b"]};
function artUI(t){const b=$('#lyrics-box'),c=ART[t.id],im=$('#lyr-art');b.classList.toggle('tint',!!c);im.hidden=!c;if(c){b.style.setProperty('--c1',c[0]);b.style.setProperty('--c2',c[1]);im.src='covers/'+t.id+'.jpg'}const h=$('#lyrics-title'),p=document.createElement('span'),a=document.createElement('small');p.className='lp';p.textContent='LYRICS: ';a.textContent=t.artist;h.textContent='';h.append(p,t.title,a)}
let SY=null,lines=[],lineEls=[],actI=-1,wordEls=[],wordStart=[],lastN=-1,lyrOn=true,lraf=0,lastWheel=0;
let cur=0,shuffle=get('kemo_shuf')==='1',rep=get('kemo_rep')||'all',favs=new Set(LS('kemo_favs',[])),flt='all',q='',hist=[];
const SPEEDS=[1,1.25,1.5,.75];let spd=+get('kemo_spd')||1;
const fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
A.volume=+(get('kemo_vol')??1);$('#x-vol').value=A.volume;A.playbackRate=spd;$('#x-spd').textContent=spd+'x';
const shufUI=()=>{$('#x-shuf').classList.toggle('on',shuffle)};const repUI=()=>{$('#x-rep').innerHTML=rep==='one'?IC.rep1:IC.rep;$('#x-rep').classList.toggle('on',rep!=='off')};shufUI();repUI();
let FA=get('kemo_art')||'';
const singers=a=>(a||'').split(/\s*(?:&|,|\(feat\.?|feat\.?|\))\s*/i).map(x=>x.trim()).filter(Boolean);
const TILE_ALIAS={'arsenik and abo el anwar':'Arsenik','ziad zaza and abo el anwar':'Abo el Anwar'},TILE_HIDE=['lil baba','ziad zaza','ismail nosrat'];
const tilesOf=a=>{const k=(a||'').trim().toLowerCase();if(TILE_ALIAS[k])return[TILE_ALIAS[k]];return singers(a).filter(x=>!TILE_HIDE.includes(x.toLowerCase()))};
const inArt=t=>!FA||(FA==='__dl'?(typeof isOff==='function'&&isOff(t)):FA.startsWith('__pl:')?((LS('kemo_pls',{})||{})[FA.slice(5)]||[]).includes(t.id):tilesOf(t.artist).some(x=>x.toLowerCase()===FA.toLowerCase()));
function tileList(){const c={},nm={};TR.forEach(t=>tilesOf(t.artist).forEach(x=>{const k=x.toLowerCase();c[k]=(c[k]||0)+1;if(!nm[k])nm[k]=x}));return Object.keys(c).sort((a,b)=>c[b]-c[a]).map(k=>({name:nm[k],count:c[k]}))}
const picOf=n=>{const P=(typeof PUB!=='undefined'&&PUB.pics)||{};const k=Object.keys(P).find(x=>x.toLowerCase()===n.toLowerCase());return k?P[k]:''};
function avFill(el,name){const u=picOf(name);el.textContent='';if(u){const i=document.createElement('img');i.src=u;i.alt='';i.loading='lazy';i.onerror=()=>{i.remove();el.textContent=name.trim().charAt(0).toUpperCase()};el.append(i);el.classList.add('hasimg')}else{el.classList.remove('hasimg');el.textContent=name.trim().charAt(0).toUpperCase()}}
const pool=()=>{const p=TR.map((t,i)=>i).filter(i=>inArt(TR[i]));return p.length?p:TR.map((t,i)=>i)};
function noteUI(t){const e=$('#x-note');if(!e)return;e.textContent=t&&t.note||'';e.hidden=!(t&&t.note)}
function allArtists(){const c={};TR.forEach(t=>singers(t.artist).forEach(x=>c[x]=(c[x]||0)+1));((typeof PUB!=='undefined'&&PUB.artists)||[]).forEach(x=>{if(!(x in c))c[x]=0});return Object.keys(c).sort((a,b)=>c[b]-c[a])}
function artsRender(){const B=$('#x-art');if(!B)return;B.textContent='';const L=allArtists();if(FA&&!FA.startsWith('__')&&!L.concat(tileList().map(x=>x.name)).some(x=>x.toLowerCase()===FA.toLowerCase()))FA='';[['','All'],...L.map(x=>[x,x])].forEach(([v,n])=>{const b=document.createElement('button');b.className='sm'+(v===FA?' on':'');b.textContent=n;b.dataset.a=v;B.append(b)});const dl=$('#as-artists');if(dl){dl.textContent='';L.forEach(x=>{const o=document.createElement('option');o.value=x;dl.append(o)})}}
function renderList(){const L=$('#x-list');L.innerHTML='';let N=0;TR.forEach((t,i)=>{if(!inArt(t))return;if(flt==='fav'&&!favs.has(t.id))return;if(q&&!(t.title+' '+t.artist).toLowerCase().includes(q))return;const d=document.createElement('div');d.className='pi'+(i===cur?' active':'');d.dataset.i=i;const n=document.createElement('span');n.className='t';n.textContent=`${++N}. ${t.title}`+(isSpecial(t.id)?' ⭐':'')+(isOff(t)?' ⬇':'');const a=document.createElement('small');a.textContent=t.artist;const h=document.createElement('button');h.className='h';h.textContent=favs.has(t.id)?'♥':'♡';h.setAttribute('aria-label','Favorite');h.onclick=e=>{e.stopPropagation();toggleFav(t.id)};d.append(n,a,h);d.onclick=()=>loadTrack(i,true);L.append(d)});if(!L.children.length){const p=document.createElement('div');p.className='sys';p.style.padding='14px';p.textContent=flt==='fav'?'No favorites yet. Tap ♡ on a track.':'No tracks found.';L.append(p)}}
function toggleFav(id){favs.has(id)?favs.delete(id):favs.add(id);set('kemo_favs',JSON.stringify([...favs]));renderList();favUI()}
const favUI=()=>{$('#x-fav').innerHTML=TR[cur]&&favs.has(TR[cur].id)?IC.heartF:IC.heart;try{offUI()}catch(e){}};
$('#x-fav').onclick=()=>TR[cur]&&toggleFav(TR[cur].id);
$('#x-find').oninput=e=>{q=e.target.value.trim().toLowerCase();renderList()};
$('#x-filter').onclick=e=>{const b=e.target.closest('button');if(!b)return;flt=b.dataset.pl;$$('#x-filter button').forEach(x=>x.classList.toggle('on',x===b));renderList()};

/* ---- synced lyrics engine ---- */
function getSync(t){if(!CFG.sync)return null;const n=t.lyrics.split('\n').length,u=LS('kemo_sync',{})[t.id];let arr=u&&u.t,o=u?(u.o||0):0,auto=u?(u.auto||0):0;if(!arr||arr.length!==n){const pb=PUB.sync[t.id];if(pb&&pb.t&&pb.t.length===n){arr=pb.t;o=pb.o||0;auto=pb.auto||0}}if(!arr||arr.length!==n){const d=window.SYNC_DEFAULT&&SYNC_DEFAULT[t.id];if(d&&d.length===n&&!custom[t.id]){arr=d;auto=1;o=0}else arr=null}return arr?{t:arr,o,auto}:null}
let lyTw=0,lySp=null,lyNoAuto=false,lyAuto=false;
function lyScrollTo(y,dur){cancelAnimationFrame(lyTw);y=Math.max(0,y);const y0=lyr.scrollTop,dy=y-y0;if(Math.abs(dy)<1)return;if(RM||dur<=0){lyr.scrollTop=y;return}const t0=performance.now(),ez=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;const st=n=>{const k=Math.min(1,(n-t0)/dur);lyr.scrollTop=y0+dy*ez(k);if(k<1)lyTw=requestAnimationFrame(st)};lyTw=requestAnimationFrame(st)}
const lyH=()=>lyr.clientHeight;let lyPid=0,lyOff=0,lyDY=0,lyDown=false,lyMoved=false,lyS0=0,lyIdle=0;
let lyPos=[],lyHt=[];function lyMeasure(){const h=lineEls.map(e=>e.offsetHeight);let y=0;lyPos=h.map(x=>{const r=y;y+=x+4;return r});lyHt=h;lineEls.forEach((e,k)=>e.style.setProperty('--ly',lyPos[k]+'px'))}
function lyTarget(){return actI>=0&&lyPos[actI]!==undefined?lyPos[actI]-lyH()*.16:-lyH()*.16}
function lySet(o){lyOff=o;lyr.style.setProperty('--ty',(-o)+'px')}
function lyClamp(o){const n=lyPos.length-1,mx=n>=0?lyPos[n]+lyHt[n]-lyH()*.6:0;return Math.max(-lyH()*.16,Math.min(mx,o))}
function lyGo(inst){if(!SY)return;lyStop();lyMeasure();lyr.classList.remove('user');if(inst){lyr.classList.add('drag');lySet(lyTarget());void lyr.offsetWidth;lyr.classList.remove('drag')}else lySet(lyTarget())}
function lyFollow(){if(!SY)return;if(lyDown&&Date.now()-lastWheel<3000)return;lyDown=false;lyGo(false)}
function renderLyrics(){const t=TR[cur];if(!t)return;lines=t.lyrics.split('\n');SY=getSync(t);lyr.textContent='';lineEls=lines.map((l,i)=>{const d=document.createElement('div');d.className='ln';d.dir='auto';d.textContent=l||' ';d.onclick=()=>{if(lyMoved){lyMoved=false;return}if(SY){lastWheel=0;clearTimeout(lyIdle);if(document.body.classList.contains('lyedit'))lySelect(i);A.currentTime=Math.max(0,SY.t[i]+SY.o-.25);if(A.paused)doPlay()}};lyr.append(d);return d});actI=-1;lastN=-1;wordEls=[];if(!SY&&lyAuto){document.body.classList.remove('lyrfull');lyAuto=false}lyr.classList.toggle('sync',!!SY);cancelAnimationFrame(lyTw);lyr.scrollTop=0;if(SY){lyMeasure();lineEls.forEach((e,k)=>{e.style.setProperty('--d',Math.min(6,k+1));e.style.setProperty('--dl',Math.min(8,k));e.classList.toggle('far',k>9)});lyGo(true)}
 $('#sync-row').hidden=!SY;$('#sync-tag').textContent=SY?(SY.auto?'≈ auto-synced':'✓ synced'):'';$('#off-v').textContent=SY?((SY.o>=0?'+':'')+SY.o.toFixed(1)+'s'):'';if(SY&&!A.paused)lstart();if(!SY)autoBg(cur);try{lyMarkPins()}catch(e){}}
let lySel=-1;
function lyCur(){return lySel>=0&&lySel<lines.length?lySel:Math.max(actI,0)}
function lyInfo(){$('#ln-info').textContent=SY?('#'+(lyCur()+1)+' / '+lines.length+' · '+(SY.t[lyCur()]+SY.o).toFixed(2)+'s'):'no sync'}
function lySelect(i){lySel=i;lineEls.forEach((e,k)=>e.classList.toggle('sel',k===i));lyInfo()}
let RIP=get('kemo_rip')!=='0';
function lyEditSet(i,v){if(!SY)return;const t=TR[cur],u=LS('kemo_sync',{}),arr=SY.t.slice(),lo=i>0?arr[i-1]+.02:0,hi=RIP?1e9:i<arr.length-1?arr[i+1]-.02:1e9,old=arr[i];arr[i]=+Math.min(hi,Math.max(lo,v-SY.o)).toFixed(2);if(RIP){const dl=arr[i]-old;for(let j=i+1;j<arr.length;j++)arr[j]=+Math.max(arr[j-1]+.02,arr[j]+dl).toFixed(2)}u[t.id]={t:arr,o:SY.o,auto:0,an:(u[t.id]&&u[t.id].an)||[]};set('kemo_sync',JSON.stringify(u));SY.t=arr;SY.auto=0;$('#sync-tag').textContent='✓ synced';lyInfo()}
function lyHear(i){A.currentTime=Math.max(0,SY.t[i]+SY.o-.25);if(A.paused)doPlay()}
$('#lyr-edit').onclick=()=>{if(!SY){toast('This track has no sync to edit yet');return}document.body.classList.toggle('lyedit');lyMarkPins();lySel=-1;lineEls.forEach(e=>e.classList.remove('sel'));lyInfo();requestAnimationFrame(()=>lyGo(true))};
document.querySelectorAll('#ln-tools [data-d]').forEach(b=>b.onclick=()=>{if(!SY)return;const i=lyCur();lyEditSet(i,SY.t[i]+SY.o+ +b.dataset.d);lySelect(i);lyHear(i)});
function lyWarp(i,v){if(!SY)return;const t=TR[cur],u=LS('kemo_sync',{}),old=SY.t.slice(),arr=old.slice(),n=arr.length,nv=+Math.max(0,v-SY.o).toFixed(2),prevU=u[t.id]||{},an=(prevU.an||[]).filter(x=>x!==i&&x<n).sort((a,b)=>a-b),pv=an.filter(x=>x<i).pop(),nx=an.find(x=>x>i),a0=pv!==undefined?pv:0;
 if(a0<i){const dn=old[i]-old[a0],dm=nv-arr[a0];for(let j=a0+1;j<i;j++)arr[j]=dn>0.01?+(arr[a0]+(old[j]-old[a0])*dm/dn).toFixed(2):arr[a0]+.05*(j-a0)}
 arr[i]=nv;
 if(nx!==undefined){const dn=old[nx]-old[i],dm=arr[nx]-nv;for(let j=i+1;j<nx;j++)arr[j]=dn>0.01?+(nv+(old[j]-old[i])*dm/dn).toFixed(2):nv+.05*(j-i)}
 else{const dl=nv-old[i];for(let j=i+1;j<n;j++)arr[j]=+(old[j]+dl).toFixed(2)}
 for(let j=1;j<n;j++)if(arr[j]<=arr[j-1])arr[j]=+(arr[j-1]+.05).toFixed(2);
 an.push(i);an.sort((a,b)=>a-b);u[t.id]={t:arr,o:SY.o,auto:0,an};set('kemo_sync',JSON.stringify(u));SY.t=arr;SY.auto=0;$('#sync-tag').textContent='✓ synced';lyInfo()}
function lyMarkPins(){const u=(LS('kemo_sync',{})[TR[cur]&&TR[cur].id]||{}),an=u.an||[];lineEls.forEach((e,k)=>e.classList.toggle('pinned',an.includes(k)))}
$('#ln-now').onclick=()=>{if(!SY)return;const i=lyCur(),v=A.currentTime-.12*A.playbackRate,pv=i>0?SY.t[i-1]+SY.o:0;
 if(A.paused&&A.currentTime<1){toast('▶ Play the song first, then pin when the singer starts this line');return}
 if(v<=pv){toast('⚠️ That is before the previous line ('+pv.toFixed(1)+'s). Pick the right line or play further.');return}
 const old=SY.t[i]+SY.o;lyWarp(i,v);lySelect(i);lyMarkPins();const m=Math.floor(v/60),sc=(v%60).toFixed(1).padStart(4,'0');toast('📌 Line '+(i+1)+' pinned at '+m+':'+sc+' ('+(v-old>=0?'+':'')+(v-old).toFixed(1)+'s)')};
$('#ln-play').onclick=()=>{if(SY)lyHear(lyCur())};
const ripUI=()=>{const b=$('#ln-rip');b.classList.toggle('gold',RIP);b.textContent=RIP?'⇣ All after: ON':'⇣ All after: OFF'};ripUI();$('#ln-rip').onclick=()=>{RIP=!RIP;set('kemo_rip',RIP?'1':'0');ripUI()};
setInterval(()=>{if(document.body.classList.contains('lyedit'))lyInfo()},400);
const autoTried={};
function autoBg(i){const t=TR[i];if(!t)return;const row=$('#sync-row'),tag=$('#sync-tag');if(!CFG.sync){row.hidden=false;tag.textContent='sync is off (Settings)';return}
 const L=t.lyrics.split('\n');if(L.length<8||/^No lyrics/i.test(t.lyrics))return;const key=t.id+':'+L.length+':'+L[0].length;if(autoTried[key]||LS('kemo_autotried',{})[key])return;autoTried[key]=1;
 row.hidden=false;tag.textContent='⏳ auto-syncing…';
 setTimeout(()=>autoSync(i).then(T=>{const u=LS('kemo_sync',{});u[t.id]={t:T,o:0,auto:1};set('kemo_sync',JSON.stringify(u));if(cur===i)renderLyrics()},e=>{const a=LS('kemo_autotried',{});a[key]=1;set('kemo_autotried',JSON.stringify(a));if(cur===i)tag.textContent='no sync: '+((e&&e.message)||'failed')}),500)}
function activate(i){const pv=actI;if(actI>=0&&lineEls[actI]){lineEls[actI].classList.remove('act');lineEls[actI].textContent=lines[actI]||' '}actI=i;wordEls=[];wordStart=[];lastN=-1;lineEls.forEach((e,k)=>{e.classList.toggle('past',k<i);e.classList.toggle('far',Math.abs(k-i)>9);e.style.setProperty('--d',Math.min(6,Math.abs(k-i)));e.style.setProperty('--dl',i>=pv?(k>=i?Math.min(8,k-i):0):(k<=i?Math.min(8,i-k):0))});if(i<0){if(Date.now()-lastWheel>3500)lyGo(false);return}const d=lineEls[i];d.classList.add('act');d.textContent='';const tot=lines[i].replace(/\s/g,'').length||1;let c=0;lines[i].split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){d.append(' ');return}const sp=document.createElement('span');sp.className='wd';sp.textContent=w;d.append(sp);wordEls.push(sp);wordStart.push(c/tot);c+=w.length});
 if(Date.now()-lastWheel>3500)lyGo(false)}
function findIdx(t){let lo=0,hi=SY.t.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(SY.t[m]<=t){r=m;lo=m+1}else hi=m-1}return r}
function lyricFrame(){if(!SY||!lyrOn)return;const t=A.currentTime-SY.o+.12,i=findIdx(t);if(i!==actI)activate(i);if(i<0)return;const t0=SY.t[i],t1=SY.t[i+1]!==undefined?SY.t[i+1]:t0+5,span=Math.max(.4,Math.min(t1,t0+8)-t0)*.9,f=(t-t0)/span;if(!CFG.words)return;let n=0;for(let k=0;k<wordStart.length;k++)if(f>=wordStart[k])n=k+1;if(n!==lastN){wordEls.forEach((w,k)=>w.classList.toggle('on',k<n));lastN=n}}
function lloop(){lraf=0;if(A.paused||document.hidden||!SY||!lyrOn)return;lyricFrame();lraf=requestAnimationFrame(lloop)}
function lstart(){if(!lraf&&SY)lraf=requestAnimationFrame(lloop)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lstart()});
function loadTrack(i,playNow){if(!TR.length)return;cur=(i+TR.length)%TR.length;const t=TR[cur];$('#x-title').textContent=t.title;$('#x-artist').textContent=t.artist;noteUI(t);artUI(t);renderLyrics();
 $$('.pi').forEach(p=>{const on=+p.dataset.i===cur;p.classList.toggle('active',on);if(on){const L=$('#x-list');L.scrollTo({top:p.offsetTop-L.clientHeight/2+p.clientHeight/2,behavior:RM?'auto':'smooth'})}});favUI();
 A.src=t.src||`${t.id}.mp3`;A.playbackRate=spd;set('kemo_last',JSON.stringify({i:cur,t:0}));
 if(playNow)doPlay();
 if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:'XEMOX Audio Engine',artwork:[{src:ART[t.id]?'covers/'+t.id+'.jpg':'sasd.jpg',sizes:ART[t.id]?'240x240':'512x512',type:'image/jpeg'}]})}
function doPlay(){if(SY&&innerWidth<=760&&!lyNoAuto&&document.body.dataset.tab==='music'){document.body.classList.add('lyrfull');lyAuto=true}initAnalyser();ac1?.state==='suspended'&&ac1.resume();A.play().then(()=>playBtn.innerHTML=IC.pause).catch(()=>toast('Tap play to start the audio'))}

function next(auto){if(auto&&window.__sleepSong){window.__sleepDone&&window.__sleepDone();return}if(rep==='one'&&auto){A.currentTime=0;doPlay();return}const P=pool();let n;if(shuffle&&P.length>1){do n=P[rnd(P.length)|0];while(n===cur)}else{const k=P.indexOf(cur);n=k<0?P[0]:P[(k+1)%P.length];if(auto&&rep==='off'&&!shuffle&&k>=0&&k===P.length-1){playBtn.innerHTML=IC.play;return}}hist.push(cur);loadTrack(n,true)}
function prev(){if(A.currentTime>3){A.currentTime=0;return}if(shuffle&&hist.length)loadTrack(hist.pop(),true);else{const P=pool(),k=P.indexOf(cur);loadTrack(k<0?P[0]:P[(k-1+P.length)%P.length],true)}}
playBtn.onclick=toggle;$('#x-next').onclick=()=>next(false);$('#x-prev').onclick=prev;A.onended=()=>next(true);
A.onerror=()=>{if(A.src)toast(`Can't load ${TR[cur]?.id}.mp3 — is it uploaded to GitHub?`)};
A.addEventListener('pause',()=>{playBtn.innerHTML=IC.play;$('#player').classList.remove('playing');lyricFrame()});A.addEventListener('play',()=>{playBtn.innerHTML=IC.pause;$('#player').classList.add('playing');lstart()});
$('#x-shuf').onclick=()=>{shuffle=!shuffle;set('kemo_shuf',shuffle?'1':'0');shufUI();toast(shuffle?'Shuffle on':'Shuffle off')};
$('#x-rep').onclick=()=>{rep=rep==='all'?'one':rep==='one'?'off':'all';set('kemo_rep',rep);repUI();toast('Repeat: '+rep)};
$('#x-spd').onclick=()=>{spd=SPEEDS[(SPEEDS.indexOf(spd)+1)%SPEEDS.length];A.playbackRate=spd;set('kemo_spd',spd);$('#x-spd').textContent=spd+'x'};
$('#x-vol').oninput=e=>{A.volume=+e.target.value;set('kemo_vol',A.volume)};
let seeking=0,lastSave=0,lastPos=0;
$('#x-seek').addEventListener('pointerdown',()=>seeking=1);$('#x-seek').addEventListener('input',e=>{if(A.duration)A.currentTime=e.target.value/1000*A.duration});addEventListener('pointerup',()=>seeking=0);
A.addEventListener('loadedmetadata',()=>{$('#x-dur').textContent=fmt(A.duration);if(resume){A.currentTime=Math.min(resume,A.duration-1);resume=0}});
A.addEventListener('timeupdate',()=>{if(!A.duration)return;const p=A.currentTime/A.duration;$('#x-cur').textContent=fmt(A.currentTime);if(!seeking)$('#x-seek').value=p*1000;if(SY)lyricFrame();else{const ms=lyr.scrollHeight-lyr.clientHeight;if(ms>0&&Date.now()-lastWheel>4000)lyr.scrollTop=ms*p}if('mediaSession' in navigator&&navigator.mediaSession.setPositionState&&Date.now()-lastPos>1000){lastPos=Date.now();try{navigator.mediaSession.setPositionState({duration:A.duration,position:Math.min(A.currentTime,A.duration),playbackRate:A.playbackRate})}catch(e){}}if(Date.now()-lastSave>3000){lastSave=Date.now();set('kemo_last',JSON.stringify({i:cur,t:A.currentTime}))}});
['wheel','touchstart','touchmove','pointerdown'].forEach(ev=>lyr.addEventListener(ev,()=>{lastWheel=Date.now()},{passive:true}));
let lyMo=0,lyV=0,lyPY=0,lyPT=0,lyWT=0;
function lyStop(){if(lyMo){cancelAnimationFrame(lyMo);lyMo=0;lyr.classList.remove('drag')}}
function lyHold(){lastWheel=Date.now();clearTimeout(lyIdle);lyIdle=setTimeout(lyFollow,3600)}
function lyFling(v){lyStop();if(Math.abs(v)<.05)return;lyr.classList.add('drag','user');let last=performance.now();const step=n=>{const dt=Math.max(0,Math.min(40,n-last));last=n;const want=lyOff+v*dt,o=lyClamp(want);lySet(o);v*=Math.exp(-dt/420);lyHold();if(Math.abs(v)>.03&&o===want)lyMo=requestAnimationFrame(step);else{lyMo=0;lyr.classList.remove('drag')}};lyMo=requestAnimationFrame(step)}
lyr.addEventListener('pointerdown',e=>{if(!SY)return;const was=!!lyMo;lyStop();lyV=0;lyPY=e.clientY;lyPT=e.timeStamp;lyDown=true;lyMoved=was;lyDY=e.clientY;lyS0=lyOff;clearTimeout(lyIdle);lyPid=e.pointerId});
lyr.addEventListener('pointermove',e=>{if(!SY||!lyDown)return;const dy=e.clientY-lyDY;if(!lyMoved&&Math.abs(dy)<7)return;if(!lyMoved){lyMoved=true;lyr.classList.add('drag','user');try{lyr.setPointerCapture(lyPid)}catch(_){}}lySet(lyClamp(lyS0-dy));const dt=e.timeStamp-lyPT;if(dt>0){lyV=.7*((lyPY-e.clientY)/dt)+.3*lyV;lyPY=e.clientY;lyPT=e.timeStamp}lastWheel=Date.now()},{passive:true});
const lyUp=e=>{if(!lyDown)return;lyDown=false;if(lyMoved){lyr.classList.remove('drag');lyHold();if(e&&e.timeStamp-lyPT<90)lyFling(Math.max(-6,Math.min(6,lyV*1.35)));lyV=0;setTimeout(()=>{lyMoved=false},60)}};
lyr.addEventListener('pointerup',lyUp);lyr.addEventListener('pointercancel',lyUp);addEventListener('pointerup',lyUp);addEventListener('pointercancel',lyUp);
lyr.addEventListener('wheel',e=>{if(!SY)return;e.preventDefault();const to=lyClamp((lyMo?lyWT:lyOff)+e.deltaY*(e.deltaMode?40:1.6));lyStop();lyWT=to;lyr.classList.add('drag','user');const step=()=>{const d=lyWT-lyOff;lySet(Math.abs(d)<.6?lyWT:lyOff+d*.2);lyHold();if(Math.abs(d)<.6){lyMo=0;lyr.classList.remove('drag')}else lyMo=requestAnimationFrame(step)};lyMo=requestAnimationFrame(step)},{passive:false});
new ResizeObserver(()=>{if(SY)lyGo(true)}).observe(lyr);
/* full-screen lyric controls */
(()=>{const P=$('#lf-play'),pu=()=>{P.innerHTML=A.paused?IC.play:IC.pause};$('#lf-prev').innerHTML=IC.prev;$('#lf-next').innerHTML=IC.next;pu();$('#lf-prev').onclick=()=>$('#x-prev').click();$('#lf-next').onclick=()=>$('#x-next').click();P.onclick=()=>toggle();
 ['play','pause'].forEach(ev=>A.addEventListener(ev,pu));A.addEventListener('timeupdate',()=>{if(A.duration&&document.activeElement!==$('#lf-seek'))$('#lf-seek').value=A.currentTime/A.duration*1000});$('#lf-seek').oninput=e=>{if(A.duration)A.currentTime=e.target.value/1000*A.duration}})();
let ls=+get('kemo_ls')||1;const lsUI=()=>{lyr.style.setProperty('--ls',ls+'rem');set('kemo_ls',ls);if(SY)requestAnimationFrame(()=>lyGo(true))};lsUI();$('#ls-m').onclick=()=>{ls=Math.max(.7,ls-.1);lsUI()};$('#ls-p').onclick=()=>{ls=Math.min(1.8,ls+.1);lsUI()};
$('#toggle-lyrics-btn').onclick=()=>{lyrOn=!lyrOn;$('#lyrics-box').hidden=!lyrOn;$('#toggle-lyrics-btn').textContent=lyrOn?'LYRICS: ON':'LYRICS: OFF';if(lyrOn)lstart()};
if('mediaSession' in navigator){const ms=navigator.mediaSession;[['play',()=>doPlay()],['pause',()=>{A.pause()}],['previoustrack',prev],['nexttrack',()=>next(false)],['seekto',d=>{if(d.seekTime!=null)A.currentTime=d.seekTime}]].forEach(([a,f])=>{try{ms.setActionHandler(a,f)}catch(e){}})}
function nudge(d){const t=TR[cur],S=getSync(t);if(!S)return;const u=LS('kemo_sync',{});u[t.id]={t:S.t,o:+(S.o+d).toFixed(2),auto:S.auto};set('kemo_sync',JSON.stringify(u));renderLyrics();lyricFrame()}
$('#off-m').onclick=()=>nudge(-.2);$('#off-p').onclick=()=>nudge(.2);
const FAV_DAY=3,FAV_WEEK=10,FAV_DAYS=7,DAYMS=864e5;let PLAYS=LS('kemo_plays',{}),favKey='';if(!PLAYS||typeof PLAYS!=='object')PLAYS={};
const playsOf=id=>{const c=Date.now()-FAV_DAYS*DAYMS;return(PLAYS[id]||[]).filter(x=>x>c).length},dayN=id=>{const m=new Date().setHours(0,0,0,0);return(PLAYS[id]||[]).filter(x=>x>=m).length},isSpecial=id=>dayN(id)>=FAV_DAY||playsOf(id)>=FAV_WEEK;
function specials(){const D=[],W=[];TR.forEach((t,i)=>{const a=PLAYS[t.id]||[];if(!a.length)return;const last=Math.max(...a),d=dayN(t.id),w=playsOf(t.id);if(d>=FAV_DAY)D.push({i,t,n:d,last,sec:'day'});if(w>=FAV_WEEK)W.push({i,t,n:w,last,sec:'week'})});const f=(x,y)=>y.n-x.n||y.last-x.last;return[...D.sort(f).slice(0,2),...W.sort(f).slice(0,2)]}
function favRender(){const C=$('#fav-card'),B=$('#fv-list');if(!C||!B)return;const S=specials(),key=S.map(x=>x.sec+x.t.id+':'+x.n).join(',')+'|'+cur+(A.paused?0:1);if(key===favKey)return;favKey=key;C.hidden=!S.length;B.textContent='';
 let ps='';S.forEach(x=>{if(x.sec!==ps){ps=x.sec;B.append(el('span','fvh',x.sec==='day'?'Today':'This week'))}const b=document.createElement('button');b.className='fv'+(x.i===cur&&!A.paused?' on':'');b.dataset.i=x.i;const a=document.createElement('span');a.className='pkav';const ar=tilesOf(x.t.artist)[0]||'';if(ART[x.t.id]){a.classList.add('cv');a.style.backgroundImage='url(covers/'+x.t.id+'.jpg)'}else if(ar&&picOf(ar))avFill(a,ar);else a.textContent=x.i===cur&&!A.paused?'▶':'⭐';const m=document.createElement('span');m.className='fvm';m.dir='auto';const ti=document.createElement('b');ti.textContent=x.t.title;const sm=document.createElement('small');sm.textContent=(x.t.artist||'')+' · ×'+x.n;m.append(ti,sm);b.append(a,m);B.append(b)})}
$('#fv-list').onclick=e=>{const b=e.target.closest('.fv');if(!b)return;const i=+b.dataset.i;if(i===cur&&!A.paused){A.pause()}else if(i===cur){doPlay()}else loadTrack(i,true)};
let pAcc=0,pLast=0,pDone=false,pId=null;
function countPlay(id){const was=isSpecial(id),c=Date.now()-30*DAYMS,a=(PLAYS[id]||[]).filter(x=>x>c);a.push(Date.now());PLAYS[id]=a.slice(-300);set('kemo_plays',JSON.stringify(PLAYS));if(was!==isSpecial(id)){renderList();toast('⭐ '+(TR.find(t=>t.id===id)||{}).title+' is now a favorite')}favRender()}
A.addEventListener('timeupdate',()=>{const t=A.currentTime,d=A.duration;if(!d||!TR[cur])return;const id=TR[cur].id;if(id!==pId){pId=id;pAcc=0;pDone=false;pLast=t}const dt=t-pLast;pLast=t;if(dt<0&&t<2){pAcc=0;pDone=false}else if(dt>0&&dt<2.5&&!A.paused)pAcc+=dt;if(!pDone&&pAcc>=Math.min(30,d*.5)){pDone=true;countPlay(id)}});
A.addEventListener('ended',()=>{pAcc=0;pDone=false});A.addEventListener('play',()=>favRender());A.addEventListener('pause',()=>favRender());
/* ===== offline songs ===== */
const OFFC='kemo-songs',CANOFF='caches' in window&&window.isSecureContext;let OFFSET=new Set(),offBusy=false,offStop=false;
const offUrl=t=>new URL(t.src||`${t.id}.mp3`,location.href).href,isOff=t=>OFFSET.has(offUrl(t));
function offUI(){const t=TR[cur],b=$('#x-off');if(!b)return;if(!CANOFF){b.hidden=true;$('#off-all').hidden=true;return}
 {const u0=t&&offUrl(t),act=!!(u0&&typeof offAct!=='undefined'&&offAct.has(u0));b.classList.toggle('busy',act);if(act){b.textContent=Math.round(offAct.get(u0)*100)+'%'}else{const sv=t&&isOff(t);b.classList.toggle('saved',!!sv);b.textContent=sv?'✓':'☁';b.title=sv?'Saved offline (tap to remove)':'Save this song for offline'}}
 $('#off-clr').hidden=!OFFSET.size;try{if(FA==='__dl'&&!TR.some(isOff)){FA='';set('kemo_art','');renderList()}if(typeof barRender==='function')barRender()}catch(e){}$$('#x-list .pi').forEach(d=>{const tt=TR[+d.dataset.i];d.classList.toggle('noff',!!tt&&!isOff(tt))});document.body.classList.toggle('offline',!navigator.onLine)}
async function offScan(){if(!CANOFF)return;try{const c=await caches.open(OFFC);OFFSET=new Set((await c.keys()).map(r=>r.url))}catch(e){}renderList();offUI()}
async function offSave(t,onp,stop){const u=offUrl(t),c=await caches.open(OFFC);if(await c.match(u)){OFFSET.add(u);return}
 const chk=()=>{if(stop&&stop())throw new Error('stopped')};let total=0,blob;
 try{const r=await fetch(u,{headers:{Range:'bytes=0-0'},cache:'no-store'});if(r.status===206){const m=/\/(\d+)\s*$/.exec(r.headers.get('content-range')||'');if(m)total=+m[1]}try{await r.arrayBuffer()}catch(e){}}catch(e){}
 if(total>300000){const N=4,sz=Math.ceil(total/N),parts=new Array(N);let got=0;   /* 4 parallel pieces: much faster on slow mobile links */
  await Promise.all(Array.from({length:N},async(_,k)=>{const a=k*sz,b=Math.min(total-1,a+sz-1);if(a>b){parts[k]=new Blob([]);return}
   const r=await fetch(u,{headers:{Range:`bytes=${a}-${b}`},cache:'no-store'});if(r.status!==206)throw new Error('HTTP '+r.status);const rd=r.body.getReader(),ch=[];
   for(;;){try{chk()}catch(e){try{rd.cancel()}catch(x){}throw e}const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;onp&&onp(got/total)}parts[k]=new Blob(ch)}));
  blob=new Blob(parts,{type:'audio/mpeg'});if(blob.size!==total)throw new Error('incomplete download')}
 else{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);const len=+r.headers.get('content-length')||0,rd=r.body.getReader(),ch=[];let got=0;
  for(;;){try{chk()}catch(e){try{rd.cancel()}catch(x){}throw e}const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;onp&&onp(len?got/len:0)}
  if(len&&got!==len)throw new Error('incomplete download');blob=new Blob(ch,{type:'audio/mpeg'})}
 await c.put(u,new Response(blob,{status:200,headers:{'Content-Type':'audio/mpeg','Content-Length':String(blob.size)}}));OFFSET.add(u)}
async function offRemove(t){const c=await caches.open(OFFC);await c.delete(offUrl(t));OFFSET.delete(offUrl(t))}
async function offPersist(){try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}}
const offAct=new Map();   /* url -> progress, so several songs can download at the same time */
$('#x-off').onclick=async()=>{const t=TR[cur],b=$('#x-off');if(!t)return;const u=offUrl(t);
 if(isOff(t)){await offRemove(t);toast('Removed from offline');renderList();offUI();return}
 if(offAct.has(u)){toast('Already downloading this song');return}
 if(!navigator.onLine){toast('You are offline');return}
 offAct.set(u,0);offUI();await offPersist();
 try{await offSave(t,p=>{offAct.set(u,p);if(TR[cur]&&offUrl(TR[cur])===u)b.textContent=Math.round(p*100)+'%'});toast('⬇ Saved for offline: '+t.title)}catch(e){toast('⚠️ Could not save: '+(e.message||e))}
 offAct.delete(u);renderList();offUI()};
$('#off-all').onclick=async()=>{const B=$('#off-all');if(offBusy){offStop=true;return}if(!navigator.onLine){toast('You are offline');return}
 const L=pool().map(i=>TR[i]).filter(t=>!isOff(t)&&!offAct.has(offUrl(t)));if(!L.length){toast('Everything in this list is already saved');return}
 let est='';try{const e=await navigator.storage.estimate();est=' (free ≈ '+Math.round((e.quota-e.usage)/1048576)+' MB)'}catch(e){}
 if(!confirm('Save '+L.length+' songs for offline? About '+Math.round(L.length*5.2)+' MB'+est))return;
 offBusy=true;offStop=false;B.classList.add('busy');await offPersist();let n=0,fail=0,nx=0;const stop=()=>offStop;
 const lab=()=>{B.textContent='⬇ '+n+'/'+L.length+' · tap to stop'};lab();
 const worker=async()=>{for(;;){if(offStop)return;const t=L[nx++];if(!t)return;offAct.set(offUrl(t),0);try{await offSave(t,null,stop);n++}catch(e){if(e.message!=='stopped')fail++}offAct.delete(offUrl(t));lab();renderList();offUI()}};
 await Promise.all([worker(),worker()]);   /* 2 songs at a time */
 offBusy=false;B.classList.remove('busy');B.textContent='⬇ Save list';toast(offStop?'Stopped. Saved '+n:'⬇ Saved '+n+' songs'+(fail?' ('+fail+' failed)':''));offStop=false;renderList();offUI()};
$('#off-clr').onclick=async()=>{if(!confirm('Delete all '+OFFSET.size+' offline songs from this device?'))return;try{await caches.delete(OFFC)}catch(e){}OFFSET=new Set();toast('Offline songs removed');renderList();offUI()};
window.addEventListener('online',offUI);window.addEventListener('offline',offUI);
A.addEventListener('error',()=>{const t=TR[cur];if(t&&!navigator.onLine&&!isOff(t))toast('📴 This song is not saved offline')});
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
setTimeout(offScan,0);
let resume=0;renderList();{const l=LS('kemo_last',null);if(CFG.resume&&l&&TR[l.i]){resume=l.t||0;loadTrack(l.i,false)}else loadTrack(0,false)}favRender();
/* real visualizer */
let ac1,an,fd;function initAnalyser(){if(ac1||!/^https?:$/.test(location.protocol))return;try{ac1=new(window.AudioContext||window.webkitAudioContext)();const s=ac1.createMediaElementSource(A);an=ac1.createAnalyser();an.fftSize=128;s.connect(an);an.connect(ac1.destination);fd=new Uint8Array(an.frequencyBinCount)}catch(e){ac1=an=null}}
const vc=$('#vis'),vg=vc.getContext('2d'),avEl=$('.av');let vf=0,visOn=true,beat=0,vgr=null,vgc='';
new IntersectionObserver(es=>visOn=es[0].isIntersecting).observe(vc);
function vloop(){requestAnimationFrame(vloop);if(RM||document.hidden)return;const playing=!A.paused;if(!playing&&beat<.01&&!visOn)return;if(PF.v>1&&(++vf%PF.v))return;
 const w=vc.width,h=vc.height,n=40,bw=w/n;if(playing&&an)an.getByteFrequencyData(fd);
 const b=CFG.beat&&playing&&an?(fd[0]+fd[1]+fd[2]+fd[3])/1020:0;beat+=(b-beat)*.35;if(beat<.004)beat=0;avEl.style.setProperty('--beat',beat.toFixed(3));
 if(!visOn||!CFG.vis)return;const pop=getComputedStyle(root).getPropertyValue('--pop').trim()||'#c9f73a',key=pcol+pop;if(key!==vgc){vgc=key;vgr=vg.createLinearGradient(0,h,0,0);vgr.addColorStop(0,pcol);vgr.addColorStop(1,pop)}
 vg.clearRect(0,0,w,h);vg.fillStyle=vgr;for(let i=0;i<n;i++){let v;if(playing)v=an?fd[Math.floor(i*fd.length/n*.8)]/255:Math.random();else v=.04;const bh=Math.max(3,v*h*.95);vg.beginPath();vg.roundRect?vg.roundRect(i*bw+1,h-bh,bw-3,bh,3):vg.rect(i*bw+1,h-bh,bw-3,bh);vg.fill()}}
vloop();

