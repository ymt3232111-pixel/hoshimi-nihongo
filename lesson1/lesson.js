{
const $=s=>document.querySelector(s), stage=$('#stage'), panel=$('#panel');
stage.innerHTML=OUTSIDE+INSIDE;
// SVG 元素沒有 hidden 屬性，用 attribute 控制
const show=(s,on=true)=>document.querySelectorAll(s).forEach(e=>e.toggleAttribute('hidden',!on));

// ---- 台詞：[說話者, [[日文, 詞義]...], 整句中文] ----
const L={
 y_irasshai:['y',[['いらっしゃいませ！','歡迎光臨']],'歡迎光臨！'],
 y_are:['y',[['あれ？','咦？']],'咦？'],
 y_kasa:['y',[['かさ、','雨傘'],['ください！','請給我']],'請給我雨傘！'],
 y_mizu:['y',[['みず、','水'],['ください！','請給我']],'請給我水！'],
 y_arigato:['y',[['ありがとう！','謝謝']],'謝謝！'],
 y_daijobu:['y',[['だいじょうぶ？','沒事、還好']],'你還好嗎？'],
 y_hai:['y',[['はい！','好、是']],'好的！'],
 y_neko:['y',[['え？','咦'],['ねこ？','貓']],'咦？貓？'],
 y_hitotsu:['y',[['ひとつ？','一個'],['ふたつ？','兩個']],'一個？還是兩個？'],
 y_dozo:['y',[['はい、','來'],['どうぞ！','請（拿去）']],'來，請拿！'],
 y_arigatogoz:['y',[['ありがとう','謝謝'],['ございます！','讓謝謝更有禮貌']],'謝謝您！'],
 c_nya:['c',[['にゃー。','喵']],'喵～'],
 c_onigiri:['c',[['おにぎり、','飯糰'],['ください。','請給我']],'請給我飯糰。'],
 c_nani:['c',[['これ、','這個'],['なに？','什麼']],'這是什麼？'],
 c_chigau:['c',[['ちがう！','不對、不是']],'不對！'],
 c_mochi:['c',[['モチ','（貓的名字：麻糬）'],['です。','是']],'我是麻糬。'],
 c_namae:['c',[['なまえ','名字'],['は？','「至於…呢」，這裡唸 wa']],'你的名字呢？'],
 c_yoroshiku:['c',[['よろしく！','請多指教']],'請多指教！'],
 c_nikuman:['c',[['にくまん！','肉包'],['おいしい！','好吃']],'肉包！好吃！'],
 c_futatsu:['c',[['ふたつ、','兩個'],['ふたつ！','兩個']],'兩個，兩個！'],
 c_oishii:['c',[['おいしい！','好吃']],'好吃！'],
 c_mata:['c',[['また、','再'],['あした！','明天']],'明天見！'],
 c_note:['c',[['おにぎり、','飯糰'],['ふたつ、','兩個'],['ください。','請給我']],'請給我兩個飯糰。'],
 u_daijobu:['u',[['だいじょうぶ','沒事'],['です。','是']],'我沒事。'],
 u_mizu:['u',[['みず','水'],['です。','是']],'是水。'],
 u_kasa:['u',[['かさ','雨傘'],['です。','是']],'是雨傘。'],
 u_onigiri:['u',[['おにぎり','飯糰'],['です。','是']],'是飯糰。'],
 u_neko:['u',[['ねこ','貓'],['です。','是']],'是貓。'],
 u_nani:['u',[['これ、','這個'],['なに？','什麼']],'這是什麼？'],
 u_onigiri_k:['u',[['おにぎり、','飯糰'],['ください。','請給我']],'請給我飯糰。'],
 u_mizu_k:['u',[['みず、','水'],['ください。','請給我']],'請給我水。'],
 u_kasa_k:['u',[['かさ、','雨傘'],['ください。','請給我']],'請給我雨傘。'],
 u_neko_k:['u',[['ねこ、','貓'],['ください。','請給我']],'請給我貓。'],
 u_nikuman_k:['u',[['にくまん、','肉包'],['ください。','請給我']],'請給我肉包。'],
 u_hitotsu:['u',[['ひとつ、','一個'],['ください。','請給我']],'請給我一個。'],
 u_futatsu:['u',[['ふたつ、','兩個'],['ください。','請給我']],'請給我兩個。'],
 u_arigato:['u',[['ありがとう','謝謝'],['ございます。','讓謝謝更有禮貌']],'謝謝您。'],
 u_oishii:['u',[['おいしい！','好吃']],'好吃！'],
 u_mata:['u',[['また、','再'],['あした！','明天']],'明天見！'],
};
const NAME={y:'ユキ',c:'モチ',u:'你'};
const jpOf=id=>L[id][1].map(w=>w[0]).join('');

// ---- 忘記的詞：和第二課的專區共用同一份紀錄 ----
const KNOWN=['おにぎり','みず','かさ','ねこ','にくまん','これ','なに','ください','ひとつ','ふたつ','だいじょうぶ','ありがとう','なまえ','よろしく','ちがう','おいしい','どうぞ','あした'];
// 連點兩下（0.45 秒內）才算 two；第一下照常執行 one
const tap2=(b,one,two)=>{let t=0;b.style.touchAction='manipulation';b.onclick=e=>{e.stopPropagation();const n=Date.now();if(n-t<450){t=0;two()}else{t=n;one?.()}}};
const forget=t=>{const w=KNOWN.find(k=>t.startsWith(k));if(!w)return;try{const F=JSON.parse(localStorage.getItem('wasure')||'{}');if(F[w]&&!F[w].x&&!F[w].st)return;F[w]={st:0,due:0,x:0,t:Date.now()};localStorage.setItem('wasure',JSON.stringify(F))}catch{}};

// ---- 存檔 ----
let S={at:0,far:0,name:'',inkW:'',inkM:'',peek:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('ame-conbini')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('ame-conbini',JSON.stringify(S))}catch{}};

// ---- 聲音 ----
const AU={}; let cur=null, ac=null, rainG=null;
const audio=n=>AU[n]??=Object.assign(new Audio(CLIPS[n]),{preload:'auto'});
const speaker=k=>k==='y'?$('#yuki'):k==='c'?$(outside()?'#mochi2':'#mochi'):null;
const outside=()=>!$('#outside').hasAttribute('hidden');
function hush(){if(cur){cur.pause();cur.fin?.();cur=null}}
function play(id,rate=1){hush();const a=audio(id),m=speaker(L[id]?.[0]);a.currentTime=0;a.playbackRate=rate;a.preservesPitch=true;cur=a;
 return new Promise(r=>{let done=0;const t=setTimeout(()=>a.fin?.(),7000);a.fin=()=>{if(done++)return;clearTimeout(t);m?.classList.remove('talk');r()};a.onended=()=>a.fin();a.onerror=()=>a.fin();m?.classList.add('talk');a.play().catch(()=>setTimeout(()=>a.fin(),900))})}
function ctx(){try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}return ac}
function tone(f,t=0,d=.4,type='sine',v=.12,to){const c=ctx();if(!c)return;const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d)}
const FX={door(){[659,523,784].forEach((f,i)=>tone(f,i*.22,.7,'triangle'))},off(){tone(300,0,.9,'sawtooth',.09,40)},on(){tone(120,0,.5,'triangle',.12,600)},pop(){tone(620,0,.12,'sine',.12,900)},star(){[988,1319,1568].forEach((f,i)=>tone(f,i*.08,.35,'sine',.07))}};
function rain(v){const c=ctx();if(!c)return;if(!rainG){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter();rainG=c.createGain();rainG.gain.value=0;s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=900;s.connect(f).connect(rainG).connect(c.destination);s.start()}rainG.gain.linearRampToValueAtTime(v,c.currentTime+.8)}

// ---- 片假名上面自動標平假名 ----
const KANA={ユキ:'ゆき',モチ:'もち'};
const ruby=()=>{const w=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT),hit=[];while(w.nextNode()){const n=w.currentNode;if(/ユキ|モチ/.test(n.data)&&!n.parentElement.closest('ruby'))hit.push(n)}
 hit.forEach(n=>n.replaceWith(...n.data.split(/(ユキ|モチ)/).filter(Boolean).map(t=>{if(!KANA[t])return t;const e=document.createElement('ruby');e.lang='ja';const rt=document.createElement('rt');rt.textContent=KANA[t];e.append(t,rt);return e})))};
const kanaWatch=new MutationObserver(ruby);kanaWatch.observe(panel,{childList:true,subtree:true,characterData:true});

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

function line(id,o={}){const [k,ws,zh]=L[id];
 panel.append(mk('div',{id:'who',className:k,textContent:o.who||NAME[k],lang:'ja'}));
 const j=ja('div',{id:'jp'});
 ws.forEach(([w,g])=>{const b=ja('button',{className:'w',textContent:w,title:'點一下看意思，點兩下收進忘記的詞'});const gloss=()=>mk('small',{textContent:g,lang:'zh-Hant'});tap2(b,()=>{const s=b.querySelector('small');s?s.remove():b.append(gloss())},()=>{if(!b.querySelector('small'))b.append(gloss());b.querySelector('small').textContent=g+(KNOWN.some(k=>w.startsWith(k))?'（已收進忘記的詞）':'（這個詞不能收）');forget(w)});j.append(b)});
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
$('#inside').addEventListener('click',e=>{const g=e.target.closest('[data-o]');if(g&&onTap){const f=onTap;onTap=null;f(g.dataset.o)}});
$('#inside').addEventListener('keydown',e=>{const g=e.target.closest('[data-o]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(onTap){const f=onTap;onTap=null;f(g.dataset.o)}}});
// 選一個
async function pick(opts){const r=run,row=mk('div',{className:'row'});const p=new Promise(res=>opts.forEach(([v,t])=>{const b=ja('button',{className:'chip',textContent:t});b.onclick=()=>res(v);row.append(b)}));panel.append(row);return guard(r,p)}
// 用詞塊拼一句話
async function compose(chips,btn='說出口'){const r=run,slot=mk('div',{id:'slot'}),bag=mk('div',{className:'row'}),go=mk('button',{className:'go',textContent:btn,disabled:true});let picked=[];
 const draw=()=>{slot.replaceChildren(...(picked.length?picked.map((c,i)=>{const b=ja('button',{className:'chip',textContent:c,title:'拿掉'});b.onclick=()=>{picked.splice(i,1);draw()};return b}):['點下面的詞，拼出你想說的話']));bag.childNodes.forEach(b=>b.disabled=picked.includes(b.textContent));go.disabled=!picked.length};
 chips.forEach(c=>{const b=ja('button',{className:'chip',textContent:c});b.onclick=()=>{picked.push(c);FX.pop();draw()};bag.append(b)});
 panel.append(slot,bag,go);draw();await guard(r,click(go));return picked.join(' ')}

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

// ---- 場景狀態 ----
const mood=(id,e)=>$(id).dataset.e=e;
const inks=()=>{if(S.inkW){$('#inkW').setAttribute('href',S.inkW);show('#smear',false)}if(S.inkM){document.querySelectorAll('.inkM').forEach(i=>i.setAttribute('href',S.inkM));show('.nametag')}};
const beam=(x,y)=>{$('#beam').setAttribute('cx',x);$('#beam').setAttribute('cy',y)};
const toSvg=e=>{const s=$('#inside'),m=s.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)};
['pointermove','pointerdown'].forEach(t=>$('#inside').addEventListener(t,e=>{const p=toSvg(e);beam(p.x,p.y)}));
$('#inside').addEventListener('focusin',e=>{const g=e.target.closest('[data-o]');if(g){const b=g.getBBox();beam(b.x+b.width/2,b.y+b.height/2)}});
const dark=on=>{show('#dark',on);$('#inside').style.touchAction=on?'none':''};
const LAB=['onigiri','mizu','kasa','neko'];
function reset(n){hush();onTap=null;const out=n===0||n>=5;show('#outside',out);show('#inside',!out);show('#covercat',n===0);show('#endcat',n>=5);show('#rainO',n===0);
 dark(false);show('#eyes',false);show('#leak',false);show('#openU',n===3||n===4);show('#bowl',n===3||n===4);$('#stage').classList.remove('seek');document.querySelectorAll('.got').forEach(e=>e.classList.remove('got'));
 LAB.forEach(k=>show('#lb-'+k,n>=2&&!(k==='mizu'&&n>=3)));show('#lb-nikuman',false);$('#given').innerHTML='';mood('#yuki','calm');mood('#mochi','calm');mood('#mochi2','calm');
 show('#smear',n===3||n===4);$('#inkW').removeAttribute('href');show('.nametag',false);if(n>=4)inks();else if(n===3&&S.inkW){$('#inkW').setAttribute('href',S.inkW);show('#smear',false)}else show('#smear',false)}

// ================= 劇情 =================
async function cover(){const r0=run;clear();panel.append(mk('h1',{textContent:'雨夜的便利商店'}));
 text('剛搬到星見町的第一個晚上，十一點四十分，下雨，你還沒吃晚餐。整條街只有一家店亮著燈。');
 text('這是第一課，大約 10 分鐘。你只需要看得懂五十音。請打開聲音，找個可以開口說話的地方。');
 if(!micOff){const st=await Promise.resolve(navigator.permissions?.query({name:'microphone'})).catch(()=>null);if(r0!==run)return never;if(st?.state!=='granted'){const b=mk('button',{className:'t',textContent:'先開啟麥克風（可以略過）'});b.onclick=async()=>{b.disabled=true;try{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop());b.textContent='麥克風準備好了'}catch{micOff=true;b.textContent='這裡不能錄音，課程照樣可以玩'}};panel.append(mk('div',{className:'row'},b))}}
 if(S.far>0&&S.at>0&&S.at<=5){const a=mk('button',{className:'go',textContent:'從上次的地方繼續'}),b=mk('button',{className:'t',textContent:'從頭開始'});panel.append(a,mk('div',{className:'row'},b));const r=run,x=await guard(r,Promise.race([click(a),click(b)]));ctx();return go(x===a?S.at:1)}
 await next('推門進去');ctx();go(1)}

async function s1(){FX.door();rain(.05);await wait(700);mood('#yuki','joy');
 await say('y_irasshai',{post:'店員叫ユキ。在日本走進任何一家店，都會聽到這句話。不用回答，點點頭就好。'});mood('#yuki','calm');
 clear();text('店裡只有你、ユキ，還有櫃檯上的一隻貓。四處看看，點畫面裡圈起來的東西。');const st=text('');
 stage.classList.add('seek');const got=new Set();document.querySelectorAll('[data-o=nikuman]').forEach(e=>e.classList.add('got'));
 const zh={onigiri:'飯糰',mizu:'水',kasa:'雨傘',neko:'貓'},kj={onigiri:'お握り',mizu:'水',kasa:'傘',neko:'猫'};
 while(got.size<4){const o=await tapObj();if(o==='nikuman'){st.textContent='冒著熱氣的白色東西……這個等一下再問。';continue}
  got.add(o);$(`[data-o=${o}]`).classList.add('got');show('#lb-'+o);clear();text('四處看看，點畫面裡圈起來的東西。');const j=ja('div',{id:'jp',textContent:{onigiri:'おにぎり',mizu:'みず',kasa:'かさ',neko:'ねこ'}[o]});panel.append(j,mk('div',{id:'zh',textContent:`${zh[o]}　漢字寫成「${kj[o]}」`}));text(`找到 ${got.size} / 4`);
  await guard(run,play('o_'+o));if(o==='neko'){await wait(250);await guard(run,play('c_nya'))}}
 stage.classList.remove('seek');await next('就在這時候……');go(2)}

async function s2(){rain(.05);LAB.forEach(k=>show('#lb-'+k,false));await wait(300);FX.off();rain(.1);dark(true);show('#leak');mood('#yuki','wow');
 await say('y_are',{pre:'啪。全店停電了。',post:'你打開手機的手電筒。在畫面上移動，光就會跟著走。'});
 const ask=async(id,want,pre,done)=>{clear();text(pre);line(id);await guard(run,play(id));const m=text('用手電筒找到它，點下去。');
  for(;;){const o=await tapObj();if(o===want){FX.star();done();return}m.textContent=o==='nikuman'?'燙！這是熱食櫃。':'你拿起來的是這個，聽聽它的名字。ユキ搖搖頭。';if(o!=='nikuman'){await guard(run,play('o_'+o));await wait(300)}await guard(run,play(id))}};
 await ask('y_kasa','kasa','滴答、滴答。天花板漏水，正好滴在ユキ頭上。她對你喊：',()=>{show('#openU');show('#leak',false);mood('#yuki','joy')});
 await say('y_arigato',{post:'你聽懂了一句完整的日語，而且真的幫上忙了。'});mood('#yuki','calm');
 await ask('y_mizu','mizu','貓碗打翻了，ユキ蹲下去看了一眼，又對你喊：',()=>show('#bowl'));
 await say('y_arigato');
 await tip('你發現了嗎？她兩次都說了同一個詞。<br><b lang="ja">かさ、<u>ください</u>　／　みず、<u>ください</u></b><br>想要什麼，就說「東西 ＋ ください」。這一句可以用在日本任何一家店。');
 show('#eyes');mood('#mochi','wow');
 clear();text('黑暗裡又傳來一個聲音。低低的，不是ユキ。');line('c_onigiri',{who:'？？？'});await guard(run,play('c_onigiri'));const m=text('它想要什麼？找出來給它。');
 for(;;){const o=await tapObj();if(o==='onigiri')break;m.textContent='黑暗裡的那雙眼睛瞇了起來。不是這個。';if(o!=='nikuman')await guard(run,play('o_'+o));await guard(run,play('c_onigiri'))}
 FX.star();$('#given').innerHTML=onigiri(300,346,.8);await nar('一隻毛茸茸的手，把飯糰拿走了。……手？','開燈！');go(3)}

async function s3(){FX.on();rain(.05);$('#given').innerHTML=onigiri(292,350,.75);await wait(300);
 await say('y_daijobu',{pre:'燈亮了。ユキ跑過來，擔心地看著你。',go:'回答她'});
 await speak('u_daijobu','告訴她你沒事。「です」的 u 幾乎不發音，聽起來像 des。');mood('#yuki','joy');
 S.inkW=await write('みず','ユキ鬆了一口氣，遞給你一支筆。冰箱的標籤被水弄糊了，她想請你重寫一張。照著底字，寫「みず」。',true);save();$('#inkW').setAttribute('href',S.inkW);show('#smear',false);
 await say('y_arigato',{pre:'你的字現在貼在冰箱上了。'});mood('#yuki','calm');
 mood('#mochi','wow');await say('c_nani',{who:'貓',pre:'ユキ去後面拿拖把。櫃檯上的貓慢慢轉過頭，用爪子拍了拍水碗，開口了。',go:'……貓在說話？！'});
 const Q=[['mizu','みず','它指著碗裡的水。'],['kasa','かさ','它又指了指ユキ那把雨傘。']];
 for(const [o,w,pre] of Q){for(;;){clear();text(pre+'「これ、なに？」告訴它吧。');const a=await compose(['かさ','みず','おにぎり','です']);const n={みず:'mizu',かさ:'kasa',おにぎり:'onigiri'}[a.split(' ')[0]];
   if(a===w+' です'){await say('u_'+o,{who:'你',go:'它點點頭'});break}
   if(a===w){clear();text('它聽懂了。加上「です」，會更像一句完整的話。再說一次看看。');await guard(run,play('o_'+o));await next('再說一次');continue}
   if(n&&a.endsWith(' です')&&a.split(' ').length===2){await guard(run,play('u_'+n));await say('c_chigau',{who:'貓',go:'再試一次'});continue}
   clear();text('貓歪著頭看你。先說東西的名字，再說「です」。');await next('再試一次')}
  if(o==='mizu')await say('c_nani',{who:'貓'})}
 mood('#mochi','calm');await say('c_nani',{who:'貓',pre:'最後，它指著它自己。',go:'這還用問'});
 clear();text('你怎麼回答？');const a=await pick([['neko','ねこ です'],['onigiri','おにぎり です']]);await say('u_'+a,{who:'你',go:'它生氣了'});
 mood('#mochi','wow');await say('c_chigau',{who:'貓'});mood('#mochi','calm');await say('c_mochi',{post:'它不是「貓」，它有名字。介紹自己也是用「です」。'});
 S.inkM=await write('モチ','它把空白的名牌推到你面前。「モチ」就是平假名的「もち」，麻糬的意思，貓的名字用片假名寫。照著底字寫一次。',true);save();inks();mood('#mochi','joy');
 await say('c_namae',{pre:'它低頭看著名牌，很滿意。然後看著你。',post:'小祕密：這個「は」唸成 wa。'});
 clear();text('寫下你的名字。用假名、英文或中文都可以。');const i=mk('input',{type:'text',id:'name',maxLength:16,value:S.name,autocomplete:'off'});i.setAttribute('aria-label','你的名字');const row=mk('div',{className:'row'},i,ja('span',{textContent:'です。',style:'font-size:28px;font-weight:700'}));panel.append(row);i.focus();
 const r=run,b=mk('button',{className:'go',textContent:'寫好了'});panel.append(b);i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)b.click()};for(;;){await guard(r,click(b));if(i.value.trim())break;i.focus()}
 S.name=i.value.trim();save();await speak(null,'看著它的眼睛，說出來。',S.name+' です。');
 await say('c_yoroshiku',{go:'握手（握掌）'});go(4)}

const BUY={おにぎり:'onigiri',みず:'mizu',かさ:'kasa',ねこ:'neko',にくまん:'nikuman'};
async function s4(){rain(.05);mood('#mochi','joy');
 for(;;){clear();text('肚子叫了。櫃檯上那個冒著熱氣的白色東西，你不知道叫什麼。用剛才從モチ那裡學到的話，問它。');const a=await compose(['です','これ','ください','なに？']);if(a==='これ なに？')break;clear();text(a==='なに？ これ'?'意思通了，換個順序更自然：先指「這個」，再問「什麼」。':'モチ眨眨眼，沒聽懂。它剛才指著水碗的時候，是怎麼問你的？');if(a!=='なに？ これ')await guard(run,play('c_nani'));await next('再試一次')}
 await say('u_nani');show('#lb-nikuman');await say('c_nikuman',{post:'以後遇到不認識的東西，這四個音就能問出它的名字：これ、なに？'});
 let item;for(;;){clear();text('ユキ回到櫃檯了。這次換你點，想要什麼都可以。');const a=await compose(['ください','にくまん','おにぎり','みず','かさ','ねこ']);const [x,y,z]=a.split(' '),k=BUY[x];
  if(k&&y==='ください'&&!z){await say(`u_${k}_k`);if(k==='neko'){mood('#yuki','wow');await say('y_neko');mood('#mochi','wow');await say('c_chigau',{go:'開玩笑的，換一個'});mood('#yuki','calm');mood('#mochi','joy');continue}item=k;break}
  clear();text(k&&!y?'ユキ看著你，等你說完。你想請她給你，後面要接哪一個詞？':x==='ください'?'她知道你想要東西，但不知道是什麼。先說東西，再說「ください」。':'ユキ歪了歪頭。一次點一樣：東西 ＋ ください。');await next('再試一次')}
 mood('#yuki','joy');await say('y_hai');clear();line('y_hitotsu');await guard(run,play('y_hitotsu'));text('她先伸出一根手指，再伸出兩根。你要幾個？');
 const n=await pick([['hitotsu','ひとつ'],['futatsu','ふたつ']]);await speak('u_'+n,'開口告訴她。');await say('y_dozo');
 mood('#mochi','wow');clear();text('正要付錢，モチ把一張便條推過來。ユキ聽不到貓說話，所以它用寫的。這張沒有聲音，也沒有中文，你自己讀。');
 panel.append(ja('div',{className:'note',innerHTML:'おにぎり<br>ふたつ<br>ください'}));text('它要什麼？到架子上拿給ユキ。');
 for(;;){const o=await tapObj();if(o==='onigiri')break;const p=panel.lastElementChild;p.textContent='モチ用爪子拍拍便條的第一行。再讀一次。'}FX.star();
 for(;;){clear();text('替它點餐。便條上寫了幾個？');const a=await compose(['ひとつ','おにぎり','ください','ふたつ']);if(a==='おにぎり ふたつ ください')break;if(a.includes('ひとつ')||!a.includes('ふたつ')){await say('c_futatsu',{go:'好啦好啦'})}else{clear();text('快好了。照便條的順序說：東西、數量、ください。');await next('再試一次')}}
 await speak('c_note','替モチ說出來，這是你今天最長的一句。');mood('#mochi','joy');$('#given').innerHTML=onigiri(424,344,.75)+onigiri(458,344,.75);
 await say('y_arigatogoz',{pre:'ユキ把東西裝進袋子，向你鞠躬。',go:'也謝謝她'});await speak('u_arigato','對店員、對長輩，說長的這一句就不會錯。');go(5)}

async function s5(){rain(0);mood('#mochi2','joy');
 await nar('走出店門，雨停了。モチ跟了出來，跳上長椅，等著它的飯糰。','一起坐下');
 await say('c_oishii',{go:'你也咬了一口'});await speak('u_oishii','長音要拉滿：お・い・し・い。');
 show('#snack',false);await say('c_mata',{pre:'它舔舔爪子，跳下長椅，回頭看你。',post:'也就是說，明天它還會在這裡。'});await speak('u_mata','跟它道別。');
 await replay()}

// 無中文重播：聽懂自己今晚的故事
const STORY=['y_irasshai','y_are','y_kasa','y_mizu','c_onigiri','y_daijobu','u_daijobu','c_nani','u_mizu','c_mochi','c_namae','c_yoroshiku','u_nani','c_nikuman','y_hitotsu','c_note','y_arigatogoz','c_oishii','c_mata'];
async function replay(){const r=run;clear();panel.append(mk('h2',{textContent:'今晚的故事，再聽一次'}));text('這次沒有中文，也沒有提示。十分鐘前，這些還只是聲音。聽到哪一句沒跟上，就點它。');await next('開始播放');
 clear();panel.append(mk('h2',{textContent:'今晚的故事'}));const box=mk('div',{className:'list'}),miss=new Set();panel.append(box);
 for(const id of STORY){const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:NAME[L[id][0]],lang:'ja'}));b.onclick=()=>{if(miss.has(id)){miss.delete(id);b.classList.remove('on')}else{miss.add(id);b.classList.add('on')}};box.append(b);b.scrollIntoView({block:'nearest'});await guard(r,play(id));await wait(450)}
 text('粉紅色的是你標記沒跟上的句子。');await next('看看今晚的收穫');S.far=6;save();end(miss)}
function end(miss=new Set()){run++;S.at=0;save();nav();reset(6);clear();mood('#mochi2','joy');
 panel.append(mk('h1',{textContent:'また、あした。'}));text(`${S.name||'你'}，今晚你用日語幫了店員、認識了一隻貓、點了宵夜，還替它點了餐。點任何一句都能再聽。`);
 const core=['c_nani','u_mizu','u_onigiri_k','u_futatsu','u_daijobu','u_arigato','y_irasshai','y_dozo','c_namae','c_yoroshiku','c_chigau','c_oishii','c_mata'];
 const again=[...new Set([...miss,...S.peek])].filter(i=>L[i]);const list=(ids)=>{const d=mk('div',{className:'list'});ids.forEach(id=>{const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:L[id][2]}));b.onclick=()=>play(id);d.append(b)});return d};
 if(again.length){panel.append(mk('h2',{textContent:'睡前再聽一次這幾句'}),list(again))}
 const rest=core.filter(i=>!again.includes(i));if(rest.length)panel.append(mk('h2',{textContent:'你今晚用過、聽懂的話'}),list(rest));
 const b=mk('button',{className:'t',textContent:'從頭再玩一次'});b.onclick=()=>{S.peek=[];go(1)};panel.append(mk('div',{className:'row'},b))}

const CH=['封面','進門','停電','說話的貓','點餐','雨停了'],FN=[cover,s1,s2,s3,s4,s5];
function nav(){const n=$('#nav');n.replaceChildren(Object.assign(document.createElement('a'),{id:'home',href:'../index.html',textContent:'首頁'}),...CH.slice(1).map((t,i)=>{const k=i+1,b=mk('button',{textContent:t,disabled:k>S.far});b.className=k===S.at?'now':k<=S.far?'past':'';b.onclick=()=>{ctx();go(k)};return b}))}
function go(n){run++;S.at=n;S.far=Math.max(S.far,n);save();nav();reset(n);FN[n]()}
// 開始：先顯示封面，不自動跳進章節
const start=()=>{run++;nav();reset(0);cover()};
start();
}
