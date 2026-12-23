// 依照關卡資料播放劇情
{
const D=EPD,P=id=>L[`e${D.n}_${id}`]?`e${D.n}_${id}`:id,lp=t=>READY[t]&&`../${READY[t][0]}`;
stage.innerHTML='<svg id="ep" viewBox="0 0 800 520" role="group" aria-label="故事場景"></svg>'+SHELF;
let gk=[];try{gk=JSON.parse(localStorage.getItem('kj')||'[]')}catch{}
const BASE=['水','車','木','猫','手紙','魚','食べます','飲みます','行きます','食べました','飲みました','行きました','見ました','犯人','下','白い','友だち','パン','プリン','モチ','ユキ','ダイ'];
S.known=1;S.kj=[...new Set([...(S.kj||[]),...gk,...BASE])];
for(const [k,c] of Object.entries(CAST))WHO[k]={name:c.n,el:()=>k==='c'&&!$('#shelf').hasAttribute('hidden')?$('#mochi3'):$('#'+c.id)};
// 全日文關卡（jp:1）：日文說明也要標讀音
const text=t=>{const p=(D.jp&&/[ぁ-んァ-ヶ]/.test(t)?ja:mk)('p',{textContent:t});panel.append(p);return p};
const face1=(k,e)=>{const x=$('#'+CAST[k]?.id);if(x)x.dataset.e=e};
const scene=o=>{$('#ep').innerHTML=sceneSVG(o);for(const [k,e] of Object.entries(o.mood||{}))face1(k,e)};
const want=(k,v)=>window.__want={k,v,n:(window.__want?.n||0)+1};
const mix=a=>shuffle(a),NO='不太對，再看一次。';
const note=t=>panel.append(ja('div',{className:'note',textContent:t}));
async function choose(head,opts,retry){for(;;){clear();head();want('pick',opts[0]);const v=await pick(mix(opts.map((o,i)=>[i,o])));if(!v){FX.star();return}clear();text(retry||NO);await next('再試一次')}}
// 平假名、片假名、全形數字、空格和標點都當成一樣
const norm=t=>t.normalize('NFKC').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s、。！？!?.,・「」]/g,'');
// 沒有日文鍵盤的人
const kbHelp=()=>{const d=mk('details',{},mk('summary',{textContent:'鍵盤沒有日文或麥克風？'}));['iPhone 設定 → 一般 → 鍵盤 → 鍵盤 → 新增鍵盤 → 日文 → 假名。','同一頁往下，打開「啟用聽寫」。','回到這裡，按住地球選日文，再按麥克風。鍵盤是哪國語言，它就聽哪國話。'].forEach(t=>d.append(mk('p',{textContent:t})));return d};
const KB='按鍵盤上的地球切到日文，再按麥克風，說完按「說出口」。';
const DO={
 s:(id,pre,post,go)=>say(P(id),{pre,post,go}),n:(t,go)=>nar(t,go),t:h=>tip(h),
 async h(q,id,opts,retry){const i=P(id);await choose(()=>{text(q);panel.append(heard(i),zhHint(i));play(i)},opts,retry||'不是喔，再聽一次。')},
 q:(q,opts,retry,jp)=>choose(()=>{text(q);if(jp)[].concat(jp).forEach(note)},opts,retry),
 async a(q,opts){clear();text(q);want('pick',opts[0][0]);const v=await pick(opts.map((o,i)=>[i,o[0]]));clear();text(opts[v][1]);await next()},
 async m(t,chips,ans,id,re=[],btn){const A=[].concat(ans);for(;;){clear();text(t);want('make',A[0]);const v=await compose(mix(chips.split(' ')),A[0].split(' '),btn);if(A.includes(v))break;const r=re.find(([x])=>new RegExp(x).test(v));clear();text(r?r[1]:'對方歪著頭，沒聽懂。可以按「給我中文提示」。');await next('再說一次')}FX.star();if(id)await say(P(id))},
 p:(id,t)=>speak(P(id),t),
 async r(q,ex,opts,why){const raw=q[0]==='#';if(raw)q=q.slice(1);panel.classList.toggle('raw',raw);const o=opts.map((x,i)=>[i,x]);for(;;){clear();text(q);ex.forEach(note);want('pick',opts[0]);const v=await pick(mix(o));if(!v){FX.star();panel.classList.remove('raw');return tip(why,'原來如此')}clear();text('再看一次例句，比一比哪裡一樣、哪裡不一樣。');await next('再猜一次')}},
 async f(q,target,wrong={},o={}){hunt(true);clear();text(q);if(o.jp)note(o.jp);if(o.id){const i=P(o.id);panel.append(heard(i),zhHint(i));play(i)}const m=text('');want('find',target);for(;;){const k=await tapObj();if(k===target)break;m.textContent=wrong[k]||wrong.any||'不是這裡，再找找。'}hunt(false);FX.star()},
 async w(word,why){S.ink=await write(word,why,true);save()},async i(y,r,c,why){want('ime',y+'|'+r);await ime(y,r,c,why);await next()},
 k(...a){learn(a)},e:face1,show:(...k)=>show(k.map(x=>x.length>1&&x[0]==='@'?'#cs-'+x[1]:'#pr-'+x).join()),hide:(...k)=>show(k.map(x=>x[0]==='@'?'#cs-'+x[1]:'#pr-'+x).join(),false),bg:scene,fx:k=>FX[k](),
 // 聽數字，按出來
 async d(q,id,num,after){const r=run,i=id&&P(id);clear();text(q);if(i){panel.append(heard(i));play(i)}let s='';const box=mk('div',{id:'jp',className:'raw',textContent:'｜'}),m=mk('p'),pad=mk('div',{className:'pad raw'});panel.append(box,m,pad);want('digits',num);const D1=num.replace(/\D/g,'');
  await guard(r,new Promise(ok=>[...'1234567890'].forEach(c=>{const b=mk('button',{className:'chip',textContent:c});b.onclick=()=>{if(s.length>=D1.length)return;if(c===D1[s.length]){s+=c;FX.pop();let j=0;box.textContent=num.replace(/\d/g,()=>s[j++]||'＿');m.textContent='';if(s===D1)ok()}else m.textContent='不是這個數字，再聽一次。'};pad.append(b)})));FX.star();pad.remove();if(after)text(after);await next()},
 // 開口說：v(情境, [[說法, 反應（台詞編號或中文）, 是否過關]], 示範台詞)。聽不懂就請你換個說法，卡住也走得下去
 async v(q,rs,id,after){const r=run,i=P(id),SR=window.SpeechRecognition||window.webkitSpeechRecognition;let miss=0;want('talk',jpOf(i).replace(/\s/g,''));
  for(;;){clear();text(q);const st=mk('p',{className:'heard'}),row=mk('div',{className:'row'}),f=mk('form',{className:'row raw'}),inp=mk('input',{type:'text',lang:'ja',placeholder:'說或打日文',autocomplete:'off'}),sb=mk('button',{className:'t',textContent:'說出口'}),mic=mk('button',{className:'go',id:'mic',textContent:'開口說'});let rec=null;f.append(inp,sb);
   const help=kbHelp();const said=await guard(r,new Promise(ok=>{f.onsubmit=e=>{e.preventDefault();if(inp.value.trim())ok([inp.value])};
    const type=t=>{f.hidden=false;if(t)st.textContent=t};
    if(SR&&!window.__nosr){panel.append(mic);f.hidden=true;const k=mk('button',{className:'t',textContent:'改用鍵盤'});k.onclick=()=>{type('點下面的欄位，'+KB);inp.focus()};row.append(k);
     if(!S.srNote){st.textContent='辨識由手機的瀏覽器處理，你的聲音可能會送到 Google 或 Apple。app 自己不會存。'}
     // iPhone 常常只給「暫時結果」、從不說「講完了」，所以自己判斷：停頓 1.6 秒就當作說完
     mic.onclick=()=>{if(rec){rec.done();return}hush();S.srNote=1;save();let heard=[],t1,t2,fin=0;const bad=(m,c)=>{if(fin)return;fin=1;clearTimeout(t1);clearTimeout(t2);try{x?.abort()}catch{}rec=null;mic.textContent='再試一次麥克風';mic.className='t';localStorage.setItem('kb','1');type(m+(c?`（${c}）`:''))},
      x=new SR();x.lang='ja-JP';x.maxAlternatives=5;x.interimResults=true;x.continuous=false;
      const done=()=>{if(fin)return;if(!heard.length)return bad('沒聽到聲音。改用鍵盤說，一定可以：'+KB,'no-result');fin=1;clearTimeout(t1);clearTimeout(t2);try{x.stop()}catch{}rec=null;localStorage.removeItem('kb');ok(heard)};
      rec={done,abort(){fin=1;clearTimeout(t1);clearTimeout(t2);try{x.abort()}catch{}}};
      mic.textContent='在聽，說完點一下';st.textContent='';
      x.onresult=e=>{const R=[...e.results],one=R.map(r=>r[0].transcript).join('');if(one.trim()){heard=R.length===1?[...R[0]].map(a=>a.transcript):[one];st.textContent=one;clearTimeout(t1);clearTimeout(t2);t1=setTimeout(done,D.pause||1600)}if(R.length&&R.at(-1).isFinal&&one.trim())done()};
      x.onerror=e=>{if(heard.length)return done();bad(e.error==='network'?'現在沒有網路，辨識用不了。改用鍵盤說：'+KB:e.error==='no-speech'?'沒聽到聲音。改用鍵盤說，一定可以：'+KB:'這支手機不讓 app 直接辨識。改用鍵盤說，一樣用嘴巴：'+KB,e.error)};
      x.onend=()=>done();t2=setTimeout(done,9000);
      try{x.start()}catch(e){bad('麥克風打不開。改用鍵盤說：'+KB,e.name)}};
     if(localStorage.getItem('kb')){mic.className='t';mic.textContent='再試一次麥克風';type('點下面的欄位，'+KB)}}else type('點下面的欄位，'+KB);
    panel.append(st,f,zhHint(i),row,help);const m=mk('button',{className:'t',textContent:'聽示範'});m.onclick=()=>{if(rec){rec.abort();rec=null;mic.textContent='開口說'}play(i)};row.append(m);
    if(miss>1){const s=mk('button',{className:'t',textContent:'跟著示範說一次就好'});s.onclick=()=>ok(null);row.append(s)}}));
   if(!said){await speak(i);break}
   const n=said.map(norm),hit=rs.find(([x,,g])=>g&&n.some(t=>new RegExp(x).test(t)))||rs.find(([x])=>n.some(t=>new RegExp(x).test(t)));
   clear();panel.append(ja('div',{className:'note',textContent:said[0]}));
   if(hit?.[2]){FX.star();if(SC[S.at-1]?.rec){(S.my[S.at]=S.my[S.at]||[]).push(said[0]);save()}}else miss++;
   if(hit&&L[P(hit[1])]){await next('聽對方怎麼回');await say(P(hit[1]))}else{text(hit?hit[1]:'對方眨了眨眼，沒聽懂。換個說法，或說慢一點。');await next(hit?.[2]?undefined:'再說一次')}
   if(hit?.[2])break}
  if(after){clear();text(after);await next()}},
 // 把這一幕說過的句子排成一封信：j(標題, 開頭, 結尾, 請 ChatGPT 做什麼)。只存在手機裡
 async j(t,a,z,ask){clear();const all=[a,...Object.values(S.my||{}).flat(),z].filter(Boolean),txt=all.join('\n');panel.append(mk('h2',{textContent:t}));const box=mk('div',{className:'raw letter'});{const n=mk('div',{className:'note',lang:'ja'});n.style.fontSize='20px';all.forEach(l=>n.append(mk('p',{textContent:l})));box.append(n)};const row=mk('div',{className:'row'}),c=mk('button',{className:'t',textContent:'複製下來'}),g=mk('a',{className:'t lk',textContent:'請 ChatGPT 幫我看',target:'_blank',rel:'noopener',href:'https://chatgpt.com/?q='+encodeURIComponent((ask||'請用繁體中文幫我看這段日文：先說寫得好的地方，再挑最多三個地方改得更自然，並說明原因。')+'\n\n'+txt)});c.onclick=async()=>{try{await navigator.clipboard.writeText(txt);c.textContent='複製好了'}catch{c.textContent='請長按文字複製'}};row.append(c,g);panel.append(box,row);await next()},
 // 模擬考：x(分鐘, [[科目, 題目, 文章[], 選項, 解說, 要聽的台詞[]]])。答完才對答案，時間到了也能寫完
 async x(min,qs){const t0=Date.now(),got=[],clock=()=>{const z=min*60-Math.floor((Date.now()-t0)/1000);return z>=0?`剩 ${Math.floor(z/60)}:${String(z%60).padStart(2,'0')}`:'時間到，慢慢寫完沒關係'};let tk=0;
  const seq=async ids=>{const my=++tk;for(const i of ids){if(my!==tk)return;await play(P(i))}};
  for(let j=0;j<qs.length;j++){const [sec,q0,notes,opts,,ids]=qs[j],raw=q0[0]==='#',q=raw?q0.slice(1):q0;clear();panel.classList.toggle('raw',raw);const c=mk('p',{className:'no'}),tick=()=>c.textContent=`${sec}　${j+1}／${qs.length}　${clock()}`;tick();const iv=setInterval(()=>c.isConnected?tick():clearInterval(iv),1000);panel.append(c);(notes||[]).forEach(note);text(q);
   if(ids){const b=mk('button',{className:'t',textContent:'再聽一次'});b.onclick=()=>seq(ids);panel.append(b);seq(ids)}
   want('pick',opts[0]);got.push(await pick(mix(opts.map((o,i)=>[i,o]))));tk++;hush();panel.classList.remove('raw')}
  const ok=got.filter(v=>!v).length,used=Math.max(1,Math.round((Date.now()-t0)/60000)),secs=[...new Set(qs.map(x=>x[0]))];
  clear();panel.append(mk('h2',{textContent:`答對 ${ok}／${qs.length} 題`}));if(secs.length>1)secs.forEach(z=>{const m=qs.map((x,i)=>[x[0],got[i]]).filter(x=>x[0]===z);text(`${z}：${m.filter(x=>!x[1]).length}／${m.length}`)});
  text(ok===qs.length?`用了 ${used} 分鐘，全對！`:`用了 ${used} 分鐘。錯的題目，一題一題看為什麼。`);if(ok*10>=qs.length*6)FX.star();await next(ok===qs.length?undefined:'看解說');
  for(let j=0;j<qs.length;j++)if(got[j]){const [sec,q0,notes,opts,why,ids]=qs[j],q=q0.replace(/^#/,'');clear();panel.append(mk('p',{className:'no',textContent:`${sec}　第 ${j+1} 題`}));(notes||[]).forEach(note);text(q);panel.append(ja('div',{className:'note',textContent:'你選的：'+opts[got[j]]}),ja('div',{className:'note',textContent:'正確答案：'+opts[0]}),mk('div',{className:'tip',innerHTML:why}));
   if(ids)ids.forEach(i=>panel.append(heard(P(i))));await next('懂了')}},
 // 照順序點
 async o(q,items){const r=run;clear();text(q);want('order',items);let n=0;const m=mk('p'),done=ja('div',{className:'list'}),row=mk('div',{className:'row'});panel.append(done,row,m);await guard(r,new Promise(ok=>mix(items).forEach(t=>{const b=ja('button',{className:'chip',textContent:t});b.dataset.v=t;b.onclick=()=>{if(t===items[n]){n++;FX.pop();b.remove();done.append(mk('b',{textContent:`${n}　${t}`}));m.textContent='';if(n===items.length)ok()}else m.textContent='這個不是下一個，再想想。'};row.append(b)})));await next()}
};
const SC=D.scenes;
const reset=n=>{panel.classList.remove('raw');fview=null;hush();onTap=null;hunt(false);show('#shelf',false);show('#ep');scene(SC[Math.max(0,Math.min(SC.length,n)-1)])};
async function cover(){clear();panel.append(mk('p',{className:'no',textContent:`第 ${D.n} 關`}),mk('h1',{textContent:D.t}));D.intro.forEach(text);
 if(S.at>0&&S.at<=SC.length){const a=mk('button',{className:'go',textContent:'從上次的地方繼續',id:'cont'}),b=mk('button',{className:'t',textContent:'從頭開始'});panel.append(a,mk('div',{className:'row'},b));const r=run,x=await guard(r,Promise.race([click(a),click(b)]));ctx();return go(x===a?S.at:1)}
 await next(D.go||'開始');ctx();go(1)}
async function runScene(n){const r=run;S.my=S.my||{};delete S.my[n];for(const [k,...a] of SC[n-1].steps){await guard(r,Promise.resolve(DO[k](...a)));if(r!==run)return never}n<SC.length?go(n+1):replay()}
async function replay(){const r=run;clear();panel.append(mk('h2',{textContent:'重播這一關'}));text('先聽聲音，文字晚一點出現。沒跟上的句子，點它就會出現每個詞的意思。');await next('開始播放');clear();panel.append(mk('h2',{textContent:'重播這一關'}));const box=mk('div',{className:'list'}),miss=new Set();panel.append(box);
 for(const x of D.story){const id=P(x),t=ja('b',{textContent:'……'}),b=mk('button',{},t,mk('span',{textContent:WHO[L[id][0]].name}));let open=false;b.onclick=()=>{miss.has(id)?miss.delete(id):miss.add(id);b.classList.toggle('on',miss.has(id));const w=b.querySelector('.words');if(w)w.remove();else if(open)b.append(words(id))};box.append(b);b.scrollIntoView({block:'nearest'});await guard(r,play(id));t.textContent=jpOf(id);open=true;if(miss.has(id))b.append(words(id));await wait(350)}
 await next('完成');S.far=6;save();try{localStorage.setItem('kj',JSON.stringify([...new Set([...gk,...S.kj])]))}catch{}end(miss)}
function end(miss=new Set()){run++;S.at=0;save();nav();reset(SC.length);clear();panel.append(mk('h1',{textContent:'完成'}));D.end.forEach(text);
 panel.append(mk('h2',{textContent:'這一關的句型'}),mk('div',{className:'tip',innerHTML:D.recap}));
 const again=[...new Set([...miss,...S.peek])].filter(i=>L[i]);if(again.length){const d=mk('div',{className:'list'});again.forEach(id=>{const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:L[id][2]}));b.onclick=()=>play(id);d.append(b)});panel.append(mk('h2',{textContent:'再聽一次這幾句'}),d)}
 if(D.chat)chat();
 const h=lp(D.n+1),a=mk('a',{className:'go lk',href:h||'../map/index.html',textContent:h?'下一關':'看進度表'});panel.append(a);
 const row=mk('div',{className:'row'});if(flist().length){const w=mk('button',{className:'t',textContent:`找回忘記的詞（${flist().length}）`});w.onclick=openWasure;row.append(w)}const b=mk('button',{className:'t',textContent:'從頭再玩一次'});b.onclick=()=>{S.peek=[];go(1)};row.append(b);panel.append(row)}
// 帶著角色設定打開 ChatGPT，自由聊天
function chat(){const c=D.chat,pats=STAGES.flatMap(s=>s.c.flatMap(([,t])=>t.split('\n').map(x=>x.split('|')[1]))).slice(0,D.n).filter(x=>!/總複習/.test(x)).join('；'),ws=[...new Set((D.words||[]).map(w=>w[0]))].join('、');
 const t=`請陪我用日文角色扮演，用語音聊天。我的母語是中文，日文是初學者。
你演：${c.who}
場景：${c.at}
我的任務：${c.goal}
規則：
1. 你先用日文開場，一次只說一句短句，說慢一點，然後等我回答。
2. 盡量只用這些句型：${pats}。這一關的新單字：${ws}。
3. 一直待在角色裡，有點好笑。我說錯時，照我說錯的意思反應，再自然地說一次正確的句子。
4. 我說「ヒント」時，用中文給我一個提示。
5. 我完成任務或說「おわり」時結束，用中文告訴我：哪一句說得最好，哪兩句可以怎麼改。`;
 const go=mk('a',{className:'go lk',textContent:'打開 ChatGPT 開始聊',target:'_blank',rel:'noopener',href:'https://chatgpt.com/?q='+encodeURIComponent(t)}),m=mk('p',{className:'no',textContent:'會打開你的 ChatGPT。送出設定後，再打開語音就能說話。如果沒有自動填好，直接貼上，設定已經幫你複製了。'});
 go.id='chat';go.onclick=()=>{try{navigator.clipboard?.writeText(t).catch(()=>{})}catch{}};panel.append(mk('h2',{textContent:`和${c.name}自由聊`}),mk('p',{textContent:c.goal}),go,m)}
function nav(){$('#nav').replaceChildren(Object.assign(document.createElement('a'),{id:'home',href:'../index.html',textContent:'首頁'}),...SC.map((s,i)=>{const k=i+1,b=mk('button',{textContent:s.t,disabled:k>Math.max(1,S.far)});b.className=k===S.at?'now':k<=S.far?'past':'';b.onclick=()=>{ctx();go(k)};return b}),mk('button',{id:'wz',onclick:()=>{ctx();openWasure()}}));fcount()}
function go(n){run++;S.at=n;S.far=Math.max(S.far,n);save();nav();reset(n);runScene(n)}
document.title=D.t;run++;nav();reset(0);cover();
}
