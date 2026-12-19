/* features.js: sleep timer, lyric search, playlists, weekly share image, Wi-Fi auto-save, cloud sync, gamer theme, "More" settings tab */
(()=>{
const plsGet=()=>{const o=LS('kemo_pls',{});return o&&typeof o==='object'?o:{}},plsSet=o=>set('kemo_pls',JSON.stringify(o));
const norm=s=>(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');

/* ---------- gamer theme ---------- */
THEMES.gamer=['#00ffa3','#7a00ff','#ff2d6f'];

/* ---------- sleep timer ---------- */
const SLM=[0,15,30,45,60,'song'];let slI=0,slEnd=0,slTick=0,slVol=null;
const sb=el('button','','😴');sb.id='x-sleep';sb.title='Sleep timer';sb.setAttribute('aria-label','Sleep timer');$('#x-off').after(sb);
function slLabel(){const m=SLM[slI];sb.textContent=m===0?'😴':m==='song'?'😴 ⏭':'😴 '+Math.max(1,Math.ceil((slEnd-Date.now())/6e4))+'m';sb.classList.toggle('saved',m!==0)}
function slStop(restore){clearInterval(slTick);slTick=0;window.__sleepSong=0;if(restore&&slVol!=null){A.volume=slVol}slVol=null}
function slDone(){A.pause();slStop(true);slI=0;slLabel();toast('😴 Sleep timer: music stopped')}
window.__sleepDone=slDone;
sb.onclick=()=>{slStop(true);slI=(slI+1)%SLM.length;const m=SLM[slI];
 if(m==='song'){window.__sleepSong=1;toast('😴 Will stop after this song')}
 else if(m){slEnd=Date.now()+m*6e4;slTick=setInterval(()=>{const r=slEnd-Date.now();if(r<=0){slDone();return}
   if(r<=10000){if(slVol==null)slVol=A.volume;A.volume=Math.max(0,slVol*(r/10000))}slLabel()},1000);toast('😴 Music stops in '+m+' min')}
 else toast('😴 Sleep timer off');slLabel()};

/* ---------- lyric search ---------- */
const lb=el('button','sm','🔎 Lyrics');lb.id='x-lsearch';$('#x-filter').append(lb);
const lp=el('div','');lp.id='lq-panel';lp.hidden=true;lp.innerHTML='<input type="text" id="lq-in" placeholder="Type a line from a song…" dir="auto" autocomplete="off" aria-label="Search lyrics"><div id="lq-out"></div>';$('#x-list').before(lp);
lb.onclick=()=>{lp.hidden=!lp.hidden;lb.classList.toggle('on',!lp.hidden);if(!lp.hidden)$('#lq-in').focus()};
let lqT=0;$('#lq-in').oninput=()=>{clearTimeout(lqT);lqT=setTimeout(lqRun,200)};
function lqRun(){const q=norm($('#lq-in').value.trim()),O=$('#lq-out');O.textContent='';if(q.length<2)return;let n=0;
 for(let i=0;i<TR.length&&n<30;i++){const t=TR[i],L=(t.lyrics||'').split('\n');
  for(let k=0;k<L.length&&n<30;k++){if(!norm(L[k]).includes(q))continue;n++;
   const d=el('button','lq');const a=el('b','',t.title),b=el('small','',L[k].trim());b.dir='auto';d.append(a,b);
   d.onclick=()=>{loadTrack(i,true);const S=getSync(t);if(S&&S.t&&S.t[k]!=null){const tm=Math.max(0,S.t[k]+(S.o||0)-.3);resume=tm}toast('▶ '+t.title)};
   O.append(d);break}}
 if(!n)O.append(el('small','mute','No match'))}

/* ---------- playlists ---------- */
const pb=el('button','sm','📑 Playlists');pb.id='x-pls';pb.title='Playlists';pb.setAttribute('aria-label','Playlists');$('#x-list').after(pb);
const ov=el('div','');ov.id='pls-ov';ov.hidden=true;document.body.append(ov);
ov.onclick=e=>{if(e.target===ov)ov.hidden=true};
function plsOpen(){const P=plsGet(),t=TR[cur];ov.textContent='';const box=el('div','pls-box');box.append(el('h3','','📑 Playlists'));
 const names=Object.keys(P);if(!names.length)box.append(el('p','mute','No playlists yet. Create one, then add the current song.'));
 names.forEach(n=>{const has=t&&P[n].includes(t.id),row=el('div','pls-row');
  const o=el('button','sm main',n+' ('+P[n].length+')');o.onclick=()=>{FA='__pl:'+n;set('kemo_art',FA);artsRender();renderList();ov.hidden=true;try{$('#player').classList.remove('picking')}catch(e){}toast('📑 '+n)};
  const ad=el('button','sm',has?'✓ In':'＋ Add');ad.title=has?'Remove current song':'Add current song';ad.onclick=()=>{if(!t)return;const Q=plsGet();Q[n]=Q[n]||[];const i=Q[n].indexOf(t.id);if(i<0)Q[n].push(t.id);else Q[n].splice(i,1);plsSet(Q);artsRender();plsOpen()};
  const dl=el('button','sm','🗑');dl.onclick=()=>{const Q=plsGet();delete Q[n];plsSet(Q);if(FA==='__pl:'+n){FA='';set('kemo_art','');renderList()}artsRender();plsOpen()};
  row.append(o,ad,dl);box.append(row)});
 const nw=el('button','sm gold','➕ New playlist');nw.onclick=async()=>{ov.hidden=true;const v=((await ask('Playlist name',''))||'').trim();if(!v){plsOpen();return}const Q=plsGet();if(!Q[v])Q[v]=t?[t.id]:[];plsSet(Q);artsRender();plsOpen()};
 const cl=el('button','sm','Close');cl.onclick=()=>{ov.hidden=true};box.append(nw,cl);ov.append(box);ov.hidden=false}
pb.onclick=plsOpen;

/* ---------- "⋯ More" menu: keeps the player controls simple ---------- */
const mb=el('button','','⋯');mb.id='x-more';mb.title='More options';mb.setAttribute('aria-label','More options');$('#x-fav').after(mb);
const mo=el('div','');mo.id='more-ov';mo.hidden=true;document.body.append(mo);
const mbox=el('div','pls-box');mbox.append(el('h3','','⋯ More options'));
const mrow=(btn,label,cls)=>{const r=el('div','pls-row more-row'+(cls?' '+cls:''));r.append(btn,el('span','mlab',label));return r};
mbox.append(mrow($('#x-off'),'Save this song for offline','phone-only'),mrow(sb,'Sleep timer (tap to change)'));
const mcl=el('button','sm','Close');mbox.append(mcl);mo.append(mbox);
mb.onclick=()=>{mo.hidden=false};mcl.onclick=()=>{mo.hidden=true};mo.onclick=e=>{if(e.target===mo)mo.hidden=true};


/* ---------- weekly share image ---------- */
function weekData(){const c=Date.now()-7*864e5,rows=[];TR.forEach(t=>{const n=(PLAYS[t.id]||[]).filter(x=>x>c).length;if(n)rows.push({t,n})});rows.sort((a,b)=>b.n-a.n);
 const art={};rows.forEach(r=>{const k=(tilesOf(r.t.artist)[0]||r.t.artist||'').trim();if(k)art[k]=(art[k]||0)+r.n});
 return{rows,total:rows.reduce((s,r)=>s+r.n,0),artists:Object.entries(art).sort((a,b)=>b[1]-a[1])}}
async function shareWeek(){const D=weekData();if(!D.rows.length){toast('Play some songs first');return}
 const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#150b3a');gr.addColorStop(.6,'#2a0d52');gr.addColorStop(1,'#6a1b6e');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const a=getComputedStyle(document.documentElement).getPropertyValue('--a').trim()||'#8d76ff';
 g.fillStyle=a;g.globalAlpha=.18;g.beginPath();g.arc(W*.85,260,380,0,7);g.fill();g.beginPath();g.arc(120,H*.82,300,0,7);g.fill();g.globalAlpha=1;
 g.fillStyle='#fff';g.font='700 64px sans-serif';g.fillText('My week on',90,230);g.font='700 110px sans-serif';g.fillStyle='#c9f73a';g.fillText('Vibe Arena',90,350);
 g.fillStyle='#fff';g.font='500 46px sans-serif';g.fillText(D.total+' plays this week',90,440);
 if(D.artists[0]){g.fillStyle='#bdb7e0';g.font='500 40px sans-serif';g.fillText('Top artist',90,560);g.fillStyle='#fff';g.font='700 84px sans-serif';g.fillText(D.artists[0][0].slice(0,18),90,660)}
 g.fillStyle='#bdb7e0';g.font='500 40px sans-serif';g.fillText('Top songs',90,800);
 D.rows.slice(0,5).forEach((r,i)=>{const y=900+i*150;g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.roundRect(70,y-70,W-140,120,28);g.fill();g.fillStyle=a;g.font='700 60px sans-serif';g.fillText(i+1,110,y+10);g.fillStyle='#fff';g.font='600 46px sans-serif';g.fillText((r.t.title||'').slice(0,24),190,y-5);g.fillStyle='#bdb7e0';g.font='500 34px sans-serif';g.fillText((r.t.artist||'').slice(0,28)+' · '+r.n+'x',190,y+36)});
 g.fillStyle='rgba(255,255,255,.5)';g.font='500 34px sans-serif';g.fillText('kemo-search.vercel.app',90,H-90);
 cv.toBlob(async b=>{const f=new File([b],'my-week.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'My week on Vibe Arena'});return}}catch(e){if(e&&e.name==='AbortError')return}
  const u=URL.createObjectURL(b),l=el('a');l.href=u;l.download='my-week.png';l.click();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('📥 Image saved')},'image/png')}

/* ---------- Wi-Fi auto-save favorites ---------- */
let wfBusy=false;
async function saveFavs(manual){if(wfBusy||!CANOFF||offBusy)return;const S=specials().map(x=>x.t).filter(t=>!isOff(t));if(!S.length){if(manual)toast('Favorites are already saved');return}
 wfBusy=true;let n=0;try{for(const t of S){try{await offSave(t);n++;offUI()}catch(e){}}}finally{wfBusy=false}if(n){offUI();renderList();toast('⬇ Saved '+n+' favorite'+(n>1?'s':'')+' offline')}}
function wifiOk(){const c=navigator.connection;return!!c&&(c.type==='wifi'||c.type==='ethernet')&&!c.saveData&&navigator.onLine}
function wifiRun(){if(get('kemo_autowifi')==='1'&&wifiOk())saveFavs(false)}
setTimeout(wifiRun,8000);try{navigator.connection&&navigator.connection.addEventListener('change',()=>setTimeout(wifiRun,1500))}catch(e){}

/* ---------- cloud sync (GitHub file userdata.json) ---------- */
async function cloudSync(){if(!ghTok()){toast('Add your GitHub token first (Admin → Studio)');return}
 for(let at=0;at<2;at++){let sha,rem={};const g=await gh('GET',undefined,'userdata.json');
  if(g.status===200){const j=await g.json();sha=j.sha;try{rem=JSON.parse(fromB64(j.content))}catch(e){}}else if(g.status!==404)throw new Error(await ghMsg(g));
  const cut=Date.now()-30*864e5,pl={};const A1=rem.plays||{};[A1,PLAYS].forEach(o=>{for(const id in o)pl[id]=[...new Set([...(pl[id]||[]),...(o[id]||[])])]});
  for(const id in pl){pl[id]=pl[id].filter(x=>x>cut).sort((a,b)=>a-b).slice(-300);if(!pl[id].length)delete pl[id]}
  const fv=[...new Set([...(rem.favs||[]),...favs])],ps=plsGet(),rp=rem.pls||{};for(const n in rp)ps[n]=[...new Set([...(ps[n]||[]),...rp[n]])];
  const out={v:1,plays:pl,favs:fv,pls:ps,t:Date.now()};
  const p=await gh('PUT',{message:'Sync listening data',content:toB64(JSON.stringify(out)),...(sha?{sha}:{})},'userdata.json');
  if(p.ok){PLAYS=pl;set('kemo_plays',JSON.stringify(pl));favs=new Set(fv);set('kemo_favs',JSON.stringify(fv));plsSet(ps);try{artsRender();renderList();favRender()}catch(e){}toast('☁ Synced');return}
  if(p.status!==409&&p.status!==422)throw new Error(await ghMsg(p))}
 throw new Error('The file changed while saving, try again.')}

/* ---------- optional click sounds ---------- */
let ac=null;document.addEventListener('click',e=>{if(get('kemo_clicksnd')!=='1'||!e.target.closest('button'))return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=720;g.gain.value=.025;o.connect(g);g.connect(ac.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.06);o.stop(ac.currentTime+.07)}catch(x){}},true);

/* ---------- "More" settings tab ---------- */
const tog=(label,key)=>{const b=cbtn('',()=>{set(key,get(key)==='1'?'0':'1');up()});const up=()=>{b.textContent=(get(key)==='1'?'✅ ':'⬜ ')+label};up();return b};
CFGTABS.more=['🎛 More',()=>[grp('Sharing'),el('p','cnote','Makes a picture of your top songs from the last 7 days.'),cbtn('📤 Share my week',shareWeek),
 grp('Offline'),el('p','cnote','On Wi-Fi, saves your favorite songs (the ones you play a lot) for offline listening. Works on Android Chrome and the app.'),tog('Auto-save favorites on Wi-Fi','kemo_autowifi'),cbtn('⬇ Save favorites now',()=>saveFavs(true)),
 grp('Sync'),el('p','cnote','Merges your favorites, play counts and playlists between devices. Uses your GitHub token and a file in the repo, so anyone who can see the repo can see it.'),cbtn('☁ Sync now',async()=>{try{await cloudSync()}catch(e){toast('⚠️ '+(e.message||e))}}),
 grp('Fun'),tog('Click sounds','kemo_clicksnd'),el('p','cnote','Tip: the 😴 button next to ☁ is a sleep timer, and 🎨 Look has a new Gamer theme.')]];

/* lock-screen / notification state for browsers (Brave, Chrome) */
if('mediaSession' in navigator){const ms=navigator.mediaSession,ps=()=>{try{ms.playbackState=A.paused?'paused':'playing'}catch(e){}};
 ['play','pause','ended','loadedmetadata'].forEach(e=>A.addEventListener(e,ps));let pt=0;
 A.addEventListener('timeupdate',()=>{const n=Date.now();if(n-pt<1000||!isFinite(A.duration)||!A.duration)return;pt=n;try{ms.setPositionState({duration:A.duration,playbackRate:A.playbackRate||1,position:Math.min(A.currentTime,A.duration)})}catch(e){}})}
/* ---------- Android app bridge: background audio notification ---------- */
if(window.KemoApp&&KemoApp.nowPlaying){const cvc={};let lastK=null;
 const coverB64=t=>new Promise(res=>{if(!t||typeof ART==='undefined'||!ART[t.id])return res('');if(cvc[t.id]!==undefined)return res(cvc[t.id]);const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas'),z=Math.min(512,im.naturalWidth||512);c.width=c.height=z;c.getContext('2d').drawImage(im,0,0,z,z);cvc[t.id]=c.toDataURL('image/jpeg',.82).split(',')[1]}catch(e){cvc[t.id]=''}res(cvc[t.id])};im.onerror=()=>res('');im.src='covers/'+t.id+'.jpg'});
 const rep=async()=>{try{const t=TR[cur],k=t?t.id:'';let cv='=';if(k!==lastK){lastK=k;cv=await coverB64(t)}
  if(KemoApp.media)KemoApp.media(t?t.title:'',t?t.artist:'',!A.paused,(A.currentTime||0)*1000,(isFinite(A.duration)?A.duration:0)*1000,cv);else KemoApp.nowPlaying(t?t.title:'',t?t.artist:'',!A.paused)}catch(e){}};
 ['play','pause','loadedmetadata','seeked'].forEach(e=>A.addEventListener(e,rep));
 window.KemoMedia=c=>{if(c==='play')doPlay();else if(c==='pause')A.pause();else if(c==='next')next(false);else if(c==='prev')prev();else if(c.slice(0,5)==='seek:')A.currentTime=+c.slice(5)/1000}}
})();
/* PC: F toggles fullscreen lyrics, Esc exits */
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;const b=document.body;if(e.key==='Escape'&&b.classList.contains('lyrfull')){b.classList.remove('lyrfull');window.lyNoAuto=true}else if(e.key.toLowerCase()==='f'&&innerWidth>760&&!document.querySelector('.modal.in')){$('#lyr-full').click()}});
/* Offline = music-only lite mode; back online = everything returns */
(()=>{const R=document.documentElement;let prev=null;
const ap=()=>{const off=!(window.netUp?netUp():navigator.onLine);if(off===R.classList.contains('lite'))return;R.classList.toggle('lite',off);
 if(off){prev=document.body.dataset.tab;if(innerWidth<=760&&prev!=='music'&&prev!=='focus')setTab('music');if(document.body.classList.contains('ytmode'))try{$('#yt-box').hidden=true;document.body.classList.remove('ytmode')}catch(e){}}
 else if(prev&&innerWidth<=760){setTab(prev);prev=null}
 try{toast(off?'📴 Offline: music only':'🌐 Back online: everything is back')}catch(e){}};
addEventListener('offline',ap);addEventListener('online',ap);if(!navigator.onLine)setTimeout(ap,0)})();
/* Offline / app start: open straight on Music + Downloads (Spotify-like) */
(()=>{let prevFA=null;
const dl=()=>{if(typeof OFFSET==='undefined'||!OFFSET.size)return false;if(FA!=='__dl'){FA='__dl';set('kemo_art',FA);artsRender();renderList()}return true};
const tryDl=(n)=>{if(dl())return;if(n>0)setTimeout(()=>tryDl(n-1),500)};
addEventListener('offline',()=>{prevFA=FA==='__dl'?prevFA:FA;tryDl(12)});
addEventListener('online',()=>{if(prevFA!==null){FA=prevFA;prevFA=null;set('kemo_art',FA);try{artsRender();renderList()}catch(e){}}});
if(!navigator.onLine){prevFA=FA==='__dl'?'':FA;tryDl(12)}
else if(window.KemoApp&&innerWidth<=760){let n=12;const t=setInterval(()=>{if(OFFSET.size){clearInterval(t);if(!window.__noDl0){try{setTab('music')}catch(e){}dl()}}else if(--n<=0)clearInterval(t)},500)}})();
/* Real connectivity check (navigator.onLine and Android's "validated" flag both lie behind VPN/DNS-filter apps):
   in the app we ask Android AND fetch a tiny file from our own server with no cache. Either one failing = offline. */
(()=>{window.__netOk=navigator.onLine;window.netUp=()=>window.__netOk!==false&&navigator.onLine;let busy=0,fails=0,first=true;
const fin=ok=>{busy=0;if(!navigator.onLine)ok=false;else if(!ok&&!first&&++fails<2){setTimeout(probe,600);return}first=false;if(ok)fails=0;if(ok!==window.__netOk){window.__netOk=ok;dispatchEvent(new Event(ok?'online':'offline'))}};
const probe=()=>{if(busy||!window.KemoApp)return;busy=1;
 try{if(KemoApp.isOnline&&!KemoApp.isOnline()){first=true;fin(false);return}}catch(e){}
 const c=new AbortController(),to=setTimeout(()=>c.abort(),2500);
 fetch('ping.txt?'+Date.now(),{cache:'no-store',signal:c.signal}).then(r=>fin(r.ok),()=>fin(false)).finally(()=>clearTimeout(to))};
probe();setInterval(probe,4000);addEventListener('online',()=>setTimeout(probe,300));addEventListener('offline',()=>setTimeout(probe,300));document.addEventListener('visibilitychange',()=>{if(!document.hidden)probe()})})();
