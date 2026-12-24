// 星見城的日曆：日本的國定假日、節日和季節都用算的，不用每年更新。日期是「年月日數字」，例如 20270101。
const CAL=(()=>{
const DAY=864e5,num=(y,m,d)=>y*1e4+m*100+d,at=(y,m,d)=>new Date(y,m-1,d,12),key=d=>num(d.getFullYear(),d.getMonth()+1,d.getDate()),add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
// 太陽黃經（精度約 0.01 度），用來算節氣
const sun=t=>{const T=(t/DAY+2440587.5-2451545)/36525,r=Math.PI/180,M=(357.52911+35999.05029*T)*r,L=280.46646+36000.76983*T+(1.914602-.004817*T)*Math.sin(M)+(.019993-.000101*T)*Math.sin(2*M)+.000289*Math.sin(3*M)-.00569-.00478*Math.sin((125.04-1934.136*T)*r);return(L%360+360)%360};
// 那一年太陽走到 lon 度的日本日期
const term=(y,lon)=>{let a=Date.UTC(y,0,1)-9*36e5,t=a+((lon-280+360)%360)/360*365.2422*DAY;for(let i=0;i<8;i++){let e=lon-sun(t);e=((e+540)%360)-180;t+=e/360*365.2422*DAY}const j=new Date(t+9*36e5);return at(j.getUTCFullYear(),j.getUTCMonth()+1,j.getUTCDate())};
const nth=(y,m,w,n)=>{const f=at(y,m,1);return at(y,m,1+(w-f.getDay()+7)%7+(n-1)*7)};
// 中秋：國立天文台的公布值和推算值
const MOON={2026:925,2027:915,2028:1003,2029:922,2030:912,2031:1001,2032:919,2033:908,2034:927,2035:916,2036:1004};
const ushi=y=>{const e=term(y,135);let d=term(y,117);for(;;){const j=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)+2440588);if((j+1)%12===1&&d<e)return d;d=add(d,1);if(d>e)return at(y,7,24)}};
const cache={};
function year(y){if(cache[y])return cache[y];const H={},h=(d,n)=>H[key(d)]=n;
 h(at(y,1,1),'元日');h(nth(y,1,1,2),'成人の日');h(at(y,2,11),'建国記念の日');h(at(y,2,23),'天皇誕生日');h(term(y,0),'春分の日');h(at(y,4,29),'昭和の日');h(at(y,5,3),'憲法記念日');h(at(y,5,4),'みどりの日');h(at(y,5,5),'こどもの日');h(nth(y,7,1,3),'海の日');h(at(y,8,11),'山の日');h(nth(y,9,1,3),'敬老の日');h(term(y,180),'秋分の日');h(nth(y,10,1,2),'スポーツの日');h(at(y,11,3),'文化の日');h(at(y,11,23),'勤労感謝の日');
 const base={...H};for(const k in base){let d=at(k/1e4|0,(k/100|0)%100,k%100);if(d.getDay()===0){do d=add(d,1);while(H[key(d)]);H[key(d)]='振替休日'}}
 for(const k in base){const d=at(k/1e4|0,(k/100|0)%100,k%100),n=add(d,1),n2=add(d,2);if(!H[key(n)]&&base[key(n2)]&&n.getDay()!==0)H[key(n)]='国民の休日'}
 const md=(a)=>at(y,a/100|0,a%100),m=MOON[y]?md(MOON[y]):at(y,9,20),F={};
 // [開始, 當天, 結束]
 const f=(id,a,b,c)=>F[id]=[a,b,c].map(x=>typeof x==='number'?md(x):x);
 f('shogatsu',101,101,103);f('nanakusa',107,107,107);const ko=term(y,315);
 f('kagami',111,111,111);f('seijin',nth(y,1,1,2),nth(y,1,1,2),nth(y,1,1,2));f('setsubun',add(ko,-3),add(ko,-1),add(ko,-1));f('valentine',210,214,214);f('hina',225,303,303);f('white',312,314,314);f('sotsugyo',318,320,324);f('hanami',326,401,407);f('nyugaku',408,408,412);
 f('gw',429,503,504);f('kodomo',505,505,505);const ha=nth(y,5,0,2);f('haha',add(ha,-3),ha,ha);f('tsuyu',610,611,620);const ch=nth(y,6,0,3);f('chichi',add(ch,-2),ch,ch);f('tanabata',701,707,707);const us=ushi(y);f('ushi',add(us,-1),us,us);
 f('hanabi',801,808,809);f('obon',812,813,816);const ke=nth(y,9,1,3);f('keiro',ke,ke,ke);f('tsukimi',add(m,-2),m,m);const ai=term(y,180);f('higan',add(ai,-3),ai,add(ai,3));f('undokai',nth(y,10,1,2),nth(y,10,1,2),nth(y,10,1,2));f('halloween',1020,1031,1031);f('bunka',1101,1103,1103);f('shichigosan',1110,1115,1115);f('koyo',1118,1123,1130);
 const to=term(y,270);f('toji',add(to,-1),to,to);f('xmas',1215,1224,1225);f('omisoka',1227,1231,1231);
 return cache[y]={H,F}}
// 那一天正在過的節日，越特別的越前面
const RANK=['shogatsu','omisoka','xmas','setsubun','kodomo','tanabata','obon','hanabi','ushi','haha','chichi','keiro','tsukimi','seijin','kagami','nanakusa','toji','undokai','shichigosan','bunka','halloween','hina','valentine','white','sotsugyo','nyugaku','hanami','gw','higan','koyo','tsuyu'];
const fest=d=>{const F=year(d.getFullYear()).F,k=key(d);return RANK.filter(i=>k>=key(F[i][0])&&k<=key(F[i][2])).sort((a,b)=>(key(F[b][1])===k)-(key(F[a][1])===k))};
const next=(d,n=6)=>{const out=[],k=key(d);for(const y of [d.getFullYear(),d.getFullYear()+1])for(const [i,v] of Object.entries(year(y).F))if(key(v[1])>=k)out.push([i,v[1],v[0]]);return out.sort((a,b)=>a[1]-b[1]).slice(0,n)};
const season=d=>['w','w','sp','sp','sp','su','su','su','a','a','a','w'][d.getMonth()];
const rnd=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296};
// 天氣：同一天永遠一樣。梅雨多雨，一月二月會下雪
const weather=d=>{const k=key(d),r=rnd('w'+k),m=d.getMonth()+1;if([1224,101].includes(k%1e4))return k%1e4===1224?'snow':'sun';if(k%1e4>=610&&k%1e4<=715)return r<.6?'rain':r<.85?'cloud':'sun';if(m===7||m===8)return r<.15?'rain':r<.3?'cloud':'hot';if(m===12||m<=2)return r<.22?'snow':r<.45?'cloud':'cold';return r<.2?'rain':r<.42?'cloud':'sun'};
const period=d=>{const h=d.getHours();return h>=5&&h<11?'am':h>=11&&h<17?'pm':h>=17&&h<19?'ev':'ni'};
return{at,add,key,year,fest,next,season,weather,period,rnd,holiday:d=>year(d.getFullYear()).H[key(d)],term,ushi}})();
