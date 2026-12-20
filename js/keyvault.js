/* Puzzle key vault: API key encrypted (PBKDF2 + AES-GCM) with your own puzzle answers; ciphertext lives in keyvault.json. The key itself never leaves your browser. */
(()=>{const ke=$('#ai-key');if(!ke||!window.crypto||!crypto.subtle)return;
const enc=new TextEncoder(),dec=new TextDecoder(),IT=600000;
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const norm=a=>String(a||'').trim().toLowerCase().replace(/\s+/g,' ');
async function dk(ans,salt,it){const m=await crypto.subtle.importKey('raw',enc.encode(ans.map(norm).join('\u0001')),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const repo=()=>(get('kemo_gh_repo')||'Kemotl/search-tab').trim();
async function lock(){const key=ke.value.trim();if(!key){toast('Paste the API key first');return}
 const n=+(await ask('How many puzzle questions? (3-5)','3'));if(!(n>=2&&n<=6)){toast('Cancelled');return}
 const qs=[],as=[];for(let i=1;i<=n;i++){const q=await ask('Puzzle '+i+' — question (only you know the answer)','');if(!q)return;const a=await ask('Puzzle '+i+' — answer','');if(!a)return;qs.push(q);as.push(a)}
 let tok=get('kemo_key_gh')||'';if(!tok){tok=(await ask('GitHub token (saved on this device only)','')||'').trim();if(!tok)return;set('kemo_key_gh',tok)}
 toast('Locking…');const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await dk(as,salt,IT),enc.encode(key));
 const H={Authorization:'Bearer '+tok,Accept:'application/vnd.github+json'},u=`https://api.github.com/repos/${repo()}/contents/keyvault.json`;
 let all={},sha;const g=await fetch(u+'?ref=main',{headers:H});if(g.ok){const j=await g.json();sha=j.sha;try{all=JSON.parse(dec.decode(unb(j.content.replace(/\n/g,''))))}catch(e){}}
 all[aiP]={q:qs,s:b64(salt),i:b64(iv),c:b64(ct),n:IT};
 const body={message:'Update key vault',content:btoa(unescape(encodeURIComponent(JSON.stringify(all)))),branch:'main'};if(sha)body.sha=sha;
 const r=await fetch(u,{method:'PUT',headers:{...H,'content-type':'application/json'},body:JSON.stringify(body)});
 toast(r.ok?'🔒 Key locked. Unlock it from any device with your answers':'Save failed ('+r.status+') — check the token')}
async function unlock(){let all;try{const r=await fetch('keyvault.json?t='+Date.now(),{cache:'no-store'});all=await r.json()}catch(e){toast('Could not reach the vault');return}
 const v=all&&all[aiP];if(!v){toast('No locked key for this provider yet');return}
 const as=[];for(let i=0;i<v.q.length;i++){const a=await ask('🧩 '+v.q[i],'');if(a==null||a==='')return;as.push(a)}
 try{toast('Unlocking…');const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb(v.i)},await dk(as,unb(v.s),v.n||IT),unb(v.c));const k=dec.decode(pt);set('kemo_key_'+aiP,k);ke.value=k;toast('🔓 Key unlocked');try{aiCheckKey()}catch(e){}}catch(e){toast('Wrong answers')}}
const w=document.createElement('div');w.style.cssText='display:flex;gap:8px;margin-top:6px;flex-wrap:wrap';
const mk=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='sm';b.textContent=t;b.onclick=()=>f().catch(e=>toast('Error: '+(e&&e.message||e)));w.append(b)};
mk('🧩 Unlock key',unlock);mk('🔒 Lock key',lock);ke.insertAdjacentElement('afterend',w)})();
