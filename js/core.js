/* ============ 0. CORE HELPERS ============ */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const LS=(k,d)=>{try{const v=get(k);return v===null?d:(JSON.parse(v)??d)}catch(e){return d}};
const rnd=n=>Math.random()*n,pk=a=>a[rnd(a.length)|0],BASE_TITLE=document.title;
const SYS=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const mo=get('motion'),RM=mo==='on'?false:mo==='off'?true:SYS&&get('kemo_is_admin')!=='true';
if(RM)root.classList.add('rm');
const PF={n:80,half:0,tr:40,v:1};let stealth=false,lastEsc=0;
const PH=matchMedia('(max-width:760px)').matches;
const CFG_DEF={ui:PH?.9:1,font:'def',blur:1,gl:1,rad:22,dim:.58,mw:1100,dens:'normal',accent:'',pop:'',
 liquid:true,bg:'video',anim:'spring',speed:1,clock:'grad',shape:'round',brand:'',vid:true,part:true,blobs:true,tilt:true,beat:true,loader:true,tapfx:false,hap:true,
 hide:{clock:false,greet:false,wx:false,chips:false,ql:false,player:false,lyrics:false,focus:false,hud:false},
 sticky:true,tabs:true,dlabels:true,newtab:false,sugg:true,cust:'',hint:true,
 sync:true,words:true,lalign:'start',vis:true,resume:true,
 h24:false,ticks:false,pm:{focus:25,short:5,long:15,auto:false},
 ai:{sys:"You are an AI assistant in Kemo_otak's command center. Keep answers short.",mem:10,temp:.7,ctl:true,auto:false}};
const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
const mg=(d,s)=>{const o={};for(const k in d)o[k]=isO(d[k])?mg(d[k],isO(s)?s[k]:undefined):d[k];if(isO(s))for(const k in s)if(!isO(d[k]))o[k]=s[k];return o};
let PUB={lyrics:{},sync:{},titles:{},artists:[],tracks:[],pics:{}};
const diff=(a,b)=>{const o={};for(const k in a){if(a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])){const d=diff(a[k],(b&&b[k])||{});if(Object.keys(d).length)o[k]=d}else if(JSON.stringify(a[k])!==JSON.stringify(b?b[k]:undefined))o[k]=a[k]}return o};
let PUBCFG=LS('kemo_pubcfg',{});if(!PUBCFG||typeof PUBCFG!=='object')PUBCFG={};
const cfgBase=()=>mg(CFG_DEF,PUBCFG);
let CFG=mg(cfgBase(),LS('kemo_cfg',{}));
const saveCfg=()=>set('kemo_cfg',JSON.stringify(diff(CFG,cfgBase())));
const dayKey=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);

function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('#toasts').append(d);requestAnimationFrame(()=>d.classList.add('in'));setTimeout(()=>{d.classList.remove('in');setTimeout(()=>d.remove(),450)},2800)}
function confetti(){if(RM)return;for(let i=0;i<50;i++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${rnd(98)}%;background:hsl(${rnd(360)} 90% 60%);animation-delay:${rnd(.4)}s`;document.body.append(c);setTimeout(()=>c.remove(),2500)}}
let snd=false,ac0;
function beep(f=520,force){if(!snd&&!force)return;try{ac0??=new AudioContext();const o=ac0.createOscillator(),g=ac0.createGain();o.frequency.value=f;g.gain.setValueAtTime(.08,ac0.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac0.currentTime+.12);o.connect(g).connect(ac0.destination);o.start();o.stop(ac0.currentTime+.13)}catch(e){}}
function speak(text){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const m=new SpeechSynthesisUtterance(text);m.lang='en-US';m.pitch=.75;m.rate=1;speechSynthesis.speak(m)}
$('#snd').onclick=()=>{snd=!snd;$('#snd').textContent=snd?'🔊':'🔇';beep()};

/* modal stack */
const stack=[],closers={};
function openM(id){const m=document.getElementById(id);m.hidden=false;if(!stack.includes(id))stack.push(id);requestAnimationFrame(()=>m.classList.add('in'))}
function closeM(id){const m=document.getElementById(id);if(!m||m.hidden)return;m.classList.remove('in');const i=stack.indexOf(id);if(i>=0)stack.splice(i,1);closers[id]&&closers[id]();setTimeout(()=>{if(!m.classList.contains('in'))m.hidden=true},320)}
document.addEventListener('click',e=>{const c=e.target.closest('[data-close]');if(c)closeM(c.dataset.close)});
$$('.modal').forEach(m=>m.addEventListener('pointerdown',e=>{if(e.target===m){m.dataset.cancel?$(m.dataset.cancel).click():closeM(m.id)}}));
function ask(title,def=''){return new Promise(res=>{$('#ask-title').textContent=title;const i=$('#ask-in');i.value=def;openM('ask-modal');setTimeout(()=>{i.focus();i.select()},250);const done=v=>{$('#ask-ok').onclick=$('#ask-no').onclick=i.onkeydown=null;closeM('ask-modal');res(v)};$('#ask-ok').onclick=()=>done(i.value);$('#ask-no').onclick=()=>done(null);i.onkeydown=e=>{if(e.key==='Enter')done(i.value);if(e.key==='Escape'){e.stopPropagation();done(null)}}})}

/* ripple + sound on buttons */
addEventListener('pointerdown',e=>{const b=e.target.closest('button,.btn');if(!b)return;if(CFG.hap&&e.pointerType==='touch'&&navigator.vibrate)try{navigator.vibrate(8)}catch(_){}if(RM)return;beep();const r=b.getBoundingClientRect(),i=document.createElement('span');i.className='rip';i.style.left=e.clientX-r.x+'px';i.style.top=e.clientY-r.y+'px';b.append(i);setTimeout(()=>i.remove(),600)});

/* ============ 1. THEMES ============ */
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const THEMES={purple:['#8d76ff','#5b3df5','#c9f73a'],blue:['#00e5ff','#0055ff','#ffffff'],red:['#ff3d5a','#990026','#ffd6a0'],green:['#00ff41','#008f11','#e8ffb0'],gold:['#ffd700','#b8860b','#fff3b0'],pink:['#ff5c9d','#c2185b','#c9f73a']};
function applyTheme(a,a2,pop){const s=root.style;s.setProperty('--a',a);s.setProperty('--a2',a2);s.setProperty('--pop',pop);s.setProperty('--glow',rgba(a,.55));s.setProperty('--dim',rgba(a,.18));pcol=a}
let pcol='#8d76ff';
function setTheme(name){const t=THEMES[name];if(!t)return;applyTheme(...t);set('kemo_saved_theme',JSON.stringify({name}))}
(()=>{const s=LS('kemo_saved_theme',null);if(!s)return;if(s.name&&THEMES[s.name])applyTheme(...THEMES[s.name]);else if(s.primary)applyTheme(s.primary,s.secondary||s.primary,'#c9f73a')})();
($('#theme-grid')||{}).onclick=e=>{const b=e.target.closest('[data-theme]');if(b){setTheme(b.dataset.theme);toast('🎨 '+b.textContent.trim())}};

/* ============ 2. LETTERS, LOADER, REVEAL, TILT ============ */
function split(el){if(el.dataset.s)return;el.dataset.s=1;el.setAttribute('aria-label',el.textContent);let i=0;const t=el.textContent;el.textContent='';[...t].forEach(c=>{const s=document.createElement('span');s.className='ch';s.setAttribute('aria-hidden','true');s.textContent=c;s.style.setProperty('--i',i++);el.append(s)})}
if(CFG.brand)$('#ldb').textContent=String(CFG.brand).slice(0,16);split($('#brand'));split($('#ldb'));
addEventListener('pointerover',e=>{const c=e.target.closest?.('.ch');if(!c||c.classList.contains('hit')||RM)return;c.style.setProperty('--r',(rnd(40)-20)+'deg');c.classList.add('hit');c.addEventListener('animationend',()=>c.classList.remove('hit'),{once:true})});
setTimeout(()=>root.classList.remove('boot'),3500);const back=Date.now()-(+get('kemo_launched')||0)<30*60*1000;set('kemo_launched','');if(!CFG.loader||RM||back){$('#ld').remove();root.classList.remove('boot')}else{const t0=Date.now();let gone=false;const go=()=>{if(gone)return;gone=true;setTimeout(()=>{$('#ld').classList.add('out');setTimeout(()=>$('#ld').remove(),1000)},Math.max(0,1200-(Date.now()-t0)))};window.bootDone=go;setTimeout(go,3200)}
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');rio.unobserve(e.target)}}),{threshold:.1});
$$('.rv').forEach((e,i)=>{e.style.transitionDelay=i*.1+'s,'+i*.1+'s,'+i*.1+'s,0s';rio.observe(e)});
if(FINE&&!RM)$$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{if(!CFG.tilt||e.target.closest('input,canvas,#x-list,#lyrics-text'))return;const r=c.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;c.style.setProperty('--ry',(x-.5)*7+'deg');c.style.setProperty('--rx',(.5-y)*7+'deg');c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')});c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')})});
$('#mot').textContent=RM?'💤':'✨';
$('#mot').onclick=()=>{set('motion',RM?'on':'off');location.reload()};

/* ============ 3. CLOCK, WEATHER, STREAK ============ */
let _c='',_d='';window.tickReset=()=>{_c='';_d='';try{tick()}catch(e){}};
const TK=(()=>{const w=$('#ticks');for(let i=0;i<60;i++)w.append(document.createElement('i'));return w.children})();let _sl=-1;
function tick(){const d=new Date(),h=d.getHours(),m=String(d.getMinutes()).padStart(2,'0'),s=d.getSeconds();if(s<_sl)for(let i=0;i<60;i++)TK[i].classList.remove('on');TK[s].classList.add('on');if(_sl<0)for(let i=0;i<s;i++)TK[i].classList.add('on');_sl=s;
 const c=CFG.h24?String(h).padStart(2,'0')+':'+m:((h%12)||12)+':'+m,ap=CFG.h24?'':(h<12?'AM':'PM');if(c+ap!==_c){_c=c+ap;$('#ck-t').textContent=c;$('#ck-ap').textContent=ap;const dd=d.toLocaleDateString(window.LANG&&LANG()==='ar'?'ar-EG':undefined,{weekday:'long',month:'long',day:'numeric'});if(dd!==_d){_d=dd;$('#date').textContent=dd}$('#greet').textContent=h<5?'Still up, Kemo?':h<12?'Good morning, Kemo':h<18?'Good afternoon, Kemo':'Good evening, Kemo'}}
tick();setInterval(tick,1000);
const WX=c=>c===0?'☀️':c<=2?'🌤️':c===3?'☁️':c<=48?'🌫️':c<=57?'🌦️':c<=67?'🌧️':c<=77?'❄️':c<=82?'🌧️':'⛈️';
async function weather(){const c=LS('kemo_wx',null),show=o=>$('#wx').textContent=`${WX(o.c)} ${o.T}°C Cairo`;if(c&&Date.now()-c.t<18e5){show(c);return}try{const j=await(await fetch('https://api.open-meteo.com/v1/forecast?latitude=30.04&longitude=31.24&current=temperature_2m,weather_code')).json(),o={t:Date.now(),T:Math.round(j.current.temperature_2m),c:j.current.weather_code};set('kemo_wx',JSON.stringify(o));show(o)}catch(e){$('#wx').textContent='Cairo'}}
weather();
let streak=parseInt(get('kemo_streak_count')||'1')||1;
(()=>{const t=dayKey(new Date()),last=get('kemo_streak_last');if(last!==t){const y=dayKey(new Date(Date.now()-864e5));if(last===y)streak++;else if(last)streak=1;set('kemo_streak_count',streak);set('kemo_streak_last',t)}})();
const streakUI=()=>{const b=$('#streak-badge');b.textContent='🔥 '+streak;const l=document.createElement('span');l.className='lb';l.textContent=' '+(streak===1?'DAY':'DAYS');b.append(l)};streakUI();
$('#streak-btn').onclick=async()=>{const v=await ask('🔥 Enter new Streak Days:',streak);if(v!==null&&v.trim()!==''&&!isNaN(v)){streak=Math.max(0,parseInt(v));set('kemo_streak_count',streak);set('kemo_streak_last',dayKey(new Date()));streakUI();toast('🔥 Streak set to '+streak)}};

/* ============ 4. SEARCH ============ */
const input=$('#search-input'),acl=$('#autocomplete-list'),form=$('#kemo-search');
const ENG={g:{n:'Google',i:'G',u:'https://www.google.com/search?q='},d:{n:'DuckDuckGo',i:'🦆',u:'https://duckduckgo.com/?q='},b:{n:'Bing',i:'B',u:'https://www.bing.com/search?q='},y:{n:'YouTube',i:'▶',u:'https://www.youtube.com/results?search_query='}};
const BANG={'!g':ENG.g,'!ddg':ENG.d,'!b':ENG.b,'!yt':ENG.y,'!gh':{u:'https://github.com/search?q='},'!img':{u:'https://www.google.com/search?tbm=isch&q='},'!maps':{u:'https://www.google.com/maps/search/'},'!wiki':{u:'https://en.wikipedia.org/w/index.php?search='}};
let eng=get('kemo_eng');if(!ENG[eng])eng='g';
function engUI(){$('#eng-btn').textContent=ENG[eng].i;$('#engines').innerHTML='';Object.keys(ENG).forEach(k=>{const b=document.createElement('button');b.className='sm'+(k===eng?' on':'');b.textContent=ENG[k].n;b.onclick=()=>{eng=k;set('kemo_eng',k);engUI();input.focus()};$('#engines').append(b)})}
engUI();$('#eng-btn').onclick=()=>{const ks=Object.keys(ENG);eng=ks[(ks.indexOf(eng)+1)%ks.length];set('kemo_eng',eng);engUI();toast('Search: '+ENG[eng].n)};
const kemoSuggestions=['best game ever','red dead redemption 2'];
let deb,acIdx=-1;
input.addEventListener('input',()=>{const val=input.value.trim().toLowerCase();acl.innerHTML='';acIdx=-1;if(!val){acl.hidden=true;return}clearTimeout(deb);deb=setTimeout(()=>{if(!CFG.sugg)return;$('#google-autocomplete-script')?.remove();const s=document.createElement('script');s.id='google-autocomplete-script';s.src=`https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(val)}&callback=handleGoogleSuggestions`;document.body.append(s)},250)});
window.handleGoogleSuggestions=function(data){const val=input.value.toLowerCase().trim(),list=[...new Set([...kemoSuggestions.filter(x=>x.includes(val)),...(data[1]||[])])].slice(0,8);acl.innerHTML='';acIdx=-1;if(!list.length||!val){acl.hidden=true;return}list.forEach(item=>{const d=document.createElement('div'),i=item.toLowerCase().indexOf(val);if(i>=0){d.append(item.slice(0,i));const b=document.createElement('b');b.textContent=item.slice(i,i+val.length);d.append(b,item.slice(i+val.length))}else d.textContent=item;d.onclick=()=>{input.value=item;acl.hidden=true;go(item)};acl.append(d)});acl.hidden=false};
input.addEventListener('keydown',e=>{const items=[...acl.children];if(acl.hidden||!items.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();acIdx=(acIdx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((d,i)=>d.classList.toggle('act',i===acIdx));input.value=items[acIdx].textContent}});
document.addEventListener('click',e=>{if(!e.target.closest('.sw'))acl.hidden=true});
const RDR=/(best.*game|game.*best)|red dead|\brdr2?\b/i;
function nav(u){if(CFG.newtab){const w=window.open(u,'_blank','noopener');if(w)return}location.href=u}
function go(raw){let q=raw.trim();if(!q)return;const l=q.toLowerCase();
 if(l==='sys.admin.kemo'||l==='kemo.admin'){set('kemo_is_admin','true');$('#admin-panel-btn').hidden=false;openM('admin-modal');toast('👑 Admin unlocked');input.value='';acl.hidden=true;return}
 if(l==='play.dino'){input.value='';startDino();return}
 if(RDR.test(l)){toast('Red Dead Redemption 2, like Kemo_otak knows!');confetti();input.value='';acl.hidden=true;return}
 let base=ENG[eng].u,tpl=ENG[eng].t;const m=q.match(/^(!\w+)\s+(.+)$/);if(m&&BANG[m[1].toLowerCase()]){base=BANG[m[1].toLowerCase()].u;tpl=null;q=m[2]}
 else if(/^https?:\/\/\S+$/i.test(q)){nav(q);return}
 else if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q)&&!/\s/.test(q)){nav('https://'+q);return}
 nav(tpl?tpl.replace('%s',encodeURIComponent(q)):base+encodeURIComponent(q))}
form.addEventListener('submit',e=>{e.preventDefault();go(input.value)});
/* voice search */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let vlang=get('kemo_vl')||'en-US';
$('#vl').textContent=vlang.startsWith('ar')?'AR':'EN';
$('#vl').onclick=()=>{vlang=vlang.startsWith('ar')?'en-US':'ar-EG';set('kemo_vl',vlang);$('#vl').textContent=vlang.startsWith('ar')?'AR':'EN'};
if(!SR){$('#mic').hidden=true;$('#vl').hidden=true}else $('#mic').onclick=()=>{const r=new SR();r.lang=vlang;r.interimResults=true;$('#mic').classList.add('rec');r.onresult=e=>{input.value=[...e.results].map(x=>x[0].transcript).join('');if(e.results[e.results.length-1].isFinal)go(input.value)};r.onend=()=>$('#mic').classList.remove('rec');r.onerror=()=>{$('#mic').classList.remove('rec');toast('Mic blocked or unavailable')};try{r.start()}catch(e){}};
/* quick links */
const DEFL=[{n:'YouTube',i:'▶',u:'https://www.youtube.com'},{n:'Claude',i:'✦',u:'https://claude.ai'},{n:'Messenger',i:'💬',u:'https://www.messenger.com/'},{n:'GitHub',i:'💻',u:'https://github.com/Kemotl'}];
let links=LS('kemo_links',DEFL);
if(!get('kemo_ql_claude')){links=links.map(l=>/gemini\.google\.com/.test(l.u)?{n:'Claude',i:'✦',u:'https://claude.ai'}:l);set('kemo_links',JSON.stringify(links));set('kemo_ql_claude','1')}
if(!get('kemo_ql_v2')){links=links.map(l=>l.i==='🟠'?{...l,i:'✦'}:l);set('kemo_links',JSON.stringify(links));set('kemo_ql_v2','1')}
const okUrl=u=>{try{return /^https?:$/.test(new URL(u).protocol)}catch(e){return false}};
const QI={youtube:['#e5383b','<path d="M9.4 7.2v9.6l7.8-4.8z"/>'],claude:['#d9774f','<path d="M12 4v16M4.6 8l14.8 8M4.6 16l14.8-8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'],messenger:['#4f7cff','<path d="M12 4.5c-4.4 0-7.5 3-7.5 6.9 0 2.1 1 3.9 2.6 5.1V20l2.7-1.5c.7.2 1.4.3 2.2.3 4.4 0 7.5-3 7.5-6.9S16.4 4.5 12 4.5z"/>'],github:['#2d333b','<path d="M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>']};
function qTint(l){let h;try{h=new URL(l.u).hostname}catch(e){h=''}const k=h.includes('youtube')?'youtube':/claude\.ai/.test(h)?'claude':/messenger|facebook/.test(h)?'messenger':h.includes('github')?'github':'';if(k)return{k,c:[QI[k][0],QI[k][0],QI[k][1]]};let n=0;for(const ch of l.n)n=(n*31+ch.charCodeAt(0))%360;const c=`hsl(${n} 55% 52%)`;return{k:'',c:[c,c]}}
function linksUI(){const q=$('#ql');q.innerHTML='';links.filter(l=>okUrl(l.u)).forEach(l=>{const a=document.createElement('a');a.className='glass tilt';a.style.setProperty('--k',q.children.length);a.href=l.u;const t=qTint(l);a.style.setProperty('--t1',t.c[0]);a.style.setProperty('--t2',t.c[1]);const s=document.createElement('span');s.className='bd';if(t.k)s.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="#fff" aria-hidden="true">'+t.c[2]+'</svg>';else s.textContent=l.i||'🔗';const em=document.createElement('em');em.textContent=l.n;a.append(s,em);q.append(a)});const add=document.createElement('button');add.className='add glass';add.style.setProperty('--k',q.children.length);add.setAttribute('aria-label','Edit quick links');add.innerHTML='<span class="bd plus">＋</span><em>Edit</em>';add.onclick=()=>{lkList();openM('links-modal')};q.append(add)}
function lkList(){const L=$('#lk-list');L.innerHTML='';links.forEach((l,i)=>{const d=document.createElement('div');d.className='lk';const t=document.createElement('span');t.textContent=`${l.i||'🔗'} ${l.n}`;const x=document.createElement('button');x.className='x sm';x.textContent='✕';x.onclick=()=>{links.splice(i,1);saveLinks();lkList()};d.append(t,x);L.append(d)})}
function saveLinks(){set('kemo_links',JSON.stringify(links));linksUI()}
$('#lk-add').onclick=()=>{let u=$('#lk-url').value.trim();if(u&&!/^https?:\/\//i.test(u))u='https://'+u;const n=$('#lk-name').value.trim();if(!n||!okUrl(u)){toast('Enter a name and a valid URL');return}links.push({n,i:$('#lk-icon').value.trim()||'🔗',u});saveLinks();lkList();['#lk-name','#lk-icon','#lk-url'].forEach(s=>$(s).value='')};
$('#lk-reset').onclick=()=>{links=[...DEFL];saveLinks();lkList()};
linksUI();

