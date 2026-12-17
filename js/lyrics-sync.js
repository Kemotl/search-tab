/* ============ 19. AUTO-SYNC (runs in the browser) ============ */
const mav=(a,n)=>{const p=new Float64Array(a.length+1),o=new Float32Array(a.length),h=n>>1;for(let i=0;i<a.length;i++)p[i+1]=p[i]+a[i];for(let i=0;i<a.length;i++){const lo=Math.max(0,i-h),hi=Math.min(a.length,i-h+n);o[i]=(p[hi]-p[lo])/Math.max(1,hi-lo)}return o};
const pct=(a,q)=>{const b=Float32Array.from(a).sort();return b[Math.min(b.length-1,Math.floor(q/100*(b.length-1)))]};
async function bandOf(buf,hp,lp){const oc=new OfflineAudioContext(1,buf.length,buf.sampleRate),src=oc.createBufferSource();src.buffer=buf;let n=src;if(hp){const f=oc.createBiquadFilter();f.type='highpass';f.frequency.value=hp;n.connect(f);n=f}if(lp){const f=oc.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;n.connect(f);n=f}n.connect(oc.destination);src.start();return(await oc.startRendering()).getChannelData(0)}
const powOf=(x,hop)=>{const n=Math.floor(x.length/hop),e=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=i*hop;j<(i+1)*hop;j++)s+=x[j]*x[j];e[i]=s/hop}return e};

$('#auto-sync').onclick=async()=>{const i=+ss.value,b=$('#auto-sync');if(si.value!==TR[i].lyrics)$('#studio-save-btn').click();if(TR[i].lyrics.split('\n').length<3){toast('Paste the full lyrics first (one line per line)');return}b.disabled=true;b.textContent='⏳ Analyzing…';
 try{const T=await autoSync(i),u=LS('kemo_sync',{});u[TR[i].id]={t:T,o:0,auto:1};set('kemo_sync',JSON.stringify(u));if(cur===i)renderLyrics();toast('⚡ Synced "'+TR[i].title+'". Fine-tune with ±0.2s or Tap-sync');confetti()}catch(e){toast('Auto-sync failed: '+(e.message||e))}
 b.disabled=false;b.textContent='⚡ Auto-sync'};

/* ============ 20. UNIVERSAL LYRICS (GitHub) ============ */
const ghTok=()=>get('kemo_key_gh')||'',ghRepo=()=>(get('kemo_gh_repo')||'Kemotl/search-tab').trim();
$('#gh-token').value=ghTok();$('#gh-repo').value=ghRepo();
$('#gh-token').onchange=()=>set('kemo_key_gh',$('#gh-token').value.trim());$('#gh-repo').onchange=()=>set('kemo_gh_repo',$('#gh-repo').value.trim());
$('#gh-forget').onclick=()=>{try{localStorage.removeItem('kemo_key_gh')}catch(e){}$('#gh-token').value='';toast('Token removed from this browser')};
const toB64=x=>{let o='';new TextEncoder().encode(x).forEach(c=>o+=String.fromCharCode(c));return btoa(o)};
const fromB64=c=>new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g,'')),ch=>ch.charCodeAt(0)));
const gh=(method,body,path='lyrics.json')=>fetch(`https://api.github.com/repos/${ghRepo()}/contents/${path}`,{method,headers:{Authorization:'Bearer '+ghTok(),Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
const ghMsg=async r=>{let m='';try{m=(await r.json()).message||''}catch(e){}return r.status===401?'GitHub rejected the token (wrong or expired).':(r.status===403||r.status===404)?'No access. Check the repo name and that the token has Contents: Read and write.':(r.status===409||r.status===422)?'The file changed while saving, try again.':('GitHub error '+r.status+(m?': '+m:''))};
async function publish(ids){
 if(!ghTok())throw new Error('Add your GitHub token first (GitHub setup).');
 for(let at=0;at<2;at++){
  let sha,data={v:1,lyrics:{},sync:{},titles:{}};const g=await gh('GET');
  if(g.status===200){const j=await g.json();sha=j.sha;try{data=JSON.parse(fromB64(j.content))}catch(e){}}else if(g.status!==404)throw new Error(await ghMsg(g));
  data.lyrics=data.lyrics||{};data.sync=data.sync||{};data.titles=data.titles||{};const keep=CFG.sync;CFG.sync=true;
  ids.forEach(id=>{const t=TR.find(x=>x.id===id);data.lyrics[id]=t.lyrics;if(TT[id])data.titles[id]=TT[id];const S=getSync(t);if(S)data.sync[id]={t:S.t,o:S.o||0,auto:S.auto||0};else delete data.sync[id]});CFG.sync=keep;
  const p=await gh('PUT',{message:'Update lyrics ('+ids.length+(ids.length>1?' songs':' song')+') from admin panel',content:toB64(JSON.stringify(data)),...(sha?{sha}:{})});
  if(p.ok){const su=LS('kemo_sync',{});ids.forEach(id=>{const t=TR.find(x=>x.id===id);delete custom[id];delete su[id];if(TT[id]){PUB.titles[id]=TT[id];delete TT[id];set('kemo_titles',JSON.stringify(TT))}PUB.lyrics[id]=data.lyrics[id];if(data.sync[id])PUB.sync[id]=data.sync[id];else delete PUB.sync[id];orig[TR.indexOf(t)]=t.lyrics});set('kemo_custom_lyrics',JSON.stringify(custom));set('kemo_sync',JSON.stringify(su));renderLyrics();return}
  if(at===1||!(p.status===409||p.status===422))throw new Error(await ghMsg(p))}}
async function pubRun(ids,btn){if(!ids.length){toast('No local edits to publish');return}const t0=btn.textContent;btn.disabled=true;btn.textContent='⏳ Publishing…';
 try{await publish(ids);toast('🌍 Published '+ids.length+(ids.length>1?' songs':' song')+'. Other devices update in about a minute.');confetti()}catch(e){toast('⚠️ '+(e.message||e))}btn.disabled=false;btn.textContent=t0}
$('#pub-one').onclick=()=>{const i=+ss.value;if(si.value!==TR[i].lyrics)$('#studio-save-btn').click();pubRun([TR[i].id],$('#pub-one'))};
$('#x-art').onclick=e=>{const b=e.target.closest('button');if(!b)return;FA=b.dataset.a;set('kemo_art',FA);artsRender();renderList()};

const ghx=(method,path,body)=>fetch(`https://api.github.com/repos/${ghRepo()}/${path}`,{method,headers:{Authorization:'Bearer '+ghTok(),Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
const ghj=async r=>{if(!r.ok)throw new Error(await ghMsg(r));return r.json()};
const asNm=f=>f.name.replace(/\.[^.]+$/,'').replace(/_+/g,' ').trim();
$('#as-file').onchange=e=>{const L=$('#as-list'),fs=[...e.target.files];L.innerHTML='';fs.forEach((f,i)=>{const r=document.createElement('div');r.style.cssText='display:flex;flex-direction:column;gap:4px;margin:6px 0';const n=document.createElement('input');n.className='as-n';n.value=asNm(f);n.dir='auto';n.placeholder='Song name';n.setAttribute('aria-label','Song name '+(i+1));const t=document.createElement('input');t.className='as-a';t.setAttribute('list','as-artists');t.value=$('#as-artist').value.trim();t.placeholder='Artist';t.setAttribute('aria-label','Artist '+(i+1));r.append(n,t);L.appendChild(r)});const m=fs.length>0;$('#as-title').parentElement.style.display=m?'none':''};
$('#as-go').onclick=async()=>{const fs=[...$('#as-file').files],a=$('#as-artist').value.trim()||'Abyusif',st=$('#as-st'),b=$('#as-go');
 if(!fs.length){toast('Choose mp3 files');return}if(!ghTok()){toast('Add your GitHub token first (GitHub setup).');return}
 const ln=[...document.querySelectorAll('#as-list .as-n')],la=[...document.querySelectorAll('#as-list .as-a')],ok=ln.length===fs.length;const ns=fs.map((f,i)=>((ok?ln[i].value:'').trim())||asNm(f)||('Song '+(i+1))),as=fs.map((f,i)=>((ok?la[i].value:'').trim())||a);
 b.disabled=true;
 try{let id0=Math.max(0,...TR.map(t=>+t.id||0),...PUB.tracks.map(t=>+t.id||0));const items=fs.map((f,i)=>({f,n:ns[i],a:as[i],id:id0+i+1,file:(id0+i+1)+'.mp3'}));
  const br='main';st.textContent='⏳ Preparing…';
  const ref=await ghj(await ghx('GET','git/ref/heads/'+br)),head=ref.object.sha,hc=await ghj(await ghx('GET','git/commits/'+head));
  const entries=new Array(items.length);let done=0,nx=0;st.textContent='⏳ Uploading 0/'+items.length+'…';
  const work=async()=>{for(;;){const i=nx++;if(i>=items.length)return;const it=items[i];
   const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(new Error('Cannot read '+it.f.name));r.readAsDataURL(it.f)});
   const bl=await ghj(await ghx('POST','git/blobs',{content:b64,encoding:'base64'}));entries[i]={path:it.file,mode:'100644',type:'blob',sha:bl.sha};done++;st.textContent='⏳ Uploaded '+done+'/'+items.length}};
  await Promise.all([work(),work(),work()]);
  st.textContent='⏳ Registering…';
  let data={v:1,lyrics:{},sync:{},titles:{}};const g=await ghx('GET','contents/lyrics.json?ref='+br);
  if(g.status===200){try{data=JSON.parse(fromB64((await g.json()).content))}catch(e){}}else if(g.status!==404)throw new Error(await ghMsg(g));
  data.lyrics=data.lyrics||{};data.sync=data.sync||{};data.titles=data.titles||{};data.tracks=data.tracks||[];data.artists=data.artists||[];
  items.forEach(it=>{if(!data.tracks.some(x=>x.id===it.id))data.tracks.push({id:it.id,title:it.n,artist:it.a,file:it.file})});
  const jb=await ghj(await ghx('POST','git/blobs',{content:toB64(JSON.stringify(data)),encoding:'base64'}));entries.push({path:'lyrics.json',mode:'100644',type:'blob',sha:jb.sha});
  const tr=await ghj(await ghx('POST','git/trees',{base_tree:hc.tree.sha,tree:entries}));
  const cm=await ghj(await ghx('POST','git/commits',{message:'Add '+items.length+(items.length>1?' songs':' song')+': '+items.map(x=>x.n).join(', ').slice(0,120),tree:tr.sha,parents:[head]}));
  await ghj(await ghx('PATCH','git/refs/heads/'+br,{sha:cm.sha}));
  items.forEach(it=>{PUB.tracks.push({id:it.id,title:it.n,artist:it.a,file:it.file});TR.push({id:it.id,title:it.n,artist:it.a,src:URL.createObjectURL(it.f),lyrics:'No lyrics yet'});orig.push('No lyrics yet')});
  namesRefresh();ss.value=TR.length-items.length;ss.dispatchEvent(new Event('change'));nameFill();
  st.textContent='✅ Added '+items.length+(items.length>1?' songs':' song')+' in one commit. Paste lyrics and Publish. Other devices get them in about a minute.';toast('✅ '+items.length+' added');confetti();$('#as-file').value='';$('#as-title').value='';$('#as-list').innerHTML='';$('#as-title').parentElement.style.display=''}
 catch(e){st.textContent='⚠️ '+(e.message||e)}b.disabled=false};
$('#as-art').onclick=async()=>{const a=(prompt('Artist name')||'').trim();if(!a)return;try{await regEdit(d=>{if(!d.artists.includes(a))d.artists.push(a)},'Add artist '+a);if(!PUB.artists.includes(a))PUB.artists.push(a);artsRender();$('#as-artist').value=a;toast('✅ Artist added')}catch(e){toast('⚠️ '+(e.message||e))}};
$('#pub-all').onclick=()=>{const su=LS('kemo_sync',{});pubRun(TR.filter(t=>custom[t.id]!==undefined||su[t.id]||TT[t.id]).map(t=>t.id),$('#pub-all'))};

/* ===== auto-sync from start/end (admin) ===== */
function a2t(x){x=String(x).trim();if(x.includes(':')){const q=x.split(':').map(Number);if(q.some(isNaN))return NaN;return q.length===3?q[0]*3600+q[1]*60+q[2]:q[0]*60+q[1]}return +x}
function a2gen(){const st=$('#as2-st'),out=[],bad=[];const su=LS('kemo_sync',{});
 $('#as2-txt').value.split('\n').forEach(l=>{if(!l.trim())return;const m=/^\s*(\d+)\s*[:：]\s*([\d:.]+)\s*[-–—]\s*([\d:.]+)\s*$/.exec(l);if(!m){bad.push(l.trim().slice(0,20));return}
  const t=TR.find(x=>String(x.id)===m[1]);if(!t){bad.push(m[1]+' (no song)');return}const s0=a2t(m[2]),e0=a2t(m[3]);if(!(e0>s0)||isNaN(s0)){bad.push(m[1]+' (times)');return}
  const L=(t.lyrics||'').split('\n');if(L.length<2){bad.push(m[1]+' (no lyrics)');return}
  const w=L.map(x=>x.trim()?Math.max(8,x.trim().length)+6:2),W=w.reduce((a,b)=>a+b,0);let c=0;const T=w.map(x=>{const v=s0+c/W*(e0-s0);c+=x;return Math.round(v*100)/100});
  for(let k=1;k<T.length;k++)if(T[k]<=T[k-1])T[k]=Math.round((T[k-1]+.02)*100)/100;
  su[t.id]={t:T,o:0,auto:1};out.push(t.id)});
 if(out.length){set('kemo_sync',JSON.stringify(su));try{renderLyrics();renderList()}catch(e){}}
 st.textContent=(out.length?'✅ Synced '+out.join(', '):'Nothing synced')+(bad.length?' · ⚠️ skipped: '+bad.join(', '):'');toast(out.length?'⚡ Synced '+out.length+(out.length>1?' songs':' song'):'⚠️ Nothing synced');return out}
$('#as2-go').onclick=a2gen;
$('#as2-pub').onclick=()=>{const ids=a2gen();if(ids.length)pubRun(ids,$('#as2-pub'))};
function pubUI(){renderLyrics();if(TR[+ss.value])si.value=TR[+ss.value].lyrics;namesRefresh();try{artsRender()}catch(e){}try{renderList();favRender()}catch(e){}}
async function loadPub(){let cached=null;try{cached=localStorage.getItem('kemo_pubc')}catch(e){}
 if(cached&&window.__pubRes)__pubRes();
 try{const tx=await(window.__pubP||fetch('lyrics.json',{cache:'no-cache'}).then(r=>r.ok?r.text():null));
  if(tx&&tx!==cached){const j=JSON.parse(tx),had=(PUB.tracks||[]).map(x=>x.id);pubIngest(j,orig);const now=new Set(j.tracks.map(x=>x.id));
   had.forEach(id=>{if(!now.has(id)){const ix=TR.findIndex(t=>t.id===id);if(ix>=0&&ix!==cur){TR.splice(ix,1);orig.splice(ix,1);if(ix<cur)cur--}}});
   try{localStorage.setItem('kemo_pubc',tx)}catch(e){}pubUI()}}catch(e){}
 window.__pubRes&&__pubRes()}
loadPub();

/* ============ 21. TOOLS + COMMAND PALETTE ============ */
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tlTab='tasks',tlBreath=null;
const tkGet=()=>LS('kemo_tasks',[]),tkSet=a=>set('kemo_tasks',JSON.stringify(a));
const fmM=m=>m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m';
/* ambient sounds */
let snd2=null,sndKind='',sndVol=+LS('kemo_snd_vol',.5);
function sndStop(){if(snd2){try{snd2.src.stop();snd2.lfo&&snd2.lfo.stop()}catch(e){}try{snd2.g.disconnect()}catch(e){}snd2=null}sndKind=''}
function sndPlay(k){sndStop();if(!k)return;try{ac0??=new AudioContext();ac0.resume();const sr=ac0.sampleRate,n=sr*4,buf=ac0.createBuffer(1,n,sr),d=buf.getChannelData(0);let l=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;if(k==='white'||k==='rain'){d[i]=w}else if(k==='brown'||k==='ocean'){l=(l+.02*w)/1.02;d[i]=l*3.5}else{b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}}
 const src=ac0.createBufferSource();src.buffer=buf;src.loop=true;const g=ac0.createGain();g.gain.value=sndVol*(k==='white'?.5:1);let node=src,lfo=null;
 if(k==='rain'){const hp=ac0.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;const lp=ac0.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;src.connect(hp);hp.connect(lp);node=lp}
 if(k==='ocean'){lfo=ac0.createOscillator();lfo.frequency.value=.11;const lg=ac0.createGain();lg.gain.value=sndVol*.45;lfo.connect(lg);lg.connect(g.gain);g.gain.value=sndVol*.55;lfo.start()}
 node.connect(g);g.connect(ac0.destination);src.start();snd2={src,g,lfo,k};sndKind=k}catch(e){toast('⚠️ Sound not supported here')}}
function tlRender(){const B=$('#tl-body');$$('#tl-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tlTab));clearInterval(tlBreath);tlBreath=null;voiceCancel();
 if(tlTab==='tasks'){const a=tkGet();B.innerHTML='<div class="row" style="flex-wrap:nowrap"><input type="text" id="tk-in" placeholder="Add a task…" maxlength="140" style="flex:1"><button class="main" id="tk-add">＋</button></div><div id="tk-l" style="display:flex;flex-direction:column;gap:6px"></div><div class="row" style="justify-content:space-between"><small class="mute" id="tk-c"></small><button class="sm" id="tk-clr">Clear done</button></div>';
  const L=$('#tk-l');const draw=()=>{L.innerHTML='';a.forEach((t,i)=>{const r=document.createElement('div');r.className='tk'+(t.d?' done':'');r.innerHTML='<input type="checkbox" '+(t.d?'checked':'')+' aria-label="Done"><span>'+esc(t.t)+'</span><button class="sm" aria-label="Delete">✕</button>';r.querySelector('input').onchange=e=>{t.d=e.target.checked;tkSet(a);draw();if(t.d&&a.every(x=>x.d)){toast('🎉 All tasks done!');confetti()}};r.querySelector('button').onclick=()=>{a.splice(i,1);tkSet(a);draw()};L.append(r)});$('#tk-c').textContent=a.filter(x=>x.d).length+' / '+a.length+' done';if(!a.length)L.innerHTML='<p class="mute" style="text-align:center">Nothing here. Add your first task.</p>'};
  const add=()=>{const v=$('#tk-in').value.trim();if(!v)return;a.unshift({t:v,d:false});tkSet(a);$('#tk-in').value='';draw()};$('#tk-add').onclick=add;$('#tk-in').onkeydown=e=>{if(e.key==='Enter')add()};$('#tk-clr').onclick=()=>{const k=a.filter(x=>!x.d);a.length=0;a.push(...k);tkSet(a);draw()};draw()}
 else if(tlTab==='notes'){B.innerHTML='<textarea id="nt" placeholder="Quick notes… saved automatically on this device" dir="auto"></textarea><div class="row"><button class="main" id="nt-mic">🎤 Dictate</button><select id="nt-vl" aria-label="Voice language"><option value="ar-EG">عربي (مصر)</option><option value="ar-SA">عربي</option><option value="en-US">English</option></select><button class="sm" id="nt-rd">🔊 Read aloud</button></div><small class="mute" id="nt-st" style="min-height:1.2em"></small><div class="row" style="justify-content:space-between"><small class="mute" id="nt-c"></small><span class="row"><button class="sm" id="nt-cp">Copy</button><button class="sm" id="nt-cl">Clear</button></span></div>';const t=$('#nt');t.value=get('kemo_notes')||'';const u=()=>{$('#nt-c').textContent=t.value.length+' chars'};u();t.oninput=()=>{set('kemo_notes',t.value);u()};$('#nt-cp').onclick=()=>{navigator.clipboard?.writeText(t.value).then(()=>toast('Copied'),()=>toast('Copy failed'))};voiceBind();$('#nt-cl').onclick=async()=>{if(t.value&&confirm('Clear all notes?')){t.value='';set('kemo_notes','');u()}}}
 else if(tlTab==='stats'){const log=LS('kemo_pomo_log',{}),goal=+LS('kemo_goal',120)||120,days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dayKey(d);days.push({k,l:d.toLocaleDateString('en',{weekday:'short'}),m:(log[k]||{}).m||0,n:(log[k]||{}).n||0})}
  const mx=Math.max(goal,...days.map(d=>d.m),1),tot=days.reduce((x,d)=>x+d.m,0),today=days[6].m,pct=Math.min(100,Math.round(today/goal*100));
  B.innerHTML='<div class="row" style="justify-content:space-between"><b>Today: '+fmM(today)+' / '+fmM(goal)+'</b><span>🔥 '+streak+' day streak</span></div><div class="meter"><i style="--v:'+pct+'"></i></div><div class="bars">'+days.map(d=>'<div title="'+d.n+' sessions"><span>'+(d.m?d.m+'m':'')+'</span><i style="height:'+Math.round(d.m/mx*100)+'%"></i><span>'+d.l+'</span></div>').join('')+'</div><div class="row" style="justify-content:space-between"><small class="mute">Last 7 days: '+fmM(tot)+' · '+days.reduce((x,d)=>x+d.n,0)+' sessions</small><span class="row"><small class="mute">Daily goal (min)</small><input type="number" id="gl" min="10" max="1000" value="'+goal+'" style="width:78px"></span></div>';$('#gl').onchange=e=>{set('kemo_goal',String(Math.max(10,Math.min(1000,+e.target.value||120))));tlRender()}}
 else if(tlTab==='sounds'){B.innerHTML='<p class="mute" style="font-size:.78rem">Plays in the background while you study. Generated on your device, no downloads.</p><div class="snd">'+[['rain','🌧 Rain'],['ocean','🌊 Ocean'],['brown','🟤 Brown'],['pink','🌸 Pink'],['white','⚪ White']].map(([k,l])=>'<button data-k="'+k+'" class="'+(sndKind===k?'on':'')+'">'+l+'</button>').join('')+'</div><div class="row"><span>🔊</span><input type="range" id="sv" min="0" max="1" step="0.01" value="'+sndVol+'" style="flex:1"><button class="sm" id="s-off">Stop</button></div>';
  $$('.snd button').forEach(b=>b.onclick=()=>{sndKind===b.dataset.k?sndStop():sndPlay(b.dataset.k);tlRender()});$('#s-off').onclick=()=>{sndStop();tlRender()};$('#sv').oninput=e=>{sndVol=+e.target.value;set('kemo_snd_vol',String(sndVol));if(snd2)snd2.g.gain.value=snd2.k==='ocean'?sndVol*.55:sndVol*(snd2.k==='white'?.5:1)}}
 else if(tlTab==='breathe'){B.innerHTML='<div class="row" style="justify-content:center"><button class="sm on" data-p="4,4,4,4">Box 4-4-4-4</button><button class="sm" data-p="4,7,8,0">4-7-8</button><button class="sm" data-p="5,0,5,0">Calm 5-5</button></div><div class="brc" id="brc">Ready</div><div class="row" style="justify-content:center"><button class="main" id="br-go">Start</button></div>';let pat=[4,4,4,4];$$('[data-p]').forEach(b=>b.onclick=()=>{$$('[data-p]').forEach(x=>x.classList.toggle('on',x===b));pat=b.dataset.p.split(',').map(Number);if(tlBreath)$('#br-go').click(),$('#br-go').click()});
  $('#br-go').onclick=()=>{if(tlBreath){clearInterval(tlBreath);tlBreath=null;$('#br-go').textContent='Start';$('#brc').textContent='Ready';$('#brc').classList.remove('in');return}$('#br-go').textContent='Stop';const ph=[['Inhale',pat[0],1],['Hold',pat[1],1],['Exhale',pat[2],0],['Hold',pat[3],0]].filter(x=>x[1]>0);let i=0,left=0;const step=()=>{const [n,sec,grow]=ph[i%ph.length];left=sec;const c=$('#brc');if(!c)return;c.style.setProperty('--bt',sec+'s');c.classList.toggle('in',!!grow);i++;return{n,sec}};let cur=step();const tick=()=>{const c=$('#brc');if(!c){clearInterval(tlBreath);return}c.textContent=cur.n+' '+left;left--;if(left<0)cur=step()};tick();tlBreath=setInterval(tick,1000)}}
 else{const cd=LS('kemo_cd',{n:'',d:''});B.innerHTML='<div class="row"><input type="text" id="cd-n" placeholder="Event name (exam…)" value="'+esc(cd.n)+'" style="flex:1"><input type="date" id="cd-d" value="'+esc(cd.d)+'"></div><div id="cd-o" style="text-align:center;font-size:2rem;font-weight:700;padding:26px 0"></div>';const o=()=>{const n=$('#cd-n').value,d=$('#cd-d').value;set('kemo_cd',JSON.stringify({n,d}));if(!d){$('#cd-o').textContent='Pick a date';return}const t=new Date(d+'T00:00:00'),now=new Date();now.setHours(0,0,0,0);const days=Math.round((t-now)/864e5);$('#cd-o').innerHTML=(days>0?days+' days':days===0?'Today! 🎯':Math.abs(days)+' days ago')+(n?'<div class="mute" style="font-size:.9rem;font-weight:400">'+(days>0?'until ':'')+esc(n)+'</div>':'')};$('#cd-n').oninput=$('#cd-d').onchange=o;o()}}
$('#tl-tabs').onclick=e=>{const b=e.target.closest('button');if(b){tlTab=b.dataset.t;tlRender()}};
function openTools(t){if(t)tlTab=t;tlRender();openM('tools-modal')}closers['tools-modal']=()=>{clearInterval(tlBreath);tlBreath=null;voiceCancel();try{speechSynthesis.cancel()}catch(e){}};
$('#pm-tools').onclick=()=>openTools();
/* focus log per day */
const _pd=pmDone;pmDone=function(){const m=pmMode,tot=Math.round(pmTot/60);_pd();if(m==='focus'||m==='custom'){const lg=LS('kemo_pomo_log',{}),k=dayKey(new Date()),e=lg[k]||{n:0,m:0};e.n++;e.m+=tot;lg[k]=e;set('kemo_pomo_log',JSON.stringify(lg))}};
/* command palette */
const CMDS=[['🏠 Go to Home',()=>setTab('home')],['🎵 Go to Music',()=>setTab('music')],['🎯 Go to Focus',()=>setTab('focus')],['⏱ Start / pause timer',()=>$('#pm-go').click()],['➕ Add 5 min to timer',()=>pmAdd(5)],['▶ Play / pause music',()=>toggle()],['⏭ Next track',()=>$('#x-next').click()],['🤖 Open AI',()=>$('#dock-ai').click()],['⚙️ Settings',()=>$('#dock-cfg').click()],['✅ Tasks',()=>openTools('tasks')],['📝 Notes',()=>openTools('notes')],['📊 Study stats',()=>openTools('stats')],['🌧 Rain sound',()=>sndPlay('rain')],['🔇 Stop ambient sound',()=>sndStop()],['🫁 Breathing exercise',()=>openTools('breathe')],['⏳ Countdown',()=>openTools('count')],['🎤 Voice note',()=>openTools('notes')],['🌍 Publish my look to all devices',()=>publishCfg().then(()=>toast('🌍 Published'),e=>toast('⚠️ '+(e.message||e)))],['⤢ Full-screen lyrics',()=>$('#lyr-full').click()]];
let cmdSel=0,cmdRes=[];
function mathOf(q){if(!/^[\d\s+\-*/%^().,]+$/.test(q)||!/[+\-*/%^]/.test(q.replace(/^\s*-/,'')))return null;try{const v=Function('"use strict";return ('+q.replace(/,/g,'.').replace(/\^/g,'**')+')')();return typeof v==='number'&&isFinite(v)?+v.toPrecision(12):null}catch(e){return null}}
function cmdDraw(){const q=$('#cmd-in').value.trim(),ql=q.toLowerCase();cmdRes=[];const m=mathOf(q);if(m!==null)cmdRes.push(['= '+m,()=>{navigator.clipboard?.writeText(String(m));toast('Copied '+m)}]);CMDS.forEach(c=>{if(!ql||c[0].toLowerCase().includes(ql))cmdRes.push(c)});if(q&&m===null)cmdRes.push(['🔎 Search: '+q,()=>{input.value=q;setTab('home');input.form?input.form.requestSubmit():input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}]);cmdSel=Math.min(cmdSel,cmdRes.length-1);if(cmdSel<0)cmdSel=0;const L=$('#cmd-list');L.innerHTML='';cmdRes.forEach((c,i)=>{const b=document.createElement('button');b.className='sm'+(i===cmdSel?' on':'');b.textContent=c[0];b.onclick=()=>cmdRun(i);L.append(b)})}
function cmdRun(i){const c=cmdRes[i];if(!c)return;closeM('cmd-modal');setTimeout(()=>c[1](),120)}
function openCmd(){$('#cmd-in').value='';cmdSel=0;cmdDraw();openM('cmd-modal');setTimeout(()=>$('#cmd-in').focus(),200)}
$('#cmd-in').oninput=()=>{cmdSel=0;cmdDraw()};$('#cmd-in').onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();cmdSel=Math.min(cmdRes.length-1,cmdSel+1);cmdDraw()}else if(e.key==='ArrowUp'){e.preventDefault();cmdSel=Math.max(0,cmdSel-1);cmdDraw()}else if(e.key==='Enter'){e.preventDefault();cmdRun(cmdSel)}};
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();isOpen('cmd-modal')?closeM('cmd-modal'):openCmd()}else if(e.key==='t'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!stack.length&&!e.target.matches?.('input,textarea,select')&&!stealth){openTools()}});

/* ============ 22. AI SITE CONTROL + PUBLISHED SETTINGS + VOICE NOTES ============ */
const ownCfg=()=>{const d=diff(CFG,CFG_DEF);delete d.ai;return d};
const csr=(p,v)=>{const ks=p.split('.'),l=ks.pop();ks.reduce((o,k)=>o[k],CFG)[l]=v};
const AI_RANGE={ui:[.7,1.3],blur:[0,2],gl:[0,2],rad:[0,40],dim:[0,1],mw:[600,1800],'pm.focus':[1,180],'pm.short':[1,180],'pm.long':[1,180]};
const AI_ENUM={font:()=>Object.keys(FONTS),dens:()=>['compact','normal','roomy'],lalign:()=>['left','center','right']};
function aiPaths(){const o=[],w=(d,pre)=>{for(const k in d){if(!pre&&(k==='ai'||k==='cust'))continue;const p=pre+k;d[k]&&typeof d[k]==='object'?w(d[k],p+'.'):o.push(p)}};w(CFG_DEF,'');return o}
function aiCheck(p,v){if(!aiPaths().includes(p))return null;const d=p.split('.').reduce((o,k)=>o[k],CFG_DEF),t=typeof d;
 if(p==='accent'||p==='pop')return v===''||(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))?{v}:null;
 if(AI_ENUM[p])return AI_ENUM[p]().includes(v)?{v}:null;
 if(t==='boolean')return typeof v==='boolean'?{v}:null;
 if(t==='number'){v=+v;if(!isFinite(v))return null;const r=AI_RANGE[p];if(r)v=Math.min(r[1],Math.max(r[0],v));return{v}}return null}



async function loadPubCfg(){try{const r=await fetch('site-config.json?'+Date.now(),{cache:'no-store'});let j=null;if(r.ok){try{j=await r.json()}catch(e){}}else if(r.status===404)j={};if(!j||typeof j!=='object'||Array.isArray(j))return;if(JSON.stringify(j)===JSON.stringify(PUBCFG))return;PUBCFG=j;set('kemo_pubcfg',JSON.stringify(j));CFG=mg(cfgBase(),LS('kemo_cfg',{}));applyCfg()}catch(e){}}
loadPubCfg();
/* voice notes */
let vRec=null,vTimer=0,vT=null;
const vSt=t=>{const e=$(vT?vT.st:'#nt-st');if(e)e.textContent=t||''},vBtn=on=>{const b=$(vT?vT.mic:'#nt-mic');if(b){b.textContent=on?'⏹ Stop':'🎤 Dictate';b.classList.toggle('red',!!on)}};
function vInsert(txt){txt=(txt||'').trim();if(!txt){vSt('Heard nothing. Try again closer to the mic.');return}if(vT){vT.add(txt);return}const cur=get('kemo_notes')||'',nv=cur+(cur&&!/\s$/.test(cur)?'\n':'')+txt;set('kemo_notes',nv);const t=$('#nt');if(t){t.value=nv;t.dispatchEvent(new Event('input'));t.scrollTop=t.scrollHeight}vSt('✓ Added')}
function voiceCancel(){if(vRec){try{vRec.cancel()}catch(e){}vRec=null}clearInterval(vTimer);vBtn(false)}
async function toWav(blob){const ab=await blob.arrayBuffer(),c=new(window.AudioContext||window.webkitAudioContext)(),d=await c.decodeAudioData(ab);try{c.close()}catch(e){}const sr=16000,oc=new OfflineAudioContext(1,Math.max(1,Math.ceil(d.duration*sr)),sr),src=oc.createBufferSource();src.buffer=d;src.connect(oc.destination);src.start();const x=(await oc.startRendering()).getChannelData(0),v=new DataView(new ArrayBuffer(44+x.length*2)),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+x.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,x.length*2,true);for(let i=0;i<x.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);return v.buffer}
const b64a=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
async function geminiTranscribe(wav,lang){const{out}=await gemini('gemini-flash-lite-latest',{contents:[{parts:[{text:'Transcribe this audio exactly as spoken. Language hint: '+lang+' (Egyptian Arabic is common: write Arabic in Arabic script and keep English words in English). Output only the transcript, no commentary. If there is no speech, output nothing.'},{inline_data:{mime_type:'audio/wav',data:b64a(wav)}}]}],generationConfig:{temperature:0}},20000);return out.trim()}
async function vSend(wav,lang){const t0=Date.now(),tick=setInterval(()=>vSt('⏳ Transcribing… '+Math.round((Date.now()-t0)/1000)+'s'),500);vSt('⏳ Transcribing…');try{const x=await geminiTranscribe(wav,lang);clearInterval(tick);vInsert(x)}catch(e){clearInterval(tick);vSt('⚠️ '+aiErr(e)+' — ');const el_=$(vT?vT.st:'#nt-st');if(el_){const r=document.createElement('button');r.className='sm';r.textContent='↻ Retry';r.onclick=()=>vSend(wav,lang);el_.append(r)}}}
async function voiceToggle(){if(vRec){vRec.stop();return}const lang=(vT?$(vT.lang):$('#nt-vl')||{}).value||'ar-EG',SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(aiKey('gemini')&&navigator.mediaDevices&&window.MediaRecorder){try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),mr=new MediaRecorder(st),ch=[],t0=Date.now();let off=false;mr.ondataavailable=e=>{e.data&&e.data.size&&ch.push(e.data)};
  mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());clearInterval(vTimer);vRec=null;vBtn(false);if(off)return;vSt('⏳ Preparing…');try{vSend(await toWav(new Blob(ch,{type:mr.mimeType||'audio/webm'})),lang)}catch(e){vSt('⚠️ '+aiErr(e))}};
  vRec={stop:()=>{mr.state!=='inactive'&&mr.stop()},cancel:()=>{off=true;mr.state!=='inactive'&&mr.stop()}};mr.start();vBtn(true);vTimer=setInterval(()=>{const q=Math.round((Date.now()-t0)/1000);vSt('🔴 Recording '+Math.floor(q/60)+':'+String(q%60).padStart(2,'0'));if(q>=300&&vRec)vRec.stop()},500)}catch(e){vSt('⚠️ Microphone blocked. Allow microphone access for this site.')}return}
 if(SR){const r=new SR();r.lang=lang;r.continuous=true;r.interimResults=false;r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)vInsert(e.results[i][0].transcript)};
  r.onerror=e=>vSt(e.error==='network'||e.error==='service-not-allowed'?'⚠️ This browser blocks built-in dictation (Brave does). Add a free Gemini key in Settings → AI and it will work.':e.error==='not-allowed'?'⚠️ Microphone blocked. Allow microphone access.':'⚠️ '+e.error);
  r.onend=()=>{vRec=null;vBtn(false)};vRec={stop:()=>r.stop(),cancel:()=>{r.onend=null;r.onresult=null;r.abort()}};try{r.start();vBtn(true);vSt('🔴 Listening…')}catch(e){vRec=null}return}
 vSt('⚠️ Voice needs a Gemini key (Settings → AI → Gemini) in this browser.')}
function voiceBind(){const sel=$('#nt-vl');sel.value=get('kemo_voice_lang')||'ar-EG';sel.onchange=()=>set('kemo_voice_lang',sel.value);$('#nt-mic').onclick=()=>{if(!vRec)vT=null;voiceToggle()};
 $('#nt-rd').onclick=()=>{try{if(speechSynthesis.speaking){speechSynthesis.cancel();return}const t=$('#nt'),tx=(t.selectionEnd>t.selectionStart?t.value.slice(t.selectionStart,t.selectionEnd):t.value).trim();if(!tx){toast('Nothing to read');return}const u=new SpeechSynthesisUtterance(tx);u.lang=sel.value;speechSynthesis.speak(u)}catch(e){toast('Read aloud not supported here')}}}


/* ideas moved into Notes (Tools) */
(()=>{if(!get('kemo_ideas_mig')){const a=LS('kemo_ideas',[]).filter(x=>x&&x.t&&!x.d).reverse();if(a.length){const cur=get('kemo_notes')||'';set('kemo_notes',cur+(cur?'\n\n':'')+a.map(x=>'• '+x.t).join('\n'))}set('kemo_ideas_mig','1')}
 closers['admin-modal']=()=>{if(vT)voiceCancel()}})();


