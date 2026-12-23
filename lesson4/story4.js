{
stage.innerHTML=KITCHEN+SHELF;
S.known=1;S.kj??=[];S.kj=[...new Set([...S.kj,'水','車','木','猫','手紙','魚','食べます','飲みます','行きます'])];
WHO.c.el=()=>$($('#shelf').hasAttribute('hidden')?'#mochi':'#mochi3');WHO.y.el=()=>$('#yuki');WHO.p.el=()=>$('#panya');WHO.b.el=()=>$('#dai');WHO.p.name='パンやさん';WHO.b.name='ダイ';
function reset(n){fview=null;hush();onTap=null;hunt(false);stage.classList.remove('seek');document.querySelectorAll('.got').forEach(e=>e.classList.remove('got'));show('#shelf',false);show('#kitchen');
 show('#yk',n!==2&&n!==3);show('#s-dai',n>=1);show('#s-panya',n>=2);show('#s-mochi',n>=1);show('#under',n>=4);show('#card',false);['#yuki','#dai','#mochi'].forEach(e=>mood(e,'calm'))}
const rnd=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);

async function cover(){clear();panel.append(mk('h1',{textContent:'消失的布丁'}));text('星星祭隔天早上，便利商店發生了事件。ユキ留給自己的布丁不見了。你是偵探，找線索、聽口供、抓出犯人。');text('大約 12 分鐘，請打開聲音。累了隨時可以停，下次從同一段接著玩。');
 if(S.at>0&&S.at<=5){const a=mk('button',{className:'go',textContent:'從上次的地方繼續'}),b=mk('button',{className:'t',textContent:'從頭開始'});panel.append(a,mk('div',{className:'row'},b));const r=run,x=await guard(r,Promise.race([click(a),click(b)]));ctx();return go(x===a?S.at:1)}
 await next('進入現場');ctx();go(1)}

// 線索：看畫面，選出寫對的那一句
const CLUE={purin:['杯子空了，湯匙還在旁邊。','プリンが ありません。','プリンが あります。','沒有布丁。ユキ說的是真的。'],mizu:['杯子上寫著ダイ。水是滿的。','水が あります。','水が ありません。','有水，而且一口都沒少。先記住。'],hone:['貓碗裡只剩骨頭。','魚が ありません。','魚が あります。','魚沒了，被吃得很乾淨。'],kippu:['麵包店圍裙的口袋裡有一張票。','駅','山','是車站的票，日期是今天早上。']};
async function s1(){mood('#yuki','wow');await say('y4_nai',{pre:'你一走進休息室，就聽到ユキ大叫。',post:'「わたしの」是「我的」。冰箱裡只剩一個空位。'});
 mood('#dai','joy');await say('b4_tantei',{pre:'門後跳出一個戴著大帽子的小男孩。他叫ダイ，六歲。'});await say('b4_neko',{pre:'ダイ看都沒看現場，直接指著モチ。',post:'「犯人」（はんにん）就是犯人。'});mood('#mochi','wow');await say('c4_chigau',{pre:'モチ氣得忘了要小聲說話。',go:'先找線索'});mood('#dai','calm');
 show('#yk',false);clear();text('現場有四個線索。點圈起來的地方，選出寫對的那一句。');stage.classList.add('seek');const got=new Set();
 while(got.size<4){if(got.size){clear();text(`還有 ${4-got.size} 個線索。`)}const o=await tapObj();if(!CLUE[o]||got.has(o))continue;const [see,ok,no,res]=CLUE[o];
  for(;;){clear();text(see);const v=await pick(rnd([[1,ok],[0,no]]));if(v)break;clear();text(o==='kippu'?'再看一次票上的字。':'再看一次畫面。「あります」是有，「ありません」是沒有。');await next('再選一次')}
  FX.star();got.add(o);$(`[data-o=${o}]`).classList.add('got');clear();panel.append(ja('div',{id:'jp',textContent:ok}));text(res);await next(got.size<4?'找下一個':'線索收齊了')}
 stage.classList.remove('seek');go(2)}

const SAID=[['s_panya','p4_eki','麵包店老闆娘',['去了車站','吃了麵包','看到貓']],['s_mochi','c4_sakana','モチ',['吃了魚','喝了水','吃了布丁']],['s_dai','b4_mizu','ダイ',['喝了水','吃了魚','去了車站']]];
async function s2(){for(;;){clear();text('三個嫌疑人排好了。先問大家：誰吃了布丁？');const a=await compose(['プリンを','猫が','だれが','食べますか？','食べましたか？'],['だれが','プリンを','食べましたか？'],'問');if(a==='だれが プリンを 食べましたか？'||a==='プリンを だれが 食べましたか？')break;clear();text(/食べますか/.test(a)?'大家搖搖頭：「現在沒有人要吃啊。」要問已經發生的事，用「食べましたか」。':/猫が/.test(a)?'モチ瞪著你：「你也懷疑我？」用「誰」來問大家。':'大家聽不懂。順序是：誰が、什麼を、吃了嗎。');await next('再問一次')}
 await say('u4_dare',{post:'「だれ」是誰。在問「是誰做的」時，後面接「が」。'});await speak('u4_dare','偵探要有氣勢。看著他們，大聲再問一次。');
 const seen=new Set();hunt(true);while(seen.size<3){clear();text(seen.size?'再點一個人，聽口供。':'點一個人，聽他說自己做了什麼。');const k=await tapObj(),s=SAID.find(x=>x[0]===k);if(!s||seen.has(k))continue;hunt(false);const [,id,who,op]=s;
  for(;;){clear();text(`${who}說自己做了什麼？`);panel.append(heard(id),zhHint(id));play(id);const v=await pick(rnd(op.map((o,i)=>[i,o])));if(!v)break;clear();text('不是喔，再聽一次。');await next('再聽')}
  FX.star();seen.add(k);await say(id);hunt(true)}hunt(false);
 await guess({t:'三個人說的都是「已經做完的事」。句尾有什麼變化？',ex:['食べます → 食べました','飲みます → 飲みました','行きます → 行きました']},['ます 變成 ました','ます 不見了','前面多了一個字'],0,'「<b lang="ja">ます</b>」變「<b lang="ja">ました</b>」，就是<b>做過了</b>。<br>所有動詞都一樣，不用另外背。');learn(['食べました','飲みました','行きました']);go(3)}

async function s3(){mood('#dai','calm');const why={s_panya:'她的口袋裡有車站的票，和口供一致。',s_mochi:'碗裡只剩魚骨頭，和口供一致。……目前看起來。'};hunt(true);clear();text('對照線索，有一個人的口供和現場不合。點出說謊的人。');['p4_eki','c4_sakana','b4_mizu'].forEach(id=>{const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:WHO[L[id][0]].name}));b.onclick=()=>play(id);panel.append(mk('div',{className:'list'},b))});panel.append(mk('p',{lang:'ja',textContent:'プリン：ありません　　水：あります　　魚：ありません　　駅の きっぷ'}));const m=text('');
 for(;;){const k=await tapObj();if(k==='s_dai')break;if(why[k])m.textContent=why[k]}hunt(false);FX.star();mood('#dai','wow');
 await nar('沒錯。ダイ說他喝了水，可是寫著他名字的杯子還是滿的。','拆穿他');await say('u4_uso',{post:'「うそ」是謊話。'});await speak('u4_uso','指著他，大聲說。');
 show('#yk');mood('#yuki','wow');await say('y4_honto',{pre:'ユキ衝進來。',post:'「ほんとう」是真的，和「うそ」相反。'});await say('b4_gomen',{pre:'ダイ的帽子滑下來，蓋住了眼睛。',post:'這裡用「ぼくが」而不是「ぼくは」，意思是「就是我」。'});
 for(;;){clear();text('向ユキ報告真相：是ダイ吃了布丁。');const a=await compose(['ダイが','プリンを','猫が','食べます。','食べました。','飲みました。'],['ダイが','プリンを','食べました。'],'報告');if(a==='ダイが プリンを 食べました。'||a==='プリンを ダイが 食べました。')break;clear();text(/飲みました/.test(a)?'ユキ：「布丁……用喝的？」ダイ：「我沒那麼厲害。」':/食べます。/.test(a)?'ダイ眼睛一亮：「還可以再吃？」已經吃掉的，要用「食べました」。':/猫が/.test(a)?'モチ從背後戳了你一下。':'順序是：誰が、什麼を、吃了。');await next('重新報告')}
 await say('u4_dai',{go:'破案了？'});go(4)}

async function s4(){mood('#dai','wow');await say('b4_shita',{pre:'「等一下！」ダイ趴在地上大喊。',post:'「下に」是在下面，「下にも」是下面也。'});
 hunt(true);clear();text('他說在哪裡？點出來。');panel.append(heard('b4_shita'),zhHint('b4_shita'));const m=text('');for(;;){const k=await tapObj();if(k==='u_shita')break;m.textContent='不是那裡。再聽一次「つくえの 下」。'}hunt(false);FX.star();
 await nar('桌子底下有第二支湯匙，上面黏著白色的毛。也就是說，吃布丁的有兩個人。','還有誰看到什麼？');await say('p4_mita',{pre:'麵包店老闆娘想了想。',post:'「見ました」（みました）是看到了。'});learn(['見ました','犯人','下','白い']);
 mood('#mochi','wow');for(;;){clear();text('兩支湯匙，白色的毛，還有目擊證人。說出你的推理，犯人是誰和誰？');const a=await compose(['ダイと','モチです！','ダイです！','ユキです！','パンやです！','犯人は'],['犯人は','ダイと','モチです！'],'說出真相');if(a==='犯人は ダイと モチです！')break;clear();text(/ユキです/.test(a)?'ユキ：「我偷吃我自己的布丁？」':/パンやです/.test(a)?'老闆娘：「我在車站喔。」她把票舉高。':a==='犯人は ダイです！'?'只說對一半。桌子底下那支湯匙是誰的？':'「と」是「和」。順序是：犯人は、ダイと、モチです。');await next('再想想')}
 await say('u4_hannin');await speak('u4_hannin','這是全集最帥的一句。站起來說。');
 mood('#mochi','joy');await say('c_oishii',{pre:'所有人看著モチ。モチ舔了舔嘴巴。'});mood('#mochi','calm');await say('c4_gomen',{pre:'ユキ的眼神讓它立刻坐好。'});mood('#yuki','joy');await say('y4_mou',{pre:'ユキ嘆了一口氣，最後還是笑了。',post:'「もう！」是「真是的！」，動畫裡很常聽到。'});go(5)}

async function s5(){await nar('ユキ罰他們寫道歉信。ダイ不會寫「プリン」，請你幫忙。','幫他寫');S.ink=await write('プリン','照著底字，寫出「プリン」。先寫「プ」，右上角有小圈圈。',true);save();
 await ime('たべました','食べました',[['食べました','吃了'],['食ベマシタ','同一個詞寫成片假名，看起來像機器人在道歉']],'道歉信的最後一句：吃了。打出「食べました」。');
 clear();text('道歉信完成了。モチ按了掌印，ダイ把帽子畫了上去。');const n=ja('div',{className:'note'},'ごめんなさい。',mk('br'),mk('img',{src:S.ink,alt:'プリン',style:'height:1.6em;vertical-align:middle'}),'を 食べました。');panel.append(n);await next('交給ユキ');
 show('#card');mood('#yuki','wow');mood('#mochi','wow');await nar('ユキ打開冰箱，準備放新的布丁。裡面多了一張黑色的卡片，剛才明明沒有。','看卡片');
 for(;;){clear();text('自己讀。這張卡片在說什麼？');panel.append(ja('div',{className:'note',textContent:'つぎは、 ケーキを 食べます。'}),zhHint('y4_card'));const v=await pick(rnd([[1,'接下來要吃蛋糕'],[0,'剛才吃了蛋糕']]));if(v)break;clear();text('看句尾，是「ます」還是「ました」？');await next('再讀一次')}
 FX.star();await say('y4_card',{pre:'還沒發生。這是一張預告。'});await say('y4_dareka',{pre:'ダイ和モチ同時搖頭。這次真的不是他們。'});await replay()}

const STORY=['y4_nai','b4_tantei','b4_neko','c4_chigau','u4_dare','p4_eki','c4_sakana','b4_mizu','u4_uso','b4_gomen','b4_shita','p4_mita','u4_hannin','c4_gomen','y4_mou','y4_card','y4_dareka'];
async function replay(){const r=run;clear();panel.append(mk('h2',{textContent:'案件重播'}));text('不看中文，把整個案件聽一次。沒跟上的句子，點它就會出現每個詞的意思。');await next('開始播放');clear();panel.append(mk('h2',{textContent:'案件重播'}));const box=mk('div',{className:'list'}),miss=new Set();panel.append(box);
 for(const id of STORY){const t=ja('b',{textContent:'……'}),b=mk('button',{},t,mk('span',{textContent:WHO[L[id][0]].name}));let open=false;b.onclick=()=>{miss.has(id)?miss.delete(id):miss.add(id);b.classList.toggle('on',miss.has(id));const w=b.querySelector('.words');if(w)w.remove();else if(open)b.append(words(id))};box.append(b);b.scrollIntoView({block:'nearest'});await guard(r,play(id));t.textContent=jpOf(id);open=true;if(miss.has(id))b.append(words(id));await wait(400)}
 await next('結案');S.far=6;save();end(miss)}
function end(miss=new Set()){run++;S.at=0;save();nav();reset(5);show('#card');mood('#mochi','joy');mood('#dai','joy');mood('#yuki','joy');clear();panel.append(mk('h1',{textContent:'結案'}));text('你用日文問了口供、拆穿謊話，還抓到兩個犯人。留下卡片的人是誰？下一集見。');
 panel.append(mk('h2',{textContent:'這一集的句型'}),mk('div',{className:'tip',innerHTML:'<b lang="ja">だれが 食べましたか</b>：是誰吃了？<br><b lang="ja">〜ます → 〜ました</b>：做過了'}));
 const again=[...new Set([...miss,...S.peek])].filter(i=>L[i]);if(again.length){const d=mk('div',{className:'list'});again.forEach(id=>{const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:L[id][2]}));b.onclick=()=>play(id);d.append(b)});panel.append(mk('h2',{textContent:'再聽一次這幾句'}),d)}
 const a=mk('a',{className:'go',href:'../anime/index.html',textContent:'去真的動畫裡聽這些詞',style:'text-decoration:none;display:grid;place-items:center'});panel.append(a);
 const row=mk('div',{className:'row'});if(flist().length){const w=mk('button',{className:'t',textContent:`找回忘記的詞（${flist().length}）`});w.onclick=openWasure;row.append(w)}const b=mk('button',{className:'t',textContent:'從頭再玩一次'});b.onclick=()=>{S.peek=[];go(1)};row.append(b);panel.append(row)}

const CH=['封面','現場','口供','謊話','真相','卡片'],FN=[cover,s1,s2,s3,s4,s5];
function nav(){$('#nav').replaceChildren(Object.assign(document.createElement('a'),{id:'home',href:'../index.html',textContent:'首頁'}),...CH.slice(1).map((t,i)=>{const k=i+1,b=mk('button',{textContent:t,disabled:k>Math.max(1,S.far)});b.className=k===S.at?'now':k<=S.far?'past':'';b.onclick=()=>{ctx();go(k)};return b}),mk('button',{id:'wz',onclick:()=>{ctx();openWasure()}}));fcount()}
function go(n){run++;S.at=n;S.far=Math.max(S.far,n);save();nav();reset(n);FN[n]()}
run++;nav();reset(0);cover();
}
