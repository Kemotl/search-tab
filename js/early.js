/* Functions used by earlier files at load time. Declared first so they exist before anything runs (same as old single-file hoisting). */
function toggle(){if(A.paused)doPlay();else{A.pause();playBtn.innerHTML=IC.play}}
function startDino(){closeM('admin-modal');openM('dino-modal');dinoReset()}
function setTab(t){tab=t;document.body.dataset.tab=t;$$('#dock button[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));if(document.body.classList.contains('scrollmode')){const el=document.querySelector({home:'#top',music:'#player',focus:'#focus'}[t]);el&&el.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}else scrollTo(0,0);miniUI()}
function barRender(){const B=$('#ab-list');if(!B)return;B.textContent='';const mk=(v,n,c,ini)=>{const b=document.createElement('button');b.className='ab'+(v===FA?' on':'');b.dataset.a=v;const a=document.createElement('span');a.className='pkav';if(ini)a.textContent=ini;else avFill(a,v);const m=document.createElement('span');m.dir='auto';m.textContent=n;const sm=document.createElement('small');sm.textContent=c;b.append(a,m,sm);B.append(b)};
 mk('','All songs',TR.length,'♪');if(OFFSET.size)mk('__dl','Downloads',TR.filter(isOff).length,'⬇');{const Q=LS('kemo_pls',{})||{};Object.keys(Q).forEach(n=>mk('__pl:'+n,n,Q[n].length,'📑'))}tileList().forEach(x=>mk(x.name,x.name,x.count,''));const sel=$('#ap-sel');if(sel){const k=sel.value;sel.textContent='';tileList().forEach(x=>{const o=document.createElement('option');o.value=x.name;o.textContent=x.name;sel.append(o)});if(k)sel.value=k}}
const BGV={video:['Neon Racer','car.mp4','car.jpg'],'sunset-highway':['Sunset Highway','bg/sunset-highway.mp4','bg/sunset-highway.jpg'],'flooded-sunset':['Flooded Sunset','bg/flooded-sunset.mp4','bg/flooded-sunset.jpg'],'neon-skyline':['Neon Skyline','bg/neon-skyline.mp4','bg/neon-skyline.jpg'],'night-tunnel':['Night Tunnel','bg/night-tunnel.mp4','bg/night-tunnel.jpg'],'rainy-gtr':['Rainy GTR','bg/rainy-gtr.mp4','bg/rainy-gtr.jpg'],'moonlit-forest':['Moonlit Forest','bg/moonlit-forest.mp4','bg/moonlit-forest.jpg'],'lone-samurai':['Lone Samurai','bg/lone-samurai.mp4','bg/lone-samurai.jpg']};
function bgApply(){if(!BGV[CFG.bg])CFG.bg='video';root.dataset.bg='video';const B=BGV[CFG.bg];if(lb.dataset.k!==CFG.bg){lb.dataset.k=CFG.bg;lb.poster=B[2];sb.style.backgroundImage='url('+B[2]+')';lb.src=B[1];lb.load()}if(!CFG.vid||!PF.vid){lb.pause();lb.style.display='none';sb.style.display='block'}else if(isLive){lb.style.display='block';sb.style.display='none';if(!root.classList.contains('covered'))lb.play().catch(()=>{})}}
function pmLabels(){const b=$$('#pm-modes button');b[0].textContent='Focus '+PM.focus;b[1].textContent='Break '+PM.short;b[2].textContent='Long '+PM.long;b[3].textContent='Custom '+PM.custom}
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
async function autoSync(i){
 const t=TR[i],L=t.lyrics.split('\n'),r=await fetch(t.src||t.id+'.mp3');if(!r.ok)throw new Error('Cannot load '+t.id+'.mp3');
 const buf=await new OfflineAudioContext(1,1,16000).decodeAudioData(await r.arrayBuffer()),hop=400,H=hop/16000;
 const [mid,tot]=await Promise.all([bandOf(buf,300,3400),bandOf(buf,0,0)]),pm=powOf(mid,hop),pt=powOf(tot,hop),n=Math.min(pm.length,pt.length);
 const sm=new Float32Array(n),rt=new Float32Array(n);for(let k=0;k<n;k++){sm[k]=Math.sqrt(pm[k]);rt[k]=pm[k]/(pt[k]+1e-12)}
 let env=mav(sm,4);const p95=pct(env,95)+1e-9;env=env.map(v=>v/p95);
 const act=mav(env.map((v,k)=>rt[k]*Math.min(v,1)),60),thr=.5*(pct(act,20)+pct(act,90));let a=-1,b=-1;for(let k=0;k<n;k++)if(act[k]>thr){if(a<0)a=k;b=k}
 if(a<0||b<=a)throw new Error('Could not find vocals in this track');
 const t0=a*H,t1=b*H,w=L.map(l=>Math.max(1,l.replace(/[\s"“”«»\-—،,.؟?!:]/g,'').length)+4),W=w.reduce((x,y)=>x+y,0),senv=mav(env,6),out=[];let c=0;
 for(let k=0;k<L.length;k++){const tg=t0+c/W*(t1-t0);c+=w[k];const lo=Math.max(0,Math.floor((tg-1)/H)),hi=Math.min(n-1,Math.floor((tg+1)/H));let best=lo,bv=1e9;for(let q=lo;q<hi;q++){const v=k===0?Math.abs(q*H-tg):senv[q]+Math.abs(q*H-tg)*.04;if(v<bv){bv=v;best=q}}out.push(+(best*H).toFixed(2))}
 for(let k=1;k<out.length;k++)if(out[k]<=out[k-1])out[k]=+(out[k-1]+.3).toFixed(2);
 return out}
async function regEdit(fn,msg){if(!ghTok())throw new Error('Add your GitHub token first (GitHub setup).');
 for(let at=0;at<2;at++){let sha,data={v:1,lyrics:{},sync:{},titles:{}};const g=await gh('GET');
  if(g.status===200){const j=await g.json();sha=j.sha;try{data=JSON.parse(fromB64(j.content))}catch(e){}}else if(g.status!==404)throw new Error(await ghMsg(g));
  data.lyrics=data.lyrics||{};data.sync=data.sync||{};data.titles=data.titles||{};data.tracks=data.tracks||[];data.artists=data.artists||[];data.pics=data.pics||{};fn(data);
  const p=await gh('PUT',{message:msg,content:toB64(JSON.stringify(data)),...(sha?{sha}:{})});if(p.ok)return;
  if(at===1||!(p.status===409||p.status===422))throw new Error(await ghMsg(p))}}
function siteSys(){if(!CFG.ai.ctl)return CFG.ai.sys;const L=aiPaths().map(p=>{const v=cg(p),r=AI_RANGE[p],e=AI_ENUM[p];return p+' = '+JSON.stringify(v)+(r?' ['+r[0]+'..'+r[1]+']':e?' ('+e().join('|')+')':'')}).join('; ');
 return CFG.ai.sys+`\n\nYou can change this website's look and settings for the user (their device only). If they ask to change appearance or behavior, reply briefly in THEIR language and add exactly one block at the end:\n\`\`\`kemo-actions\n{"set":{"accent":"#ff4d6d","hide.clock":true},"reset":["dim"],"tab":"focus"}\n\`\`\`\n"set" uses only the paths below with valid values; "reset" restores defaults; "tab" is home|music|focus. accent/pop are #rrggbb colors ('' = default). hide.X=true hides that part. dim = background darkness, blur/gl = glass strength, rad = corner radius px, mw = page max width px, ui = overall size, vid=video bg, part=particles. Current settings: ${L}. Never change anything the user did not ask for.`}
function aiActions(w,reply){if(!CFG.ai.ctl)return;const m=reply.match(/```kemo-actions\s*([\s\S]*?)```/i);if(!m)return;w.textContent=reply.replace(m[0],'').trim()||'✅';let a;try{a=JSON.parse(m[1])}catch(e){return}if(!a||typeof a!=='object')return;
 const ch=[],bad=[],st=a.set&&typeof a.set==='object'?a.set:{};for(const p in st){const r=aiCheck(p,st[p]);r?ch.push([p,r.v]):bad.push(p)}
 (Array.isArray(a.reset)?a.reset:[]).forEach(p=>{if(aiPaths().includes(p))ch.push([p,p.split('.').reduce((o,k)=>o&&o[k],CFG_DEF)])});
 const tab=['home','music','focus'].includes(a.tab)?a.tab:null;if(!ch.length&&!tab)return;
 const c=document.createElement('div');c.className='msg b aict';const t=document.createElement('div');c.append(t);const row=document.createElement('div');row.className='row';c.append(row);
 const btn=(l,f,cls)=>{const b=document.createElement('button');b.className='sm '+(cls||'');b.textContent=l;b.onclick=f;row.append(b);return b};
 const lines=ch.map(([p,v])=>p+': '+JSON.stringify(cg(p))+' → '+JSON.stringify(v)).concat(tab?['tab → '+tab]:[]);let prev=null;
 const show=ap=>{t.textContent='';const h=document.createElement('b');h.textContent=ap?'✅ Applied on this device':'🛠 AI wants to change the site';t.append(h);lines.forEach(x=>{const d=document.createElement('code');d.textContent=x;t.append(document.createElement('br'),d)});if(bad.length){const d=document.createElement('small');d.className='mute';d.textContent='Skipped (not allowed): '+bad.join(', ');t.append(document.createElement('br'),d)}row.textContent='';
  if(!ap){btn('Apply',()=>{run();show(true)},'main');btn('Ignore',()=>{c.remove()})}else{btn('↩ Undo',()=>{prev.forEach(([p,v])=>csr(p,v));saveCfg();applyCfg();show(false);toast('Undone')});btn('🌍 Publish to all devices',async e=>{const b=e.target;b.disabled=true;try{await publishCfg();toast('🌍 Published to all devices');confetti()}catch(er){toast('⚠️ '+(er.message||er))}b.disabled=false})}};
 const run=()=>{prev=ch.map(([p])=>[p,cg(p)]);ch.forEach(([p,v])=>csr(p,v));saveCfg();applyCfg();if(tab)setTab(tab)};
 ah.append(c);ah.scrollTop=ah.scrollHeight;if(CFG.ai.auto){lines.length&&run();show(true)}else show(false)}
async function publishCfg(obj){if(!ghTok())throw new Error('Add your GitHub token first (Admin → Studio → GitHub setup).');const o=obj||ownCfg();
 for(let at=0;at<2;at++){let sha;const g=await gh('GET',null,'site-config.json');if(g.status===200)sha=(await g.json()).sha;else if(g.status!==404)throw new Error(await ghMsg(g));
  const r=await gh('PUT',{message:'Update site settings from my device',content:toB64(JSON.stringify(o,null,1)),...(sha?{sha}:{})},'site-config.json');
  if(r.ok){PUBCFG=o;set('kemo_pubcfg',JSON.stringify(o));CFG=mg(cfgBase(),diff(CFG,cfgBase()));saveCfg();applyCfg();return}
  if(at||!(r.status===409||r.status===422))throw new Error(await ghMsg(r))}}
function animIn(els,dx,dy){if(!canMove())return;const st=CFG.anim,sp=+CFG.speed||1,from={spring:{translate:`${dx}px ${dy}px`,scale:.94},slide:{translate:`${dx*2.5}px ${dy}px`,scale:1},zoom:{translate:'0px 0px',scale:.8},fade:{translate:'0px 0px',scale:1}}[st]||{};els.filter(e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.height&&r.top<innerHeight&&r.bottom>0}).forEach((e,i)=>e.animate([{opacity:0,...from},{opacity:1,translate:'0px 0px',scale:1}],{duration:420*sp,delay:Math.min(i,6)*45*sp,easing:st==='spring'?'cubic-bezier(.2,1.15,.36,1)':'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))}
