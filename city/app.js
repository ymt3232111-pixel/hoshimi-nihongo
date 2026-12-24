// 星見城：地圖、進店、對話、買東西、打工、節日、日記。存檔在 localStorage 的 machi
{
const $=s=>document.querySelector(s),bar=$('#bar'),stage=$('#stage'),pn=$('#panel');
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!=null&&x!==false));return e},ja=(t,p,...k)=>{const e=el(t,p,...k);e.lang='ja';return e};
const btn=(x,f,c='t')=>el('button',{type:'button',className:c,onclick:f},x),row=(...k)=>el('div',{className:'row'},...k),P=(x,c='')=>el('p',{textContent:x,className:c}),wait=t=>new Promise(r=>setTimeout(r,t)),mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return{}}};
const S={yen:3000,bag:{},mem:{},seen:{},papers:[],diary:{},lv:1,mouth:0,...get('machi')},save=()=>{try{localStorage.setItem('machi',JSON.stringify(S))}catch{}};
// 測試用：網址加 ?t=2027-07-07T20:00&w=rain 可以看別的日子
const Q=new URLSearchParams(location.search),T0=Date.now(),FAKE=Q.get('t')&&new Date(Q.get('t'));
const now=()=>FAKE?new Date(+FAKE+Date.now()-T0):new Date();
let D={};
function today(){const d=now(),k=CAL.key(d),per=CAL.period(d),f=CAL.fest(d),b=S.bday===k%1e4;D={d,k,per,h:d.getHours()+d.getMinutes()/60,wx:Q.get('w')||CAL.weather(d),se:CAL.season(d),fests:b?['bday',...f]:f,hol:CAL.holiday(d),night:per==='ni',ny:k%1e4===101};D.f=D.fests[0];
 if(S.day!==k){if(S.day)S.yen+=1000;S.gift=!!S.day;S.day=k;S.did={};S.job={};S.log=[];S.err=0;save()}return D}
const f0=()=>D.f&&FEST[D.f];
const isOpen=p=>{const o=PLACE[p];if(D.fests.some(f=>FEST[f][2]===p))return true;if(!o.h)return true;if(D.ny&&!['conv','eki'].includes(p))return false;if(o.off?.includes(D.d.getDay()))return false;return D.h>=o.h[0]&&D.h<o.h[1]};
const once=(k,v)=>{(S.did[k]??=[]).push(v);S.seen[v]=D.k;save()};

// ---- 文字：漢字《讀音》變成注音，片假名上面標平假名 ----
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const ruby=(s,kt=S.lv<3)=>{const f=document.createDocumentFragment();for(const p of s.split(/([一-龠々ヶ0-9]+《[^》]*》|[ァ-ヶ][ァ-ヶー]*)/)){if(!p)continue;const m=/^(.*)《(.*)》$/.exec(p);if(m)f.append(el('ruby',{},m[1],el('rt',{textContent:hira(m[2])})));else if(kt&&/^[ァ-ヶ]/.test(p))f.append(el('ruby',{},p,el('rt',{textContent:hira(p)})));else f.append(p)}return f};
const J=(s,t='span')=>ja(t,{},ruby(s)),jt2=l=>l.ch.map(c=>c[0]).join('');
const obj=id=>ITEM[id][0].replace(/=\S+/g,'').replace(/ /g,'');
const pic=(k,s=1)=>{const p=PROP[k],w=Math.max(p[1],p[2])+6;return`<svg viewBox="${-w} ${-w} ${w*2} ${w*2}" aria-hidden="true">${p[0]()}</svg>`},Pic=k=>{const e=el('span',{innerHTML:pic(k)});return e.firstChild};
let tt;const toast=t=>{let e=$('#toast');if(!e){e=el('div',{id:'toast'});e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.className='on';clearTimeout(tt);tt=setTimeout(()=>e.className='',2400)};

// ---- 聲音 ----
const A=new Audio(),PK={},CL={};let tok=0,mute=false,AC;
const tone=(f,t=0,d=.3,ty='sine',v=.08,to)=>{if(mute)return;try{AC??=new(window.AudioContext||window.webkitAudioContext)();AC.resume?.();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d)}catch{}};
const FX={door(){[659,523,784].forEach((f,i)=>tone(f,i*.18,.6,'triangle'))},coin(){tone(1568,0,.18,'square',.03);tone(2093,.07,.25,'square',.03)},pop(){tone(620,0,.12,'sine',.1,900)},star(){[988,1319,1568].forEach((f,i)=>tone(f,i*.08,.35,'sine',.06))},bell(){tone(110,0,3.4,'sine',.3);tone(166,0,2.6,'triangle',.1);tone(293,0,1.2,'sine',.05)},boom(){tone(700,0,.5,'sine',.03,1500);tone(90,.5,.7,'triangle',.25,30)},no(){tone(220,0,.25,'triangle',.08,160)}};
const load=p=>{if(!VP[p])return Promise.resolve();return PK[p]??=fetch(`v/${p}.json?v=${VP[p]}`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{Object.assign(CL,j)}).catch(()=>{delete PK[p]})};
const hush=()=>{tok++;A.pause();document.querySelectorAll('.talk').forEach(e=>e.classList.remove('talk'))};
const play=async(l,rate=1)=>{hush();const my=tok;if(mute||!l)return;if(!CL[l.k])await Promise.all(packs.map(load));if(my!==tok||!CL[l.k])return;const f=CAST[l.w]&&$('#stage #'+CAST[l.w].id);f?.classList.add('talk');A.src='data:audio/mpeg;base64,'+CL[l.k];A.playbackRate=rate*(S.lv===1&&l.w!=='u'?.92:1);try{A.preservesPitch=A.webkitPreservesPitch=true}catch{}return new Promise(ok=>{const e=()=>{f?.classList.remove('talk');ok()};A.onended=A.onerror=A.onpause=e;A.play().catch(e)})};
let packs=['common'];
const nl=(n,i=0)=>NODE[n]?.st.filter(s=>s.t==='l')[i]?.l;

// ---- 流程控制：離開畫面時，舊的流程就停在原地 ----
let run=0;const never=new Promise(()=>{});
const until=f=>{const r=run;return new Promise(ok=>f(v=>{if(r===run)ok(v)}))};
const clear=()=>pn.replaceChildren(),top=()=>{if(innerWidth<900)scrollTo({top:0});pn.scrollTop=0};
const next=(t='繼續')=>until(ok=>{const b=btn(t,ok,'go');b.id='next';pn.append(b)});
function head(title,back,bt='回地圖'){bar.replaceChildren(back?btn(bt,back,''):el('a',{href:'../index.html',textContent:'首頁'}),el('b',{},title),(()=>{const b=btn('靜音',()=>{mute=!mute;if(mute)hush();b.setAttribute('aria-pressed',mute)},'');b.setAttribute('aria-pressed',mute);return b})())}

// ---- 一句台詞。點一下看中文，點兩下收進「忘記的詞」 ----
let TW;const words=()=>TW??=fetch('../tango/words.js').then(r=>r.text()).then(t=>new Function(t.replace(/;?\s*$/,'')+';return W')()).catch(()=>{TW=null;return[]});
async function forget(c){const j=plain(c[0]).replace(/[「」、。！？…]/g,''),k=kanaOf(c[0]).replace(/[「」、。！？…]/g,''),W=await words(),w=W.filter(o=>(o.k&&j.startsWith(o.k))||(o.j.length>1&&(k.startsWith(o.j)||j.startsWith(o.j)))).sort((a,b)=>b.j.length-a.j.length)[0];if(!w)return toast('單字表裡還沒有這個詞');const F=get('wasure');F[w.j]={st:0,due:0,x:0,t:Date.now()};localStorage.setItem('wasure',JSON.stringify(F));toast(`「${w.j}」收進忘記的詞了`)}
const lineEl=l=>{const d=ja('div',{className:'jp'});l.ch.forEach(c=>{const b=el('button',{type:'button'},ruby(c[0]));let t=0;b.onclick=()=>{const n=Date.now();if(n-t<350){t=0;b.classList.add('fg');forget(c);return}t=n;const s=b.querySelector('small');s?s.remove():b.append(el('small',{lang:'zh-Hant',textContent:c[1]}))};d.append(b)});return d};
const tag=w=>{const e=el('div',{id:'who',className:w},ruby(NAME[w]));if(w!=='u')e.lang='ja';return e};
const zhEl=l=>{if(S.lv===1)return P(l.zh,'zh');const b=btn('看中文',()=>b.replaceWith(P(l.zh,'zh')));return b};
async function say(l,go){clear();pn.append(tag(l.w),lineEl(l),zhEl(l),row(btn('再聽一次',()=>play(l)),btn('慢慢聽',()=>play(l,.65))));play(l);await next(go)}
const face=(w,e)=>{const x=CAST[w]&&$('#stage #'+CAST[w].id);if(x)x.dataset.e=e};

// ---- 開口說：手機聽你說，比對最像的一句 ----
const norm=t=>hira(t.normalize('NFKC')).replace(/[\s、。！？!?.,・「」…〜~]/g,'');
const sim=(a,b)=>{const g=s=>{const m=new Map();for(let i=0;i<s.length-1;i++){const k=s.slice(i,i+2);m.set(k,(m.get(k)||0)+1)}return m};if(a===b)return 1;const x=g(a),y=g(b);let n=0;x.forEach((v,k)=>n+=Math.min(v,y.get(k)||0));return 2*n/Math.max(1,a.length+b.length-2)};
const match=(said,os)=>{const n=said.map(norm);let best=null,bs=0;os.forEach(o=>{const f=[norm(plain(jt2(o.l))),norm(kanaOf(jt2(o.l)))];for(const s of n)for(const t of f){const v=sim(s,t);if(v>bs){bs=v;best=o}}});if(bs>=.6)return best;return os.find(o=>o.re&&n.some(s=>o.re.test(s)))||(bs>=.45?best:null)};
const KB='切到日文鍵盤，按鍵盤上的麥克風說，或直接打字。';
function mic(on){const SR=!window.__nosr&&(window.SpeechRecognition||window.webkitSpeechRecognition),box=el('div',{style:'display:grid;gap:8px'}),st=P('','no'),inp=el('input',{type:'text',lang:'ja',placeholder:'說或打日文',autocomplete:'off'}),f=el('form',{},inp,el('button',{className:'t',textContent:'說出口'}));let rec=null;
 f.onsubmit=e=>{e.preventDefault();if(inp.value.trim())on([inp.value.trim()])};
 const kb=t=>{f.hidden=false;st.textContent=t};
 if(!SR){kb(KB);box.append(st,f);return box}
 f.hidden=true;const b=btn('開口說',()=>{if(rec)return rec.done();hush();let heard=[],fin=0,t1,t2;const x=new SR(),end=()=>{fin=1;clearTimeout(t1);clearTimeout(t2);rec=null;b.textContent='開口說'},bad=m=>{if(fin)return;end();try{x.abort()}catch{}kb(m+KB)},done=()=>{if(fin)return;if(!heard.length)return bad('沒聽到聲音。');end();try{x.stop()}catch{}on(heard)};
  x.lang='ja-JP';x.maxAlternatives=5;x.interimResults=true;x.continuous=false;rec={done};b.textContent='在聽，說完點一下';st.textContent=S.note?'':'辨識由手機的瀏覽器處理，聲音可能會送到 Google 或 Apple。這個 app 不會存。';S.note=1;
  x.onresult=e=>{const R=[...e.results],one=R.map(r=>r[0].transcript).join('');if(one.trim()){heard=R.length===1?[...R[0]].map(a=>a.transcript):[one];st.textContent=one;clearTimeout(t1);clearTimeout(t2);t1=setTimeout(done,1600)}if(R.at(-1)?.isFinal&&one.trim())done()};
  x.onerror=e=>heard.length?done():bad(e.error==='network'?'現在沒有網路。':e.error==='no-speech'?'沒聽到聲音。':'麥克風現在不能用。');x.onend=()=>done();t2=setTimeout(done,9000);try{x.start()}catch{bad('麥克風打不開。')}},'go');b.id='mic';
 const r=run,iv=setInterval(()=>{if(!b.isConnected||r!==run){clearInterval(iv);if(rec)try{rec.done()}catch{}}},500);
 box.append(b,st,f,row(btn('改用鍵盤',()=>{kb(KB);inp.focus()})));return box}

// 選一句話回答。程度 1、2 看得到選項，程度 3 只看得到情境
async function ask(s,who){const os=s.o;let hint=S.lv===3?0:2,miss=0,note='';for(;;){clear();const r=await until(ok=>{pn.append(tag('u'),P(s.x));if(note)pn.append(note);
  const list=()=>{os.forEach(o=>{const a=el('button',{type:'button'},J(jt2(o.l),'b'),S.lv<3||hint>1?el('span',{textContent:o.l.zh,hidden:S.lv===2&&hint<3}):null);a.onclick=()=>ok({o,tap:1});a.dataset.zh=o.l.zh;pn.append(el('div',{className:'op'},a,btn('聽',()=>play(o.l),'')))})};
  if(hint===1){os.forEach(o=>pn.append(P('・'+o.l.zh,'zh')))}else if(hint>1)list();
  const m=mic(said=>ok({said}));hint>1?pn.insertBefore(m,pn.querySelector('.op')):pn.append(m);
  if(S.lv===3&&hint<2)pn.append(row(btn(hint?'給我日文':'給我提示',()=>ok({hint:1}))));
  if(S.lv===2&&hint<3)pn.append(row(btn('看中文',()=>{pn.querySelectorAll('.op span').forEach(e=>e.hidden=false)})));});
  if(r.hint){hint++;note='';continue}
  let o=r.o;if(r.said){o=match(r.said,os);if(!o){miss++;FX.no();face(who,'wow');note=el('div',{},ja('div',{className:'said',textContent:r.said[0]}),P(miss>1?'對方還是沒聽懂。可以點下面的句子，先聽示範。':'對方歪著頭，沒聽懂。再說一次，或換個說法。','no'));if(miss>1&&hint<2)hint=2;face(who,'calm');continue}S.mouth++;save();FX.star()}
  clear();pn.append(tag('u'));if(r.said)pn.append(ja('div',{className:'said',textContent:r.said[0]}));if(r.tap||norm(r.said[0])!==norm(plain(jt2(o.l))))pn.append(lineEl(o.l),zhEl(o.l));if(r.tap)play(o.l);await next();return o}}

// ---- 演一段對話 ----
let place='',cast=[];
async function act(name){let n=NODE[name],who=PLACE[place]?.k,q='';if(!n)return;const all=[...packs,n.pack];packs=[...new Set(all)];load(n.pack);
 for(let i=0;i<n.st.length;i++){const s=n.st[i];
  if(s.t==='l'){const l=S.lv>1&&s.alt?s.alt:s.l;if(l.w!=='u'){if(!cast.some(c=>c[0]===l.w)){add(l.w)}who=l.w}await say(l)}
  else if(s.t==='n'){clear();pn.append(P(s.x));await next()}
  else if(s.t==='q'){const o=await ask(s,who);if(o.go)return act(o.go)}
  else if(s.t==='go')return act(s.to);
  else{const [k,a,b,c]=s.a;if(k==='joy'||k==='wow')face(a,k);else if(k==='in')add(a);else if(k==='pic'){props=[[a,400,440]];draw()}else if(k==='bg'){bgx=a;cast=[];draw()}
   else if(k==='give'){give(a);clear();pn.append(el('div',{className:'card e'},Pic(ITEM[a][3]),J(obj(a),'b'),el('span',{textContent:`拿到了${ITEM[a][1]}，放進包包。`})));FX.star();await next()}
   else if(k==='game')await GAME[a](s,n.pack,who)}}}
const give=id=>{S.bag[id]=(S.bag[id]||0)+1;save()};

// ---- 場景 ----
let bgx='',props=[];const SLOTS=[4,2,1,5,3];
const add=w=>{if(cast.some(c=>c[0]===w))return;const free=SLOTS.find(s=>!cast.some(c=>c[1]===s))||3;cast.push([w,free]);draw()};
function draw(){const [bn,arg]=(bgx?(D.night&&bgx==='sea'?'sean':bgx):SCENE[place](D.night)).split(':');const o={bg:bn+(arg?':'+arg:''),cast:cast.map(c=>c[0]+c[1]).join(' '),props:Object.fromEntries(props.map((p,i)=>['p'+i,[p[0],p[1],p[2],p[3]||1]]))};const F=f0(),out=['park','jinja','yao','eki'].includes(place)||bgx;
 stage.innerHTML=`<svg viewBox="0 0 800 520" role="img" aria-label="${PLACE[place].zh}">${sceneSVG(o)}${F&&!bgx?`<g>${garland(F[3],800,8,15,1.7)}</g><g transform="translate(52 462) scale(1.15)">${PROP[F[5]][0]()}</g><g transform="translate(752 462) scale(1.15)">${PROP[F[5]][0]()}</g>`:''}${out&&bgx!=='train'?D.wx==='rain'?fallers(800,520,'rain',50):D.wx==='snow'?fallers(800,520,'snow',50):F?.[4]==='s'?fallers(800,520,'petal',26):F?.[4]==='a'?fallers(800,520,'leaf',14):'':''}</svg>`}

// ---- 地圖 ----
const W7=['日《にち》','月《げつ》','火《か》','水《すい》','木《もく》','金《きん》','土《ど》'],WZ={sun:'晴れ',cloud:'曇り',rain:'雨',snow:'雪',hot:'暑い',cold:'寒い'},WR={sun:'晴《は》れ',cloud:'曇《くも》り',rain:'雨《あめ》',snow:'雪《ゆき》',hot:'暑《あつ》い',cold:'寒《さむ》い'};
const DR=['','ついたち','ふつか','みっか','よっか','いつか','むいか','なのか','ようか','ここのか','とおか'],MR=['','いち','に','さん','し','ご','ろく','しち','はち','く','じゅう','じゅういち','じゅうに'];
const day=n=>n<11?DR[n]:n===14?'じゅうよっか':n===20?'はつか':n===24?'にじゅうよっか':(n>=30?'さんじゅう':n>20?'にじゅう':'じゅう')+['','いち','に','さん','よん','ご','ろく','しち','はち','く'][n%10]+'にち';
const dateJ=d=>`${d.getMonth()+1}月《${MR[d.getMonth()+1]}がつ》${d.getDate()}日《${day(d.getDate())}》`;
const errand=()=>ERRAND[(Math.round(CAL.at(D.d.getFullYear(),D.d.getMonth()+1,D.d.getDate())/864e5))%ERRAND.length];
const festDone=f=>S.mem[f]===D.d.getFullYear()+(D.k%1e4<110&&f==='omisoka'?-1:0);
function map(){run++;hush();today();place='';bgx='';props=[];cast=[];packs=['common'];load('common');const F=f0(),open={},label={},aria={},marks={},E=errand();
 for(const [p,o] of Object.entries(PLACE)){open[p]=isOpen(p);label[p]=plain(o.n);aria[p]=`${o.zh}${open[p]?'':'（休息中）'}`}
 if(S.err<2&&open[E[0]])marks[E[0]]='e';for(const f of D.fests)if(!festDone(f))marks[FEST[f][2]]='f';
 const R=k=>CAL.rnd(D.k+D.per+k),ppl=mix(D.night?['s','w','r']:['n','f','s','r','g','m','t','l']).slice(0,D.night?1:D.wx==='rain'?2:3);ppl.push('c');
 stage.innerHTML=CITY({night:D.night,ev:D.per==='ev',am:D.per==='am',wx:D.wx,season:D.se,tree:F?.[4]||(D.k%1e4>=1110&&D.k%1e4<=1210?'a':''),gar:F?.[3],motif:F?.[5],open,label,aria,marks,people:ppl,hands(x,y){const h=D.h%12*30,m=D.d.getMinutes()*6,p=(a,r)=>`${(x+Math.sin(a*Math.PI/180)*r).toFixed(1)} ${(y-Math.cos(a*Math.PI/180)*r).toFixed(1)}`;return`M${p(h,5)}L${x} ${y}L${p(m,8)}`}});
 stage.querySelectorAll('[data-p]').forEach(g=>{g.onclick=()=>enter(g.dataset.p);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enter(g.dataset.p)}}});
 head(el('span',{},J(`${dateJ(D.d)}（${W7[D.d.getDay()]}）`)));clear();
 if(D.hol)pn.append(P(`今天是日本的國定假日：${D.hol}`,'no'));
 for(const f of D.fests){const x=FEST[f],peak=f==='bday'||CAL.key(CAL.year(D.d.getFullYear()).F[f][1])===D.k,c=btn('',()=>enter(x[2]),'card f');c.replaceChildren(Pic(x[5]),J(x[0],'b'),el('span',{textContent:festDone(f)?`${x[1]}，今年已經一起過了`:`${x[1]}${peak?'，就是今天':''}。去${PLACE[x[2]].zh}看看`}));pn.append(c)}
 const ew=E[0],e=btn('',()=>enter(ew),'card e');if(S.err<2&&open[ew]){e.replaceChildren(S.err?Pic(ITEM[E[1]][3]):el('span',{innerHTML:`<svg viewBox="-46 -46 92 92">${PROP.note[0]('#fffdf4')}</svg>`}).firstChild,el('b',{textContent:S.err?`幫忙買${ITEM[E[1]][1]}`:`${PLACE[ew].zh}有人想請你幫忙`}),el('span',{textContent:S.err?(S.bag[E[1]]?`買到了，拿去${PLACE[ew].zh}`:`在${PLACE[E[2]].zh}買得到`):'今天的跑腿'}));pn.append(e)}
 pn.append(P(`現在 ${String(D.d.getHours()).padStart(2,'0')}:${String(D.d.getMinutes()).padStart(2,'0')}，${{sun:'天氣晴朗',cloud:'陰天',rain:'下雨',snow:'下雪',hot:'很熱',cold:'很冷'}[D.wx]}。錢包有 ${S.yen} 日圓。點地圖上的店，就可以走進去。`,'no'));
 if(S.gift){S.gift=false;save();toast('新的一天，零用錢多了 1000 日圓')}
 const nx=CAL.next(CAL.add(D.d,1),1)[0];if(nx)pn.append(P(`下一個節日：${FEST[nx[0]][1]}，${nx[1].getMonth()+1} 月 ${nx[1].getDate()} 日`,'no'));
 if(!S.met){pn.prepend(el('div',{className:'tip'},el('b',{textContent:'歡迎來到星見町'}),P('這座城市跟著真的日期和時間過日子：晚上會天黑，店會打烊，該過節就過節。先選你想怎麼聊：')),levels(()=>{S.met=1;save();map()}))}
 top();if(!S.met&&innerWidth<900)setTimeout(()=>{if(!S.met&&!place)pn.scrollIntoView({behavior:'smooth'})},1600)}
const LV=[['陪我走','有中文、有讀音，回話用選的或用說的'],['放手走','對方說得自然一點，中文要點才出現'],['自己來','沒有選項，自己開口，卡住再要提示']];
const levels=cb=>{const d=el('div',{style:'display:grid;gap:8px'});LV.forEach(([a,b],i)=>{const x=el('button',{type:'button'},el('b',{textContent:a}),el('span',{textContent:b}));x.onclick=()=>{S.lv=i+1;save();cb?.()};if(S.lv===i+1)x.setAttribute('aria-pressed','true');const w=el('div',{className:'op'+(S.lv===i+1?' hint':''),style:'grid-template-columns:1fr'},x);d.append(w)});return d};

// ---- 走進一個地方 ----
async function enter(p){run++;hush();today();place=p;bgx='';props=[];cast=[];const o=PLACE[p],my=run;packs=['common',p];load('common');load(p);top();
 if(p==='ie')return home();
 head(J(o.n),map);const night=D.night&&p==='park';
 if(!isOpen(p)){stage.innerHTML=`<svg viewBox="0 0 800 520" role="img" aria-label="關著的門">${BG.street(D.night?1:0)}<g transform="translate(400 330) scale(2.4)">${PROP.door[0]('#8a4326')}</g><g transform="translate(400 270)"><rect x="-150" y="-34" width="300" height="60" rx="8" fill="#fffdf7" stroke="#12313a" stroke-width="4"/>${jt(0,8,D.ny||o.off?.includes(D.d.getDay())?'本日休業':'準備中',34)}</g></svg>`;clear();
  const off=D.ny||o.off?.includes(D.d.getDay());pn.append(P('門口掛著一張牌子：'),ja('div',{className:'said'},ruby(off?'本日《ほんじつ》は 休業《きゅうぎょう》いたします。':`営業時間《えいぎょうじかん》　${o.h[0]}:00〜${o.h[1]}:00`)),P(off?'今天公休。':`現在還沒開，營業時間是 ${o.h[0]} 點到 ${o.h[1]} 點。`,'zh'));
  const op=Object.keys(PLACE).filter(x=>x!=='ie'&&x!==p&&isOpen(x));pn.append(P('現在開著的地方：'),row(...op.map(x=>btn(PLACE[x].zh,()=>enter(x)))));return}
 FX.door();cast=[[night?'w':o.k,4]];if(p==='conv')cast=[['y',4]];draw();
 const g=NODE[`${p}.g_${D.f}`]&&!festDone('g'+p+D.f)&&!(D.f==='xmas'&&D.k%1e4<1224)&&!(D.f==='halloween'&&D.k%1e4<1031)&&D.f!=='omisoka'?`${p}.g_${D.f}`:'';
 await act(g||`${p}.hi_${D.per==='am'?'am':D.per==='ni'?'ni':'pm'}`);if(run!==my)return;hub()}
const pool=re=>Object.keys(NODE).filter(n=>n.startsWith(place+'.')&&re.test(n.split('.')[1]));
// 今天還沒聊過、又最久沒出現的那一段
const fresh=re=>{const done=S.did[place]||[];return pool(re).filter(n=>!done.includes(n)).sort((a,b)=>(S.seen[a]||0)-(S.seen[b]||0)||CAL.rnd(D.k+a)-CAL.rnd(D.k+b))[0]};
async function hub(){run++;const my=run,p=place,o=PLACE[p],night=D.night&&p==='park';bgx='';props=[];cast=[[night?'w':o.k,4]];draw();clear();packs=['common',p];const A=el('div',{className:'act'}),E=errand();
 const a=(jp,zh,f,c='')=>{const b=el('button',{type:'button',className:c},J(jp,'b'),el('span',{textContent:zh}));b.onclick=async()=>{run++;const r=run;top();await f();if(r===run)hub()};A.append(b)};
 for(const f of D.fests)if(FEST[f][2]===p)a(FEST[f][0],festDone(f)?`${FEST[f][1]}，再過一次`:`${FEST[f][1]}，一起過節`,()=>festival(f),'hot');
 if(E[0]===p&&!night&&S.err<2){if(!S.err)a('頼《たの》みごと','有事想拜託你',async()=>{await act(p+'.er');S.err=1;save();toast(`去${PLACE[E[2]].zh}買${ITEM[E[1]][1]}`)},'ask');else if(S.bag[E[1]])a('届《とど》ける',`把${ITEM[E[1]][1]}交給${plain(o.who||NAME[o.k])}`,async()=>{await sayU('common.here');S.bag[E[1]]--;S.err=2;S.yen+=500+ITEM[E[1]][2];save();await act(p+'.erok');clear();FX.coin();pn.append(P(`收到謝禮和代墊的錢，共 ${500+ITEM[E[1]][2]} 日圓。`));await next()},'ask')}
 if(o.sell)a('買《か》う',p==='eki'?'買車票、便當':'買東西',shop);
 const wt=`${p}.w_${D.wx}`,wd=(S.did[p]||[]).includes(wt),tk=night?(pool(/^talkn$/).find(n=>!(S.did[p]||[]).includes(n))):!wd?wt:fresh(/^talk\d$/);
 if(tk)a('話《はな》す',`和${night?'クロエ':NAME[o.k].replace(/《.*?》/g,'')}聊天`,async()=>{if(tk===wt){await act(wt);await act('common.w_'+D.wx);await act(p+'.ok')}else await act(tk);once(p,tk)});
 const ky=night?'':fresh(/^kyaku\d$/);if(ky)a('お客《きゃく》さん',{conv:'店裡有客人',park:'有人走過來'}[p]||'旁邊有人',async()=>{await act(ky);once(p,ky)});
 if(p==='jinja')a('おみくじ','抽今天的籤',()=>act('jinja.omikuji'));if(p==='jinja')a('お参《まい》り','學怎麼參拜',()=>act('jinja.sanpai'));
 if(p==='clinic')a('診察《しんさつ》','說說哪裡不舒服',()=>act('clinic.sick'));
 if(JOB[p])a('手伝《てつだ》う','打工，賺 600 日圓',job);
 pn.append(P(tk||ky?'想做什麼？':'今天的話題都聊完了，明天會有新的。','no'),A,chatLink(),row(btn('走出去',async()=>{run++;const r=run;const om=D.f==='omisoka'&&NODE[p+'.g_omisoka'];if(om)await act(p+'.g_omisoka');else await sayU('common.bye');if(r===run)map()})));if(run!==my)return}
const sayU=async n=>{await say(nl(n))};
async function festival(f){packs=['common',place,'f_'+f];const x=FEST[f];clear();pn.append(J(x[0],'h1'),P(x[1],'zh'),el('div',{className:'tip',textContent:x[6]}));await next('開始');await act(`f_${f}.main`);const first=!festDone(f),c=!S.mem[f];S.mem[f]=D.d.getFullYear();S.log.push('f'+f);save();
 if(first){clear();FX.star();pn.append(el('div',{className:'card e'},Pic(x[5]),J(x[0],'b'),el('span',{textContent:c?'新的紀念品，放在你家的架子上了。':`又過了一次，${D.d.getFullYear()} 年的回憶。`})));await next()}}

// ---- 自由聊：打開 vivi 自己的 ChatGPT ----
function chatLink(){const o=PLACE[place],F=f0(),t=`請陪我用日文角色扮演，用語音聊天。我的母語是中文，日文程度：${['初學者，只懂最簡單的句子','初級到中級','中級以上'][S.lv-1]}。
你演：${NAME[D.night&&place==='park'?'w':o.k].replace(/《.*?》/g,'')}（${D.night&&place==='park'?'クロエ，冷淡但很愛貓':o.role}）
場景：日本小鎮「星見町」的${o.zh}。今天是 ${D.d.getMonth()+1} 月 ${D.d.getDate()} 日，現在 ${D.d.getHours()} 點，天氣：${WZ[D.wx]}。${F?`今天在過「${plain(F[0])}」，請聊到這個節日。`:''}
規則：
1. 你先用日文開場，一次只說一句短句，然後等我回答。
2. 一直待在角色裡，有點好笑。我說錯時，照我說錯的意思反應，再自然地說一次正確的句子。
3. 我說「ヒント」時，用中文給我一個提示。
4. 我說「おわり」時結束，用中文告訴我：哪一句說得最好，哪兩句可以怎麼改。`;
 const a=el('a',{className:'t',textContent:'自由聊（打開你的 ChatGPT）',target:'_blank',rel:'noopener',href:'https://chatgpt.com/?q='+encodeURIComponent(t)});a.onclick=()=>{try{navigator.clipboard?.writeText(t).catch(()=>{})}catch{}};return row(a)}

// ---- 買東西：先說要什麼，再聽價錢付錢 ----
const goods=(ids,f,tagf)=>{const d=el('div',{className:'goods'});ids.forEach(i=>{const b=el(f?'button':'div',{},Pic(ITEM[i][3]),J(obj(i)),S.lv<3?el('span',{textContent:ITEM[i][1]}):null,tagf?.(i));if(f)b.onclick=()=>f(i,b);b.dataset.i=i;d.append(b)});return d};
async function shop(){const p=place,o=PLACE[p];let ids=o.sell.filter(i=>!ITEM[i][4]||ITEM[i][4]===D.se);const l=nl(p+'.buy');clear();
 const id=await until(ok=>{pn.append(tag(l.w),lineEl(l),zhEl(l),goods(ids,i=>ok(i)),row(btn('先不買',()=>ok(''))));play(l)});if(!id)return;
 const u=nl(`${p}.b_${id}`);await ask({x:`跟對方說你要${ITEM[id][1]}。`,o:[{l:u}]},o.k);
 if(!await pay(p,id))return;give(id);S.log.push('b'+id);save();
 if(id==='kippu'){S.bag.kippu--;await act(p+'.done');return act('eki.trip')}
 await act(p+'.done');if(p==='ramen'&&(id==='shio'||id==='miso')){S.bag[id]--;props=[['ramen',400,440,1.4]];draw();clear();pn.append(P('熱騰騰的拉麵來了。'));await next('いただきます');await act('ramen.talk2');once(p,'ramen.talk2')}}
async function pay(p,id){const cost=ITEM[id][2],l=nl(`${p}.y_${id}`);if(S.yen<cost){await act(p+'.short');clear();pn.append(P(`錢包只剩 ${S.yen} 日圓。明天會有零用錢，也可以去便利商店或拉麵店打工。`));await next();return false}
 let sum=0,show=S.lv===1&&S.paid<3;S.paid=(S.paid||0)+1;const got=await until(ok=>{clear();const pr=el('div'),tr=el('div',{className:'tray'}),msg=P('','no');const price=()=>{pr.replaceChildren(show?lineEl(l):ja('div',{className:'jp',textContent:'＿＿＿円です。'}))};const list=[];const upd=()=>{tr.replaceChildren(...(list.length?list.map((v,i)=>{const b=btn(v+'円',()=>{sum-=v;list.splice(i,1);upd()},'t');b.title='拿回來';return b}):[P('聽價錢，把錢放在這裡','no')]))};price();upd();
  const cs=el('div',{className:'coins'});[1000,500,100,50,10].forEach(v=>{const b=btn(String(v),()=>{if(sum+v>S.yen)return toast('錢包裡沒有那麼多');sum+=v;list.push(v);FX.coin();upd()},'c'+v);b.setAttribute('aria-label',v+' 日圓');cs.append(b)});
  const g=btn('付錢',()=>{if(sum<cost){FX.no();msg.textContent='好像不夠，再聽一次價錢。';play(l);return}ok(1)},'go');g.id='payb';
  pn.append(tag(l.w),pr,row(btn('再聽一次',()=>play(l)),btn('慢慢聽',()=>play(l,.65)),btn('看數字',()=>{show=true;price()})),cs,tr,msg,g);pn.dataset.cost=cost;play(l)});
 await sayU('common.pay');S.yen-=cost;save();clear();pn.append(lineEl(l),P(sum===cost?`剛剛好 ${cost} 日圓！`:`你給了 ${sum} 日圓，找回 ${sum-cost} 日圓。`));FX.coin();await next();return true}

// ---- 打工：聽客人點餐，拿對東西和數量 ----
async function order(pack,v,ids,want){const ls=want.map(([i,n])=>nl(`${pack}.o_${v}_${i}_${n}`)),have={};let miss=0;const seq=async rate=>{const r=run;for(const l of ls){if(r!==run)return;await play(l,rate);await wait(120)}};
 for(;;){const ok=await until(done=>{clear();const G=goods(ids,(i,b)=>{have[i]=((have[i]||0)+1)%6;FX.pop();const m=b.querySelector('em')||b.appendChild(el('em'));m.textContent=have[i];if(!have[i])m.remove()},i=>have[i]?el('em',{textContent:have[i]}):null);const tx=el('div');if(miss>1)ls.forEach(l=>tx.append(lineEl(l)));
   pn.append(tag(v),tx,P(miss?'再聽一次，拿對東西和數量。':'聽清楚他要什麼、要幾個，點東西來拿。點超過五個會歸零。','no'),row(btn('再聽一次',()=>seq()),btn('慢慢聽',()=>seq(.65)),btn('看文字',()=>{tx.replaceChildren(...ls.map(lineEl))})),G,btn('はい、どうぞ',()=>done(ids.every(i=>(have[i]||0)===(want.find(w=>w[0]===i)?.[1]||0))),'go'));pn.lastChild.id='serve';pn.dataset.want=JSON.stringify(want);seq()});
  if(ok)return miss;miss++;FX.no();face(v,'wow');await act(`${pack}.ng_${v}`)}}
async function job(){const p=place,ids=JOB[p],pk='job_'+p;packs=['common',p,pk];load(pk);if(S.job[p]>=2){clear();pn.append(P('今天已經幫很多忙了，明天再來吧。'));return next()}
 await act(p+'.job');for(let i=0;i<3;i++){const v=i%2?'f':'s';cast=[[PLACE[p].k,4],[v,2]];draw();const its=mix(ids).slice(0,i?2:1).map(x=>[x,1+(Math.random()*3|0)]);await order(pk,v,ids,its);face(v,'joy');FX.star();await act(`${pk}.ok_${v}`)}
 cast=[[PLACE[p].k,4]];draw();await act(p+'.jobok');S.yen+=600;S.job[p]=(S.job[p]||0)+1;S.log.push('j'+p);save();clear();FX.coin();pn.append(P(`賺到 600 日圓，錢包現在有 ${S.yen} 日圓。`));await next()}

// ---- 節日的小遊戲 ----
const steps=async(pack,pre,n,t)=>{const ls=[...Array(n)].map((_,i)=>nl(`${pack}.${pre}${i+1}`));load(pack);await until(ok=>{clear();let k=0;const m=P('','no'),d=el('div',{style:'display:grid;gap:10px'});mix(ls).forEach(l=>{const b=el('button',{type:'button',className:'chip'},J(jt2(l)),S.lv<3?P(l.zh,'no'):null);b.dataset.n=ls.indexOf(l);b.onclick=()=>{if(b.classList.contains('done'))return;if(l===ls[k]){k++;b.classList.add('done');FX.pop();m.textContent='';const pr=play(l);if(k===n)pr.then(()=>{FX.star();ok()})}else{FX.no();b.classList.add('nope');setTimeout(()=>b.classList.remove('nope'),400);m.textContent='還沒輪到這一步，再想想順序。'}};d.append(b)});pn.append(P(t),d,m)})};
async function tap(s,sprite,n,dark){const l=s.l,wd=l&&jt2(l);await until(ok=>{clear();let k=0;const ar=el('div',{className:'arena'+(dark?' dark':'')}),c=P(`還有 ${n} 下`,'no');const b=el('button',{type:'button',innerHTML:sprite?pic(sprite):''});b.setAttribute('aria-label','點這裡');
  const mv=()=>{b.style.left=6+Math.random()*(ar.clientWidth-116)+'px';b.style.top=30+Math.random()*(ar.clientHeight-140)+'px'};
  const hit=(x,y)=>{if(k>=n)return;k++;c.textContent=k<n?`還有 ${n-k} 下`:'完成！';const e=ja('span',{className:'pop'},wd?plain(wd):'');e.style.cssText=`left:${Math.min(ar.clientWidth-90,Math.max(90,x))}px;top:${y}px;color:${dark?'#ffe07a':'#b3340f'}`;ar.append(e);setTimeout(()=>e.remove(),900);if(dark){FX.boom();const z=el('div',{className:'boom',innerHTML:pic('fire')});z.style.left=x+'px';z.style.top=y+'px';ar.append(z);setTimeout(()=>z.remove(),1300)}else FX.pop();if(k===1||k===n||k%3===0)play(l);if(k===n)setTimeout(ok,1100);else if(sprite)mv()};
  if(dark)ar.onclick=e=>{const r=ar.getBoundingClientRect();hit(e.clientX-r.left,Math.max(60,e.clientY-r.top))};else{b.onclick=()=>hit(parseFloat(b.style.left)+52,parseFloat(b.style.top));ar.append(b)}
  pn.append(P(dark?'點夜空放煙火，一起喊：':'追著點，一起喊：'),ja('div',{className:'jp'},J(wd)),ar,c);if(sprite)mv()})}
const GAME={
 tap:(s)=>tap(s,s.a[2],+s.a[3]),fw:s=>tap(s,'',+s.a[2],true),
 async bell(s){const n=+s.a[2];await until(ok=>{clear();let k=0;const c=ja('p',{className:'jp',textContent:'　'}),b=el('button',{type:'button',className:'chip',innerHTML:pic('bell'),style:'width:220px;align-self:center'});b.setAttribute('aria-label','敲鐘');b.onclick=()=>{if(k>=n)return;k++;FX.bell();c.textContent=`${k}　ゴーン……`;b.disabled=true;setTimeout(()=>{b.disabled=false;if(k===n)ok()},900)};pn.append(P('慢慢敲，一下一下送走今年。'),b,c)})},
 sanpai:()=>steps('jinja','sp',4,'照順序參拜。先做哪一步？'),nanakusa:()=>steps('f_nanakusa','st',4,'做七草粥的順序是？'),hina:()=>steps('f_hina','st',3,'從最上層開始，照順序擺。'),teru:()=>steps('f_tsuyu','st',4,'晴天娃娃怎麼做？照順序點。'),
 async odori(){const Z=[['右','→'],['左','←'],['轉圈','↻'],['拍手','パン']];for(let i=0;i<6;i++){const w=Math.random()*4|0,l=nl('f_obon.od'+w);await until(ok=>{clear();const G=el('div',{className:'act'}),m=P('','no');Z.forEach(([z,a],j)=>{const b=el('button',{type:'button'},el('b',{textContent:a}),el('span',{textContent:z}));b.dataset.n=j;b.onclick=()=>{if(j===w){FX.pop();ok()}else{FX.no();m.textContent='不是這個動作，再聽一次。';play(l)}};G.append(b)});pn.dataset.w=w;pn.append(P(`第 ${i+1}／6 拍。聽ゲンさん喊什麼，馬上做！`),G,row(btn('再聽一次',()=>play(l)),btn('看文字',e=>e.target.replaceWith(J(jt2(l),'b')))),m);play(l)})}FX.star()},
 async omikuji(){const i=[0,0,1,1,2,2,3,3,4][Math.random()*9|0];clear();pn.append(P('搖一搖籤筒……'));[0,.18,.36,.54].forEach(t=>tone(300+Math.random()*200,t,.08,'square',.05));await wait(900);await act('jinja.oi'+i);if(i===4){clear();pn.append(P('你把籤綁在樹枝上，壞運氣就留在這裡了。'));await next()}},
 async draw(s){const [, ,k,y]=s.a;await until(ok=>{clear();const c=el('canvas'),pad=el('div',{className:'pad'},el('i',{lang:'ja',textContent:k}),c);let g,dn=false,x0,y0,len=0,w=16;const fit=()=>{const r=pad.getBoundingClientRect();c.width=r.width*2;c.height=r.height*2;g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';g.strokeStyle='#12191c';len=0};const pt=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};c.onpointerdown=e=>{e.preventDefault();dn=true;[x0,y0]=pt(e);w=18;c.setPointerCapture?.(e.pointerId)};c.onpointermove=e=>{if(!dn)return;const [x,y]=pt(e),d=Math.hypot(x-x0,y-y0);len+=d;w+=(Math.max(7,20-d*.8)-w)*.3;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x,y);g.stroke();x0=x;y0=y};c.onpointerup=c.onpointercancel=()=>dn=false;
   const G=btn('寫好了',()=>len<200?toast('先寫寫看，不用怕寫壞'):(FX.star(),ok()),'go');G.id='drawn';pn.append(P('用手指當毛筆，沿著淡淡的字寫。'),pad,ja('p',{className:'said'},ruby(`${k}《${y}》`)),row(btn('擦掉重寫',fit)),G);fit()})},
 async write(s){const [q,ex,label]=s.a.slice(2).join(' ').split('|');await paper(q,ex,label)},
 async cake(s,pack){const ids=['berry','candle','choco'];ITEM.berry??=['いちご','草莓',0,'berry'];ITEM.candle??=['ろうそく','蠟燭',0,'candle'];for(let i=0;i<3;i++){const its=mix(ids).slice(0,i+1).map(x=>[x,1+(Math.random()*4|0)]);clear();pn.append(P(`第 ${i+1} 個蛋糕。`));await order(pack,'m',ids,its);FX.star();await act(pack+'.ok_m')}}};
// 寫一張：說或打日文，會留在你家
async function paper(q,ex,label){const v=await until(ok=>{clear();const ta=el('textarea',{rows:3,lang:'ja',placeholder:'用日文寫，或用鍵盤的麥克風說'}),g=btn('寫好了',()=>ta.value.trim()?ok(ta.value.trim()):toast('先寫一點點吧'),'go');g.id='wrote';pn.append(P(q),el('div',{className:'tip'},el('span',{textContent:'例子：'}),ja('b',{textContent:ex})),ta,row(btn('用這個例子',()=>{ta.value=ex}),btn('插入例子再改',()=>{ta.value=ex;ta.focus()})),g)});
 S.papers.push({d:D.k,l:label,t:v});save();clear();pn.append(ja('div',{className:'paper',textContent:v}),P(`${label}，會留在你家的「寫過的東西」。`,'no'),row(gpt(v)));FX.star();await next();return v}
const gpt=t=>el('a',{className:'t',textContent:'請 ChatGPT 幫我看',target:'_blank',rel:'noopener',href:'https://chatgpt.com/?q='+encodeURIComponent('請用繁體中文幫我看這段日文：先說寫得好的地方，再挑最多三個地方改得更自然，並說明原因。\n\n'+t)});

// ---- 你家：包包、日記、日曆、回憶 ----
function home(){run++;const my=run;place='ie';bgx='';cast=[['c',2]];props=[];packs=['common','ie'];draw();head('你家',map);clear();const n=Object.values(S.bag).reduce((a,b)=>a+b,0),A=el('div',{className:'act'}),a=(jp,zh,f)=>{const b=el('button',{type:'button'},J(jp,'b'),el('span',{textContent:zh}));b.onclick=()=>{run++;top();f()};A.append(b)};
 a('日記《にっき》',S.diary[D.k]?'今天寫過了':'寫今天的一兩句',diary);a('かばん',n?`有 ${n} 樣東西`:'空空的',bag);a('カレンダー','節日和假日',()=>cal(D.d.getFullYear(),D.d.getMonth()+1));a('思《おも》い出《で》',`${Object.keys(S.mem).filter(k=>FEST[k]).length}／${Object.keys(FEST).length} 個節日`,memo);a('書《か》いたもの',`${S.papers.length} 張`,papers);a('設定《せってい》','聊天方式、生日',setting);
 const i=1+D.d.getMinutes()%3;pn.append(P(S.mouth?`你在城裡開口說過 ${S.mouth} 次日文。`:'モチ在窗邊等你。','no'),A);play(nl('common.mochi'+i))}
const back=()=>pn.append(row(btn('回家裡',home)));
const guess=()=>{const o=[],m={sun:'今日はいい天気でした。',cloud:'今日は曇りでした。',rain:'今日は雨でした。',snow:'雪が降りました。',hot:'今日はとても暑かったです。',cold:'今日は寒かったです。'};o.push(m[D.wx]);for(const x of new Set(S.log)){if(x[0]==='b'&&ITEM[x.slice(1)]?.[2])o.push(`${plain(obj(x.slice(1)))}を買いました。`);if(x[0]==='f')o.push(`今日は${plain(FEST[x.slice(1)][0])}です。`);if(x[0]==='j')o.push(`${plain(PLACE[x.slice(1)].n)}で手伝いました。`)}for(const p in S.did)if(PLACE[p]?.k)o.push(`${plain(NAME[PLACE[p].k])}と話しました。`);o.push('楽しかったです。','少し疲れました。');return o.slice(0,9)};
function diary(){head('日記',home,'回家裡');clear();const ta=el('textarea',{rows:5,lang:'ja',value:S.diary[D.k]||'',placeholder:'今日は……'}),g=btn('收好日記',()=>{const v=ta.value.trim();if(!v)return toast('寫一句就好');S.diary[D.k]=v;save();FX.star();toast('日記收好了');home()},'go');g.id='dsave';
 pn.append(J(`${dateJ(D.d)}`,'h1'),P('寫一兩句就好。下面是照你今天做的事準備的句子，點了就加進去，再改成你想說的。','no'),ta,row(...guess().map(t=>{const b=btn(t,()=>{ta.value+=(ta.value?'\n':'')+t});b.lang='ja';return b})),g,row((()=>{const l=gpt('');l.onclick=()=>{l.href=gpt(ta.value).href};return l})()));
 const old=Object.entries(S.diary).filter(([k])=>+k!==D.k).sort((a,b)=>b[0]-a[0]);if(old.length){const d=el('details',{},el('summary',{textContent:`以前的日記（${old.length} 篇）`}));old.forEach(([k,t])=>d.append(P(`${k/1e4|0}.${(k/100|0)%100}.${k%100}`,'no'),ja('p',{textContent:t,style:'white-space:pre-wrap;font-size:18px;margin-bottom:10px'})));pn.append(d)}back()}
function bag(){head('かばん',home,'回家裡');clear();const ids=Object.keys(S.bag).filter(i=>S.bag[i]>0&&ITEM[i]);pn.append(P(ids.length?'點吃的東西，就可以享用。':'包包空空的。去買點東西吧。'));pn.append(goods(ids,async i=>{if(!FOOD.has(i))return toast('這個不能吃');run++;await say(nl('ie.itadaki'),'吃掉');S.bag[i]--;save();clear();pn.append(el('div',{className:'card e'},Pic(ITEM[i][3]),J(obj(i),'b'),el('span',{textContent:'吃得乾乾淨淨。'})));await next();await say(nl('ie.gochiso'));bag()},i=>S.bag[i]>1?el('em',{textContent:S.bag[i]}):null));back()}
function cal(y,m){head('カレンダー',home,'回家裡');clear();const Y=CAL.year(y),f1=CAL.at(y,m,1),g=el('div',{className:'cal'});W7.forEach((w,i)=>g.append(ja('div',{className:i?'':'h',textContent:w[0]})));for(let i=0;i<f1.getDay();i++)g.append(el('div'));const pk={};for(const [k,v] of Object.entries(Y.F))pk[CAL.key(v[1])]??=k;if(S.bday)pk[y*1e4+S.bday]='bday';
 for(let d=f1;d.getMonth()+1===m;d=CAL.add(d,1)){const k=CAL.key(d);g.append(el('div',{className:`${Y.H[k]||!d.getDay()?'h ':''}${k===D.k?'now ':''}${pk[k]?'fe':''}`},String(d.getDate()),pk[k]?Pic(FEST[pk[k]][5]):null))}
 const mv=n=>()=>{let a=m+n,b=y;if(a<1){a=12;b--}if(a>12){a=1;b++}cal(b,a)};pn.append(row(btn('上個月',mv(-1)),el('h2',{style:'flex:1;text-align:center'},J(`${y}年《ねん》${m}月《${MR[m]}がつ》`)),btn('下個月',mv(1))),g);
 for(const [k,v] of Object.entries(Y.H))if((k/100|0)===y*100+m)pn.append(P(`${k%100} 日　${v}（國定假日）`,'no'));
 for(const [k,f] of Object.entries(pk).sort((a,b)=>a[0]-b[0]))if((k/100|0)===y*100+m){const x=FEST[f],w=Y.F[f];pn.append(el('details',{},el('summary',{},`${k%100} 日　`,J(x[0]),`　${x[1]}`),P(x[6]),P(w&&CAL.key(w[0])!==CAL.key(w[2])?`城裡從 ${w[0].getMonth()+1}/${w[0].getDate()} 過到 ${w[2].getMonth()+1}/${w[2].getDate()}，在${PLACE[x[2]].zh}。`:`在${PLACE[x[2]].zh}過節。`,'no')))}back()}
function memo(){head('思い出',home,'回家裡');clear();pn.append(P('一起過了節，紀念品就會留在這裡。錯過也沒關係，明年會再來。','no'));for(const [f,x] of Object.entries(FEST))pn.append(el('div',{className:'li'+(S.mem[f]?'':' dim')},Pic(x[5]),J(x[0],'b'),el('span',{textContent:S.mem[f]?`${x[1]}，${S.mem[f]} 年一起過了`:x[1]})));back()}
function papers(){head('書いたもの',home,'回家裡');clear();if(!S.papers.length)pn.append(P('七夕的願望、給媽媽的卡片、俳句，寫過的都會留在這裡。'));[...S.papers].reverse().forEach(p=>pn.append(P(`${p.d/1e4|0}.${(p.d/100|0)%100}.${p.d%100}　${p.l}`,'no'),ja('div',{className:'paper',textContent:p.t})));back()}
function setting(){head('設定',home,'回家裡');clear();pn.append(el('h2',{textContent:'聊天方式'}),levels(setting),el('h2',{textContent:'你的生日'}),P('設定之後，那一天全鎮會幫你慶祝。只存在這支手機裡。','no'));const mk=(n,s,a)=>{const e=el('select',{className:'t'});e.append(el('option',{value:0,textContent:a}));for(let i=1;i<=n;i++)e.append(el('option',{value:i,textContent:`${i} ${a}`,selected:i===s}));return e},M=mk(12,S.bday/100|0,'月'),Dd=mk(31,(S.bday||0)%100,'日');M.setAttribute('aria-label','月');Dd.setAttribute('aria-label','日');const f=()=>{if(+M.value&&+Dd.value){S.bday=M.value*100+ +Dd.value;save();toast('記住了')}};M.onchange=Dd.onchange=f;pn.append(row(M,Dd));back()}

document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!place)map()});
window.__city={S,D:()=>D,enter,map,act,CAL};
map();if(Q.get('p'))enter(Q.get('p'));
if('serviceWorker' in navigator&&!FAKE)navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
