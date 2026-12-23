// 共用引擎：語音、對話、拼句、錄音、手寫。需要先定義 L（台詞）、WHO（角色）、KANA（片假名讀音）、LEARN、SAVE、CLIPS。
const $=s=>document.querySelector(s), stage=$('#stage'), panel=$('#panel');
const show=(s,on=true)=>document.querySelectorAll(s).forEach(e=>e.toggleAttribute('hidden',!on));
const jpOf=id=>L[id][1].map(w=>w[0]).join('');
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(S))}catch{}};

// ---- 聲音 ----
const AU={}; let cur=null, ac=null, rainG=null;
const audio=n=>AU[n]??=Object.assign(new Audio(CLIPS[n]),{preload:'auto'});
const speaker=k=>WHO[k]?.el?.()||null;
function hush(){if(cur){cur.pause();cur.fin?.();cur=null}}
// 新關卡的語音分開放，用到才載入
const loadA={};const bundle=id=>{const n=/^e(\d+)_/.exec(id)?.[1];if(!n||CLIPS[id])return null;return loadA[n]??=new Promise(ok=>{const s=document.createElement('script');s.src=`../ep/${n.padStart(3,'0')}a.js?v=${(window.EPV||{})[n]||1}`;s.onload=s.onerror=ok;document.body.append(s)})};
function play(id,rate=1){hush();const b=bundle(id);if(b&&!CLIPS[id]&&!b.done)return b.then(()=>{b.done=1;return play(id,rate)});const a=audio(id),m=speaker(L[id]?.[0]);a.currentTime=0;a.playbackRate=rate;a.preservesPitch=true;cur=a;
 return new Promise(r=>{let done=0;const t=setTimeout(()=>a.fin?.(),7000);a.fin=()=>{if(done++)return;clearTimeout(t);m?.classList.remove('talk');r()};a.onended=()=>a.fin();a.onerror=()=>a.fin();m?.classList.add('talk');a.play().catch(()=>setTimeout(()=>a.fin(),900))})}
function ctx(){try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}return ac}
function tone(f,t=0,d=.4,type='sine',v=.12,to){const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d)}
const FX={door(){[659,523,784].forEach((f,i)=>tone(f,i*.22,.7,'triangle'))},off(){tone(300,0,.9,'sawtooth',.09,40)},on(){tone(120,0,.5,'triangle',.12,600)},pop(){tone(620,0,.12,'sine',.12,900)},star(){[988,1319,1568].forEach((f,i)=>tone(f,i*.08,.35,'sine',.07))}};
function rain(v){const c=ctx();if(!c)return;if(!rainG){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter();rainG=c.createGain();rainG.gain.value=0;s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=900;s.connect(f).connect(rainG).connect(c.destination);s.start()}rainG.gain.linearRampToValueAtTime(v,c.currentTime+.8)}

// ---- 片假名上面自動標平假名；學過的詞先藏起來，點一下才出現 ----
const KRE=new RegExp('('+Object.keys(KANA).join('|')+')');
// 漢字只在日文裡標讀音（中文說明裡的漢字不標）
const KJ=typeof KANJI==='undefined'?{}:KANJI, READ_OF={...KJ,...KANA};
const KJRE=new RegExp('('+[...Object.keys(KJ),...Object.keys(KANA)].sort((a,b)=>b.length-a.length).join('|')+')');
const isJa=n=>n.parentElement.closest('[lang]')?.lang==='ja', reOf=n=>isJa(n)?KJRE:KRE;
const dimmed=t=>S.known&&LEARN.includes(t)||(S.kj||[]).includes(t);
// 讀音跟字一樣（本來就是平假名）的不標
const real=t=>READ_OF[t]&&READ_OF[t]!==t;
const ruby=()=>{const w=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT),hit=[];while(w.nextNode()){const n=w.currentNode;if(n.data.split(reOf(n)).some(real)&&!n.parentElement.closest('ruby,.raw'))hit.push(n)}
 hit.forEach(n=>n.replaceWith(...n.data.split(reOf(n)).filter(Boolean).map(t=>{if(!real(t))return t;const e=mk('ruby',{lang:'ja'}),rt=mk('rt',{textContent:READ_OF[t]});if(dimmed(t))e.className='dim';e.append(t,rt);return e})))};
new MutationObserver(ruby).observe(panel,{childList:true,subtree:true,characterData:true});
panel.addEventListener('click',e=>{const r=e.target.closest('ruby.dim');if(r)r.classList.toggle('open')},true);

// ---- 流程控制：換章節時，舊的流程就停在原地 ----
let run=0; const never=new Promise(()=>{});
const guard=(r,p)=>p.then(v=>r===run?v:never);
const mk=(tag,p={},...kids)=>{const e=Object.assign(document.createElement(tag),p);e.append(...kids);return e};
const ja=(tag,p,...k)=>{const e=mk(tag,p,...k);e.lang='ja';return e};
const clear=()=>{panel.replaceChildren();panel.scrollTop=0};
const click=(b)=>new Promise(r=>b.addEventListener('click',()=>r(b),{once:true}));
const next=(t='繼續')=>{const r=run,b=mk('button',{className:'go',textContent:t,id:'next'});panel.append(b);b.focus({preventScroll:true});return guard(r,click(b))};
const wait=ms=>guard(run,new Promise(r=>setTimeout(r,ms)));
const text=t=>{const p=mk('p',{textContent:t});panel.append(p);return p};

// 連點兩下（0.45 秒內）才算 two；第一下照常執行 one
const tap2=(b,one,two)=>{let t=0;b.style.touchAction='manipulation';b.onclick=e=>{e.stopPropagation();const n=Date.now();if(n-t<450){t=0;two()}else{t=n;one?.()}}};
function line(id,o={}){const [k,ws,zh]=L[id];
 panel.append(mk('div',{id:'who',className:k,textContent:o.who||WHO[k].name,lang:'ja'}));
 const j=ja('div',{id:'jp'});
 ws.forEach(([w,g])=>{const b=ja('button',{className:'w',textContent:w,title:'點一下看意思，點兩下收進忘記的詞'});const gloss=()=>mk('small',{textContent:g,lang:'zh-Hant'});tap2(b,()=>{const s=b.querySelector('small');s?s.remove():b.append(gloss())},()=>{if(!b.querySelector('small'))b.append(gloss());forget(w)});j.append(b)});
 panel.append(j);
 const z=mk('div',{id:'zh',textContent:zh,hidden:true}),row=mk('div',{className:'row'});
 const B=(t,f)=>{const b=mk('button',{className:'t',textContent:t});b.onclick=f;row.append(b);return b};
 B('再聽一次',()=>play(id));B('慢慢說',()=>play(id,.65));
 const zb=B('看中文',()=>{z.hidden=!z.hidden;zb.textContent=z.hidden?'看中文':'收起中文';if(!S.peek.includes(id)){S.peek.push(id);save()}});
 panel.append(z,row)}
// 角色說一句話
async function say(id,o={}){const r=run;clear();if(o.pre)text(o.pre);line(id,o);await guard(r,play(id));if(o.post)text(o.post);if(o.go!==false)await next(o.go)}
async function nar(t,go){clear();text(t);await next(go)}
async function tip(html,go='懂了'){clear();panel.append(mk('div',{className:'tip',innerHTML:html}));await next(go)}
// 等玩家點場景裡的東西
let onTap=null;
const tapObj=()=>guard(run,new Promise(r=>onTap=r));
stage.addEventListener('click',e=>{const g=e.target.closest('[data-o],[data-z]');if(g&&onTap){const f=onTap;onTap=null;f(g.dataset.o||g.dataset.z)}});
stage.addEventListener('keydown',e=>{const g=e.target.closest('[data-o],[data-z]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(onTap){const f=onTap;onTap=null;f(g.dataset.o||g.dataset.z)}}});
// 選一個
async function pick(opts){const r=run,row=mk('div',{className:'row'});const p=new Promise(res=>opts.forEach(([v,t])=>{const b=ja('button',{className:'chip',textContent:t});if(t.length>2&&!/[ぁ-んァ-ヶ]/.test(t))b.lang='zh-Hant';b.onclick=()=>res(v);row.append(b)}));panel.append(row);return guard(r,p)}
// 用詞塊拼一句話
// 提示分三級：1 每個詞的中文、2 中文順序、3 標出下一個詞。答錯一次或想了 20 秒會自動給第 1 級。
let hint={q:null,lv:0};
async function compose(chips,answer,btn='說出口'){const r=run,q=answer.join(' ');if(hint.q!==q)hint={q,lv:0};else hint.lv=Math.max(hint.lv,1);const slot=mk('div',{id:'slot'}),bag=mk('div',{className:'row'}),go=mk('button',{className:'go',textContent:btn,disabled:true});let picked=[];
 const draw=()=>{slot.replaceChildren(...(picked.length?picked.map((c,i)=>{const b=ja('button',{className:'chip',textContent:c,title:'拿掉'});b.onclick=()=>{picked.splice(i,1);draw()};return b}):['點下面的詞，拼出你想說的話']));bag.childNodes.forEach(b=>b.disabled=picked.includes(b.dataset.v));go.disabled=!picked.length;hints()};
 chips.forEach(c=>{const b=ja('button',{className:'chip',textContent:c});b.onclick=()=>{picked.push(c);FX.pop();draw()};b.dataset.v=c;b.append(mk('small',{className:'zhw',textContent:GLOSS[c]||'',lang:'zh-Hant',hidden:true}));bag.append(b)});
 const hb=mk('button',{className:'t'}),order=mk('p',{hidden:true}),mine=hint;
 const hints=()=>{bag.querySelectorAll('.zhw').forEach(e=>e.hidden=mine.lv<1);order.hidden=mine.lv<2;order.textContent='順序：'+answer.map(w=>GLOSS[w]).join(' → ');hb.textContent=['想不起來，給我中文提示','還是不會，告訴我順序','直接告訴我下一個詞'][mine.lv]||'';hb.hidden=mine.lv>2;bag.childNodes.forEach(b=>b.classList.toggle('tipped',mine.lv>2&&answer.slice(0,picked.length).join()===picked.join()&&b.dataset.v===answer[picked.length]))};
 hb.onclick=()=>{mine.lv++;hints()};const timer=setTimeout(()=>{if(mine.lv<1){mine.lv=1;hints()}},20000);
 panel.append(slot,bag,order,mk('div',{className:'row'},hb),go);draw();await guard(r,click(go));clearTimeout(timer);return picked.join(' ')}

// ---- 開口說：先聽，再說；能錄音就錄下來比較 ----
let micOff=!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder;
async function speak(id,why,custom){const r=run;clear();text(why);
 if(id)line(id,{who:'你'});else{panel.append(mk('div',{id:'who',className:'u',textContent:'你'}));const j=ja('div',{id:'jp',textContent:custom});panel.append(j)}
 const row=mk('div',{className:'row'}),msg=mk('p',{textContent:micOff?'大聲說出來，說完再繼續。':'大聲說出來。想聽聽自己的聲音，可以錄下來和原音比較。'}),rec=mk('button',{className:'t',textContent:'錄下我的聲音'});
 const mine=mk('button',{className:'t',textContent:'聽我說的',hidden:true});let url;
 row.append(rec,mine);rec.hidden=micOff;panel.append(msg,row);
 mine.onclick=async()=>{if(id)await play(id);hush();const a=new Audio(url);cur=a;a.play().catch(()=>{})};
 let mr=null;
 rec.onclick=async()=>{if(mr?.state==='recording'){mr.stop();return}
  hush();rec.disabled=true;let st;
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch{micOff=true;row.hidden=true;msg.textContent='這裡不能錄音，直接大聲說出來就可以。';return}
  if(r!==run){st.getTracks().forEach(t=>t.stop());return}
  rec.disabled=false;const buf=[];mr=new MediaRecorder(st);mr.ondataavailable=e=>buf.push(e.data);
  mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(buf,{type:mr.mimeType}));rec.textContent='再錄一次';mine.hidden=false;msg.textContent=id?'錄好了。按「聽我說的」會先放原音，再放你的聲音。':'錄好了，聽聽看。'};
  mr.start();rec.textContent='錄音中，說完按這裡';setTimeout(()=>mr.state==='recording'&&mr.stop(),6000)};
 if(id)play(id);
 await next('我說完了');if(mr?.state==='recording')mr.stop()}

// ---- 動手寫假名 ----
const FONT='"Zen Maru Gothic","Yu Gothic UI",sans-serif';
async function write(word,why,ghost0){const r=run;clear();text(why);try{await Promise.race([document.fonts.load('700 200px "Zen Maru Gothic"',word),new Promise(f=>setTimeout(f,1500))])}catch{}if(r!==run)return never;
 let ghost=ghost0;const N=240,pads=mk('div',{className:'pads'}),cs=[...word].map(ch=>{const c=mk('canvas',{width:N,height:N});c.setAttribute('aria-label','在這裡寫 '+ch);const st=[];let now=null;
  const draw=()=>{const g=c.getContext('2d');g.clearRect(0,0,N,N);g.strokeStyle='#d5e4df';g.lineWidth=2;g.setLineDash([8,8]);g.beginPath();g.moveTo(N/2,0);g.lineTo(N/2,N);g.moveTo(0,N/2);g.lineTo(N,N/2);g.stroke();g.setLineDash([]);if(ghost){g.fillStyle='#bcd9cf';glyph(g,ch)}ink(g,st,'#12313a',13)};
  const pt=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*N/b.width,(e.clientY-b.top)*N/b.height]};
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);now=[pt(e)];st.push(now);draw();ok.disabled=false};c.onpointermove=e=>{if(now){now.push(pt(e));draw()}};c.onpointerup=c.onpointercancel=()=>now=null;
  pads.append(c);return{c,ch,st,draw}});
 const glyph=(g,ch)=>{g.font=`700 200px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,N/2,N/2+8)};
 const ink=(g,st,col,w)=>{g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';st.forEach(s=>{g.beginPath();g.moveTo(...s[0]);s.forEach(p=>g.lineTo(...p));if(s.length<2)g.lineTo(s[0][0]+.1,s[0][1]);g.stroke()})};
 // 把字縮放到同樣大小後，比較重疊程度
 const M=48,grid=f=>{const c=mk('canvas',{width:N,height:N}),g=c.getContext('2d',{willReadFrequently:true});f(g);const d=g.getImageData(0,0,N,N).data;let a=N,b=N,x2=0,y2=0;for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2)if(d[(y*N+x)*4+3]>90){a=Math.min(a,x);x2=Math.max(x2,x);b=Math.min(b,y);y2=Math.max(y2,y)}const k=Math.max(x2-a,y2-b,1),ox=(a+x2-k)/2,oy=(b+y2-k)/2,o=[];for(let y=0;y<M;y++)for(let x=0;x<M;x++){const X=Math.round(ox+x/(M-1)*k),Y=Math.round(oy+y/(M-1)*k);o.push(X>=0&&Y>=0&&X<N&&Y<N&&d[(Y*N+X)*4+3]>90)}return o};
 const near=(A,B,q)=>{let n=0,h=0;A.forEach((v,i)=>{if(!v)return;n++;const x=i%M,y=i/M|0;for(let dy=-q;dy<=q;dy++)for(let dx=-q;dx<=q;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<M&&Y<M&&B[Y*M+X]){h++;return}}});return n?h/n:0};
 const like=o=>{if(!o.st.length)return 0;const A=grid(g=>glyph(g,o.ch)),B=grid(g=>ink(g,o.st,'#000',18));return Math.min(near(A,B,3),near(B,A,3))};
 const msg=mk('p'),row=mk('div',{className:'row'}),ok=mk('button',{className:'go',textContent:'寫好了',disabled:true});
 const wipe=mk('button',{className:'t',textContent:'擦掉重寫'}),gh=mk('button',{className:'t',textContent:ghost?'收起底字':'忘了，給我看底字'});
 wipe.onclick=()=>{cs.forEach(o=>{o.st.length=0;o.draw()});msg.textContent='';ok.textContent='寫好了';ok.disabled=true};gh.onclick=()=>{ghost=!ghost;gh.textContent=ghost?'收起底字':'給我看底字';cs.forEach(o=>o.draw())};
 row.append(wipe,gh);panel.append(pads,row,msg,ok);cs.forEach(o=>o.draw());
 let tries=0;for(;;){await guard(r,click(ok));const bad=cs.filter(o=>like(o)<.72);if(!bad.length||tries++){FX.star();break}msg.textContent=`「${bad.map(o=>o.ch).join('、')}」還不太像。可以打開底字補幾筆或重寫，也可以就用這個版本。`;ok.textContent='就用這個'}
 const out=mk('canvas',{width:N*word.length/2,height:N/2}),g=out.getContext('2d');cs.forEach((o,i)=>{const t=mk('canvas',{width:N,height:N});ink(t.getContext('2d'),o.st,'#12313a',20);g.drawImage(t,i*N/2,0,N/2,N/2)});return out.toDataURL()}

