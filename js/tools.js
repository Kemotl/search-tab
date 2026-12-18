/* ============ 6. FOCUS TIMER ============ */
const PM={focus:CFG.pm.focus,short:CFG.pm.short,long:CFG.pm.long,custom:Math.max(1,Math.min(480,+LS('kemo_pm_custom',45)||45))};let pmTot=1500;function autoNext(){if(CFG.pm.auto)setTimeout(()=>$('#pm-go').click(),700)}let pmMode='focus',pmRem=1500,pmEnd=0,pmT=null;
const pmF=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function pmRender(){$('#pm-time').textContent=pmF(pmRem);$('#pm-ring').style.setProperty('--p',(1-pmRem/pmTot)*100+'%');$('#pm-go').textContent=pmT?'Pause':'Start';if(!stealth)document.title=pmT?`⏱ ${pmF(pmRem)} · Kemo_otak`:BASE_TITLE;const p=LS('kemo_pomo',{});$('#pm-n').textContent=p.d===dayKey(new Date())&&p.n?`${p.n} done today · ${p.m||p.n*25} min`:''}
function pmSet(m){clearInterval(pmT);pmT=null;wlOff();pmMode=m;pmRem=PM[m]*60;pmTot=pmRem;$$('#pm-modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));pmRender()}
$('#pm-modes').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m==='custom'){const v=await ask('Custom timer (minutes)',PM.custom);if(v===null)return;const n=Math.max(1,Math.min(480,Math.round(+v)));if(!n){return}PM.custom=n;set('kemo_pm_custom',String(n));pmLabels()}pmSet(b.dataset.m)};
function pmAdd(n){n=Math.round(+n);if(!n||n<1)return;n=Math.min(n,480);pmRem+=n*60;pmTot+=n*60;if(pmT)pmEnd+=n*60000;pmRender();toast('+'+n+' min')}
$('#pm-ext').onclick=e=>{const b=e.target.closest('button[data-x]');if(b)pmAdd(b.dataset.x)};
$('#pm-xgo').onclick=()=>{pmAdd($('#pm-xin').value);$('#pm-xin').value=''};$('#pm-xin').onkeydown=e=>{if(e.key==='Enter')$('#pm-xgo').click()};
$('#pm-sk').onclick=()=>{pmSet(pmMode==='short'||pmMode==='long'?'focus':'short')};
let wl=null;async function wlOn(){try{wl=await navigator.wakeLock?.request('screen')}catch(e){}}function wlOff(){try{wl&&wl.release()}catch(e){}wl=null}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pmT)wlOn()});
$('#pm-go').onclick=()=>{if(pmT){clearInterval(pmT);pmT=null;wlOff()}else{wlOn();pmEnd=Date.now()+pmRem*1000;pmT=setInterval(()=>{pmRem=Math.max(0,Math.ceil((pmEnd-Date.now())/1000));if(!pmRem){clearInterval(pmT);pmT=null;pmDone()}pmRender()},500)}pmRender()};
$('#pm-rs').onclick=()=>pmSet(pmMode);
function pmDone(){const _m=Math.round(pmTot/60);wlOff();try{navigator.vibrate&&navigator.vibrate([220,100,220,100,400])}catch(e){}[660,880,1100].forEach((f,i)=>setTimeout(()=>beep(f,true),i*180));confetti();if(pmMode==='focus'||pmMode==='custom'){const t=dayKey(new Date()),p=LS('kemo_pomo',{}),same=p.d===t;set('kemo_pomo',JSON.stringify({d:t,n:(same?p.n:0)+1,m:(same?(p.m||p.n*25):0)+_m}));toast('✅ Focus session done. Take a break!');pmSet('short');autoNext()}else{toast('⏰ Break over. Back to it!');pmSet('focus');autoNext()}}
pmRender();

/* ============ 7. ADMIN HUB ============ */
const adminBtn=$('#admin-panel-btn');if(get('kemo_is_admin')==='true')adminBtn.hidden=false;
adminBtn.onclick=()=>openM('admin-modal');
$('#logout-admin-btn').onclick=()=>{try{localStorage.removeItem('kemo_is_admin')}catch(e){}adminBtn.hidden=true;closeM('admin-modal');toast("🔒 Admin locked. Type 'sys.admin.kemo' in search to unlock.")};
$('#admin-modal .tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;$$('.sec').forEach(s=>s.classList.toggle('active',s.id===b.dataset.tab));$$('#admin-modal .tabs button').forEach(x=>x.classList.toggle('on',x===b))};
$('#trans-btn').onclick=async()=>{const t=$('#trans-input').value.trim(),o=$('#trans-output');if(!t)return;o.value='⏳ Translating…';try{const j=await(await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(t)}&langpair=${$('#trans-dir').value}`)).json();o.value=j.responseData.translatedText||'Translation error.'}catch(e){o.value='Network error.'}};
$('#franco-btn').onclick=()=>{let txt=$('#trans-input').value.toLowerCase();const m={"3'":'غ',"7'":'خ',sh:'ش',ch:'ش',th:'ث',kh:'خ',gh:'غ',dh:'ذ',2:'ء',3:'ع',4:'ش',5:'خ',6:'ط',7:'ح',8:'ق',9:'ص',a:'ا',b:'ب',t:'ت',g:'ج',j:'ج',d:'د',r:'ر',z:'ز',s:'س',f:'ف',q:'ق',k:'ك',l:'ل',m:'م',n:'ن',h:'ه',w:'و',o:'و',u:'و',y:'ي',i:'ي',e:'ي',p:'ب',v:'ف'};["3'","7'",'sh','ch','th','kh','gh','dh'].forEach(k=>txt=txt.split(k).join(m[k]));let r='';for(const c of txt)r+=m[c]!==undefined?m[c]:c;$('#trans-output').value=r};
$('#trans-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#trans-output').value);toast('📋 Copied')}catch(e){toast('Copy blocked by browser')}};
$('#trans-say').onclick=()=>{const t=$('#trans-output').value;if(!t||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=$('#trans-dir').value==='en|ar'?'ar-EG':'en-US';speechSynthesis.speak(u)};
const vault=$('#admin-vault-text');vault.value=get('kemo_admin_vault')||'';vault.oninput=()=>set('kemo_admin_vault',vault.value);
/* studio */
const ss=$('#studio-track-select'),si=$('#studio-lyrics-input'),orig=TR.map(t=>t.lyrics);
TR.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${t.id}. ${t.title} - ${t.artist}`;ss.append(o)});
const sti=$('#st-title'),sta=$('#st-artist'),nameFill=()=>{const t=TR[+ss.value];if(t){sti.value=t.title;sta.value=t.artist;$('#st-note').value=t.note||''}};
ss.onchange=()=>{si.value=TR[+ss.value].lyrics;nameFill()};if(TR.length){si.value=TR[0].lyrics;nameFill()}
const namesRefresh=()=>{const k=ss.value;ss.textContent='';TR.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${t.id}. ${t.title} - ${t.artist}`;ss.append(o)});ss.value=k;renderList();const t=TR[cur];if(t){$('#x-title').textContent=t.title;$('#x-artist').textContent=t.artist;noteUI(t);try{artUI(t)}catch(e){}}artsRender()};
$('#st-name-save').onclick=()=>{const t=TR[+ss.value],n=sti.value.trim(),a=sta.value.trim();if(!t||!n){toast('Enter a name');return}t.title=n;t.artist=a;t.note=$('#st-note').value.trim();TT[t.id]={t:n,a,n:t.note};set('kemo_titles',JSON.stringify(TT));namesRefresh();toast('✅ Name saved. Use Publish to update all devices')};
$('#studio-save-btn').onclick=()=>{const i=+ss.value;TR[i].lyrics=si.value;custom[TR[i].id]=si.value;set('kemo_custom_lyrics',JSON.stringify(custom));if(cur===i)renderLyrics();toast(`✅ Lyrics for "${TR[i].title}" saved locally`)};
$('#studio-reset-btn').onclick=()=>{const i=+ss.value;delete custom[TR[i].id];TR[i].lyrics=orig[i];set('kemo_custom_lyrics',JSON.stringify(custom));si.value=orig[i];if(cur===i)renderLyrics();toast('↺ Reset to original')};
$('#studio-copy-code-btn').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({lyrics:custom,sync:LS('kemo_sync',{})},null,1));toast('📋 Edited lyrics + sync copied as JSON')}catch(e){toast('Copy blocked by browser')}};
/* VIP card */
$('#vip-btn').onclick=async()=>{const n=await ask('🪪 Friend Name:','Ahmed');if(!n)return;const r=await ask('⭐ Rank:','VIP CYBER AGENT');closeM('admin-modal');$('#vip-friend-name').textContent=n.toUpperCase();$('#vip-friend-rank').textContent=(r||'VIP AGENT').toUpperCase();$('#vip-friend-id').textContent='ID: #XMX-'+(1000+(rnd(9000)|0));openM('vip-card-modal');speak(`VIP Identity Card generated for ${n}`)};
$('#vip-save').onclick=()=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=640;c.height=400;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,640,400);gr.addColorStop(0,'#060d1a');gr.addColorStop(1,'#102542');g.fillStyle=gr;g.fillRect(0,0,640,400);g.strokeStyle='#ffd700';g.lineWidth=6;g.strokeRect(10,10,620,380);g.textAlign='center';g.fillStyle='#ffd700';g.font='16px sans-serif';g.fillText('⚡ KEMO_OTAK COMMAND CENTER ⚡',320,50);g.save();g.beginPath();g.arc(320,130,52,0,6.3);g.clip();g.drawImage(img,268,78,104,104);g.restore();g.beginPath();g.arc(320,130,52,0,6.3);g.stroke();g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText($('#vip-friend-name').textContent,320,250);g.fillStyle='#ffd700';g.font='bold 20px sans-serif';g.fillText($('#vip-friend-rank').textContent,320,295);g.fillStyle='#00e5ff';g.font='18px monospace';g.fillText($('#vip-friend-id').textContent,320,335);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='vip-card.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})};img.src='sasd.jpg'};
/* hack prank */
let hackT,hackA;
$('#hack-btn').onclick=async()=>{const target=await ask('🎯 Target name:','SCHOOL_SERVER');if(!target)return;closeM('admin-modal');hackA=new Audio('voice.mp4');hackA.play().catch(()=>{});const ov=$('#hacker-overlay'),logs=$('#hacker-logs'),al=$('#hack-target-alert'),bar=$('#hack-bar'),T=target.toUpperCase().slice(0,40);ov.hidden=false;logs.textContent='';al.hidden=true;bar.style.width='0';speak(`Initiating cyber breach on target ${T}`);
 const L=['[+] Connecting to node 192.168.1.254...','[+] Handshake OK. Scanning ports 1-65535...',`[+] Target locked: ${T}`,'[*] Bypassing firewall security...','[*] Cracking admin hash... 37%','[*] Cracking admin hash... 82%','[+] Injected XEMOX_PAYLOAD successfully!','[*] Escalating privileges...','[!] ROOT ACCESS GRANTED TO COMMANDER KEMO!'];let i=0;
 hackT=setInterval(()=>{if(i<L.length){logs.textContent+=L[i]+'\n';logs.scrollTop=logs.scrollHeight;i++;bar.style.width=i/L.length*100+'%'}else{clearInterval(hackT);al.hidden=false;al.textContent=`⚠️ SYSTEM COMPROMISED ⚠️\nTarget [${T}] is under Kemo's control!`}},550)};
function stopHack(){clearInterval(hackT);$('#hacker-overlay').hidden=true;try{hackA&&hackA.pause()}catch(e){}speechSynthesis?.cancel()}
$('#hack-exit').onclick=stopHack;
/* stealth */
function toggleStealth(){stealth=!stealth;$('#stealth-screen').hidden=!stealth;root.classList.toggle('stealth',stealth);if(stealth){A.pause();document.title='Google';$('#stealth-screen input').focus()}else document.title=BASE_TITLE}
$('#activate-stealth-btn').onclick=()=>{closeM('admin-modal');toggleStealth()};$('#exit-stealth-btn').onclick=toggleStealth;

/* ============ 8. DINO ============ */
const dc=$('#dino-cv'),dg=dc.getContext('2d');let D,dRaf,dHi=+get('kemo_dino_hi')||0;$('#dino-hi').textContent=dHi;

function dinoReset(){D={y:0,vy:0,o:[],gap:120,sc:0,sp:5,over:false,t:performance.now()};cancelAnimationFrame(dRaf);dRaf=requestAnimationFrame(dloop)}
function jump(){if(!D)return;if(D.over){dinoReset();return}if(D.y===0)D.vy=11.5}
function dloop(now){const dt=Math.min(3,(now-D.t)/16.67);D.t=now;const gy=128;
 D.vy-=.65*dt;D.y=Math.max(0,D.y+D.vy*dt);if(D.y===0&&D.vy<0)D.vy=0;
 D.sp=Math.min(11,5+D.sc/120);D.gap-=D.sp*dt;if(D.gap<=0){D.o.push({x:340,w:22});D.gap=150+rnd(170)}
 D.o.forEach(o=>o.x-=D.sp*dt);D.o=D.o.filter(o=>o.x>-40);D.sc+=D.sp*dt/10;
 const px=34,pw=26,ph=30;for(const o of D.o){if(o.x<px+pw-6&&o.x+o.w-4>px+4&&D.y<ph-8){D.over=true}}
 dg.clearRect(0,0,320,150);dg.strokeStyle=pcol;dg.lineWidth=2;dg.beginPath();dg.moveTo(0,gy+2);dg.lineTo(320,gy+2);dg.stroke();dg.textBaseline='bottom';dg.font='32px serif';dg.fillText('🦖',px-4,gy+2-D.y);dg.font='28px serif';D.o.forEach(o=>dg.fillText('🌵',o.x-2,gy+2));
 $('#dino-score').textContent=Math.floor(D.sc);
 if(D.over){const s=Math.floor(D.sc);if(s>dHi){dHi=s;set('kemo_dino_hi',s);$('#dino-hi').textContent=s}dg.fillStyle='rgba(0,0,0,.55)';dg.fillRect(0,0,320,150);dg.fillStyle='#fff';dg.textAlign='center';dg.font='bold 22px sans-serif';dg.fillText('💥 GAME OVER',160,70);dg.font='14px sans-serif';dg.fillText('Tap / Space to restart',160,96);dg.textAlign='start';return}
 dRaf=requestAnimationFrame(dloop)}
closers['dino-modal']=()=>cancelAnimationFrame(dRaf);
$('#dino-jump-btn').onclick=jump;dc.addEventListener('pointerdown',jump);
$('#dino-btn').onclick=startDino;

/* ============ 9. AI HUB ============ */
/* ---- providers ---- */
const AIP={
 free:{n:'✨ Free'},
 gemini:{n:'Gemini',base:'https://generativelanguage.googleapis.com/v1beta',model:'gemini-flash-lite-latest',models:['gemini-flash-lite-latest','gemini-flash-latest','gemini-pro-latest'],key:'https://aistudio.google.com/apikey'},
 deepseek:{n:'DeepSeek',base:'https://api.deepseek.com',model:'deepseek-flash',models:['deepseek-flash','deepseek-v4-pro'],key:'https://platform.deepseek.com/api_keys'},
 kimi:{n:'Kimi',base:'https://api.moonshot.ai/v1',model:'kimi-k3',models:['kimi-k3','kimi-k2.6','kimi-k2.5'],key:'https://platform.moonshot.ai/console/api-keys'}
};
if(!get('kemo_gm_fast')){if(get('kemo_model_gemini')==='gemini-flash-latest')set('kemo_model_gemini','gemini-flash-lite-latest');set('kemo_gm_fast','1')}
let aiP=get('kemo_ai_p')||'free';if(!AIP[aiP])aiP='free';
const aiKey=p=>get('kemo_key_'+p)||'',aiModel=p=>get('kemo_model_'+p)||AIP[p].model,aiBase=p=>(get('kemo_base_'+p)||AIP[p].base).replace(/\/+$/,'');
const hist2=[],ah=$('#ai-chat-history');let aiBusy=false;
function fillModels(){const dl=$('#ai-models');dl.textContent='';(AIP[aiP].models||[]).forEach(m=>{const o=document.createElement('option');o.value=m;dl.append(o)})}
function aiUI(){const P=AIP[aiP],free=aiP==='free';$$('#ai-prov button').forEach(b=>b.classList.toggle('main',b.dataset.p===aiP));$('#ai-cfg').hidden=free;if(!free){$('#ai-key').value=aiKey(aiP);$('#ai-model-name').value=aiModel(aiP);$('#ai-base').value=get('kemo_base_'+aiP)||'';$('#ai-base').placeholder=P.base;$('#ai-getkey').href=P.key;fillModels()}}
$('#ai-prov').innerHTML=Object.keys(AIP).map(k=>`<button data-p="${k}">${AIP[k].n}</button>`).join('');
$('#ai-prov').onclick=e=>{const b=e.target.closest('button');if(!b)return;aiP=b.dataset.p;set('kemo_ai_p',aiP);aiUI()};
$('#ai-key').onchange=()=>{set('kemo_key_'+aiP,$('#ai-key').value.trim());aiCheckKey()};
$('#ai-model-name').onchange=()=>set('kemo_model_'+aiP,$('#ai-model-name').value.trim());
$('#ai-base').onchange=()=>set('kemo_base_'+aiP,$('#ai-base').value.trim());
$('#toggle-ai-btn').onclick=()=>{aiUI();openM('ai-box')};
$('#ai-clear').onclick=()=>{hist2.length=0;ah.textContent='';const d=document.createElement('div');d.className='sys';d.textContent='Chat cleared.';ah.append(d)};
function bub(cls,t){const d=document.createElement('div');d.className='msg '+cls;d.textContent=t;d.dir='auto';if(cls==='b')d.onclick=()=>{navigator.clipboard?.writeText(d.textContent).then(()=>toast('📋 Copied'),()=>{})};ah.append(d);ah.scrollTop=ah.scrollHeight;return d}
async function jf(u,o){const r=await fetch(u,o);let j=null;try{j=await r.json()}catch(e){}if(!r.ok)throw new Error((j&&(j.error?.message||j.message||(typeof j.error==='string'&&j.error)))||('HTTP '+r.status));return j}
const aiErr=e=>e&&e.name==='TypeError'?'Request blocked or offline. Check your internet and key. If it keeps failing, this provider may block direct browser calls: set a proxy URL under Advanced.':(e&&e.message)||String(e);
async function listModels(p,k,b){let ids;if(p==='gemini'){const j=await jf(b+'/models?pageSize=100',{headers:{'x-goog-api-key':k}});ids=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace(/^models\//,''))}else{const j=await jf(b+'/models',{headers:{Authorization:'Bearer '+k}});ids=(j.data||[]).map(m=>m.id)}if(!ids.length)throw new Error('No models returned');return ids}
const keyMsg=(p,e)=>{const m=(e&&e.message)||'';if(/invalid.?auth|unauthor|401|api key not valid|incorrect api key|invalid api key|permission|403/i.test(m))return 'Key rejected by '+AIP[p].n+'. Copy it again in full, and make sure it was created on the matching platform'+(p==='kimi'?' (platform.kimi.ai = international, platform.kimi.com = China).':'.');if(/balance|quota|insufficient/i.test(m))return 'Key is valid but the account has no balance or quota.';return aiErr(e)};
async function aiCheckKey(){const p=aiP,k=aiKey(p),st=$('#ai-keystat');if(!st)return;if(p==='free'||!k){st.textContent='';st.style.color='';return}st.style.color='';st.textContent='⏳ Checking key…';
 const b0=aiBase(p),bases=[b0];if(p==='kimi'&&!get('kemo_base_kimi'))bases.push(b0.includes('.ai')?'https://api.moonshot.cn/v1':'https://api.moonshot.ai/v1');let err;
 for(const b of bases){try{const ids=await listModels(p,k,b);if(p!==aiP)return;if(b!==b0){set('kemo_base_'+p,b);$('#ai-base').value=b}AIP[p].models=ids;fillModels();if(ids.length&&!ids.includes(aiModel(p))){set('kemo_model_'+p,ids[0]);$('#ai-model-name').value=ids[0]}st.textContent='⏳ Sending a test message…';try{await callAI(p,[{role:'user',content:'Reply with OK'}])}catch(e){if(p!==aiP)return;if(/empty reply/i.test(e.message||'')){}else{st.style.color='#ff6b8f';st.textContent='❌ Chat does not work: '+keyMsg(p,e);return}}if(p!==aiP)return;st.style.color='#5dffb0';st.textContent='✅ Chat works · '+ids.length+' models'+(b!==b0?' · switched to '+(b.includes('.cn')?'China':'international')+' server':'');return}catch(e){err=err||e}}
 if(p!==aiP)return;st.style.color='#ff6b8f';st.textContent='❌ '+keyMsg(p,err)}
$('#ai-load').onclick=()=>{if(!aiKey(aiP)){toast('Paste your API key first');return}aiCheckKey()};
async function gemOnce(m,req,wait,onText){const c=new AbortController();let tm;const arm=ms=>{clearTimeout(tm);tm=setTimeout(()=>c.abort(),ms)};arm(wait);
 try{let body={...req};if(/flash-lite/.test(m))body.generationConfig={...req.generationConfig,thinkingConfig:{thinkingLevel:'minimal'}};
  const url=`${aiBase('gemini')}/models/${encodeURIComponent(m)}:streamGenerateContent?alt=sse`,post=b=>fetch(url,{method:'POST',signal:c.signal,headers:{'content-type':'application/json','x-goog-api-key':aiKey('gemini')},body:JSON.stringify(b)}),fail=async r=>{let j=null;try{j=await r.json()}catch(e){}j=Array.isArray(j)?j[0]:j;const er=new Error(j?.error?.message||('HTTP '+r.status));er.status=r.status;return er};
  let r=await post(body);if(!r.ok){let er=await fail(r);if(r.status===400&&/thinking/i.test(er.message)){r=await post(req);if(!r.ok)er=await fail(r)}if(!r.ok)throw er}
  const rd=r.body.getReader(),dec=new TextDecoder();let buf='',out='',why='';
  const line=l=>{if(!l.startsWith('data:'))return;let j;try{j=JSON.parse(l.slice(5))}catch(e){return}const k=j.candidates&&j.candidates[0];why=j.promptFeedback?.blockReason||k?.finishReason||why;const t=(k?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join('');if(t){out+=t;onText&&onText(out)}};
  for(;;){const{done,value}=await rd.read();if(done)break;arm(wait);buf+=dec.decode(value,{stream:true});const L=buf.split('\n');buf=L.pop();L.forEach(l=>line(l.trim()))}
  line(buf.trim());return{out,why}
 }catch(e){if(c.signal.aborted){const er=new Error('Gemini took too long to answer.');er.slow=true;throw er}throw e}finally{clearTimeout(tm)}}
async function gemini(first,req,wait,onText){const list=[...new Set([first,'gemini-flash-lite-latest','gemini-flash-latest'])];let err;
 for(const m of list){try{return await gemOnce(m,req,wait,onText)}catch(e){err=e;if(!(e.slow||[404,429,500,503].includes(e.status)))throw e}}throw err}
async function callAI(p,msgs,onText){const k=aiKey(p);if(!k)throw new Error('Paste your '+AIP[p].n+' API key first.');const m=aiModel(p),b=aiBase(p),sys=siteSys(),T=CFG.ai.temp;
 if(p==='gemini'){const{out,why}=await gemini(m,{systemInstruction:{parts:[{text:sys}]},contents:msgs.map(x=>({role:x.role==='assistant'?'model':'user',parts:[{text:x.content}]})),generationConfig:{temperature:T,maxOutputTokens:2048}},12000,onText);if(out)return out;throw new Error('Empty reply'+(why?' ('+why+')':''))}
 const body={model:m,messages:[{role:'system',content:sys},...msgs],temperature:T,max_tokens:2048},go2=()=>jf(b+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify(body)});let j;try{j=await go2()}catch(e){if(/temperature/i.test(e.message||'')){delete body.temperature;j=await go2()}else throw e}return(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||'(empty reply)'}
async function freeAI(msgs){const body=[{role:'system',content:siteSys()},...msgs.slice(-6)],H={'content-type':'application/json'};
 const tries=[()=>fetch('https://text.pollinations.ai/openai',{method:'POST',headers:H,signal:AbortSignal.timeout(12000),body:JSON.stringify({model:'openai',messages:body})}),()=>fetch('https://text.pollinations.ai/',{method:'POST',headers:H,signal:AbortSignal.timeout(8000),body:JSON.stringify({messages:body})}),()=>fetch('https://text.pollinations.ai/'+encodeURIComponent((CFG.ai.sys+'\n'+msgs[msgs.length-1].content).slice(0,1500)),{signal:AbortSignal.timeout(8000)})];
 let last=0;for(const f of tries){try{const r=await f();if(r.ok){const t=await r.text();let o=t;try{const j=JSON.parse(t);if(j&&j.choices)o=(j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||''}catch(e){}if(o&&o.trim())return o.trim()}last=r.status}catch(e){last='net'}}
 throw new Error(last===402||last===429?'The free service allows about one message per 30 seconds. Wait a bit, or add a free Gemini key for reliable chat.':last==='net'?'Could not reach the free service. Check your internet, or use Gemini.':'The free service is down right now (HTTP '+last+'). It has no uptime guarantee. A free Gemini key is the reliable option.')}
async function sendAI(){const t=$('#ai-user-input').value.trim();if(!t||aiBusy)return;aiBusy=true;$('#ai-send-btn').disabled=true;$('#ai-user-input').value='';bub('u',t);const w=bub('b','⚡ Thinking…');hist2.push({role:'user',content:t});
 try{let msgs=hist2.slice(-Math.max(1,CFG.ai.mem|0));while(msgs.length>1&&msgs[0].role!=='user')msgs=msgs.slice(1);const reply=aiP==='free'?await freeAI(msgs):await callAI(aiP,msgs,t=>{w.textContent=t.split('```kemo-actions')[0];ah.scrollTop=ah.scrollHeight});w.textContent=reply;aiActions(w,reply);hist2.push({role:'assistant',content:reply});if(hist2.length>60)hist2.splice(0,hist2.length-60)}
 catch(e){let why=aiP==='free'?aiErr(e):keyMsg(aiP,e),done=false;const alt=['gemini','free'].filter(p=>p!==aiP&&(p==='free'||aiKey(p)));
  for(const p of alt){try{let msgs=hist2.slice(-6);while(msgs.length>1&&msgs[0].role!=='user')msgs=msgs.slice(1);const r=p==='free'?await freeAI(msgs):await callAI(p,msgs);w.textContent='↪ '+AIP[aiP].n+' failed ('+why+') · answered by '+AIP[p].n+':\n\n'+r;hist2.push({role:'assistant',content:r});done=true;break}catch(_){}}
  if(!done){w.textContent='⚠️ '+why;w.style.color='#ff6b8f';hist2.pop()}}
 aiBusy=false;$('#ai-send-btn').disabled=false;ah.scrollTop=ah.scrollHeight}
$('#ai-send-btn').onclick=sendAI;$('#ai-user-input').addEventListener('keydown',e=>{if(e.key==='Enter')sendAI()});

/* ============ 10. HUD ============ */
if('getBattery' in navigator)navigator.getBattery().then(b=>{const u=()=>$('#hud-bat').textContent=`${b.charging?'⚡':'🔋'} ${Math.round(b.level*100)}%`;u();b.addEventListener('levelchange',u);b.addEventListener('chargingchange',u)}).catch(()=>{});
async function ping(){$('#hud-net').textContent=navigator.onLine?'🌐 ONLINE':'❌ OFFLINE';if(!navigator.onLine||document.hidden)return;try{const t=performance.now();await fetch('sasd.jpg?p='+Date.now(),{method:'HEAD',cache:'no-store'});$('#hud-ping').textContent=`📡 ${Math.round(performance.now()-t)}ms`}catch(e){$('#hud-ping').textContent='📡 --ms'}}
ping();setInterval(ping,6000);addEventListener('online',ping);addEventListener('offline',ping);

/* ============ 11. BACKGROUND ============ */
let isLive=true;const lb=$('#live-bg'),sb=$('#static-bg');
$('#bg-upload').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);if(f.type.startsWith('video/')){lb.src=u;lb.style.display='block';sb.style.display='none';isLive=true;lb.play().catch(()=>{})}else if(f.type.startsWith('image/')){sb.style.backgroundImage=`url(${u})`;sb.style.display='block';lb.style.display='none';isLive=false;lb.pause()}});
$('#toggle-bg-btn').onclick=()=>{if(!CFG.vid){toast('Video background is off (Settings → Effects)');return}isLive=!isLive;if(isLive){lb.style.display='block';sb.style.display='none';lb.play().catch(()=>{})}else{lb.style.display='none';sb.style.display='block';lb.pause()}};

/* ============ 12. PARTICLES ============ */
if(!RM){const cv=$('#fx'),g=cv.getContext('2d');let W,H,P,M={x:-999,y:-999},fc=0;
 const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;P=Array.from({length:Math.min(PF.n,W/16|0)},()=>({x:rnd(W),y:rnd(H),vx:rnd(.7)-.35,vy:rnd(.7)-.35}))};rs();window.rsP=rs;addEventListener('resize',rs);addEventListener('pointermove',e=>{M.x=e.clientX;M.y=e.clientY});
 (function fr(){requestAnimationFrame(fr);if(document.hidden||!CFG.part||!P.length||root.classList.contains('covered')||root.classList.contains('scrolling')||(PF.half&&(++fc&1)))return;g.clearRect(0,0,W,H);g.fillStyle=g.strokeStyle=pcol;P.forEach((p,i)=>{const dx=p.x-M.x,dy=p.y-M.y,d=Math.hypot(dx,dy)||1;if(d<140){p.vx+=dx/d*.04;p.vy+=dy/d*.04}if(Math.hypot(p.vx,p.vy)>1.2){p.vx*=.95;p.vy*=.95}p.x=(p.x+p.vx+W)%W;p.y=(p.y+p.vy+H)%H;g.globalAlpha=.7;g.beginPath();g.arc(p.x,p.y,2,0,6.3);g.fill();for(let j=i+1;j<P.length;j++){const q=P[j],l=Math.hypot(p.x-q.x,p.y-q.y);if(l<110){g.globalAlpha=(1-l/110)*.35;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}}if(d<160){g.globalAlpha=(1-d/160)*.6;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(M.x,M.y);g.stroke()}})})()}

/* ============ 13. POINTER STUDIO ============ */
(()=>{
const SH={arrow:'M12 8 L12 80 L32 62 L46 92 L58 86 L44 58 L72 58 Z',star:'M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z',heart:'M50 88 C10 58 6 30 26 18 C40 10 50 22 50 30 C50 22 60 10 74 18 C94 30 90 58 50 88 Z',diamond:'M50 4 L94 50 L50 96 L6 50 Z',hex:'M50 5 L90 27 L90 73 L50 95 L10 73 L10 27 Z',triangle:'M50 8 L94 88 L6 88 Z',plus:'M38 6 H62 V38 H94 V62 H62 V94 H38 V62 H6 V38 H38 Z',bolt:'M58 4 L16 56 H44 L38 96 L84 40 H54 Z',blob:'M50 8 C74 6 94 26 92 52 C90 78 68 96 44 92 C20 88 6 66 10 44 C14 24 30 10 50 8 Z',drop:'M50 6 C50 6 18 46 18 66 C18 84 32 94 50 94 C68 94 82 84 82 66 C82 46 50 6 50 6 Z',moon:'M62 6 C34 10 18 34 22 60 C26 84 50 96 74 90 C50 80 42 52 52 28 C55 18 58 12 62 6 Z',ring:'M50 6 A44 44 0 1 0 50 94 A44 44 0 1 0 50 6 Z M50 28 A22 22 0 1 1 50 72 A22 22 0 1 1 50 28 Z',shuriken:'M50 4 L60 40 L96 50 L60 60 L50 96 L40 60 L4 50 L40 40 Z',ghost:'M20 94 V44 C20 22 34 8 50 8 C66 8 80 22 80 44 V94 L67 82 L55 94 L45 82 L33 94 Z'};
const mk=d=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path fill-rule='evenodd' d='${d}'/></svg>`)}")`;
const DEF={s:'arrow',z:48,c:'#8d76ff',w:1,t:1,a:1,h:FINE?1:0};let S={...DEF,...LS('cp',{})};
const cp=document.createElement('div');cp.className='cp';cp.innerHTML='<i class="gl"></i><svg viewBox="0 0 100 100" class="rim"><path/></svg>';document.body.append(cp);
const gl=cp.firstChild,rim=cp.querySelector('path');let cur=null,hot=[.5,.5];
const apply=n=>{if(n===cur)return;cur=n;gl.style.setProperty('--m',mk(SH[n]));rim.setAttribute('d',SH[n]);rim.setAttribute('fill-rule','evenodd');hot=n==='arrow'?[.12,.08]:[.5,.5];cp.style.transformOrigin=hot[0]*100+'% '+hot[1]*100+'%'};
const style=()=>{cp.style.setProperty('--sz',S.z+'px');cp.style.setProperty('--pc',S.c);root.classList.toggle('hidecur',!!S.h&&FINE)};
const save=()=>set('cp',JSON.stringify(S));
let tx=-99,ty=-99,x=0,y=0,lx=0,ly=0,vis=0,down=0,hov=0,bs=1,lt=0;
const trail=()=>{if(RM)return;const t=document.createElement('i');t.className='cpt';t.style.cssText=`left:${tx}px;top:${ty}px;width:${S.z*.5}px;height:${S.z*.5}px;--m:${mk(SH[cur])};--pc:${S.c}`;document.body.append(t);setTimeout(()=>t.remove(),600)};
const move=e=>{if(e.pointerType==='touch'&&!e.target.closest('#pgd'))return;tx=e.clientX;ty=e.clientY;if(!vis){x=lx=tx;y=ly=ty;vis=1;cp.classList.add('on')}
 const t=e.target;apply(S.a?(t.closest('#pgd')?S.s:t.closest('a,button,summary,label,.pi')?'star':S.s):S.s);hov=t.closest('a,button,label,.pi')?1:0;
 if(S.t){const n=performance.now();if(n-lt>PF.tr){lt=n;trail()}}};
addEventListener('pointermove',move);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){if(e.target.closest('#pgd'))move(e);else if(CFG.tapfx){const b=document.createElement('i');b.className='cpt cpb';b.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;width:${S.z}px;height:${S.z}px;--m:${mk(SH[S.s])};--pc:${S.c}`;document.body.append(b);setTimeout(()=>b.remove(),650)}return}down=1});
addEventListener('pointerup',e=>{down=0;if(e.pointerType==='touch'){cp.classList.remove('on');vis=0}});
root.addEventListener('mouseleave',()=>{cp.classList.remove('on');vis=0});
(function lp(){requestAnimationFrame(lp);if(!vis)return;const k=RM||!S.w?1:.35;x+=(tx-x)*k;y+=(ty-y)*k;const vx=x-lx,vy=y-ly,sp=Math.hypot(vx,vy);lx=x;ly=y;bs+=((down?.8:1)*(hov?1.25:1)-bs)*.2;
 let tr=`translate(${x}px,${y}px) translate(${-hot[0]*100}%,${-hot[1]*100}%)`;
 if(S.w&&!RM){if(cur==='arrow')tr+=` rotate(${Math.max(-18,Math.min(18,vx*1.2))}deg) scale(${bs})`;else{const a=Math.atan2(vy,vx),kk=Math.min(sp/50,.55);tr+=` rotate(${a}rad) scale(${bs*(1+kk)},${bs*(1-kk*.5)}) rotate(${-a}rad)`}}else tr+=` scale(${bs})`;cp.style.transform=tr})();
apply(S.s);style();
$('#sh').innerHTML=Object.keys(SH).map(k=>`<button data-k="${k}" aria-label="${k}"><span></span></button>`).join('');$$('#sh button').forEach(b=>b.firstChild.style.setProperty('--m',mk(SH[b.dataset.k])));
$('#sw').innerHTML=['#8d76ff','#ff5c9d','#c9f73a','#00e5ff','#ff9f1c','#ffffff','#ff3d71'].map(c=>`<button data-c="${c}" aria-label="${c}" style="background:${c}"></button>`).join('');
$('#fx-row').innerHTML=[['w','Liquid wobble'],['t','Trail'],['a','Shape-shift on hover'],['h','Hide system cursor']].map(f=>`<button data-k="${f[0]}">${f[1]}</button>`).join('');
const sync=()=>{$$('#sh button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.s));$$('#fx-row button').forEach(b=>b.classList.toggle('on',!!S[b.dataset.k]));$('#zr').value=S.z;$('#zv').textContent=S.z+'px';$('#zc').value=S.c;style();save()};
$('#sh').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.s=b.dataset.k;cur=null;apply(S.s);sync()};
$('#sw').onclick=e=>{const b=e.target.closest('button');if(b){S.c=b.dataset.c;sync()}};
$('#zc').oninput=e=>{S.c=e.target.value;sync()};
$('#fx-row').onclick=e=>{const b=e.target.closest('button');if(b){S[b.dataset.k]=+!S[b.dataset.k];sync()}};
const sz=v=>{S.z=Math.max(20,Math.min(140,v));sync()};$('#zr').oninput=e=>sz(+e.target.value);$('#zm').onclick=()=>sz(S.z-8);$('#zp').onclick=()=>sz(S.z+8);
$('#psr').onclick=()=>{S={...DEF};cur=null;apply(S.s);sync()};
$('#psb').onclick=()=>{sync();openM('ps-modal')};
})();

/* ============ 14. PERFORMANCE LAB ============ */
(()=>{
const LV=['quality','balanced','fast'],PFS=[{n:64,half:0,tr:40,v:1,vid:1},{n:12,half:1,tr:70,v:2,vid:1},{n:0,half:1,tr:110,v:3,vid:0}];
const DESC={auto:'Tests this device at start, picks Quality, Balanced or Fast for it, and lowers the level by itself if it stutters.',quality:'Everything on: video, particles, floating glow, drifting background, full glass blur and every animation.',balanced:'About half the animations: no floating glow or drifting background, fewer particles, blur only on bars and windows.',fast:'Almost no animation: still background, no blur or particles. Only the play button and the playing song bar move.'};
if(!get('kemo_pm2')){set('kemo_pm2','1');set('perf','balanced');set('kemo_drop','0')}
if(!get('kemo_pm3')){set('kemo_pm3','1');set('perf','auto');set('kemo_drop','0')}   /* choose by device power */
let mode=get('perf')||'balanced',lvl=0,drop=0,bench=LS('bench',null),benching=0;drop=Math.min(2,+get('kemo_drop')||0);
const heur=()=>((navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||8)<=4||!FINE)?1:0;
const eff=()=>mode==='auto'?(bench?(bench.score>=(FINE?6000:7000)?0:bench.score>=(FINE?3000:2600)?1:2):heur()):LV.indexOf(mode);
function apply(){lvl=Math.min(2,eff()+(mode==='auto'?drop:0));Object.assign(PF,PFS[lvl]);root.dataset.perf=LV[lvl];window.rsP&&rsP();if(typeof CFG!=='undefined')bgApply();$$('#pm button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));$('#pmd').textContent=DESC[mode]+' Now using: '+LV[lvl]+'.'}
$('#pm').innerHTML=['auto','quality','balanced','fast'].map(m=>`<button data-m="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('');
$('#pm').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;drop=0;set('kemo_drop','0');set('perf',mode);apply();toast('⚡ '+b.textContent+' mode')};
let fr=0,t0=performance.now(),low=0;
(function tk(n){requestAnimationFrame(tk);fr++;if(n-t0>=1000){const fp=Math.round(fr*1000/(n-t0));fr=0;t0=n;$('#fps').textContent=fp+' FPS';$('#hud-fps').textContent='🎞 '+fp+' FPS';if(mode==='auto'&&!benching&&!document.hidden&&n>9000){low=fp<40?low+1:0;if(low>=4&&lvl<2){drop++;set('kemo_drop',drop);low=0;apply();toast('⚡ Auto-optimizer: '+LV[lvl]+' mode for smoother play')}}}})(performance.now());
$('#pfb').onclick=()=>{apply();openM('pf-modal')};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(r=>requestAnimationFrame(r));
const setP=(v,t)=>{$('#pbar').style.setProperty('--v',v);$('#ppc').textContent=Math.round(v)+'%';$('#pst').textContent=t};
const cpu=ms=>{let t=performance.now(),n=0,x=0;while(performance.now()-t<ms){for(let i=0;i<20000;i++)x+=Math.sqrt(i)*Math.sin(i);n+=20000}return n/(ms/1000)+(x>1e99?1:0)};
const gfx=ms=>{const cv=document.createElement('canvas');cv.width=640;cv.height=360;const g=cv.getContext('2d');let t=performance.now(),n=0;while(performance.now()-t<ms){for(let i=0;i<60;i++){const x=rnd(640),y=rnd(360),r=20+rnd(50),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(141,118,255,0)');g.fillStyle=gr;g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=i%6?0:12;g.beginPath();g.arc(x,y,r,0,6.28);g.fill()}g.getImageData(0,0,1,1);n+=60}return n/(ms/1000)};
const hz=async()=>{const ts=[];for(let i=0;i<70;i++){await raf();ts.push(performance.now())}const d=ts.slice(10).map((t,i,a)=>i?t-a[i-1]:0).slice(1).sort((a,b)=>a-b),f=1000/d[d.length>>1];return[30,48,50,60,72,75,90,100,120,144,165,180,240,360].reduce((p,c)=>Math.abs(c-f)<Math.abs(p-f)?c:p)};
const gpuName=()=>{try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \(|\)$/g,'').slice(0,60):'Hidden by browser'}catch(e){return'Unknown'}};
const TIER=s=>s>=8000?'Beast 🔥':s>=6000?'High-end':s>=3500?'Mid-range':s>=1800?'Entry level':'Low-end';
$('#pgo').onclick=async()=>{if(benching)return;benching=1;$('#pgo').disabled=true;$('#pres').hidden=true;
 setP(5,'Measuring refresh rate…');const h=await hz();setP(30,'Testing CPU…');await sleep(60);const s=cpu(1200);setP(65,'Testing graphics…');await sleep(60);const g=gfx(1200);setP(100,'Done');
 const n=[Math.min(1,s/75e6),Math.min(1,g/25000),Math.min(1,h/240)],score=Math.round(10000*(.45*n[0]+.4*n[1]+.15*n[2]));
 bench={score,h,gpu:gpuName(),c:navigator.hardwareConcurrency||4};set('bench',JSON.stringify(bench));drop=0;set('kemo_drop','0');apply();
 $('#pres').hidden=false;$('#psc').textContent=score.toLocaleString('en-US');$('#ptier').textContent=TIER(score)+(mode==='auto'?' · Auto set to '+LV[lvl]:'');$('#pinfo').textContent=`GPU: ${bench.gpu} · ${bench.c} threads · ${h} Hz · ${screen.width}×${screen.height}`;
 if(score>=6000)confetti();$('#pgo').disabled=false;$('#pgo').textContent='Test again';benching=0};
apply();
/* boot: read this device while the intro is on screen */
(async()=>{const ld=$('#ld'),msg=$('#ld-msg'),names=['قوي ⚡ كل حاجة شغالة','متوسط ✨ متظبط على النعومة','خفيف 🪶 وضع السلاسة'];
 try{if(!bench){if(msg)msg.textContent='بفحص جهازك…';await sleep(ld?350:5000);const c=cpu(160);await sleep(30);const g=gfx(160);await sleep(30);const h=await hz();
   const score=Math.round(10000*(.45*Math.min(1,c/75e6)+.4*Math.min(1,g/25000)+.15*Math.min(1,h/120)));bench={score,h,gpu:gpuName(),c:navigator.hardwareConcurrency||4,q:1};set('bench',JSON.stringify(bench));apply()}
  if(msg&&msg.isConnected){msg.textContent='جهازك '+names[lvl];await sleep(650)}}catch(e){}
 try{await Promise.race([window.__pubWait,sleep(2500)])}catch(e){}window.bootDone&&bootDone()})();
})();

/* ============ 15. KEYBOARD ============ */
addEventListener('keydown',e=>{
 const typing=e.target.matches?.('input,textarea,select');
 if(e.key==='Escape'){if(!$('#hacker-overlay').hidden){stopHack();return}if(stack.length){const t=stack[stack.length-1];t==='ask-modal'?$('#ask-no').click():closeM(t);lastEsc=0;return}const n=Date.now();if(n-lastEsc<400)toggleStealth();lastEsc=n;return}
 if((e.code==='Space'||e.code==='ArrowUp')&&isOpen('dino-modal')){e.preventDefault();jump();return}
 if(typing||e.ctrlKey||e.metaKey||e.altKey||stack.length||stealth)return;
 if(e.key==='/'){e.preventDefault();setTab('home');input.focus();return}
 if(document.body.classList.contains('ytmode')){const b={Space:'#yt-play',KeyN:'#yt-next',KeyP:'#yt-prev',KeyL:'#yt-lyr'}[e.code];if(b){e.preventDefault();$(b).click();return}if(/^Arrow(Left|Right)$/.test(e.code)||e.code==='KeyM')return}
 if(e.code==='Space'){e.preventDefault();toggle()}
 else if(e.key==='ArrowRight'){A.currentTime=Math.min(A.duration||0,A.currentTime+5)}
 else if(e.key==='ArrowLeft'){A.currentTime=Math.max(0,A.currentTime-5)}
 else if(e.key==='n'||e.key==='N')next(false);
 else if(e.key==='p'||e.key==='P')prev();
 else if(e.key==='m'||e.key==='M'){A.muted=!A.muted;toast(A.muted?'🔇 Muted':'🔊 Unmuted')}
 else if(e.key==='l'||e.key==='L')$('#toggle-lyrics-btn').click();
});
function isOpen(id){const m=document.getElementById(id);return m&&!m.hidden}
setTimeout(()=>{if(FINE&&innerWidth>700)input.focus({preventScroll:true})},900);

