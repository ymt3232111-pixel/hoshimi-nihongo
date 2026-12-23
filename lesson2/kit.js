// 第三課起共用的小工具：表情、漢字學會標記、提示、猜規則、日文輸入法
const mood=(id,e)=>$(id).dataset.e=e, hunt=on=>stage.classList.toggle('hunt',on);
const learn=ks=>{S.kj=[...new Set([...S.kj,...ks])];save()};
const words=id=>mk('p',{className:'words'},mk('small',{textContent:'忘了哪個詞，點它就收進「忘記的詞」。'}),...L[id][1].flatMap(([w,g],i)=>{const b=ja('b',{textContent:w.replace(/[、。！？]/g,'')});b.onclick=e=>{e.stopPropagation();forget(w)};return[...(i?['　']:[]),b,' '+g]}));
const zhHint=id=>{const b=mk('button',{className:'t',textContent:'想不起來，給我中文提示'}),r=mk('div',{className:'row'},b);b.onclick=()=>r.replaceWith(words(id));return r};
const heard=id=>{const row=mk('div',{className:'row'}),B=(t,f)=>{const b=mk('button',{className:'t',textContent:t});b.onclick=f;row.append(b);return b};B('再聽一次',()=>play(id));B('慢慢說',()=>play(id,.65));const c=B('給我看文字',()=>{c.remove();row.after(ja('div',{className:'note',textContent:jpOf(id)}))});return row};
// 猜規則：先自己想，再確認
async function guess(q,opts,right,why){for(;;){clear();text(q.t);(q.ex||[]).forEach(x=>panel.append(ja('div',{className:'note',textContent:x})));const v=await pick(opts.map((o,i)=>[i,o]));if(v===right){FX.star();await tip(why,'原來如此');return}clear();text('再看一次例句，比一比哪裡一樣、哪裡不一樣。');await next('再猜一次')}}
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
