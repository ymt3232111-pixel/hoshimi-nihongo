// ことば星：隨時練單字。一次一個詞，隨時可以走。單字和例句在 words.js（自動產生）。
{
const $=s=>document.querySelector(s),top_=$('#top'),m=$('#m');
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},ja=(t,p,...k)=>{const e=el(t,p,...k);e.lang='ja';return e};
const btn=(t,f,c='t')=>el('button',{type:'button',textContent:t,className:c,onclick:f}),row=(...k)=>el('div',{className:'row'},...k);
const P=t=>el('p',{textContent:t}),mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a},wait=t=>new Promise(r=>setTimeout(r,t));
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return{}}};

// ---- 存檔：at＝劇情玩到第幾關，w[詞]={s 練到第幾步, d 下次出現的時間}，own＝自己加的詞 ----
const S={w:{},own:[],...get('tango')},save=()=>{try{localStorage.setItem('tango',JSON.stringify(S))}catch{}};
const own=o=>({i:'*'+o.j,j:o.j,z:o.z,k:o.k,n:0,own:1});
let all=[],by={};const index=()=>{all=[...S.own.map(own),...W];by=Object.fromEntries(all.map(o=>[o.i,o]))};index();
// 在同一個 app 裡打開時，自動接上劇情進度和「忘記的詞」
const story=Object.keys(READY).map(Number).filter(n=>(get(READY[n][1]).far||0)>=6).pop()||0;
if(story>(S.at??0))S.at=story;
for(const [j,f] of Object.entries(get('wasure')))if(by[j]&&!f.x&&f.st<3&&(f.t||0)>(S.imp||0))S.w[j]={s:1,d:0};
S.imp=Date.now();save();
const MAX=7,DAY=864e5,GAP=[0,0,6e5,DAY,2*DAY,5*DAY,12*DAY,30*DAY];
const st=o=>S.w[o.i]?.s??-1,met=o=>st(o)>0;
const pass=o=>{const w=S.w[o.i]||{s:0,d:0};if(w.d<=Date.now()){const s=Math.min(MAX,w.s+1);S.w[o.i]={s,d:Date.now()+GAP[s]}}save()};
const fail=o=>{S.w[o.i]={s:Math.max(1,st(o)-1),d:0};save()};

// ---- 文字 ----
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)),plain=s=>s.replace(/\[([^|]*)\|[^\]]*\]/g,'$1');
const norm=t=>hira(t.normalize('NFKC')).replace(/[\s、。！？!?.,・「」〜~]/g,'');
const isKata=o=>/^[ァ-ヶー]+$/.test(o.j),pure=o=>/^[ぁ-んァ-ヶー]+$/.test(o.j),kana=o=>o.j.replace(/\s/g,'');
// [漢字|讀音] -> ruby；片假名上面也標平假名
const ruby=(s,kt=true)=>{const f=document.createDocumentFragment();for(const p of s.split(/(\[[^\]]*\]|[ァ-ヶ][ァ-ヶー]*)/)){if(!p)continue;const k=/^\[([^|]*)\|(.*)\]$/.exec(p);if(k)f.append(el('ruby',{},k[1],el('rt',{textContent:k[2]})));else if(kt&&/^[ァ-ヶ]/.test(p))f.append(el('ruby',{},p,el('rt',{textContent:hira(p)})));else f.append(p)}return f};
const wordRuby=o=>{if(!o.k)return ruby(o.j);let a=0,b=0;const K=o.k,J=o.j;while(K[a]===J[a])a++;while(b<K.length-a-1&&b<J.length-a-1&&K.at(-1-b)===J.at(-1-b))b++;return ruby(`${K.slice(0,a)}[${K.slice(a,K.length-b)}|${J.slice(a,J.length-b)}]${K.slice(K.length-b)}`)};
const sentence=(o,{gap,gloss=true}={})=>{const d=ja('div',{className:'sen'});let done=false;o.s.forEach((c,i)=>{const hit=o.h.includes(i);if(gap&&hit){if(!done){done=true;d.append(el('span',{textContent:o.h.map(x=>plain(o.s[x])).join('').replace(o.f,'＿＿＿')}))}return}
  const b=el('button',{type:'button',className:hit?'hit':''},ruby(c));if(gloss)b.onclick=()=>{const s=b.querySelector('small');s?s.remove():b.append(el('small',{textContent:o.g[i]||''}))};d.append(b)});return d};

// ---- 聲音：例句用劇情裡的原音，單獨一個詞用手機內建的日文語音 ----
const A=new Audio(),AF={};let tok=0;
const hush=()=>{tok++;A.pause();try{speechSynthesis.cancel()}catch{}};
const loadClip=o=>{if(CLIPS[o.x])return Promise.resolve();const u=o.a?'../'+o.a:`../ep/${String(o.n).padStart(3,'0')}a.js?v=${READY[o.n][2]||1}`;return AF[u]??=fetch(u).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{for(const x of t.matchAll(/([A-Za-z0-9_]+)['"]?\s*:\s*['"](data:audio[^'"]+)/g))CLIPS[x[1]]=x[2]}).catch(()=>{delete AF[u]})};
const clip=async(o,rate=1)=>{hush();const my=tok;if(!o.x)return word(o,rate);await loadClip(o);if(my!==tok||!CLIPS[o.x])return;A.src=CLIPS[o.x];A.playbackRate=rate;return new Promise(ok=>{A.onended=A.onerror=A.onpause=ok;A.play().catch(ok)})};
const voice=l=>{try{return speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').startsWith(l))}catch{}};
const tts=(t,l,rate)=>new Promise(ok=>{const v=voice(l);if(!v)return ok(false);const u=new SpeechSynthesisUtterance(t);u.lang=v.lang;u.voice=v;u.rate=rate;u.onend=u.onerror=()=>ok(true);setTimeout(()=>ok(true),1500+t.length*400/rate);speechSynthesis.speak(u)});
const word=async(o,rate=1)=>{hush();if(voice('ja'))return tts(o.k||o.j,'ja',rate*.9);if(o.x)return clip(o,rate)};
try{speechSynthesis.getVoices()}catch{}

// ---- 上半部 ----
let quiet=false,live=0;
const cry=e=>{const c=$('#mochi');if(c)c.dataset.e=e};
function head(title,...q){top_.replaceChildren(el('div',{id:'bar'},btn('回星空',home,''),el('b',{textContent:title}),(()=>{const b=btn('安靜',()=>{quiet=!quiet;b.setAttribute('aria-pressed',quiet);hush();if(quiet)onQuiet?.()},'');b.setAttribute('aria-pressed',quiet);b.title='不放聲音，也不用開口';return b})()),el('div',{id:'q'},...q),el('div',{id:'face',innerHTML:`<svg viewBox="-70 -140 160 150">${cat(0,0,1,'mochi')}</svg>`}));m.replaceChildren();scrollTo(0,0)}
const big=(...k)=>ja('div',{className:'big'},...k);let onQuiet=null;

// ---- 選下一個詞 ----
let mode='mix',only=null;const recent=[];
const room=()=>all.filter(o=>!S.kata||isKata(o));
function pickWord(){if(only)return only;const now=Date.now(),R=room().filter(o=>!recent.includes(o.i)&&st(o)<MAX),due=R.filter(o=>S.w[o.i]&&S.w[o.i].d<=now).sort((a,b)=>S.w[a.i].d-S.w[b.i].d),young=R.filter(o=>st(o)>=0&&st(o)<3).length;
 // 劇情裡玩過的先來，再往後面沒玩過的關卡走
 const fresh=R.find(o=>!S.w[o.i]&&o.n<=S.at)||R.find(o=>!S.w[o.i]);
 let o;if(due.length&&!(fresh&&young<8&&Math.random()<.35))o=due[Math.random()*Math.min(5,due.length)|0];else if(fresh&&young<10)o=fresh;else o=R.filter(o=>S.w[o.i]).sort((a,b)=>S.w[a.i].d-S.w[b.i].d)[0]||fresh||all[Math.random()*all.length|0];
 if(!S.w[o.i]){S.w[o.i]={s:o.own||o.n<=S.at?1:0,d:0};save()}recent.push(o.i);while(recent.length>4)recent.shift();return o}
function kind(o){const s=st(o),ok={hear:1,say:!quiet,read:pure(o),spell:pure(o)&&o.j.length<=8,write:1};
 if(s===0&&!only)return'meet';let k=mode==='mix'?(s<6?['hear','hear','say','read','spell','write'][Math.max(0,s)]:mix(['hear','say','read','spell','write'])[0]):mode==='write'?(s%2&&ok.spell?'spell':'write'):mode;
 if(k==='say'&&!ok.say)k='spell';if(!ok[k])k=o.x?'hear':'write';return k}
async function turn(){const my=++live;hush();onQuiet=null;const o=pickWord(),k=kind(o);const r=await PLAY[k](o,my);if(my!==live)return;r?pass(o):fail(o);reveal(o,r)}
const start=(md,o=null)=>{mode=md;only=o;turn()};

// ---- 看答案 ----
function reveal(o,ok){const my=++live;head(ok===undefined?'':ok?'星星亮了':'再看一眼',big(wordRuby(o)),el('p',{textContent:o.z,style:'font-size:20px;color:#fff'}));cry(ok===false?'wow':'joy');
 if(o.x)m.append(sentence(o),P(`${o.w&&o.w!=='你'?o.w+'：':''}${o.t}`));if(o.p)m.append(el('div',{className:'tip',textContent:o.p}));
 m.append(row(btn('聽這個詞',()=>word(o)),...(o.x?[btn('聽整句',()=>clip(o)),btn('慢慢聽',()=>clip(o,.7))]:[])));
 if(ok===undefined){m.append(btn('練這個詞',()=>{if(!S.w[o.i]||st(o)>=MAX)S.w[o.i]={s:1,d:0};start('mix',o)},'go'));if(st(o)<MAX)m.append(row(btn('我早就會了',()=>{S.w[o.i]={s:MAX,d:0};save();home()})))}
 else{const g=btn('下一個',()=>{if(only&&ok)only=null;turn()},'go');g.id='next';m.append(g,row(btn('我早就會了，別再出',()=>{S.w[o.i]={s:MAX,d:0};save();only=null;turn()})));if(!quiet)clip(o)}
 if(o.own)m.append(row(btn('刪掉這個詞',()=>{S.own=S.own.filter(x=>x.j!==o.j);delete S.w[o.i];index();save();find()})))}

// ---- 練法。每一個都回傳有沒有答對 ----
const options=(list,good,lang)=>new Promise(ok=>{let miss=0;const d=el('div',{className:'opt'});mix(list).forEach(t=>{const b=btn(t,()=>{if(b.classList.contains('nope'))return;if(t===good){b.className='yes';b.dataset.ok=1;cry('joy');setTimeout(()=>ok(!miss),420)}else{miss++;b.className='nope';cry('wow');if(miss>1)ok(false)}},'');if(lang)b.lang=lang;if(t===good)b.dataset.good=1;d.append(b)});m.append(d)});
const near=(o,f,n=3)=>{const out=[],c=mix(all.filter(x=>x!==o&&!x.own&&x.j!==o.j&&Math.abs(x.n-(o.n||S.at||1))<14&&!!isKata(x)===!!isKata(o)&&f(x)!==f(o)));const more=mix(W.filter(x=>x.j!==o.j&&f(x)!==f(o)));for(const x of [...c,...more]){if(out.length>=n)break;const v=f(x);if(!out.includes(v)&&!v.includes(f(o))&&!f(o).includes(v))out.push(v)}return out};
// 長得像、聽起來像的假名
const LOOK='シツ ソン クタケ コユヨ ウワフ アマ チテ ルレ スヌ ラヲ メナ ハバパ ヒビピ フブプ ヘベペ ホボポ カガ キギ サザ トド ラフ さきち ぬめ ねれわ るろ はほ いり こに たな つう くへ もし かが きぎ くぐ けげ こご さざ しじ すず せぜ そぞ ただ てで とど はばぱ ひびぴ ふぶぷ へべぺ ほぼぽ'.split(' ');
const twist=w=>{const out=new Set(),C=[...w];for(let t=0;t<200&&out.size<3;t++){const a=[...C],i=Math.random()*a.length|0,c=a[i],r=Math.random();if((c==='ー'||c==='っ'||c==='ッ')&&a.length>2&&r<.4)a.splice(i,1);else if(r<.12&&i&&!/[ーっッゃゅょャュョん]/.test(c+a[i-1]))a.splice(i,0,/[ァ-ヶ]/.test(c)?'ッ':'っ');else{const g=mix(LOOK.filter(x=>x.includes(c)))[0];if(!g)continue;a[i]=mix([...g].filter(x=>x!==c))[0]}const v=a.join('');if(v!==w)out.add(v)}
 const pool=mix(W.filter(x=>pure(x)&&x.j!==w&&Math.abs(x.j.length-w.length)<2));while(out.size<3)out.add(pool.pop().j);return[...out]};
const PLAY={
 // 第一次見面：在句子裡把它找出來
 async meet(o){head(`第 ${o.n} 關的新詞`,P('在下面的句子裡，找出'),el('div',{className:'big s',textContent:o.z}));m.append(P(o.t));const d=sentence(o,{gloss:false});d.classList.add('pick');m.append(d);if(!quiet){m.append(row(btn('再聽一次',()=>clip(o)),btn('慢慢聽',()=>clip(o,.7))));clip(o)}
  return new Promise(ok=>[...d.children].forEach((b,i)=>{const good=o.h.includes(i);if(good)b.dataset.good=1;b.onclick=()=>{b.classList.add(good?'yes':'nope');if(good){cry('joy');setTimeout(()=>ok(true),450)}else{cry('wow');if(!b.querySelector('small'))b.append(el('small',{textContent:o.g[i]||''}))}}}))},
 // 聽聲音選意思；安靜時改成看句子補空格
 async hear(o,my){const swap=()=>{if(my===live)turnAs('hear',o)};
  if(quiet){if(o.x){head('補回句子',P(o.t),big());$('#q .big').replaceWith(P('空格裡是哪個詞？'));m.append(sentence(o,{gap:true}));return options([o.j,...near(o,x=>x.j)],o.j,'ja')}head('看意思',P('哪一個是'),el('div',{className:'big s',textContent:o.z}));return options([o.j,...near(o,x=>x.j)],o.j,'ja')}
  onQuiet=swap;const solo=voice('ja')||!o.x;head('用聽的',P(solo?'聽到的是什麼意思？':'畫線的詞是什麼意思？'));if(solo){const h=btn('看文字',()=>h.replaceWith(ja('span',{textContent:o.j,style:'font-size:24px;font-weight:700'})));m.append(el('div',{className:'row c'},btn('再聽一次',()=>word(o)),btn('慢慢聽',()=>word(o,.6)),h))}else m.append(sentence(o,{gloss:false}),row(btn('再聽一次',()=>clip(o)),btn('慢慢聽',()=>clip(o,.7))));word(o);return options([o.z,...near(o,x=>x.z)],o.z)},
 // 看漢字選讀音；沒有漢字的詞，聽了選正確的寫法
 async read(o){if(o.k){head('怎麼唸',big(o.k),P(o.z));return options([o.j,...twist(o.j)],o.j,'ja')}
  head(isKata(o)?'認片假名':'認字',P(quiet?'哪一個寫對了？':'聽到的是哪一個？'),el('div',{className:'big s',textContent:o.z}),...(isKata(o)?[ja('p',{textContent:hira(o.j)})]:[]));if(!quiet){m.append(row(btn('再聽一次',()=>word(o))));word(o)}return options([o.j,...twist(o.j)],o.j,'ja')},
 // 拼出來
 async spell(o){const w=[...o.j],kt=isKata(o),lock=ja('div',{className:'lock'},...w.map(()=>el('span'))),tiles=ja('div',{className:'tiles'});head('拼出來',el('div',{className:'big s',textContent:o.z}),...(kt?[ja('p',{textContent:hira(o.j)})]:o.k?[ja('p',{textContent:o.k})]:[]),lock);
  let i=0,miss=0;const now=()=>[...lock.children].forEach((c,x)=>c.className=x===i?'now':'');now();const pool=mix([...(kt?'アカサタナハマヤラワイキシチニヒミリウクスツヌフムルンコソトノモロ':'あかさたなはまやらわいきしちにひみりうくすつぬふむるんこそとのもろ')].filter(c=>!w.includes(c)));
  return new Promise(ok=>{const put=c=>{lock.children[i].textContent=c;i++;now();if(i===w.length){cry('joy');setTimeout(()=>ok(miss<3),420)}};
   mix([...w,...pool.slice(0,Math.max(3,10-w.length))]).forEach(c=>{const b=btn(c,()=>{if(i>=w.length)return;if(c===w[i]){b.disabled=true;put(c)}else{miss++;b.classList.add('nope');cry('wow');if(kt&&!b.querySelector('small')&&c!=='ー')b.append(el('small',{textContent:hira(c)}));setTimeout(()=>b.classList.remove('nope'),450)}},'');b.dataset.c=c;tiles.append(b)});
   m.append(tiles,row(btn('給我下一個音',()=>{miss=9;const b=[...tiles.children].find(b=>!b.disabled&&b.dataset.c===w[i]);if(b){b.disabled=true;put(w[i])}}),...(quiet?[]:[btn('聽一下',()=>{miss=Math.max(miss,1);word(o)})])))})},
 // 開口說整句
 async say(o,my){onQuiet=()=>{if(my===live)turnAs('spell',o)};head('說出口',P(o.x?'用日文說整句，空格要放':'大聲說出來'),el('div',{className:'big s',textContent:o.z}));if(o.x)m.append(P(o.t),sentence(o,{gap:true}));
  const heard=ja('p',{style:'font-size:20px;color:var(--ink)'}),mic=btn('開口說',null,'go');mic.id='mic';const SR=window.SpeechRecognition||window.webkitSpeechRecognition,good=[o.j,o.k,o.f].filter(Boolean).map(norm);let hint=0;
  return new Promise(ok=>{const extra=row(btn('聽示範',()=>{hint=1;clip(o)}),btn('現在不方便說',()=>{quiet=true;turnAs('spell',o)}));
   const self=()=>{if(!extra.querySelector('.me')){const b=btn('我有說對',()=>ok(true));b.classList.add('me');extra.prepend(b)}};
   const check=a=>{const n=a.map(norm);heard.textContent='聽到：'+a[0];if(n.some(t=>good.some(g=>t.includes(g)))){cry('joy');mic.disabled=true;setTimeout(()=>ok(!hint),800)}else{cry('wow');mic.textContent='再說一次';self()}};
   let rec=null;mic.onclick=()=>{if(rec)return rec.done();hush();if(!SR){heard.textContent='這支手機不能辨識聲音。說完自己對答案就好。';self();return}
    // iPhone 常常只給暫時結果，所以停頓 1.6 秒就當作說完
    let got=[],t1,fin=0;const x=new SR();x.lang='ja-JP';x.maxAlternatives=5;x.interimResults=true;const end=f=>{if(fin)return;fin=1;clearTimeout(t1);clearTimeout(t2);try{x.abort()}catch{}rec=null;mic.textContent='開口說';f()},done=()=>end(()=>{if(my!==live)return;got.length?check(got):(heard.textContent='沒聽到聲音，再試一次，或自己對答案。',self())}),t2=setTimeout(done,9000);rec={done};
    mic.textContent='在聽，說完點一下';if(!S.mic){S.mic=1;save();heard.textContent='辨識由手機處理，聲音可能會送到 Apple 或 Google，app 不會存。'}
    x.onresult=e=>{const R=[...e.results],one=R.map(r=>r[0].transcript).join('');if(!one.trim())return;got=R.length===1?[...R[0]].map(a=>a.transcript):[one];heard.textContent=one;clearTimeout(t1);t1=setTimeout(done,1600);if(R.at(-1).isFinal)done()};
    x.onerror=done;x.onend=done;try{x.start()}catch{done()}};m.append(mic,heard,extra)})},
 // 用手指寫，長的詞用鍵盤打
 async write(o){const w=o.k||kana(o),C=[...w],hand=C.length<=4&&!/[^ぁ-んァ-ヶー一-龠々〆]/.test(w);head(hand?'寫出來':'打出來',el('div',{className:'big s',textContent:o.z}),ja('p',{textContent:hira(o.j)}));
  if(!hand)return new Promise(ok=>{let miss=0;const i=ja('input',{id:'type',type:'text',autocomplete:'off',placeholder:'用日文鍵盤打'}),n=P(''),f=el('form',{className:'row',onsubmit:e=>{e.preventDefault();const v=norm(i.value);if([o.j,o.k,o.f].filter(Boolean).map(norm).includes(v))ok(miss<2);else if(v){miss++;cry('wow');n.textContent=miss>1?'還是不對的話，按「看答案」。':'差一點，再看看。'}}},i,el('button',{className:'t',textContent:'好了'}));m.append(f,n,row(btn('看答案',()=>ok(false))))});
  const pads=el('div',{className:'pads'}),inks=C.map(c=>{const cv=el('canvas',{width:480,height:480}),g=cv.getContext('2d');g.lineWidth=20;g.lineCap=g.lineJoin='round';g.strokeStyle='#12313a';let on=false,used=false;const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*480/r.height]};cv.onpointerdown=e=>{on=used=true;try{cv.setPointerCapture(e.pointerId)}catch{}g.beginPath();g.moveTo(...at(e));g.lineTo(...at(e));g.stroke()};cv.onpointermove=e=>{if(on){g.lineTo(...at(e));g.stroke()}};cv.onpointerup=cv.onpointercancel=()=>on=false;pads.append(el('div',{className:'pad'+(C.length<2?' one':'')},ja('i',{textContent:c}),cv));return()=>g.clearRect(0,0,480,480)});
  const show=v=>pads.childNodes.forEach(p=>p.classList.toggle('on',v)),act=el('div',{style:'display:grid;gap:10px'});let peek=0;m.append(pads,act);
  return new Promise(ok=>{const ask=()=>{show(false);act.replaceChildren(btn('對答案',judge,'go'),row(btn('先看一眼',async()=>{peek=1;show(true);await wait(1500);show(false)}),btn('擦掉',()=>inks.forEach(f=>f()))))},judge=()=>{show(true);act.replaceChildren(P('橘色的是正確寫法，跟你的一樣嗎？'),btn('寫對了',()=>ok(!peek),'go'),row(btn('再寫一次',()=>{inks.forEach(f=>f());ask()}),btn('忘記了',()=>ok(false))))};ask()})}
};
async function turnAs(k,o){const my=++live;hush();onQuiet=null;const r=await PLAY[k](o,my);if(my!==live)return;r?pass(o):fail(o);reveal(o,r)}

// ---- 流星雨：看中文，抓住掉下來的日文 ----
const pool=()=>{const a=room().filter(met);return a.length>=8?a:room().filter(o=>o.own||o.n<=S.at||met(o))};
async function meteor(){const my=++live;hush();const P0=pool(),deck=mix(P0).sort((a,b)=>Math.min(3,Math.max(0,st(a)))-Math.min(3,Math.max(0,st(b)))).slice(0,24),rounds=mix(deck).slice(0,10),lost=[];let speed=10000;
 for(const o of rounds){head(`流星雨　還有 ${rounds.length-rounds.indexOf(o)} 顆`);$('#q').remove();$('#face').remove();const sky=ja('div',{id:'fall'});top_.append(sky);m.append(P('抓住'),el('h1',{textContent:o.z}));
  const cast=mix([o,...mix(P0.filter(x=>x!==o&&x.z!==o.z&&x.j!==o.j)).slice(0,3)]),W0=sky.clientWidth,H=sky.clientHeight,an=[];let miss=0;
  const got=await new Promise(ok=>{let left=cast.length;cast.forEach((x,i)=>{const b=el('button',{type:'button'},el('span',{},x.k||x.j));if(x===o)b.dataset.good=1;sky.append(b);const lane=W0/2,px=(i%2)*lane+Math.random()*Math.max(0,lane-b.offsetWidth-8)+4,X=Math.max(2,Math.min(px,W0-b.offsetWidth-4)),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const a=b.animate(still?[{transform:`translate(${X}px,${20+i*H/4.6}px)`},{transform:`translate(${X}px,${20+i*H/4.6}px)`}]:[{transform:`translate(${X}px,${-90-(i>>1)*40}px)`},{transform:`translate(${X}px,${H}px)`}],{duration:speed+i*900,delay:i*350,fill:'both'});an.push(a);a.onfinish=()=>{if(x===o)ok(false);else if(!--left)ok(false)};
    b.onpointerdown=b.onclick=()=>{if(b.dataset.done)return;b.dataset.done=1;if(x===o){an.forEach(z=>z.pause());b.classList.add('hit');b.append(el('small',{textContent:x.k?x.j:x.z}));ok(true)}else{miss++;b.classList.add('bad');b.append(el('small',{textContent:x.z}))}}})});
  if(my!==live)return;an.forEach(a=>a.pause());if(got&&!miss)speed=Math.max(5500,speed*.92);else{speed=Math.min(12000,speed*1.1);lost.push(o)}
  if(!got)m.append(ja('h2',{textContent:`是「${o.k?o.k+'（'+o.j+'）':o.j}」`}));if(!quiet)word(o);await wait(got?1100:2200);if(my!==live)return}
 lost.forEach(o=>{S.w[o.i]={s:Math.max(1,st(o)),d:0}});save();head('流星雨',el('div',{className:'big s',textContent:lost.length?`抓到 ${rounds.length-lost.length} 顆`:'全部抓到了'}));cry('joy');
 if(lost.length)m.append(P('這幾顆溜走了，之後練習會先遇到它們。點一下可以看。'),wordList(lost));m.append(btn('再來一場',meteor,'go'),row(btn('回星空',home)))}

// ---- 只用耳朵：日文，停一下，中文，例句 ----
async function listen(){const my=++live;hush();let lock;try{lock=await navigator.wakeLock?.request('screen')}catch{}quiet=false;const P0=pool(),q=mix(P0.length?P0:W.slice(0,40));let stop=false,skip=null;const pause=t=>Promise.race([wait(t),new Promise(r=>skip=r)]);
 for(let i=0;my===live;i=(i+1)%q.length){const o=q[i];head('只用耳朵',big('？'),P('先在心裡想意思'));const g=btn(stop?'繼續':'暫停',()=>{stop=!stop;g.textContent=stop?'繼續':'暫停';if(stop)hush()},'go');let next=false;m.append(g,row(btn('下一個',()=>{next=true;hush();skip?.()}),btn('這個我要練',()=>{lock?.release?.();if(!S.w[o.i])S.w[o.i]={s:1,d:0};start('mix',o)})),P('手機放著，跟著唸。螢幕要亮著，聲音才不會停。'));
  const step=async f=>{while(stop&&my===live&&!next)await wait(200);if(my!==live||next)return;await f()};
  await step(()=>word(o));await step(()=>pause(2200));await step(async()=>{$('#q').replaceChildren(big(wordRuby(o)),el('p',{textContent:o.z,style:'font-size:20px;color:#fff'}));if(voice('zh')){hush();await tts(o.z.replace(/[（(].*?[）)]/g,''),'zh',1)}});await step(()=>pause(500));
  if(o.x)await step(async()=>{m.append(sentence(o),P(o.t));await clip(o)});await step(()=>pause(2000))}lock?.release?.()}

// ---- 清單、搜尋、自己加詞 ----
const wordList=l=>el('div',{className:'list'},...l.map(o=>{const s=st(o);return el('button',{type:'button',onclick:()=>reveal(o)},ja('b',{textContent:o.k||o.j}),el('span',{textContent:(o.k?o.j+'　':'')+o.z}),el('em',{className:s>0?'lit':'',textContent:s>=MAX?'★':s>0?'☆':'・'}))}));
const names=STAGES.flatMap(s=>s.c.flatMap(([,t])=>t.split('\n').map(x=>x.split('|')[0]))),chap=STAGES.flatMap(s=>s.c.map(c=>[s.n,c[0]]));
function level(n){live++;hush();head(`第 ${n} 關`,el('div',{className:'big s',textContent:names[n-1]}));const l=W.filter(o=>o.n===n);m.append(l.length?wordList(l):P('這一關是複習，沒有新的詞。'))}
function find(q=''){live++;hush();head('找詞',P('日文、漢字、中文都可以找'));const i=el('input',{id:'find',type:'search',value:q,placeholder:'例如：貓、ねこ、駅',autocomplete:'off'}),out=el('div',{style:'display:grid;gap:12px'});
 const draw=()=>{const t=i.value.trim(),n=norm(t),l=t?all.filter(o=>o.z.includes(t)||norm(o.j).includes(n)||o.k?.includes(t)).sort((a,b)=>a.j.length-b.j.length).slice(0,40):S.own.map(o=>by['*'+o.j]);out.replaceChildren();if(l.length)out.append(...(t?[]:[el('h2',{textContent:'你加的詞'})]),wordList(l));else if(t)out.append(P('課程裡沒有這個詞，可以自己加。'));
  const J=ja('input',{id:'addj',placeholder:'日文（平假名或片假名）',autocomplete:'off',value:/^[ぁ-んァ-ヶー]+$/.test(t)?t:''}),K=ja('input',{id:'addk',placeholder:'漢字（可以不填）',autocomplete:'off',value:/^[^ァ-ヶa-zA-Z]*[ぁ-ん]+$/.test(t)&&!/^[ぁ-ん]+$/.test(t)?t:''}),Z=el('input',{id:'addz',placeholder:'中文意思',autocomplete:'off'}),msg=P('');
  out.append(el('h2',{textContent:'加一個自己聽到的詞'}),el('form',{style:'display:grid;gap:8px',onsubmit:e=>{e.preventDefault();const j=J.value.trim(),z=Z.value.trim(),k=K.value.trim();if(!/^[ぁ-んァ-ヶー\s]+$/.test(j))return msg.textContent='日文請用平假名或片假名填。';if(!z)return msg.textContent='填一下中文意思，之後才能練。';S.own=[{j,z,...(k?{k}:{})},...S.own.filter(x=>x.j!==j)];S.w['*'+j]={s:1,d:0};index();save();find()}},J,K,Z,msg,el('button',{className:'t',textContent:'加進我的星空'})))};
 i.oninput=draw;m.append(i,out);draw()}

// ---- 星空 ----
const rnd=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>(h=Math.imul(h^h>>>15,2246822507)+0x6d2b79f5|0,((h^h>>>13)>>>0)/4294967296)};
const SP='M0-1L.24-.32L.95-.31L.38.12L.59.81L0 .4L-.59.81L-.38.12L-.95-.31L-.24-.32Z';
let ch=null;
function skySVG(){let o='';const bg=rnd('bg'+ch);for(let i=0;i<46;i++)o+=`<circle cx="${bg()*400|0}" cy="${bg()*318|0}" r="${(.5+bg()*.7).toFixed(1)}" fill="#8fc4bd" opacity=".45"/>`;
 for(let i=0;i<10;i++){const n=ch*10+i+1,ws=W.filter(x=>x.n===n),r=rnd('L'+n),R=i<3?0:i<7?1:2,c=R===1?i-3:R?i-7:i,w=R===1?100:124,x0=(R===1?0:14)+c*w,y0=6+R*104,k=ws.length||1;
  const pt=ws.map((_,j)=>[x0+w*.5+(j-(k-1)/2)*Math.min(14,(w-30)/k),y0+16+r()*56]);const lit=ws.map(met),any=lit.some(Boolean);
  o+=`<g data-n="${n}" role="button" tabindex="0" aria-label="第 ${n} 關 ${names[n-1]}"><rect x="${x0}" y="${y0}" width="${w}" height="102" fill="#fff" fill-opacity="0"/><path d="${pt.map((p,j)=>(j?'L':'M')+p.map(v=>v.toFixed(1))).join('')}" fill="none" stroke="#9fd6cc" stroke-width="1" opacity="${any?.55:.16}"/>`+
   pt.map(([x,y],j)=>{const s=st(ws[j]);return s>0?`<path d="${SP}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(4+s*.75).toFixed(1)})" fill="${s>=MAX?'#fff6d0':'#ffe07a'}"/>`:`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#5f9a96"/>`}).join('')+`<text x="${x0+w/2}" y="${y0+92}">${n}</text></g>`}
 return`<svg id="sky" viewBox="0 0 400 320">${o}</svg>`}
function home(){live++;hush();only=null;onQuiet=null;if(S.at==null)return ask();
 const lit=all.filter(met).length;if(ch==null){const last=W.filter(met).pop();ch=Math.min(30,Math.max(0,((last?.n||S.at||1)-1)/10|0))}
 const bar=el('div',{id:'bar'},btn('前一章',()=>{ch=(ch+30)%31;home()},''),el('b',{textContent:chap[ch][1]}),btn('下一章',()=>{ch=(ch+1)%31;home()},''));top_.replaceChildren(bar,el('div',{innerHTML:skySVG()}));
 top_.querySelectorAll('#sky g').forEach(g=>{g.onclick=()=>level(+g.dataset.n);g.onkeydown=e=>{if(e.key==='Enter')level(+g.dataset.n)}});
 m.replaceChildren(ja('h1',{textContent:'ことば星'}),P(lit?`你點亮了 ${lit} 個詞。練一個也好，隨時可以走。`:'每認識一個詞，就點亮一顆星。練一個也好，隨時可以走。'));
 const kt=btn('只練片假名',()=>{S.kata=!S.kata;save();home()});kt.setAttribute('aria-pressed',!!S.kata);const n=pool().length;
 const door=(t,s,f,c='')=>el('button',{type:'button',className:c,onclick:f},el('b',{textContent:t}),s);
 m.append(btn('來一個詞',()=>start('mix'),'go'),row(btn('只練說',()=>start('say')),btn('只練寫',()=>start('write')),btn('只練聽',()=>start('hear')),kt),
  el('div',{className:'doors'},n>=8?door('流星雨','看中文，抓日文，一場一分鐘',meteor,'w'):door('流星雨',`再點亮 ${8-n} 個詞就能玩`,()=>start('mix'),'w'),door('只用耳朵','走路、做家事時放著聽',listen,'w'),door('找詞、加詞','動畫裡聽到的也能加',()=>find()),door('調整起點',S.at?`第 ${S.at} 關以前的詞先出`:'還沒開始玩劇情',ask)));
 const alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!alone)m.append(P(/iPhone|iPad/.test(navigator.userAgent)?'放到手機桌面：用 Safari 打開，按分享，再選「加入主畫面」。':'放到手機桌面：按瀏覽器選單，再選「加到主畫面」或「安裝應用程式」。'));
 else m.append(row(Object.assign(el('a',{className:'t',href:'../index.html',textContent:'去玩劇情課'}),{style:'text-decoration:none;color:inherit;display:grid;place-items:center'})))}
// 篩一遍已經會的詞（例如在別的 app 學過的）。會的詞過幾天才抽問，拼得出來才算真的會
function sift(){live++;hush();const l=W.filter(o=>!S.w[o.i]&&o.n>(S.sift||0)),set=new Set();if(!l.length)return home();const cut=l[Math.min(15,l.length-1)].n;l.splice(l.findLastIndex(o=>o.n===cut)+1);
 head('篩一遍',el('div',{className:'big s',textContent:'點你已經會的'}),P(`第 ${l[0].n===l.at(-1).n?l[0].n:l[0].n+' 到 '+l.at(-1).n} 關的詞。不確定的就別點。`));
 const d=el('div',{className:'sift'});l.forEach(o=>{const b=el('button',{type:'button',onclick:()=>{set.has(o)?set.delete(o):set.add(o);b.setAttribute('aria-pressed',set.has(o))}},ja('b',{},wordRuby(o)));b.setAttribute('aria-pressed',false);d.append(b)});
 const keep=()=>{set.forEach(o=>S.w[o.i]={s:4,d:Date.now()+DAY*(1+Math.random()*9)});S.sift=l.at(-1).n;ch=null;save()};
 m.append(d,btn('下一頁',()=>{keep();set.size<4?enough():sift()},'go'),row(btn('先到這裡',()=>{keep();home()})))}
function enough(){head('篩一遍',el('div',{className:'big s',textContent:'大概就是這裡了'}),P('後面的詞多半還沒學過，就從這附近開始練。'));cry('joy');m.append(btn('開始練',()=>start('mix'),'go'),row(btn('再篩一頁',sift),btn('回星空',home)))}
// 劇情玩到第幾關：玩過的詞直接練，沒玩過的從認識開始
function ask(){live++;hush();const first=S.at==null;top_.replaceChildren(el('div',{id:'bar'},el('b',{textContent:'ことば星',lang:'ja'})),el('div',{id:'q'},el('div',{className:'big s',textContent:'劇情課玩到第幾關了？'}),P('玩過的詞會直接拿來練，還沒遇過的詞會慢慢介紹。')),el('div',{id:'face',innerHTML:`<svg viewBox="-70 -140 160 150">${cat(0,0,1,'mochi')}</svg>`}));m.replaceChildren();
 const i=el('input',{id:'at',type:'number',min:0,max:Object.keys(READY).length,inputMode:'numeric',value:S.at??4}),n=P(''),v=()=>Math.max(0,Math.min(Object.keys(READY).length,+i.value|0)),d=()=>n.textContent=v()?`第 ${v()} 關　${names[v()-1]}`:'還沒開始玩';i.oninput=d;d();
 m.append(el('div',{className:'step'},btn('−',()=>{i.value=Math.max(0,v()-1);d()},''),i,btn('＋',()=>{i.value=Math.min(Object.keys(READY).length,v()+1);d()},'')),n,btn(first?'開始':'好了',()=>{S.at=v();ch=null;save();home()},'go'),P('在多鄰國或別的地方學過？先把會的詞挑出來，就不用從頭練。'),row(btn('篩一遍我會的詞',()=>{S.at=v();S.sift=0;save();sift()})))}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
