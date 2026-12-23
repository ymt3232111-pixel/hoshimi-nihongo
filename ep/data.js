// 關卡資料的讀取格式。台詞寫法：'人|日文=中文 日文=中文|整句中文'
let EPD=null;
function EP(d){EPD=d;const pre=`e${d.n}_`;Object.assign(KANJI,d.kanji||{});Object.assign(KANA,d.kana||{});
 for(const [k,a] of Object.entries(d.who||{}))CAST[k]={n:a.n,id:'ch-'+k,a:a.a};
 for(const [id,s] of Object.entries(d.lines)){const [who,ws,zh]=s.split('|'),W=ws.split(' ').map(w=>w.split('='));L[pre+id]=[who,W.map(([w,g])=>[w,g]),zh];W.forEach(([w,g])=>{GLOSS[w]??=g;GLOSS[w.replace(/、$/,'')]??=g;GLOSS[w.replace(/[、。]?$/,'、')]??=g})}
 Object.assign(GLOSS,d.gloss||{});
 (d.words||[]).forEach(w=>{if(w[4]&&/[一-龠]/.test(w[4]))KANJI[w[4]]??=w[0];if(/^[ァ-ヶー]+$/.test(w[0]))KANA[w[0]]??=[...w[0]].map(c=>c==='ー'?'ー':String.fromCharCode(c.charCodeAt(0)-96)).join('')});
 Object.values(CAST).forEach(c=>{if(/^[ァ-ヶー]+$/.test(c.n))KANA[c.n]??=[...c.n].map(x=>x==='ー'?'ー':String.fromCharCode(x.charCodeAt(0)-96)).join('')})}
