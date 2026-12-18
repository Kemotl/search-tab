/* ============ 16. TAP-SYNC, DOCK, EXTRAS ============ */
const tap={on:0,i:0,t:[],idx:0,L:[]};let tapSlow=0;setInterval(()=>{if(!tap.on&&tapSlow){tapSlow=0;A.playbackRate=spd}},700);
function tapShow(){const L=tap.L;$('#tap-st').textContent=Math.min(tap.i,L.length)+'/'+L.length;$('#tap-line').textContent=tap.on?(L[tap.i]||'♪'):(tap.i>=L.length&&L.length?'✅ Done! Sync saved.':'Pick a track, then press Start.');$('#tap-next').textContent=tap.on?(L[tap.i+1]||''):''}
function tapSkipBlank(){while(tap.on&&tap.i<tap.L.length&&!tap.L[tap.i].trim()){tap.t[tap.i]=+((tap.t[tap.i-1]||0)+.05).toFixed(2);tap.i++}}
function tapFinish(){tap.on=0;for(let k=1;k<tap.t.length;k++)if(tap.t[k]<=tap.t[k-1])tap.t[k]=+(tap.t[k-1]+.05).toFixed(2);const u=LS('kemo_sync',{});u[TR[tap.idx].id]={t:tap.t,o:0};set('kemo_sync',JSON.stringify(u));$('#tap-go').disabled=$('#tap-undo').disabled=true;if(cur===tap.idx)renderLyrics();tapShow();toast('✅ Sync saved for '+TR[tap.idx].title);confetti()}
function tapHit(){if(!tap.on)return;tap.t[tap.i]=Math.max(0,+(A.currentTime-.15*A.playbackRate).toFixed(2));tap.i++;beep(700);tapSkipBlank();if(tap.i>=tap.L.length)tapFinish();else tapShow()}
$('#tap-start').onclick=()=>{const idx=+ss.value;tap.idx=idx;tap.L=TR[idx].lyrics.split('\n');if(tap.L.length<3){toast('Add the full lyrics first (Save local), then sync');return}tap.t=[];tap.i=0;tap.on=1;loadTrack(idx,false);A.currentTime=0;tapSlow=1;A.playbackRate=+$('#tap-rate').value;A.preservesPitch=true;doPlay();$('#tap-go').disabled=$('#tap-undo').disabled=false;tapSkipBlank();tapShow()};
$('#tap-go').addEventListener('pointerdown',e=>{e.preventDefault();tapHit()});
$('#tap-undo').onclick=()=>{if(!tap.on||tap.i===0)return;tap.i--;tap.t.length=tap.i;A.currentTime=Math.max(0,(tap.t[tap.i-1]||0)-.5);tapShow()};
$('#sync-clear').onclick=()=>{const t=TR[+ss.value],u=LS('kemo_sync',{});delete u[t.id];set('kemo_sync',JSON.stringify(u));if(TR[cur]===t)renderLyrics();toast('Sync cleared for '+t.title)};
addEventListener('keydown',e=>{if(tap.on&&(e.key==='t'||e.key==='T'||e.key==='Enter')&&!e.target.matches?.('textarea,input,select')){e.preventDefault();tapHit()}},true);
/* rotating search hint */
{const H=['Search the web, paste a URL, or type !yt !gh !img…','Try: !yt lofi beats','Try: !wiki Cairo','Press / to jump to search','Say it: tap the 🎤'];let hi=0;setInterval(()=>{if(CFG.hint&&document.activeElement!==input&&!input.value){hi=(hi+1)%H.length;input.placeholder=H[hi]}},3800)}

/* ============ 17. PHONE TABS ============ */
let tab='home';const mini=$('#mini');
function miniUI(){const show=tab!=='music'&&(tab!=='focus'||document.body.classList.contains('scrollmode'))&&(A.currentTime>.1||!A.paused);mini.classList.toggle('show',show);$('#mini-t').textContent=TR[cur]?'🎵 '+TR[cur].title:'';$('#mini-p').innerHTML=A.paused?IC.play:IC.pause}

$('#dock').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab)setTab(b.dataset.tab);else if(b.id==='dock-ai')$('#toggle-ai-btn').click();else if(b.id==='dock-cfg')openCfg()});
mini.addEventListener('click',e=>{if(Date.now()-swAt<400)return;if(e.target.closest('#mini-p')){toggle();return}setTab('music')});
/* swipe left/right on the mini bar and on full-screen lyrics = next / previous song */
let swAt=0;
function swipeNav(el,ok){let x0,y0,t0,on=0,lock=0,dx=0,bg=null;const mkbg=()=>{if(el.id!=='lyrics-box'||bg)return;const c=getComputedStyle(el),im=c.backgroundImage;bg=document.createElement('div');bg.style.cssText='position:fixed;inset:0;z-index:59;pointer-events:none;background:'+(im&&im!=='none'?im+',':'')+'linear-gradient('+c.backgroundColor+','+c.backgroundColor+'),#07051a';el.parentNode.insertBefore(bg,el)},rmbg=()=>{if(bg){bg.remove();bg=null}};const go=d=>{if(d>0)next(false);else{const P=pool(),k=P.indexOf(cur);loadTrack(P[(k-1+P.length)%P.length],true)}};
 const tr=(t,o)=>{el.style.transition=t;if(o)o()};
 el.addEventListener('touchstart',e=>{on=e.touches.length===1&&(!ok||ok(e));lock=0;dx=0;if(!on)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();el.style.transition='none'},{passive:true});
 el.addEventListener('touchmove',e=>{if(!on)return;const t=e.touches[0];dx=t.clientX-x0;const dy=t.clientY-y0;
  if(!lock){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5)lock=1;else if(Math.abs(dy)>12){on=0;return}}
  if(lock){mkbg();if(e.cancelable)e.preventDefault();el.style.translate=dx*.85+'px 0';el.style.opacity=1-Math.min(.5,Math.abs(dx)/500)}},{passive:false});
 const end=()=>{if(!on||!lock){on=0;return}on=0;swAt=Date.now();const W=el.offsetWidth,v=Math.abs(dx)/Math.max(1,Date.now()-t0),sg=dx>0?1:-1,commit=Math.abs(dx)>W*.28||(v>.5&&Math.abs(dx)>40);
  if(!commit){el.style.transition='translate .32s cubic-bezier(.3,1.5,.5,1),opacity .3s';el.style.translate='0 0';el.style.opacity='';setTimeout(()=>{el.style.transition='';el.style.translate='';rmbg()},340);return}
  if(RM){go(sg);el.style.transition='';el.style.translate='';el.style.opacity='';rmbg();return}
  el.style.transition='translate .15s ease-in,opacity .15s';el.style.translate=sg*W*1.05+'px 0';el.style.opacity='0';setTimeout(()=>go(sg),20);
  setTimeout(()=>{el.style.transition='none';el.style.translate=-sg*W*.5+'px 0';requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transition='translate .3s cubic-bezier(.2,.9,.3,1),opacity .3s';el.style.translate='0 0';el.style.opacity='';setTimeout(()=>{el.style.transition='';el.style.translate='';rmbg()},320)}))},150)};
 el.addEventListener('touchend',end,{passive:true});el.addEventListener('touchcancel',end,{passive:true})}
swipeNav(mini,e=>!e.target.closest('#mini-p'));
swipeNav($('#lyrics-box'),e=>document.body.classList.contains('lyrfull')&&!e.target.closest('button,input,textarea'));
['play','pause','loadedmetadata'].forEach(ev=>A.addEventListener(ev,miniUI));
$('#x-pl').onclick=()=>$('#player').classList.toggle('pl-open');
function pickRender(){const B=$('#x-pk-list');if(!B)return;B.textContent='';const mk=(v,n,c,ini)=>{const b=document.createElement('button');b.className='pk'+(v===FA?' on':'');b.dataset.a=v;const a=document.createElement('span');a.className='pkav';if(ini)a.textContent=ini;else avFill(a,v);const m=document.createElement('span');m.className='nm';m.dir='auto';m.textContent=n;const sm=document.createElement('small');sm.textContent=c+(c===1?' song':' songs');m.append(sm);const g=document.createElement('span');g.className='go';g.textContent='›';b.append(a,m,g);B.append(b)};
 mk('','All songs',TR.length,'♪');if(OFFSET.size)mk('__dl','Downloads',TR.filter(isOff).length,'⬇');{const Q=LS('kemo_pls',{})||{};Object.keys(Q).forEach(n=>mk('__pl:'+n,n,Q[n].length,'📑'))}tileList().forEach(x=>mk(x.name,x.name,x.count,''))}
function pickOpen(){if(innerWidth>760)return;pickRender();$('#player').classList.add('picking')}
$('#x-pl').addEventListener('click',()=>{if($('#player').classList.contains('pl-open'))pickOpen();else $('#player').classList.remove('picking')});
$('#x-pk-list').onclick=e=>{const b=e.target.closest('.pk');if(!b)return;FA=b.dataset.a;set('kemo_art',FA);artsRender();renderList();$('#player').classList.remove('picking');const p=$('#x-list .pi.active');if(p)$('#x-list').scrollTop=Math.max(0,p.offsetTop-60)};
$('#x-back').onclick=pickOpen;

{const _ar=artsRender;artsRender=function(){_ar();if(FA&&!FA.startsWith('__')&&!tileList().some(x=>x.name.toLowerCase()===FA.toLowerCase())){FA='';set('kemo_art','')}barRender()}}
$('#ab-list').onclick=e=>{const b=e.target.closest('.ab');if(!b)return;FA=b.dataset.a;set('kemo_art',FA);artsRender();renderList();const p=$('#x-list .pi.active');if(p)$('#x-list').scrollTop=Math.max(0,p.offsetTop-60)};
barRender();
$('#ap-go').onclick=async()=>{const name=$('#ap-sel').value,f=$('#ap-file').files[0],st=$('#ap-st'),b=$('#ap-go');
 if(!name){toast('Pick an artist');return}if(!f){toast('Choose a photo');return}if(!ghTok()){toast('Add your GitHub token first (GitHub setup).');return}
 b.disabled=true;st.textContent='⏳ Uploading…';
 try{const bm=await createImageBitmap(f),S=360,cv=document.createElement('canvas');cv.width=cv.height=S;const m=Math.min(bm.width,bm.height),cx=cv.getContext('2d');cx.drawImage(bm,(bm.width-m)/2,(bm.height-m)/2,m,m,0,0,S,S);
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.85)),b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(new Error('Cannot read image'));r.readAsDataURL(blob)});
  const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||('a'+tileList().findIndex(x=>x.name===name)),path='artists/'+slug+'.jpg';
  let sha;const g=await gh('GET',null,path);if(g.status===200)sha=(await g.json()).sha;else if(g.status!==404)throw new Error(await ghMsg(g));
  const p=await gh('PUT',{message:'Artist photo: '+name,content:b64,...(sha?{sha}:{})},path);if(!p.ok)throw new Error(await ghMsg(p));
  const ver=path+'?v='+Date.now();await regEdit(d=>{d.pics[name]=ver},'Artist photo registry: '+name);
  PUB.pics=PUB.pics||{};PUB.pics[name]=URL.createObjectURL(blob);barRender();pickRender();
  st.textContent='✅ Photo set for '+name+'. Other devices get it in about a minute.';toast('✅ Photo saved');$('#ap-file').value=''}
 catch(e){st.textContent='⚠️ '+(e.message||e)}b.disabled=false};



$('#lyr-full').onclick=()=>{lyNoAuto=true;document.body.classList.toggle('lyrfull')};
setTab('home');

/* ============ 18. SETTINGS ============ */
const FONTS={def:"'Chakra Petch','Cairo',sans-serif",cairo:"'Cairo','Chakra Petch',sans-serif",sys:"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",mono:"'Courier New',ui-monospace,monospace"};
const DENS={compact:[10,12],normal:[16,18],roomy:[22,24]};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),c=x=>Math.max(0,Math.min(255,Math.round(x*(1+f))));return '#'+[n>>16,n>>8&255,n&255].map(x=>c(x).toString(16).padStart(2,'0')).join('')};
let pmK='';


function custEng(){const t=(CFG.cust||'').trim();if(t.includes('%s')&&okUrl(t.replace('%s','x')))ENG.c={n:'Custom',i:'★',u:'',t};else delete ENG.c;const se=get('kemo_eng');eng=ENG[se]?se:'g';engUI()}
function applyCfg(){root.dataset.ticks=CFG.ticks?1:0;
 const st=root.style,d=DENS[CFG.dens]||DENS.normal;
 st.setProperty('--fs',CFG.ui);st.setProperty('--ff',FONTS[CFG.font]||FONTS.def);st.setProperty('--bm',CFG.blur);st.setProperty('--ga',CFG.gl);st.setProperty('--rad',CFG.rad+'px');st.setProperty('--dim2',CFG.dim);st.setProperty('--mw',CFG.mw+'px');st.setProperty('--gap',d[0]+'px');st.setProperty('--pad',d[1]+'px');st.setProperty('--la',CFG.lalign==='start'?'start':'center');
 for(const k in CFG.hide)root.classList.toggle('hide-'+k,!!CFG.hide[k]);
 root.classList.toggle('nosticky',!CFG.sticky);root.classList.toggle('nolabels',!CFG.dlabels);root.classList.toggle('nopart',!CFG.part);root.classList.toggle('noblobs',!CFG.blobs);root.dataset.anim=CFG.anim;root.dataset.clock=CFG.clock;root.dataset.shape=CFG.shape;root.style.setProperty('--sp',CFG.speed);root.classList.toggle('liquid',!!CFG.liquid);root.classList.toggle('noliquid',!CFG.liquid);root.classList.toggle('novis',!CFG.vis);
 document.body.classList.toggle('scrollmode',!CFG.tabs);lyr.classList.toggle('nw',!CFG.words);
 if(CFG.accent||CFG.pop){const a=CFG.accent||pcol;applyTheme(a,shade(a,-.4),CFG.pop||(getComputedStyle(root).getPropertyValue('--pop').trim()||'#c9f73a'))}
 bgApply();
 const k=[CFG.pm.focus,CFG.pm.short,CFG.pm.long].join();if(k!==pmK){pmK=k;PM.focus=CFG.pm.focus;PM.short=CFG.pm.short;PM.long=CFG.pm.long;pmLabels();if(!pmT)pmSet(pmMode)}
}

const cg=p=>p.split('.').reduce((o,k)=>o&&o[k],CFG);
const cs=(p,v)=>{const ks=p.split('.'),l=ks.pop();ks.reduce((o,k)=>o[k],CFG)[l]=v;saveCfg();applyCfg()};
function crow(label,sub,ctrl,col){const r=el('div','cr'+(col?' col':'')),l=el('span','l',label);if(sub)l.append(el('small','',sub));r.append(l);if(ctrl)r.append(ctrl);return r}
function swt(p,inv,on){const w=el('label','swt'),i=el('input');i.type='checkbox';i.checked=inv?!cg(p):!!cg(p);i.onchange=()=>{cs(p,inv?!i.checked:i.checked);on&&on(i.checked)};w.append(i,el('i'));return w}
function rng(p,min,max,step,fmt,on){const w=el('span','row');w.style.cssText='flex-wrap:nowrap;gap:8px;justify-content:flex-end';const i=el('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=cg(p);const v=el('span','cv'),f=fmt||(x=>x);v.textContent=f(+i.value);i.oninput=()=>{v.textContent=f(+i.value);cs(p,+i.value);on&&on()};w.append(i,v);return w}
function sel(opts,val,on){const s=el('select');opts.forEach(([v,l])=>{const o=el('option','',l);o.value=v;s.append(o)});s.value=val;s.onchange=()=>on(s.value);return s}
function inp(val,ph,on,type){const i=el('input');i.type=type||'text';i.placeholder=ph||'';i.value=val;i.onchange=()=>on(i.value);if(type==='number'){i.min=1;i.max=180}return i}
function cbtn(t,fn,cls){const b=el('button',cls||'sm',t);b.onclick=fn;return b}
const grp=t=>el('div','cgrp',t);
const viaTool=id=>()=>{closeM('cfg-modal');$(id).click()};
const PCT=x=>Math.round(x*100)+'%';
const LOOKS=[['🌃 نيون',{th:'purple',c:{bg:'video',liquid:true,clock:'neon',shape:'round',anim:'spring',accent:'',pop:'',part:true,blobs:true}}],['🌊 هادي',{th:'blue',c:{bg:'ocean',liquid:true,clock:'grad',shape:'soft',anim:'fade',accent:'',pop:'',part:false,blobs:true}}],['🌅 غروب',{th:'pink',c:{bg:'sunset',liquid:true,clock:'solid',shape:'round',anim:'slide',accent:'',pop:'',part:false,blobs:false}}],['⬛ AMOLED',{th:'green',c:{bg:'amoled',liquid:false,clock:'outline',shape:'square',anim:'zoom',accent:'',pop:'',part:false,blobs:false}}]];
const cfgRedraw=()=>{const t=$('#cfg-tabs button.on');t&&t.click()};
const CFGTABS={
 look:['🎨 Look',()=>{const th=el('div','themes');Object.keys(THEMES).forEach(k=>{const b=el('button');b.style.background=`linear-gradient(135deg,${THEMES[k][0]},${THEMES[k][1]})`;b.setAttribute('aria-label',k);b.onclick=()=>{setTheme(k);CFG.accent='';CFG.pop='';saveCfg();applyCfg();toast('🎨 '+k)};th.append(b)});
  const ac=el('input');ac.type='color';ac.value=CFG.accent||pcol;ac.oninput=()=>cs('accent',ac.value);const pc=el('input');pc.type='color';pc.value=CFG.pop||'#c9f73a';pc.oninput=()=>cs('pop',pc.value);
  return[(()=>{const d=el('div','cbtns');const b=cbtn(window.__rst?T('Tap again to confirm'):'↺ '+T('Reset everything to default'),()=>{if(!window.__rst){window.__rst=1;setTimeout(()=>{window.__rst=0;try{cfgRedraw()}catch(e){}},3000);try{cfgRedraw()}catch(e){b.textContent=T('Tap again to confirm')}return}['kemo_cfg','kemo_saved_theme','cp','perf','motion','bench','kemo_drop','kemo_ls','kemo_snd_vol','kemo_pm_custom','kemo_gm_fast'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});set('perf','balanced');toast(T('Everything was reset'));setTimeout(()=>location.reload(),400)},'red');d.append(b);return d})(),grp('ستايلات جاهزة'),(()=>{const d=el('div','cbtns');LOOKS.forEach(([n,o])=>d.append(cbtn(n,()=>{Object.assign(CFG,o.c);saveCfg();applyCfg();setTheme(o.th);toast(n);cfgRedraw()})));return d})(),
  grp('الخلفية والحركة'),crow('الخلفية',null,sel([['video','فيديو'],['aurora','شفق'],['sunset','غروب'],['ocean','بحر'],['amoled','أسود']],CFG.bg,v=>cs('bg',v))),crow('نوع الانيميشن',null,sel([['spring','مرن'],['slide','انزلاق'],['zoom','زووم'],['fade','تلاشي']],CFG.anim,v=>{cs('anim',v);animIn($$('#cfg-body .cr'),60,0)})),crow('مدة الانيميشن','أقل = أسرع',rng('speed',.5,1.8,.1,x=>x.toFixed(1)+'×')),
  crow('شكل الساعة',null,sel([['grad','متدرج'],['neon','نيون'],['outline','مفرغ'],['solid','سادة']],CFG.clock,v=>cs('clock',v))),crow('شكل الزراير',null,sel([['round','دايري'],['soft','ناعم'],['square','مربع']],CFG.shape,v=>cs('shape',v))),crow('اسم شاشة البداية','يظهر المرة الجاية',inp(CFG.brand,'KEMO_OTAK',v=>cs('brand',v.trim()))),
  grp('Theme'),th,crow('Custom accent color',null,ac),crow('Highlight color','Lyrics, focus ring, accents',pc),
  grp('Glass'),crow('Liquid Glass','See-through shiny glass. Off = solid cards',swt('liquid')),crow('Blur strength',null,rng('blur',0,2,.1,PCT)),crow('Glass opacity',null,rng('gl',.3,2.2,.1,PCT)),crow('Corner roundness',null,rng('rad',4,40,1,x=>x+'px')),crow('Background dimming','Darker = easier to read',rng('dim',0,.9,.02,PCT)),
  grp('Text'),crow('Interface size','Smaller shows more on a phone',rng('ui',.75,1.3,.05,x=>x.toFixed(2)+'×')),crow('Font',null,sel([['def','Chakra Petch'],['cairo','Cairo (Arabic)'],['sys','System'],['mono','Mono']],CFG.font,v=>cs('font',v))),
  crow('Content width','Desktop only',rng('mw',600,1500,50,x=>x+'px'))]}],
 layout:['📐 Layout',()=>[grp('Show / hide'),
  ...[['clock','Clock'],['greet','Greeting'],['wx','Weather'],['chips','Search engine chips'],['ql','Quick links'],['player','Music player'],['lyrics','Lyrics card'],['focus','Focus timer'],['hud','Status bar']].map(([k,l])=>crow(l,null,swt('hide.'+k,true))),
  grp('Spacing'),crow('24-hour clock',null,swt('h24')),crow('Seconds ticks under clock',null,swt('ticks')),crow('Density',null,sel([['compact','Compact'],['normal','Normal'],['roomy','Roomy']],CFG.dens,v=>cs('dens',v))),
  grp('Behavior'),crow('Sticky top bar',null,swt('sticky')),crow('Phone: one-screen tabs','Off = one long scrolling page',swt('tabs',false,()=>setTab(tab))),crow('Dock labels','Text under the phone dock icons',swt('dlabels'))]],
 fx:['✨ Effects',()=>[grp('Visuals'),crow('Liquid Glass','On / off',swt('liquid')),crow('Video background',null,swt('vid')),crow('Particles',null,swt('part')),crow('Floating blobs',null,swt('blobs')),crow('Card tilt on hover',null,swt('tilt')),crow('Beat pulse on avatar',null,swt('beat')),crow('Intro loader','Applies on next visit',swt('loader')),crow('Touch pop effect','Pointer Studio burst on tap',swt('tapfx')),crow('Haptics','Tiny vibration on tap',swt('hap')),
  grp('Tools'),(()=>{const d=el('div','cbtns');[['🖱️ Pointer Studio','#psb'],['⚡ Performance Lab','#pfb'],['✨ Animations on/off','#mot'],['🔊 UI sounds','#snd'],['🎞️ Switch BG','#toggle-bg-btn']].forEach(([t,id])=>d.append(cbtn(t,viaTool(id))));d.append(cbtn('⬆️ Upload BG',()=>$('#bg-upload').click()),cbtn('📜 Lyrics on/off',()=>$('#toggle-lyrics-btn').click()));return d})()]],
 search:['🔍 Search',()=>{const eo=Object.keys(ENG).map(k=>[k,ENG[k].n]);return[grp('Search'),crow('Default engine',null,sel(eo,eng,v=>{eng=v;set('kemo_eng',v);engUI()})),crow('Custom engine URL','Use %s for the query, e.g. https://search.brave.com/search?q=%s',inp(CFG.cust,'https://…?q=%s',v=>{cs('cust',v.trim());custEng();if(CFG.cust&&!ENG.c)toast('URL must be https and contain %s')})),crow('Open results in a new tab',null,swt('newtab')),crow('Google suggestions',null,swt('sugg')),crow('Rotating hints',null,swt('hint')),
  crow('Voice search language',null,sel([['en-US','English'],['ar-EG','العربية']],vlang,v=>{vlang=v;set('kemo_vl',v);$('#vl').textContent=v.startsWith('ar')?'AR':'EN'})),
  (()=>{const d=el('div','cbtns');d.append(cbtn('🔗 Edit quick links',()=>{closeM('cfg-modal');lkList();openM('links-modal')}));return d})(),
  el('p','cnote','Shortcuts: !yt  !gh  !img  !wiki  !maps  !ddg  !b  !g  followed by your query.')]}],
 player:['🎵 Player',()=>[grp('Lyrics'),crow('Line sync','Highlights the current line',swt('sync',false,()=>renderLyrics())),crow('Word highlight',null,swt('words')),crow('Alignment',null,sel([['center','Center'],['start','Start']],CFG.lalign,v=>cs('lalign',v))),
  grp('Player'),crow('Visualizer',null,swt('vis')),crow('Resume last track',null,swt('resume')),
  (()=>{const d=el('div','cbtns');d.append(cbtn('↺ Reset all lyric sync edits',()=>{set('kemo_sync','{}');renderLyrics();toast('Sync edits cleared')}));return d})(),
  el('p','cnote','Tap-sync lives in Admin → Studio. Type sys.admin.kemo in search to unlock it.')]],
 focus:['🎯 Focus',()=>[grp('Timer (minutes)'),crow('Focus',null,inp(CFG.pm.focus,'25',v=>cs('pm.focus',Math.max(1,Math.min(180,+v||25))),'number')),crow('Short break',null,inp(CFG.pm.short,'5',v=>cs('pm.short',Math.max(1,Math.min(180,+v||5))),'number')),crow('Long break',null,inp(CFG.pm.long,'15',v=>cs('pm.long',Math.max(1,Math.min(180,+v||15))),'number')),crow('Auto-start next session',null,swt('pm.auto'))]],
 ai:['🤖 AI',()=>{const ta=el('textarea');ta.rows=3;ta.value=CFG.ai.sys;ta.onchange=()=>cs('ai.sys',ta.value.trim()||CFG_DEF.ai.sys);
  return[grp('Assistant'),crow('System prompt',null,ta,true),crow('Memory','Past messages sent each time',rng('ai.mem',2,30,2)),crow('Creativity','Temperature',rng('ai.temp',0,1,.1)),crow('AI can change the site','Looks and settings, on this device only',swt('ai.ctl')),crow('Apply AI changes without asking',null,swt('ai.auto')),
  (()=>{const d=el('div','cbtns');d.append(cbtn('🔑 Forget saved API keys',()=>{['gemini','deepseek','kimi'].forEach(p=>{try{localStorage.removeItem('kemo_key_'+p)}catch(e){}});aiUI();toast('API keys removed from this browser')}),cbtn('🗑 Clear chat',()=>$('#ai-clear').click()));return d})(),
  el('p','cnote','Keys are saved only in this browser. Anyone using this browser profile could read them, so never use a shared computer.')]}],
 app:['📱 App',()=>{const L=[];
  if(window.KemoApp){let v='';try{v=KemoApp.version()}catch(e){}L.push(grp('Vibe Arena app'),el('p','cnote','Installed version '+v+'. When a new version is published, this downloads and installs it for you.'),cbtn('🔄 Check for updates',()=>{let be='';try{KemoApp.checkUpdate();return}catch(e){be=String(e&&e.message||e).slice(0,60)}fetch('app-version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{const cur=parseFloat(String(v).replace(/[^0-9.]/g,''))||0,nw=parseFloat(j.name)||0;if(nw>cur||!cur){toast('New version '+j.name+': downloading…');location.href=(j.url||'kemo.apk')+'?v='+j.code}else toast('You are up to date ✓ ('+v+')'+(be?' · '+be:''))}).catch(()=>toast('Could not check (no internet?)'))}))}
  else L.push(grp('Android app'),el('p','cnote','Install Vibe Arena as a real Android app with a built-in ad blocker. Updates come from inside the app (Settings → App → Check for updates).'),cbtn('⬇️ Download APK',()=>{location.href='kemo.apk'}),el('p','cnote','After downloading, open the file and allow installing from your browser if Android asks.'));
  return L}],
 data:['💾 Data',()=>{const keys=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(((k.startsWith('kemo_')&&!k.startsWith('kemo_key_')&&k!=='kemo_yt_key'&&k!=='kemo_admin_vault'&&k!=='kemo_is_admin'))||['cp','perf','motion','bench'].includes(k))o[k]=localStorage.getItem(k)}return o};
  const ta=el('textarea');ta.rows=4;ta.placeholder='Paste exported settings here…';let rt=0;
  const reset=cbtn('⚠️ Reset everything',()=>{if(!rt){rt=1;reset.textContent='Tap again to confirm';setTimeout(()=>{rt=0;reset.textContent='⚠️ Reset everything'},3000);return}Object.keys(keys()).forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});location.reload()},'sm red');
  const d1=el('div','cbtns');d1.append(cbtn('📋 Copy settings',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(keys()));toast('📋 Settings copied')}catch(e){toast('Copy blocked, use Download')}}),cbtn('⬇️ Download file',()=>{const b=new Blob([JSON.stringify(keys(),null,1)],{type:'application/json'}),a=el('a');a.href=URL.createObjectURL(b);a.download='kemo-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}));
  const d2=el('div','cbtns');d2.append(cbtn('⬆️ Import',()=>{try{const o=JSON.parse(ta.value);if(!o||typeof o!=='object')throw 0;let n=0;for(const k in o){if(typeof o[k]==='string'&&((k.startsWith('kemo_')&&!k.startsWith('kemo_key_')&&k!=='kemo_yt_key'&&k!=='kemo_admin_vault'&&k!=='kemo_is_admin')||['cp','perf','motion','bench'].includes(k))){set(k,o[k]);n++}}toast('Imported '+n+' items');setTimeout(()=>location.reload(),600)}catch(e){toast('That is not valid settings JSON')}}),reset);
  const d3=el('div','cbtns');const pb=cbtn('🌍 Publish my look to all devices',async()=>{pb.disabled=true;const t0=pb.textContent;pb.textContent='⏳ Publishing…';try{await publishCfg();toast('🌍 Published. Other devices update in about a minute.');confetti()}catch(e){toast('⚠️ '+(e.message||e))}pb.disabled=false;pb.textContent=t0});
  d3.append(pb,cbtn('⬇️ site-config.json',()=>{const b=new Blob([JSON.stringify(ownCfg(),null,1)],{type:'application/json'}),a=el('a');a.href=URL.createObjectURL(b);a.download='site-config.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}),cbtn('🧹 Remove published',async()=>{try{await publishCfg({});toast('Published settings removed')}catch(e){toast('⚠️ '+(e.message||e))}},'sm red'));
  const two=(label,fn,cls)=>{let c=0;const b=cbtn(label,()=>{if(!c){c=1;b.textContent='Tap again to confirm';setTimeout(()=>{c=0;b.textContent=label},3500);return}fn()},cls||'sm red');return b};
  const fixLy=two('🎯 Reset lyrics & sync data',()=>{['kemo_sync','kemo_custom_lyrics','kemo_titles','kemo_pubc','kemo_autotried'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});toast('Lyrics data cleared, reloading…');setTimeout(()=>location.reload(),700)});
  const fixApp=two('🔄 Refresh app files',async()=>{try{for(const k of await caches.keys())if(k!=='kemo-songs')await caches.delete(k);const r=await navigator.serviceWorker.getRegistrations();for(const x of r)await x.unregister()}catch(e){}toast('Refreshing…');setTimeout(()=>location.reload(),500)});
  const d4=el('div','cbtns');d4.append(fixLy,fixApp);
  return[grp('Fix problems'),el('p','cnote','Lyrics out of sync or the site acting old? The first button deletes lyrics edits and sync saved on this device, so the published sync loads again. The second re-downloads the app files (offline songs are kept).'),d4,grp('Backup'),el('p','cnote','Includes theme, layout, links, favorites, lyrics edits and sync. API keys and the vault are never exported.'),d1,ta,d2,grp('Share with all devices'),el('p','cnote','Makes your current look and settings the default on every device that has not customized it (AI keys and chat are never included). Uses the GitHub token from Admin → Studio.'),d3]}]
};
let cfgTab='look';
function openCfg(){buildTabs();showCfg(cfgTab);openM('cfg-modal')}
function buildTabs(){const t=$('#cfg-tabs');t.textContent='';Object.keys(CFGTABS).forEach(k=>{const b=el('button',k===cfgTab?'on':'',CFGTABS[k][0]);b.onclick=()=>{cfgTab=k;$$('#cfg-tabs button').forEach(x=>x.classList.toggle('on',x===b));showCfg(k)};t.append(b)})}
function showCfg(k){const b=$('#cfg-body');b.textContent='';CFGTABS[k][1]().forEach(n=>b.append(n));b.scrollTop=0}
$('#cfgb').onclick=openCfg;
custEng();applyCfg();setTab('home');

