{
stage.innerHTML=ROOM+STREET+SHELF;
const hunt=on=>stage.classList.toggle('hunt',on);
const mood=(id,e)=>$(id).dataset.e=e;
const zoneBox=k=>$(`[data-z=${k}]`).getBBox();
const put=(art,k)=>{if(!k){$('#spot').innerHTML='';return}const b=zoneBox(k);$('#spot').innerHTML=art(b.x+b.width/2,b.y+b.height-(k.endsWith('ue')?18:24),.72)};
function reset(n){fview=null;show('#shelf',false);hush();onTap=null;hunt(false);stage.classList.remove('seek');document.querySelectorAll('.got').forEach(e=>e.classList.remove('got'));
 show('#room',n!==4);show('#street',n===4);show('#roomcat',n>=5);put(null);show('#it-kamera,#it-tegami,#it-kagi',false);show('#boxlock',n<4);
 show('.lb',false);if(n>=2&&n!==4)show('#lb-terebi,#lb-tsukue,#lb-isu,#lb-beddo,#lb-hako,#lb-mado');show('#lb-kuruma,#lb-ki,#lb-benchi',n===4);
 show('.tagr',!S.known);show('#lb-benchi .tagr');$('#sky').setAttribute('fill',n>=5?'#1d4a58':'url(#sk)');show('#kuro,#treecat',false);mood('#mochi','joy');mood('#mochi2','wow')}
const bigWord=(jp,zh)=>panel.append(ja('div',{id:'jp',textContent:jp}),mk('div',{id:'zh',textContent:zh}));

// 依線索找位置。點錯的地方會告訴你那裡叫什麼。
const addable=w=>{const b=ja('b',{textContent:w.replace(/[、。！？]/g,''),title:'點一下，收進忘記的詞'});b.onclick=e=>{e.stopPropagation();forget(w)};return b};
const words=id=>mk('p',{className:'words'},mk('small',{textContent:'忘了哪個詞，點它就收進「忘記的詞」。'}),...L[id][1].flatMap(([w,g],i)=>[...(i?['　']:[]),addable(w),' '+g]));
async function search(want,id,intro,live){hunt(true);clear();intro();const hb=mk('button',{className:'t',textContent:'想不起來，給我中文提示'}),hr=mk('div',{className:'row'},hb);hb.onclick=()=>hr.replaceWith(words(id));panel.append(hr);const info=mk('div',{});panel.append(info);
 for(;;){const k=await tapObj();if(!Z[k])continue;if(k===want){hunt(false);FX.star();return}
  const [a,b,zh]=Z[k];info.replaceChildren(ja('div',{id:'jp',textContent:a+b}),mk('p',{textContent:`你看的是${zh}。這裡沒有。`}));info.scrollIntoView({block:'nearest'});
  await guard(run,play('o_'+k));await guard(run,play(live?'o_inai':'o_nai'))}}
const listen=(id)=>{const row=mk('div',{className:'row'}),a=mk('button',{className:'t',textContent:'再聽一次'}),b=mk('button',{className:'t',textContent:'慢慢說'}),c=mk('button',{className:'t',textContent:'聽不出來，給我看文字'});a.onclick=()=>play(id);b.onclick=()=>play(id,.65);c.onclick=()=>{c.remove();row.after(ja('div',{className:'note',textContent:jpOf(id)}));if(!S.peek.includes(id)){S.peek.push(id);save()}};row.append(a,b,c);panel.append(row);play(id)};
const note=(...t)=>{const d=ja('div',{className:'note'});t.forEach((x,i)=>{if(i)d.append(mk('br'));d.append(x)});panel.append(d)};

async function cover(){clear();panel.append(mk('h1',{textContent:'捉迷藏'}));
 text('第二天傍晚。你回到家，門沒關好，屋子裡靜悄悄的。書桌上有一張印著貓掌的紙條。');
 text('第二課比第一課難：句子更長、中文更少，有些線索只有聲音。大約 15 分鐘，請打開聲音。');
 if(S.at>0&&S.at<=5){const a=mk('button',{className:'go',textContent:'從上次的地方繼續'}),b=mk('button',{className:'t',textContent:'從頭開始'});panel.append(a,mk('div',{className:'row'},b));const r=run,x=await guard(r,Promise.race([click(a),click(b)]));ctx();return go(x===a?S.at:1)}
 await next('打開紙條');ctx();go(1)}

async function s1(){clear();text('紙條上寫著：');note('かくれんぼ、','しましょう！','モチ');const r=run;await guard(r,play('c_kakurenbo'));text('「かくれんぼ」是捉迷藏。モチ躲起來了，留了一串線索給你。');await next('來啊');
 clear();text('先熟悉你的房間。點圈起來的東西，聽聽它們叫什麼。');stage.classList.add('seek');const got=new Set();
 const N={mado:['まど','窗戶'],tsukue:['つくえ','書桌'],isu:['いす','椅子'],hako:['はこ','箱子'],terebi:['テレビ','電視，從英文 television 來的'],beddo:['ベッド','床，從英文 bed 來的']};
 while(got.size<6){const o=await tapObj();if(!N[o])continue;got.add(o);$(`[data-o=${o}]`).classList.add('got');show('#lb-'+o);clear();bigWord(...N[o]);text(`找到 ${got.size} / 6`);await guard(run,play('o_'+o))}
 stage.classList.remove('seek');
 await tip('有兩個字長得不一樣：<b lang="ja">テレビ</b> 和 <b lang="ja">ベッド</b>。<br>這是片假名，日本人用它寫外來語。所以看到片假名，先唸出聲音，多半就能猜到英文。今天你會學會四個詞，不用背表。');go(2)}

async function s2(){
 await search('tsukue_shita','c_kamera',()=>{text('第一條線索。自己讀，然後在畫面裡點那個地方。');note('カメラは','つくえの したに','あります。')});
 show('#it-kamera');await say('c_kamera',{pre:'找到一台相機。',post:'「した」是下面，「に あります」是「在那裡」。'});
 await speak('u_kamera','今天的句子比較長。跟著說一次，抓住節奏就好。');
 const intro=()=>{text('相機裡有一段錄音。這條線索沒有文字，只能用聽的。信在哪裡？');listen('c_tegami')};
 await search('terebi_ushiro','c_tegami',intro);show('#it-tegami');await say('c_tegami',{pre:'電視後面夾著一封信。'});
 await search('beddo_shita','c_kagi',()=>{text('信上寫著：');note('かぎは','ベッドの うえじゃ ないです。','ベッドの したです。');text('要小心讀，鑰匙不在你以為的地方。')});
 show('#it-kagi');await say('c_kagi',{pre:'找到鑰匙了。',post:'「〜じゃ ないです」是「不是〜」。モチ故意騙你一下。'});
 await search('hako_naka','c_naka',()=>{text('鑰匙上綁著最後一張紙條：');note('パンは','はこの なかに','あります。')});
 await say('c_naka',{pre:'箱子上了鎖。鑰匙轉了一半就卡住，鎖上還有字母盤。',go:'看看這個鎖'});go(3)}

const POOL=[...'カメラテレビベッドパン'],READ={カ:'か',メ:'め',ラ:'ら',テ:'て',レ:'れ',ビ:'び',ベ:'べ',ッ:'小っ',ド:'ど',パ:'ぱ',ン:'ん'};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
async function lock(word,clip,pre,n){const r=run;clear();text(pre);const disp=mk('div',{className:'lock raw',lang:'ja'},...[...word].map(()=>mk('span')));
 const tiles=mk('div',{className:'row raw',lang:'ja'}),row=mk('div',{className:'row'}),a=mk('button',{className:'t',textContent:'再聽一次'}),h=mk('button',{className:'t',textContent:'給我看讀音'});a.onclick=()=>play(clip);
 h.onclick=()=>tiles.childNodes.forEach(t=>t.lastChild.textContent=READ[t.dataset.v]);row.append(a,h);const msg=mk('p',{textContent:`聽到的詞是「${KANA[word]}」。從左到右，點出它的片假名。`});
 const rest=mix(POOL.filter(c=>!word.includes(c))).slice(0,n);let i=0;disp.children[0].className='now';
 await guard(r,new Promise(ok=>{mix([...word,...rest]).forEach(c=>{const b=mk('button',{className:'chip tile'},mk('span',{textContent:c}),mk('small'));b.dataset.v=c;b.onclick=()=>{if(i>=word.length)return;b.lastChild.textContent=READ[c];if(c===word[i]){msg.textContent=`聽到的詞是「${KANA[word]}」。`;FX.pop();disp.children[i].textContent=c;disp.children[i].className='';b.disabled=true;i++;if(i===word.length){FX.star();ok()}else disp.children[i].className='now'}else msg.textContent=`「${c}」唸「${READ[c]}」。現在要找的是「${KANA[word][i]}」。`};tiles.append(b)});panel.append(disp,msg,tiles,row);play(clip)}));
 await guard(r,play(clip));await next(word==='パン'?'喀啦':'下一個')}
async function s3(){show('#it-kagi');
 await lock('カメラ','o_kamera','密碼鎖要你把聽到的詞拼出來。第一個，就是你剛剛找到的那個東西。',2);
 await lock('テレビ','o_terebi','第二個。它的後面藏過一封信。',4);
 await lock('ベッド','o_beddo','第三個。中間那個小小的「ッ」不發音，是停一拍：べ、停、ど。',5);
 await lock('パン','o_pan','最後一個，箱子裡的東西。',7);
 show('#boxlock',false);show('#it-kagi',false);put(bread,'hako_naka');S.known=1;save();
 S.ink=await write('パン','箱子開了，裡面真的有麵包。袋子上的標籤空白，寫上「パン」。',true);save();
 await tip('カ メ ラ テ レ ビ ベ ッ ド パ ン<br><b>這 11 個片假名，你剛剛都用過了。</b><br>從現在開始，學過的詞不再直接標平假名。忘記的時候，點一下那個詞就會出現。','打開袋子裡的紙條');
 clear();note('わたしは どこですか？','ヒント：「パンや」');await guard(run,play('c_doko'));text('「わたし」是我，「ヒント」（ひんと）是提示。モチ躲在麵包店附近。');await next('去商店街');go(4)}

async function s4(){
 for(;;){clear();text('夜晚的商店街。麵包店的老闆娘站在門口。先打招呼，再問她貓在哪裡。');const a=await compose(['どこですか？','あります。','すみません。','なに？','ねこは'],['すみません。','ねこは','どこですか？']);if(a==='すみません。 ねこは どこですか？')break;
  clear();text(a.startsWith('ねこは どこですか？')?'她聽懂了，但對陌生人突然開口有點嚇人。先說一句「不好意思」。':a.includes('あります。')?'這樣是在說「有」，不是在問。問地方要用哪一個詞？':'她歪了歪頭。順序是：不好意思、貓、在哪裡。');await next('再試一次')}
 await speak('u_sumimasen','開口問她。');
 await search('kuruma_shita','p_kuruma',()=>{text('她指了指街上：');listen('p_kuruma')},true);show('#kuro');
 clear();text('一隻貓從車底探出頭來……是黑的。');await guard(run,play('c_nya'));text('怎麼跟老闆娘說？');const w=await pick([['a','モチです。'],['b','モチじゃ ないです。']]);
 if(w==='a'){clear();text('黑貓瞪了你一眼，走掉了。它顯然不同意。');await next('改口')}
 await say('u_ja');await say('p_shiroi',{post:'「しろい」是白色的。'});
 for(;;){clear();text('回答她：對，是白色的貓。');const a=await compose(['ねこ','くろい','です。','はい、','しろい'],['はい、','しろい','ねこ','です。']);if(a==='はい、 しろい ねこ です。'||a==='しろい ねこ です。')break;clear();text(a.includes('くろい')?'「くろい」是黑色的，剛才那隻才是。':'顏色放在東西前面，和中文一樣：白色的 ＋ 貓 ＋ です。');await next('再試一次')}
 await say('u_shiroi');show('#kuro',false);
 await search('ki_ue','b_ki',()=>{text('旁邊的小男孩聽到了，搶著回答。這次說得比較快：');listen('b_ki')},true);
 show('#treecat');mood('#mochi2','wow');await speak('u_mitsuketa','樹葉裡有兩隻耳朵！大聲喊「找到了」。');
 await say('b_ki',{pre:'小男孩說的是這一句：'});await say('c_mitsukatta');await say('c_tasukete',{post:'它爬得上去，下不來。'});
 await tip('你有沒有注意到，兩種「在」不一樣？<br><b lang="ja">カメラは つくえの したに <u>あります</u></b><br><b lang="ja">ねこは きの うえに <u>います</u></b><br>不會自己動的東西用 あります，人和動物用 います。');
 await speak('u_arigato','你把モチ抱下來。跟老闆娘和小男孩道謝。');go(5)}

async function s5(){const plate=['つくえの','ベッドの','はこの','テレビの','いすの','うえに','したに','なかに','うしろに','あります。','います。'];
 clear();text('回到房間。輪到你藏、モチ找了。它乖乖閉上眼睛。');await next('藏麵包');
 const used=[];for(let n=0;n<2;n++){clear();text(n?'它說不服氣，再來一次。換個地方藏。':'點一個地方，把麵包藏進去。');hunt(true);let k;for(;;){k=await tapObj();if(!Z[k])continue;if(!used.includes(k))break;panel.firstChild.textContent='這裡剛剛藏過了，換一個地方。'}used.push(k);hunt(false);put(bread,k);FX.pop();
  await say('c_pandoko',{pre:'モチ睜開眼睛，左看右看。',go:'告訴它'});
  for(;;){clear();text('麵包在哪裡？自己把整句話拼出來。');const a=(await compose(['パンは',...plate],['パンは',Z[k][0],Z[k][1]+'に','あります。'])).split(' ');const [p,x,y,v]=a;
   if(a.length!==4||p!=='パンは'||!x.endsWith('の')||!/に$/.test(y)){clear();text('モチ豎起耳朵，但沒聽懂。順序是：什麼東西、誰的、哪個位置、在。');await next('再說一次');continue}
   if(v==='います。'){mood('#mochi','wow');await say('c_nekoja',{post:'麵包不會自己走路，要用「あります」。',go:'再說一次'});mood('#mochi','joy');continue}
   const hit=Object.keys(Z).slice(0,7).find(z=>Z[z][0]===x&&Z[z][1]+'に'===y);
   if(hit!==k){if(hit)await say('u_pan_'+hit,{go:'它跑過去看'});mood('#mochi','wow');await say('c_arimasen',{pre:hit?`它跑去翻了${Z[hit][2]}，什麼也沒有。`:'它想了想，家裡沒有那種地方可以藏。',go:'再說一次'});mood('#mochi','joy');continue}
   break}
  await speak('u_pan_'+k,'大聲告訴它。');await say('c_arimashita');}
 put(null);await say('c_oishii',{pre:'麵包一下子就不見了。'});
 S.ink2=await write('カメラ','モチ推來相機和一張標籤，要你寫上名字。這次沒有底字，試著從記憶裡寫出「かめら」的片假名。',false);save();
 await say('c_yuki',{post:'「も」是「也」。看來ユキ快要發現貓會說話了。'});await say('c_mata');await speak('u_mata','跟它道別。');await replay()}

const STORY=['c_kakurenbo','c_kamera','c_tegami','c_kagi','c_naka','c_doko','u_sumimasen','p_kuruma','u_ja','p_shiroi','u_shiroi','b_ki','u_mitsuketa','c_mitsukatta','c_tasukete','c_pandoko','c_arimashita','c_yuki','c_mata'];
async function replay(){const r=run;clear();panel.append(mk('h2',{textContent:'今晚的捉迷藏，再聽一次'}));text('沒有中文。先聽聲音，文字會晚一點才出現。哪一句沒跟上，就點它，會出現每個詞的中文。');await next('開始播放');
 clear();panel.append(mk('h2',{textContent:'今晚的捉迷藏'}));const box=mk('div',{className:'list'}),miss=new Set();panel.append(box);
 for(const id of STORY){const t=ja('b',{textContent:'……'}),b=mk('button',{},t,mk('span',{textContent:WHO[L[id][0]].name}));b.onclick=()=>{miss.has(id)?miss.delete(id):miss.add(id);b.classList.toggle('on',miss.has(id));const w=b.querySelector('.words');if(w)w.remove();else if(t.textContent!=='……')b.append(words(id))};box.append(b);b.scrollIntoView({block:'nearest'});await guard(r,play(id));t.textContent=jpOf(id);if(miss.has(id)&&!b.querySelector('.words'))b.append(words(id));await wait(500)}
 text('粉紅色的是你標記沒跟上的句子。');await next('看看今晚的收穫');S.far=6;save();end(miss)}
function end(miss=new Set()){run++;S.at=0;save();nav();reset(6);clear();
 panel.append(mk('h1',{textContent:'みつけた！'}));text('今晚你讀懂了紙條、聽懂了錄音、在街上問到了路，還自己說出東西藏在哪裡。');
 const list=ids=>{const d=mk('div',{className:'list'});ids.forEach(id=>{const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:L[id][2]}));b.onclick=()=>play(id);d.append(b)});return d};
 const again=[...new Set([...miss,...S.peek])].filter(i=>L[i]);if(again.length)panel.append(mk('h2',{textContent:'睡前再聽一次這幾句'}),list(again));
 const rest=['u_sumimasen','u_kamera','c_tegami','c_naka','u_ja','u_shiroi','b_ki','c_arimasen','u_mitsuketa','c_kakurenbo'].filter(i=>!again.includes(i));if(rest.length)panel.append(mk('h2',{textContent:'你今晚用過、聽懂的話'}),list(rest));
 const k=mk('div',{className:'kana raw',lang:'ja'});POOL.filter((c,i,a)=>a.indexOf(c)===i).forEach(c=>k.append(mk('div',{textContent:c},mk('small',{textContent:READ[c]}))));panel.append(mk('h2',{textContent:'你認得的片假名'}),k);
 if(flist().length){const w=mk('button',{className:'go',textContent:`找回忘記的詞（${flist().length}）`});w.onclick=openWasure;panel.append(w)}
 const b=mk('button',{className:'t',textContent:'從頭再玩一次'});b.onclick=()=>{S.peek=[];S.known=0;go(1)};panel.append(mk('div',{className:'row'},b))}

const CH=['封面','紙條','找線索','密碼鎖','商店街','換你藏'],FN=[cover,s1,s2,s3,s4,s5];
function nav(){$('#nav').replaceChildren(Object.assign(document.createElement('a'),{id:'home',href:'../index.html',textContent:'首頁'}),...CH.slice(1).map((t,i)=>{const k=i+1,b=mk('button',{textContent:t,disabled:k>Math.max(1,S.far)});b.className=k===S.at?'now':k<=S.far?'past':'';b.onclick=()=>{ctx();go(k)};return b}),mk('button',{id:'wz',onclick:()=>{ctx();openWasure()}}));fcount()}
function go(n){run++;S.at=n;S.far=Math.max(S.far,n);save();nav();reset(n);FN[n]()}
run++;nav();reset(0);if(location.hash==='#wasure')openWasure();else cover();
}
