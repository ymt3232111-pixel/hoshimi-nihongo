// 「忘記的詞」專區：モチ的失物招領處。
// 每個詞有三關：0 聽出來、1 拼出來、2 說或寫出來。過三關就「找回來」。
const FKEY='wasure', FCOL='wasure';
let F={}; try{F=JSON.parse(localStorage.getItem(FKEY)||'{}')||{}}catch{}
let fdb=null, fview=null; const fq={};
const flocal=()=>{try{localStorage.setItem(FKEY,JSON.stringify(F))}catch{}};
const fpush=id=>{if(!fdb)return;fq[id]=(fq[id]||Promise.resolve()).then(()=>fdb.doc(FCOL+'/'+[...id].map(c=>c.charCodeAt(0).toString(16)).join('')).set({...F[id],jp:id})).catch(()=>{})};
const fset=(id,p)=>{F[id]={st:0,due:0,x:0,...F[id],...p,t:Date.now()};flocal();fpush(id);fcount()};
const flist=()=>Object.keys(F).filter(i=>DICT[i]&&!F[i].x&&F[i].st<3).sort((a,b)=>F[a].due-F[b].due||F[a].st-F[b].st);
const fback=()=>Object.keys(F).filter(i=>DICT[i]&&!F[i].x&&F[i].st>=3);
const fcount=()=>{const b=$('#wz');if(b)b.textContent='忘記的詞'+(flist().length?' '+flist().length:'')};
const day=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getTime()};
// 從台詞裡的片段找出單詞，例如「つくえの」-> つくえ
// 有漢字寫法的詞（k）優先，「猫は」-> ねこ
const wordOf=t=>Object.values(DICT).map(d=>[d.k||d.jp,d.jp]).concat(Object.values(DICT).map(d=>[d.jp,d.jp]),typeof KANJI==='undefined'?[]:Object.entries(KANJI).filter(([,y])=>DICT[y])).filter(([f])=>t.startsWith(f)).sort((a,b)=>b[0].length-a[0].length)[0]?.[1];
let ft;const toast=t=>{let e=$('#toast');if(!e){e=mk('div',{id:'toast'});e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.className='on';clearTimeout(ft);ft=setTimeout(()=>e.className='',2200)};
// 收進專區。已經在裡面的詞，退回第一關重來。
function forget(t){const w=wordOf(t);if(!w)return toast('這個詞不能收進去');const inn=F[w]&&!F[w].x&&F[w].st<3;if(inn&&F[w].st===0)return toast(`「${w}」已經在架子上了`);fset(w,{st:0,due:0,x:0});toast(`「${w}」收進忘記的詞了`)}
// 跨裝置保存；讀不到時只用這台的紀錄
(async()=>{try{fdb=await window.claude?.use?.('db')||null}catch{}if(!fdb)return;
 let first=true;fdb.collection(FCOL).onSnapshot(s=>{let ch=false;const seen=new Set();s.docs.forEach(d=>{const v=d.data(),id=v.jp;if(!DICT[id])return;seen.add(id);if(!F[id]||(v.t||0)>F[id].t){F[id]={st:v.st|0,due:+v.due||0,x:v.x?1:0,t:+v.t||0};ch=true}else if(first&&!s.metadata?.fromCache&&F[id].t>(v.t||0))fpush(id)});
  if(first&&!s.metadata?.fromCache){first=false;Object.keys(F).forEach(id=>{if(!seen.has(id))fpush(id)})}
  if(ch){flocal();fcount();if(fview)fview()}},()=>{})})();

// ---- 畫面：失物架 ----
const rice=(x,y)=>`<g transform="translate(${x} ${y}) scale(.72)"><path d="M0-30Q7-30 12-21L28 8Q34 20 20 22H-20Q-34 20-28 8L-12-21Q-7-30 0-30Z" fill="#fffef9"/><path d="M-12-2H12V22H-12Z" fill="#1d3a35"/></g>`;
const parcel=(x,y,i)=>{const c=[['#ff7a57','#d9583a'],['#ffd35c','#dfae2c'],['#7fb7d9','#5a94b8']][i%3];return`<g transform="translate(${x} ${y})"><path d="M-24-16H24V20H-24Z" fill="${c[0]}"/><path d="M10-16H24V20H10Z" fill="${c[1]}"/><path d="M-4-16H4V20H-4Z" fill="#fffdf4"/><path d="M0-16Q-16-32-16-20Q-14-14 0-16Q16-32 16-20Q14-14 0-16Z" fill="#fffdf4"/></g>`};
const ART={パン:(x,y)=>bread(x,y,.72),カメラ:(x,y)=>camera(x,y,.8),かぎ:(x,y)=>key(x,y),てがみ:(x,y)=>paper(x,y,.72),おにぎり:rice};
const SHELF=`<svg id="shelf" viewBox="0 0 800 520" role="group" aria-label="失物招領架" hidden><rect width="800" height="520" fill="#1b8f86"/><path d="M0 440H800V520H0Z" fill="#12645e"/><g transform="translate(0 6)"><rect x="24" y="74" width="592" height="410" rx="10" fill="#8a5a34"/><rect x="190" y="14" width="260" height="52" rx="10" fill="#fffdf4" stroke="#8a5a34" stroke-width="6"/><text x="320" y="51" text-anchor="middle" font-size="31" font-weight="900" fill="#8a3b22" lang="ja" style="font-family:'Zen Maru Gothic','Yu Gothic UI',sans-serif">わすれもの</text></g><g id="cubby"></g><path d="M620 452H790V470H620Z" fill="#fffdf4"/><path d="M632 470H778V520H632Z" fill="#ff7a57"/>${cat(702,454,1.2,'mochi3')}</svg>`;
// quiz：練習中把標籤遮起來，免得看到答案
let quiz=false;
function drawShelf(sel,q=false){quiz=q;const l=flist();$('#cubby').innerHTML=Array.from({length:12},(_,i)=>{const x=38+(i%4)*143,y=92+(i/4|0)*131,w=l[i],cx=x+68;return`<g ${w?`data-w="${w}" role="button" tabindex="0" aria-label="${q?'還沒想起來的詞':w}"`:''}><rect x="${x}" y="${y}" width="135" height="122" rx="5" fill="${w===sel&&w?'#a5713f':'#5e3b22'}"/><path d="M${x} ${y+112}H${x+135}V${y+122}H${x}Z" fill="#c08550"/>${w?(ART[w]||((a,b)=>parcel(a,b,i)))(cx,y+44)+`<rect x="${x+8}" y="${y+76}" width="119" height="32" rx="6" fill="#fffdf4"/><text class="tag" x="${cx}" y="${y+99}" style="font-size:${w.length>5?18:21}px">${q?'？？？':w}</text>${[0,1,2].map(k=>`<circle cx="${x+108-k*0+((k-1)*13)}" cy="${y+14}" r="4.5" fill="${k<F[w].st?'#ffd35c':'#8a5a34'}"/>`).join('')}`:''}</g>`}).join('')}
const dots=w=>`${F[w].st} / 3`;
const blank=w=>{const j=jpOf(DICT[w].ex);return j.replace(DICT[w].k||w,'＿'.repeat(Math.min(4,Math.max(2,w.length))))};

function openWasure(){run++;hush();onTap=null;stage.classList.remove('hunt','seek');document.querySelectorAll('#stage > svg').forEach(e=>e.toggleAttribute('hidden',e.id!=='shelf'));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('now',b.id==='wz'));home()}
function home(){run++;hush();fview=home;const l=flist(),due=l.filter(w=>F[w].due<=Date.now()),bk=fback();$('#mochi3').dataset.e='joy';drawShelf();clear();
 panel.append(mk('h1',{textContent:'忘記的詞'}));
 if(!l.length)text(bk.length?'架子空了，忘記的詞都找回來了。想再練哪個，從下面挑。':'這裡是モチ的失物招領處。上課時把詞點兩下，就會送來這裡，你也可以從下面自己挑。');
 else{text(due.length?`モチ幫你保管了 ${l.length} 個詞。今天可以找回 ${Math.min(6,due.length)} 個。`:`モチ幫你保管了 ${l.length} 個詞。今天的都練過了，隔一天再想起來，才記得久。`);
  const b=mk('button',{className:'go',textContent:due.length?'開始找回':'還是想再練一次'});b.onclick=()=>practice((due.length?due:l).slice(0,6));panel.append(b);
  const d=mk('div',{className:'list'});l.forEach(w=>{const e=mk('button',{},ja('b',{textContent:w}),mk('span',{textContent:`${DICT[w].zh}　${dots(w)}`}));e.onclick=()=>detail(w);d.append(e)});panel.append(d)}
 if(bk.length){panel.append(mk('h2',{textContent:'找回來的詞'}));const d=mk('div',{className:'row'});bk.forEach(w=>{const e=ja('button',{className:'t',textContent:w});e.onclick=()=>detail(w);d.append(e)});panel.append(d)}
 const det=mk('details',{open:!l.length},mk('summary',{textContent:'從學過的詞裡挑'}));WORDS.forEach(g=>{det.append(mk('p',{textContent:g.t}));const r=mk('div',{className:'row pickw'});g.w.forEach(([jp,zh])=>{const inn=()=>F[jp]&&!F[jp].x&&F[jp].st<3,e=mk('button',{className:'t'},ja('b',{textContent:jp}),' '+zh);e.setAttribute('aria-pressed',!!inn());e.onclick=()=>{fset(jp,inn()?{x:1}:{st:0,due:0,x:0});e.setAttribute('aria-pressed',!!inn());drawShelf()};r.append(e)});det.append(r)});panel.append(det)}
function detail(w){run++;fview=null;const d=DICT[w];drawShelf(w);clear();panel.append(ja('div',{id:'jp',textContent:w}),mk('div',{id:'zh',textContent:d.zh}),mk('div',{className:'tip',textContent:d.tip}));text('故事裡的這一句：');line(d.ex);play(d.ex);
 const row=mk('div',{className:'row'}),B=(t,f,c='t')=>{const b=mk('button',{className:c,textContent:t});b.onclick=f;row.append(b)};
 if(F[w]&&!F[w].x&&F[w].st<3){B('練這個詞',()=>practice([w]),'go');B('我記得了，拿走',()=>{fset(w,{x:1});home()})}else B('又忘了，放回架上',()=>{fset(w,{st:0,due:0,x:0});home()},'go');
 B('回架子',home);panel.append(row)}

// ---- 找回遊戲 ----
const kanaPool=[...'あいうえおかきくけこさしすせそたちつてとなにのはひまみめもやよらりれろん'];
const ok=async w=>{$('#mochi3').dataset.e='joy';FX.star();const st=F[w].st,early=F[w].due>Date.now();if(!early)fset(w,{st:st+1,due:st===0?0:day(st===1?1:3)});drawShelf(w)};
const no=async w=>{$('#mochi3').dataset.e='wow';clear();text('差一點，再看一眼：');panel.append(ja('div',{id:'jp',textContent:w}),mk('div',{id:'zh',textContent:DICT[w].zh}),mk('div',{className:'tip',textContent:DICT[w].tip}));if(F[w].st>0)fset(w,{st:F[w].st-1,due:0});drawShelf(w);const b=mk('button',{className:'t',textContent:'聽這一句'});b.onclick=()=>play(DICT[w].ex);panel.append(mk('div',{className:'row'},b));play(DICT[w].ex);await next('記住了')};
async function askHear(w){const r=run;clear();text('聽故事裡的這一句，空格裡少了哪個詞？');panel.append(ja('div',{id:'jp'},ja('span',{textContent:blank(w)})));const b=mk('button',{className:'t',textContent:'再聽一次'}),s=mk('button',{className:'t',textContent:'慢慢說'});b.onclick=()=>play(DICT[w].ex);s.onclick=()=>play(DICT[w].ex,.65);panel.append(mk('div',{className:'row'},b,s));play(DICT[w].ex);
 const j=jpOf(DICT[w].ex),o=shuffle(Object.keys(DICT).filter(x=>x!==w&&!j.includes(x)&&!x.includes(w)&&!w.includes(x)&&Math.abs(x.length-w.length)<3)).slice(0,3);return await pick(shuffle([w,...o]).map(x=>[x,x]))===w}
async function askSpell(w){const r=run;clear();text(`「${DICT[w].zh}」怎麼說？把它拼出來。`);panel.append(ja('div',{id:'zh',textContent:blank(w)}));
 const disp=mk('div',{className:'lock raw',lang:'ja'},...[...w].map(()=>mk('span'))),kt=/[ァ-ン]/.test(w),pool=kt?[...new Set('カメラテレビベッドパンモチユキ')]:kanaPool,tiles=mk('div',{className:'row raw',lang:'ja'});let i=0,miss=0;disp.children[0].className='now';
 const hb=mk('button',{className:'t',textContent:'想不起來，給我第一個音'});
 await guard(r,new Promise(done=>{const put=()=>{disp.children[i].textContent=w[i];disp.children[i].className='';i++;if(i===w.length)done();else disp.children[i].className='now'};
  hb.onclick=()=>{hb.disabled=true;miss=9;const b=[...tiles.childNodes].find(b=>!b.disabled&&b.textContent===w[i]);b.disabled=true;put()};
  shuffle([...w,...shuffle(pool.filter(c=>!w.includes(c))).slice(0,4)]).forEach(c=>{const b=mk('button',{className:'chip tile',textContent:c});b.onclick=()=>{if(i>=w.length)return;if(c===w[i]){FX.pop();b.disabled=true;put()}else{miss++;b.classList.add('nope');setTimeout(()=>b.classList.remove('nope'),400)}};tiles.append(b)});
  panel.append(disp,tiles,mk('div',{className:'row'},hb))}));await wait(300);return miss<3}
async function askSay(w){const r=run;const small=w.length<=3;
 if(small)await write(w,`在紙上寫出「${DICT[w].zh}」的日文，寫完再大聲唸一次。`,false);
 else{clear();text('不看任何提示，大聲說出來：');panel.append(mk('h1',{textContent:DICT[w].zh}));await next('說完了，看答案')}
 if(r!==run)return never;clear();text(small?'你寫的是這個嗎？':'你說的是這個嗎？');panel.append(ja('div',{id:'jp',textContent:w}),mk('div',{id:'zh',textContent:DICT[w].zh}));play(DICT[w].ex);
 const row=mk('div',{className:'row'}),a=mk('button',{className:'go',textContent:'想起來了'}),b=mk('button',{className:'t',textContent:'沒想起來'});row.append(a,b);panel.append(row);return await guard(r,Promise.race([click(a),click(b)]))===a}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
async function practice(ws){run++;ctx();fview=null;const got=new Set(),q=ws.map(w=>[w,0]);
 while(q.length){const [w,n]=q.shift();drawShelf(w,true);const st=Math.min(2,F[w].st),good=await [askHear,askSpell,askSay][st](w);
  if(good){await ok(w);got.add(w);clear();text(F[w].st>=3?'完全找回來了！它離開架子，回到你身上。':'想起來了！');panel.append(ja('div',{id:'jp',textContent:w}),mk('div',{id:'zh',textContent:DICT[w].zh}));await guard(run,play(F[w].st>=3?'c_arimashita':DICT[w].ex));await next();if(st===0&&F[w].st===1&&F[w].due<=Date.now())q.push([w,0])}
  else{await no(w);if(n<2)q.push([w,n+1])}}
 clear();panel.append(mk('h1',{textContent:'今天先到這裡'}));text(`你想起了 ${got.size} 個詞。睡一覺，明天モチ會再問你一次。`);await next('回架子');home()}
$('#stage').addEventListener('click',e=>{const g=e.target.closest('[data-w]');if(g&&!quiz)detail(g.dataset.w)});
$('#stage').addEventListener('keydown',e=>{const g=e.target.closest('[data-w]');if(g&&!quiz&&(e.key==='Enter'||e.key===' ')){e.preventDefault();detail(g.dataset.w)}});
