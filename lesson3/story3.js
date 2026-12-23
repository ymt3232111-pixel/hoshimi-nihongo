{
stage.innerHTML=TOWN+SHRINE+SHELF;
S.known=1;S.kj??=[];
WHO.c.el=()=>$($('#shelf').hasAttribute('hidden')?($('#treemochi').hasAttribute('hidden')?'#mochi':'#mochi2'):'#mochi3');
WHO.y.el=()=>$('#yuki');WHO.p.el=WHO.b.el=()=>null;WHO.p.name='パンやさん';
const mood=(id,e)=>$(id).dataset.e=e, hunt=on=>stage.classList.toggle('hunt',on);
const PLACE={jinja:['神社',680,236],eki:['駅',150,440],yama:['山',165,206],panya:['パンや',404,300]};
const HOME={'pn-b':[470,300],'pn-p':[330,300],'pn-y':[400,320],'pn-u':[640,446]};
const walk=(id,p)=>{const [x,y]=p?PLACE[p].slice(1):HOME[id];$('#'+id).style.transform=`translate(${x}px,${y}px)`};
const learn=ks=>{S.kj=[...new Set([...S.kj,...ks])];save()};
const words=id=>mk('p',{className:'words'},mk('small',{textContent:'忘了哪個詞，點它就收進「忘記的詞」。'}),...L[id][1].flatMap(([w,g],i)=>{const b=ja('b',{textContent:w.replace(/[、。！？]/g,'')});b.onclick=e=>{e.stopPropagation();forget(w)};return[...(i?['　']:[]),b,' '+g]}));
const zhHint=id=>{const b=mk('button',{className:'t',textContent:'想不起來，給我中文提示'}),r=mk('div',{className:'row'},b);b.onclick=()=>r.replaceWith(words(id));return r};
const heard=id=>{const row=mk('div',{className:'row'}),B=(t,f)=>{const b=mk('button',{className:'t',textContent:t});b.onclick=f;row.append(b);return b};B('再聽一次',()=>play(id));B('慢慢說',()=>play(id,.65));const c=B('給我看文字',()=>{c.remove();row.after(ja('div',{className:'note',textContent:jpOf(id)}))});return row};
const SIGNS=['mizu','kuruma','ki','neko','tegami'],SK={mizu:['水','みず'],kuruma:['車','くるま'],ki:['木','き'],neko:['猫','ねこ'],tegami:['手紙','てがみ']};
function reset(n){fview=null;hush();onTap=null;hunt(false);stage.classList.remove('seek');document.querySelectorAll('.got').forEach(e=>e.classList.remove('got'));
 const map=n<=2;show('#shelf',false);show('#town',map);show('#shrine',!map);Object.keys(HOME).forEach(k=>walk(k));show('#pn-b,#pn-p',n===2);show('.rd',n>=2);show('#treemochi',false);show('#mc');$('#food').innerHTML='';mood('#yuki','calm');mood('#mochi','joy');mood('#mochi2','wow')}
// 猜規則：先自己想，再確認
async function guess(q,opts,right,why){for(;;){clear();text(q.t);(q.ex||[]).forEach(x=>panel.append(ja('div',{className:'note',textContent:x})));const v=await pick(opts.map((o,i)=>[i,o]));if(v===right){FX.star();await tip(why,'原來如此');return}clear();text('再看一次例句，想想那個字前面放的都是什麼。');await next('再猜一次')}}
// 日文輸入法：先拼假名，再選對的漢字
const KP=[...'あいうえおかきくけこさしすせそたちつてとなにのはまみめもやよらりるれわん'];
async function ime(yomi,right,cands,why){const r=run;clear();text(why);const box=ja('div',{id:'jp',className:'raw'},mk('span',{textContent:'｜'})),keys=mk('div',{className:'row raw',lang:'ja'}),msg=mk('p');let s='';
 const rnd=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};panel.append(box,msg,keys);msg.textContent='先一個一個打出讀音。';
 const hb=mk('button',{className:'t',textContent:'想不起來，告訴我下一個音'});panel.append(mk('div',{className:'row'},hb));
 await guard(r,new Promise(ok=>{const hit=c=>{if(s.length>=yomi.length)return;if(c===yomi[s.length]){FX.pop();s+=c;box.firstChild.textContent=s+'｜';msg.textContent='';if(s===yomi)ok()}else msg.textContent=`「${c}」不是下一個音。`};
  rnd(new Set([...yomi,...rnd(KP.filter(c=>!yomi.includes(c))).slice(0,6)])).forEach(c=>{const b=mk('button',{className:'chip tile',textContent:c});b.onclick=()=>hit(c);keys.append(b)});
  hb.onclick=()=>{const b=[...keys.children].find(b=>b.textContent===yomi[s.length]);b.classList.add('tipped');setTimeout(()=>b.classList.remove('tipped'),1500)}}));
 keys.remove();hb.remove();msg.textContent='同一個讀音有好幾種漢字，選對的那個。';const row=mk('div',{className:'cand raw',lang:'ja'});panel.append(row);
 await guard(r,new Promise(ok=>rnd(cands).forEach(([k,z])=>{const b=mk('button',{className:'chip',textContent:k});b.onclick=()=>{if(k===right){FX.star();ok()}else{msg.textContent=`「${k}」是${z}，雖然唸法一樣。`;b.disabled=true}};row.append(b)})));box.firstChild.textContent=right;row.remove();msg.textContent='';}

async function cover(){clear();panel.append(mk('h1',{textContent:'星星祭'}));text('第三天晚上，有人敲門。今晚是星見町的星星祭，傳說在神社寫下的願望，會一字不差地實現。');text('這一課開始有漢字，還會學到兩個句型：去哪裡、吃什麼。大約 15 分鐘，請打開聲音。');
 if(S.at>0&&S.at<=5){const a=mk('button',{className:'go',textContent:'從上次的地方繼續'}),b=mk('button',{className:'t',textContent:'從頭開始'});panel.append(a,mk('div',{className:'row'},b));const r=run,x=await guard(r,Promise.race([click(a),click(b)]));ctx();return go(x===a?S.at:1)}
 await next('開門');ctx();go(1)}

async function s1(){await say('y_konbanwa',{pre:'門外是ユキ，模樣很興奮。',post:'「こんばんは」是晚上見面的招呼。最後的「は」唸 wa。'});
 clear();text('她塞給你一張小鎮地圖。上面全是漢字，意思你都看得懂，但是日文怎麼唸？點地圖上圈起來的地方。');stage.classList.add('seek');const got=new Set();
 while(got.size<5){if(got.size){clear();text(`還有 ${5-got.size} 個，點地圖上圈起來的地方。`)}const o=await tapObj();if(!SK[o]||got.has(o))continue;const [k,y]=SK[o];clear();panel.append(ja('div',{id:'jp',className:'raw',textContent:k}));text('你學過這個詞。怎麼唸？');
  const pool=['みず','くるま','き','ねこ','てがみ','かさ','はこ'].filter(x=>x!==y).sort(()=>Math.random()-.5).slice(0,2);const v=await pick([y,...pool].sort(()=>Math.random()-.5).map(x=>[x,x]));
  got.add(o);$(`[data-o=${o}]`).classList.add('got');show(`#sg-${o} .rd`);clear();panel.append(ja('div',{id:'jp',textContent:k}));if(v===y)FX.star();else forget(y);text(v===y?`對，「${y}」。`:`是「${y}」。先幫你收進忘記的詞。`);if(o==='tegami')text('小心，「手紙」是信。衛生紙在日文裡是另一個詞。');play('r_'+o);await next(got.size<5?'下一個':'都認得了')}
 stage.classList.remove('seek');learn(['水','車','木','猫','手紙']);
 await tip('漢字的意思你早就會了，日文要學的是<b>聲音</b>。<br>新的漢字上面會標平假名；學過的漢字不標，忘了就點它一下。');
 await say('y_ikimashou',{pre:'ユキ指著地圖右上角的紅色鳥居。'});await say('c_mo',{pre:'你的背包動了一下。モチ早就躲在裡面，小聲說：',post:'ユキ還不知道它會說話，先別讓她發現。'});go(2)}

const VOICE=[['y_go','jinja','pn-y','ユキ'],['b_go','panya','pn-b','小男孩'],['p_go','eki','pn-p','麵包店老闆娘']];
async function s2(){for(const [id,p,pn,who] of VOICE){hunt(true);clear();text(`路口遇到了${who==='ユキ'?'要先去準備的ユキ':who}。聽聽看，${who==='ユキ'?'她':'對方'}要去哪裡？在地圖上點出來。`);panel.append(heard(id));panel.append(zhHint(id));const m=text('');play(id);
   for(;;){const k=await tapObj();if(!k.startsWith('p_'))continue;if(k==='p_'+p)break;m.textContent=`那裡是「${PLACE[k.slice(2)][0]}」，再聽一次。`;await guard(run,play(id))}
   hunt(false);FX.star();walk(pn,p);await say(id)}
 await guess({t:'三個人都用了同一個小字「に」。它前面放的是什麼？',ex:['神社に 行きます','パンやに 行きます','駅に 行きます']},['要去的地方','要去的人','去的時間'],0,'「<b lang="ja">に</b>」像一支箭頭，指著要去的地方。<br><b lang="ja">神社 <u>に</u> 行きます</b>：往神社去。<br>「行」唸 い，後面的 きます 用平假名寫。');
 learn(['行きます']);
 const free=['山に','駅に','パンやに','神社に','行きます。','わたしは'],G=[['山','yama','ユキ還在準備。先去走走，試試看去「山」。'],['神社','jinja','時間到了，煙火聲從鳥居那邊傳來。去神社找ユキ。']];
 for(const [k,p,t] of G)for(;;){clear();text(t+'你說什麼，地圖上的你就去哪裡。');const a=await compose(free,['わたしは',k+'に','行きます。']),b=a.split(' ').filter(x=>x!=='わたしは');const dest=Object.keys(PLACE).find(q=>PLACE[q][0]+'に'===b[0]);
   if(b.length!==2||!dest||b[1]!=='行きます。'){clear();text('你在原地轉了一圈。先說地方加「に」，最後才說「行きます」。');await next('再試一次');continue}
   walk('pn-u',dest);await say('u_go_'+dest,{pre:dest===p?'':'你真的走過去了，不過這裡不是要去的地方。'});if(dest===p)break}
 await speak('u_go_jinja','出發前，大聲說一次。');go(3)}

const SUB={'猫は':'neko','ユキは':'yuki','わたしは':'watashi'},OB={'魚を':'sakana','肉まんを':'nikuman','水を':'mizu','車を':'kuruma'},VB={'食べます。':'tabe','飲みます。':'nomi'};
const MOUTH={neko:[430,418],yuki:[250,350],watashi:[610,336]};
const FXT={sakana_tabe:'幾口就吃完了，只剩一根骨頭。',nikuman_tabe:'熱氣冒出來，臉頰鼓鼓的。',mizu_tabe:'喀滋。水被咬了一口。絵馬連這種事都照做。',kuruma_tabe:'喀。保險桿少了一塊。遠處有人大叫：我的車！',sakana_nomi:'魚變成一杯灰灰的魚汁，咕嚕咕嚕。',nikuman_nomi:'肉包化成一碗湯，一口喝乾。',mizu_nomi:'咕嚕咕嚕，一滴不剩。',kuruma_nomi:'整台車縮小，從吸管裡咻地被吸進去了。'};
async function act(s,o,v){const [x,y]=MOUTH[s],f=$('#food'),who=s==='neko'?'#mochi':s==='yuki'?'#yuki':null;f.innerHTML=`<g class="gone" style="transform:translate(${x}px,${y-120}px)">${OBJ[o](0,0,1.25)}</g>`;const g=f.firstChild;await wait(450);if(who)mood(who,'wow');g.style.transform=`translate(${x}px,${y}px) scale(.8)`;await wait(500);for(const k of [.55,.3,0]){FX.pop();g.style.transform=`translate(${x}px,${y}px) scale(${k})`;await wait(280)}f.innerHTML='';if(who)mood(who,o==='kuruma'?'wow':'joy')}
const ema=t=>panel.append(ja('div',{className:'ema',textContent:t}));
const PARTS=['猫は','ユキは','わたしは','魚を','肉まんを','水を','車を','食べます。','飲みます。'];
async function wish(t,ans,okp){for(;;){clear();text(t);const a=(await compose(PARTS,ans,'掛上絵馬')).split(' '),s=SUB[a[0]],o=OB[a[1]],v=VB[a[2]];if(a.length!==3||!s||!o||!v){clear();text('絵馬晃了一下，什麼也沒發生。順序是：誰は、什麼を、做什麼。');await next('重寫');continue}
  clear();ema(a.join(' '));const id=`s_${s}_${o}_${v}`;play(id);await act(s,o,v);const good=okp(s,o,v);await say(id,{who:'絵馬',post:FXT[o+'_'+v],go:good?'繼續':'這不是我要的，重寫'});if(good)return id}}
async function s3(){await nar('神社到了。樹下掛滿小木牌，叫做「絵馬」（えま），人們把願望寫在上面。ユキ去買熱茶，モチ從背包裡探出頭，指著其中一塊。','看看寫了什麼');
 clear();text('自己讀讀看。讀完，猜猜會發生什麼事。');ema('猫は 魚を 食べます。');const v=await pick([['a','貓會吃到魚'],['b','魚會吃掉貓']]);play('s_neko_sakana_tabe');await act('neko','sakana','tabe');await say('s_neko_sakana_tabe',{who:'絵馬',post:v==='a'?'你猜對了。空中真的掉下一條魚！':'空中掉下一條魚，被貓吃掉了。看「を」前面的是誰。'});
 clear();text('一陣風把木牌吹亂了，字的位置變了。糟糕，現在誰有危險？');ema('魚は 猫を 食べます。');play('x_sakana_neko');const w=await pick([['neko','猫'],['sakana','魚']]);mood('#mochi','wow');$('#food').innerHTML=`<g class="gone" style="transform:translate(560px,300px) scale(2.4)">${fish(0,0,1.6)}</g>`;await wait(60);$('#food').firstChild.style.transform='translate(505px,390px) scale(2.4)';
 await say('c_tasukete',{pre:w==='neko'?'沒錯，一條大魚張嘴游向モチ！':'有危險的是貓！一條大魚張嘴游向モチ！',go:'快改回來'});
 for(;;){clear();text('把句子改回來，救モチ。');const a=await compose(['魚は','猫を','猫は','魚を','食べます。'],['猫は','魚を','食べます。'],'掛上絵馬');if(a==='猫は 魚を 食べます。'||a==='魚を 猫は 食べます。')break;clear();text(a==='魚は 猫を 食べます。'||a==='猫を 魚は 食べます。'?'大魚更開心了。吃的人用「は」，被吃的用「を」。':'大魚停了一下，又繼續靠近。順序是：誰は、什麼を、食べます。');await next('再改一次')}
 play('s_neko_sakana_tabe');await act('neko','sakana','tabe');
 await guess({t:'只換了兩個小字，吃和被吃就對調了。「を」前面放的是什麼？',ex:['猫は 魚を 食べます','魚は 猫を 食べます']},['動作的人','被吃的東西','地方'],1,'「<b lang="ja">を</b>」唸 o，抓住被動作碰到的東西。<br>「<b lang="ja">は</b>」前面是主角。<br>動詞永遠放在<b>最後</b>，這和中文不一樣。');learn(['魚','食べます']);
 const y=await wish('換你寫願望。ユキ在遠處揮手，說她好渴。「飲みます」（のみます）是喝。讓她喝到水。',['ユキは','水を','飲みます。'],(s,o,v)=>s==='yuki'&&o==='mizu'&&v==='nomi');learn(['飲みます']);await speak(y,'把這個願望唸出來。');
 for(let i=0;i<2;i++)await wish(i?'再寫一塊。這次試試沒寫過的組合。':'還剩兩塊空白木牌，愛怎麼寫就怎麼寫。寫什麼，就會發生什麼。',['わたしは','肉まんを','食べます。'],()=>true);go(4)}

async function s4(){mood('#mochi','wow');show('#mc',false);await nar('玩得太開心，一回頭，モチ不見了。ユキ也剛好走回來。她說剛才在一塊木牌上看到奇怪的字。','給我看');
 hunt(true);clear();text('這塊沒有聲音，自己讀，然後點出モチ在哪裡。');ema('白い 猫は 木の 下に います。');panel.append(zhHint('y_ema'));const m=text('');for(;;){const k=await tapObj();if(k==='m_tree')break;if(!k.startsWith('m_'))continue;m.textContent=k==='m_torii'?'鳥居下面沒有貓。再讀一次「木の 下」。':'這裡只有木牌。再讀一次「木の 下」。'}hunt(false);FX.star();show('#treemochi');learn(['下','白い']);await say('y_ema',{who:'絵馬'});
 clear();text('モチ正抱著一條魚，看得口水直流，完全忘了ユキ就在旁邊。');$('#food').innerHTML=fish(676,430,.8);line('c_taberu');await guard(run,play('c_taberu'));await next('……完了');
 mood('#yuki','wow');await say('y_e');await say('y_hanashi',{post:'「話しました」（はなしました）是「說話了」。ます 變成 ました，就是已經發生的事。這個之後會常見到。'});
 clear();text('ユキ瞪大眼睛看著你。你要怎麼介紹モチ？');const v=await pick([['a','友だちです。'],['b','魚です。']]);if(v==='b'){await say('c_chigau',{pre:'モチ抬起頭：',go:'改口'})}
 await say('c_hai',{pre:'モチ放棄掩飾，坐直了身體。'});mood('#yuki','joy');mood('#mochi2','joy');await say('y_tomodachi',{pre:'ユキ安靜了三秒，然後笑了出來。',post:'「友だち」（ともだち）是朋友。'});$('#food').innerHTML='';learn(['友だち']);go(5)}

async function s5(){show('#mc',false);show('#treemochi');mood('#yuki','joy');mood('#mochi2','joy');await say('y_kirei',{pre:'三個人坐在石階上，流星一顆接一顆。',post:'「ね」是「對吧、呢」，想跟人分享同感就加上它。'});await speak('u_kirei','跟她一起感嘆。');learn(['星']);
 await say('y_doko',{go:'想一想'});let where;for(;;){clear();text('明天去哪裡？你自己決定。');const a=await compose(['山に','駅に','パンやに','神社に','行きます。','わたしは'],['わたしは','パンやに','行きます。']),b=a.split(' ').filter(x=>x!=='わたしは');where=Object.keys(PLACE).find(q=>PLACE[q][0]+'に'===b[0]);if(where&&b.length===2&&b[1]==='行きます。')break;clear();text('ユキ等著你說完。地方加「に」，再加「行きます」。');await next('再說一次')}await speak('u_go_'+where,'告訴她。');
 await say('y_nani',{go:'想一想'});let what;for(;;){clear();text('在那裡吃什麼？');const a=await compose(['わたしは','魚を','肉まんを','車を','食べます。','飲みます。'],['わたしは','肉まんを','食べます。']),b=a.split(' ').filter(x=>x!=='わたしは');what=OB[b[0]];if(what==='kuruma'&&b[1]==='食べます。'){clear();text('ユキ：「……」　モチ：「……」　她們決定當作沒聽到。');await next('再說一次');continue}if(what&&b.length===2&&b[1]==='食べます。')break;clear();text('她問的是「食べますか」。東西加「を」，再加「食べます」。');await next('再說一次')}await speak(`s_watashi_${what}_tabe`,'告訴她。');
 clear();text('最後，把今晚的約定打在手機裡。日文打字是先打讀音，再選漢字。');await next('開始打');
 await ime('いきます','行きます',[['行きます','去'],['生きます','活著']],'先打「去」。');await next('下一個');
 await ime('さかな','魚',[['魚','魚'],['肴','下酒菜']],'再打「魚」。');await next('下一個');
 await ime('たべます','食べます',[['食べます','吃'],['食ベマス','同一個詞，但寫成片假名，看起來像機器人在說話']],'最後打「吃」。');clear();text('送出了。モチ把頭靠過來看，按了一個掌印。');panel.append(ja('div',{className:'note',textContent:'あした 行きます。 魚を 食べます。'}));await next();
 await say('y_mata');await speak('u_mata','跟她們道別。');await replay()}

const STORY=['y_konbanwa','y_ikimashou','c_mo','y_go','b_go','p_go','u_go_jinja','s_neko_sakana_tabe','x_sakana_neko','c_tasukete','s_yuki_mizu_nomi','y_ema','c_taberu','y_hanashi','c_hai','y_tomodachi','y_kirei','y_doko','y_nani','y_mata'];
async function replay(){const r=run;clear();panel.append(mk('h2',{textContent:'今晚的星星祭，再聽一次'}));text('先聽聲音，文字晚一點才出現。哪一句沒跟上，就點它，會出現每個詞的中文。');await next('開始播放');clear();panel.append(mk('h2',{textContent:'今晚的星星祭'}));const box=mk('div',{className:'list'}),miss=new Set();panel.append(box);
 for(const id of STORY){const t=ja('b',{textContent:'……'}),b=mk('button',{},t,mk('span',{textContent:WHO[L[id][0]].name}));let open=false;b.onclick=()=>{miss.has(id)?miss.delete(id):miss.add(id);b.classList.toggle('on',miss.has(id));const w=b.querySelector('.words');if(w)w.remove();else if(open)b.append(words(id))};box.append(b);b.scrollIntoView({block:'nearest'});await guard(r,play(id));t.textContent=jpOf(id);open=true;if(miss.has(id))b.append(words(id));await wait(450)}
 text('粉紅色的是你標記沒跟上的句子。');await next('看看今晚的收穫');S.far=6;save();end(miss)}
function end(miss=new Set()){run++;S.at=0;save();nav();reset(6);show('#mc',false);show('#treemochi');mood('#yuki','joy');mood('#mochi2','joy');clear();panel.append(mk('h1',{textContent:'星がきれい',lang:'ja',className:'raw'}));text('今晚你讀了漢字木牌、用句子改變了小鎮，還自己決定了明天去哪裡、吃什麼。');
 const list=ids=>{const d=mk('div',{className:'list'});ids.forEach(id=>{const b=mk('button',{},ja('b',{textContent:jpOf(id)}),mk('span',{textContent:L[id][2]}));b.onclick=()=>play(id);d.append(b)});return d};
 panel.append(mk('h2',{textContent:'今晚的兩個句型'}));panel.append(mk('div',{className:'tip',innerHTML:'地方 <b lang="ja">に 行きます</b>：去某個地方<br>東西 <b lang="ja">を 食べます／飲みます</b>：吃、喝某樣東西'}));
 const again=[...new Set([...miss,...S.peek])].filter(i=>L[i]);if(again.length)panel.append(mk('h2',{textContent:'睡前再聽一次這幾句'}),list(again));
 const k=mk('div',{className:'kana raw',lang:'ja'});['水','車','木','猫','手紙','神社','駅','山','魚','星','行きます','食べます','飲みます','友だち'].forEach(c=>k.append(mk('div',{style:`white-space:nowrap;font-size:${c.length>3?15:c.length>2?18:28}px`,textContent:c},mk('small',{textContent:KANJI[c]}))));panel.append(mk('h2',{textContent:'你認得的漢字'}),k);
 if(flist().length){const w=mk('button',{className:'go',textContent:`找回忘記的詞（${flist().length}）`});w.onclick=openWasure;panel.append(w)}
 const b=mk('button',{className:'t',textContent:'從頭再玩一次'});b.onclick=()=>{S.peek=[];S.kj=[];go(1)};panel.append(mk('div',{className:'row'},b))}

const CH=['封面','地圖','去哪裡','絵馬','木の下','約定'],FN=[cover,s1,s2,s3,s4,s5];
function nav(){$('#nav').replaceChildren(Object.assign(document.createElement('a'),{id:'home',href:'../index.html',textContent:'首頁'}),...CH.slice(1).map((t,i)=>{const k=i+1,b=mk('button',{textContent:t,disabled:k>Math.max(1,S.far)});b.className=k===S.at?'now':k<=S.far?'past':'';b.onclick=()=>{ctx();go(k)};return b}),mk('button',{id:'wz',onclick:()=>{ctx();openWasure()}}));fcount()}
function go(n){run++;S.at=n;S.far=Math.max(S.far,n);save();nav();reset(n);FN[n]()}
run++;nav();reset(0);cover();
}
