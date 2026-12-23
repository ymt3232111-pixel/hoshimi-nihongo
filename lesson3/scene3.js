// 第三課場景：小鎮地圖、神社。
const yukiG=`<g id="yuki" data-e="calm">
<path d="M-62 190Q-74 96 0 88Q74 96 62 190Q66 232 48 246H-48Q-66 232-62 190Z" fill="#9c4a2f"/>
<path d="M-92 372Q-94 272-34 258H34Q94 272 92 372Z" fill="#1b8f86"/><path d="M34 258Q94 272 92 372H58Q62 300 34 258Z" fill="#13726b"/>
<path d="M-60 268V372M60 268V372" stroke="#fff" stroke-width="7" opacity=".9"/>
<path d="M-15 232H15V262Q0 276-15 262Z" fill="#f7c9ab"/><path d="M-28 258L0 284L28 258L18 254L0 270L-18 254Z" fill="#fff"/>
<path d="M-42 296H42V372H-42Z" fill="#ff7a57"/><path d="M22 296H42V372H22Z" fill="#e35f3d"/><rect x="-34" y="310" width="38" height="17" rx="3" fill="#fff"/><text x="-15" y="323" font-size="12" font-weight="700" text-anchor="middle" fill="#12313a" lang="ja">ユキ</text>
<path d="M-48 168Q-50 120 0 118Q50 120 48 168Q46 214 0 240Q-46 214-48 168Z" fill="#ffdfc6"/><path d="M48 168Q46 214 0 240Q34 210 30 136Q48 146 48 168Z" fill="#fbcfae"/>
<ellipse cx="-31" cy="200" rx="9" ry="5" fill="#ff9d86"/><ellipse cx="31" cy="200" rx="9" ry="5" fill="#ff9d86"/>
<g class="e1"><ellipse cx="-21" cy="182" rx="10" ry="14" fill="#5b2a1c"/><ellipse cx="21" cy="182" rx="10" ry="14" fill="#5b2a1c"/><ellipse cx="-21" cy="188" rx="6" ry="6" fill="#c5673f"/><ellipse cx="21" cy="188" rx="6" ry="6" fill="#c5673f"/><circle cx="-17" cy="176" r="4" fill="#fff"/><circle cx="25" cy="176" r="4" fill="#fff"/><path d="M-34 174Q-22 162-9 171M34 174Q22 162 9 171" fill="none" stroke="#3a1a11" stroke-width="4" stroke-linecap="round"/></g>
<g class="e2"><ellipse cx="-21" cy="182" rx="13" ry="16" fill="#fff" stroke="#3a1a11" stroke-width="3"/><ellipse cx="21" cy="182" rx="13" ry="16" fill="#fff" stroke="#3a1a11" stroke-width="3"/><circle cx="-21" cy="183" r="5" fill="#5b2a1c"/><circle cx="21" cy="183" r="5" fill="#5b2a1c"/></g>
<g class="e3" fill="none" stroke="#3a1a11" stroke-width="4.5" stroke-linecap="round"><path d="M-33 186Q-21 170-9 186M9 186Q21 170 33 186"/></g>
<path class="mc" d="M-9 211Q0 220 9 211" fill="none" stroke="#a8402a" stroke-width="3.4" stroke-linecap="round"/><path class="mo" d="M-10 207H10Q9 224 0 224Q-9 224-10 207Z" fill="#a8402a"/>
<path d="M-54 180Q-60 108 0 102Q60 108 54 180Q46 160 38 142Q30 158 8 138Q-4 156-26 142Q-44 156-54 180Z" fill="#b85a38"/><path d="M-30 122Q-8 106 18 114" fill="none" stroke="#e08a5f" stroke-width="6" stroke-linecap="round"/>
<path d="M-56 126Q-50 84 0 82Q50 84 56 126Q0 104-56 126Z" fill="#1b8f86"/><path d="M-40 117Q0 97 40 117L38 126Q0 106-38 126Z" fill="#fff"/></g>`;

const fish=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0Q-8-24 22-4L38-18V18L22 4Q-8 24-30 0Z" fill="#5fa8c9"/><path d="M-30 0Q-8 24 22 4L38 18V0Z" fill="#3f86a8"/><circle cx="-16" cy="-3" r="4" fill="#fff"/><circle cx="-16" cy="-3" r="2" fill="#12313a"/><path d="M-4-10Q2 0-4 10" stroke="#fff" stroke-width="3" fill="none"/></g>`;
const bun=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-28 16Q-32-16 0-20Q32-16 28 16Z" fill="#fffdf5"/><path d="M8-19Q32-16 28 16H14Q26-6 8-19Z" fill="#e8dcc4"/><path d="M0-20V-8M-8-16L-4-6M8-16L4-6" stroke="#d9c8a4" stroke-width="3"/></g>`;
const cup=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18-22H18L13 22H-13Z" fill="#e6f7fd"/><path d="M-16-8H16L13 22H-13Z" fill="#6cc3e6"/></g>`;
const car=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 14V-2Q-42-10-28-12L-16-28H20L34-12Q46-10 46 0V14Z" fill="#8fd0bd"/><path d="M20-28L34-12Q46-10 46 0V14H26Q34-8 20-28Z" fill="#6bb5a0"/><path d="M-20-12L-11-23H2V-12ZM7-12V-23H17L26-12Z" fill="#d6f1f7"/><circle cx="-24" cy="15" r="10" fill="#1d2930"/><circle cx="26" cy="15" r="10" fill="#1d2930"/></g>`;
const OBJ={sakana:fish,nikuman:bun,mizu:cup,kuruma:car};
const pin=(id,x,y,c,hair)=>`<g id="${id}" class="pawn" style="transform:translate(${x}px,${y}px)"><ellipse cy="22" rx="17" ry="5" fill="#12313a" opacity=".25"/><path d="M-16 22Q-18-2 0-4Q18-2 16 22Z" fill="${c}"/><circle cy="-16" r="15" fill="#ffdfc6"/><path d="M-16-15Q-17-34 0-34Q17-34 16-15Q8-26-2-25Q-12-24-16-15Z" fill="${hair}"/><circle cx="-5" cy="-14" r="2.2" fill="#3a1a11"/><circle cx="6" cy="-14" r="2.2" fill="#3a1a11"/></g>`;
const signs=(k,x,y,t,r)=>`<g id="sg-${k}" pointer-events="none"><rect x="${x-t.length*17-8}" y="${y-31}" width="${t.length*34+16}" height="42" rx="8" fill="#fffdf7" stroke="#12313a" stroke-width="2.5"/><text class="sign" x="${x}" y="${y}">${t}</text><g class="rd" hidden><rect x="${x-r.length*8-6}" y="${y-51}" width="${r.length*16+12}" height="21" rx="6" fill="#fff3b8"/><text class="signr" x="${x}" y="${y-35}">${r}</text></g></g>`;
const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0L-6-44H8L12 0Z" fill="#6b4428"/><path d="M-46-62Q-56-104-16-108Q8-132 34-106Q64-96 50-62Q34-34-4-42Q-38-36-46-62Z" fill="#3f8f5a"/><path d="M4-42Q36-60 34-106Q64-96 50-62Q34-34 4-42Z" fill="#2c6f45"/></g>`;
const TOWN=`<svg id="town" viewBox="0 0 800 520" role="group" aria-label="星見町的地圖">
<rect width="800" height="520" fill="#9fd1b4"/><path d="M0 0H800V120Q640 90 520 130T260 110T0 140Z" fill="#2c6470"/><path d="M130 24h4v4h-4zM260 50h3v3h-3zM420 26h4v4h-4zM500 70h3v3h-3zM350 74h3v3h-3z" fill="#fff"/>
<path d="M20 190Q90 40 170 60Q240 80 290 190Z" fill="#4f8f78"/><path d="M170 60Q240 80 290 190H190Q210 110 170 60Z" fill="#3b7462"/><path d="M128 88Q150 54 172 60Q192 66 208 92L190 84L176 100L158 84L144 100Z" fill="#fff"/>
<path d="M130 210Q240 280 400 280T690 210M400 280Q400 400 180 430M400 280Q430 400 660 420" fill="none" stroke="#f3e2b8" stroke-width="34" stroke-linecap="round"/>
<path d="M560 190Q640 110 760 130Q800 140 800 210V240H560Z" fill="#74b48e"/><path d="M630 206V128H644V206ZM716 206V128H730V206Z" fill="#d9411e"/><path d="M608 116Q680 130 752 116V132Q680 142 608 132ZM622 150H738V160H622Z" fill="#d9411e"/><path d="M604 106Q680 122 756 106V118Q680 132 604 118Z" fill="#12313a"/>
<path d="M356 216H452V276H356Z" fill="#f0dcb4"/><path d="M346 190H462L472 220H336Z" fill="#d9411e"/><path d="M372 190H396L392 220H362ZM420 190H444L452 220H424Z" fill="#fffdf4"/>${bread(404,248,.8)}
<path d="M40 372H190V442H40Z" fill="#e6e0d0"/><path d="M28 352H202L190 378H40Z" fill="#2b7fc2"/><path d="M58 394H96V442H58ZM130 394H172V420H130Z" fill="#6f98ad"/><path d="M0 470H300M0 484H300" stroke="#6b5a48" stroke-width="5"/><path d="M20 462V492M60 462V492M100 462V492M140 462V492M180 462V492M220 462V492M260 462V492" stroke="#8a7560" stroke-width="7"/>
<path d="M620 372L672 330L724 372V430H620Z" fill="#fff"/><path d="M606 376L672 320L738 376L726 388L672 342L618 388Z" fill="#8a5a34"/><path d="M660 392H686V430H660Z" fill="#8a5a34"/>
${obj('mizu','寫著水的池子',[226,320,112,74],'<ellipse cx="282" cy="362" rx="54" ry="26" fill="#5fb6dc"/><path d="M250 358Q262 352 274 358T298 358" stroke="#d6f1f7" stroke-width="4" fill="none"/>')}
${obj('kuruma','寫著車的停車場',[446,400,114,92],car(502,462,.95))}
${obj('ki','寫著木的樹',[504,240,94,108],tree(550,344,.74))}
${obj('neko','寫著猫的箱子',[334,392,96,100],`<path d="M352 450H414V486H352Z" fill="#d9a86c"/><path d="M394 450H414V486H394Z" fill="#c08c52"/>${cat(383,454,.3,'boxcat')}`)}
${obj('tegami','寫著手紙的紅箱子',[558,404,58,88],'<path d="M568 420Q568 406 587 406Q606 406 606 420V476H568Z" fill="#d9411e"/><path d="M576 426H598V432H576Z" fill="#12313a"/><path d="M582 476H592V490H582Z" fill="#8d2a12"/>')}
${signs('mizu',282,340,'水','みず')}${signs('kuruma',502,432,'車','くるま')}${signs('ki',551,266,'木','き')}${signs('neko',382,410,'猫','ねこ')}${signs('tegami',590,392,'手紙','てがみ')}
<g id="places">${signs('jinja',680,196,'神社','じんじゃ')}${signs('eki',116,366,'駅','えき')}${signs('yama',160,152,'山','やま')}</g><g pointer-events="none"><rect x="352" y="156" width="104" height="36" rx="8" fill="#fffdf7" stroke="#12313a" stroke-width="2.5"/><text class="tag" x="404" y="181">パンや</text></g>
${zone('p_jinja',[596,96,170,120])}${zone('p_eki',[26,330,184,120])}${zone('p_yama',[60,50,210,142])}${zone('p_panya',[332,154,144,130])}
${pin('pn-b',470,300,'#ffd35c','#26323a')}${pin('pn-p',330,300,'#f59aa5','#5b4038')}${pin('pn-y',400,320,'#1b8f86','#9c4a2f')}${pin('pn-u',640,446,'#d9411e','#4a3a6a')}
</svg>`;
const you=`<g id="you" transform="translate(610 316) scale(1.12)"><path d="M-36 128Q-40 48-14 38H14Q40 48 36 128Z" fill="#2b7fc2"/><path d="M14 38Q40 48 36 128H16Q22 70 14 38Z" fill="#1c5f97"/><path d="M-20 34H20V48Q0 58-20 48Z" fill="#d9411e"/><path d="M8 50H22V84H8Z" fill="#b93317"/><path d="M-32 4Q-36-34 0-34Q36-34 32 4Q28 34 0 34Q-28 34-32 4Z" fill="#ffdfc6"/><path d="M-36 14Q-42-42 0-42Q42-42 36 14Q30-4 22-16Q4-10-14-18Q-28-10-36 14Z" fill="#4a3a6a"/>${face()}</g>`;
const SHRINE=`<svg id="shrine" viewBox="0 0 800 520" role="group" aria-label="星星祭的神社">
<defs><linearGradient id="n3" x2="0" y2="1"><stop stop-color="#0a2f38"/><stop offset="1" stop-color="#27616c"/></linearGradient></defs><rect width="800" height="520" fill="url(#n3)"/>
<g fill="#fff6d2">${Array.from({length:44},(_,i)=>`<circle cx="${(i*137+40)%800}" cy="${(i*71)%250+8}" r="${i%7?1.8:3.6}"/>`).join('')}</g><path d="M300 30L380 58" stroke="#fff6d2" stroke-width="3" stroke-linecap="round"/>
<path d="M0 300Q200 240 420 290T800 270V520H0Z" fill="#17464f"/><path d="M0 392H800V520H0Z" fill="#b9b09a"/><path d="M0 392H800V404H0Z" fill="#d6ceb8"/><path d="M100 440H330M430 470H700M40 490H220" stroke="#a0967e" stroke-width="4"/>
<path d="M290 392V150H314V392ZM486 392V150H510V392Z" fill="#d9411e"/><path d="M304 392V150H314V392ZM500 392V150H510V392Z" fill="#b02f13"/><path d="M250 124Q400 146 550 124V150Q400 168 250 150Z" fill="#d9411e"/><path d="M242 106Q400 132 558 106V126Q400 150 242 126ZM270 190H530V206H270Z" fill="#12313a"/><path d="M270 190H530V206H270Z" fill="#d9411e"/><rect x="380" y="146" width="40" height="46" fill="#ffd35c"/><text x="400" y="180" text-anchor="middle" font-size="28" font-weight="900" fill="#8a3b22" lang="ja">星</text>
<g>${[60,170,600,720].map(x=>`<path d="M${x} 214V230" stroke="#12313a" stroke-width="3"/><ellipse cx="${x}" cy="252" rx="22" ry="25" fill="#ff7a57"/><path d="M${x-20} 244H${x+20}M${x-21} 256H${x+21}" stroke="#d9411e" stroke-width="3"/><ellipse cx="${x-5}" cy="250" rx="9" ry="15" fill="#ffd9a0"/>`).join('')}<path d="M0 206Q110 226 240 200M540 200Q660 228 800 204" stroke="#12313a" stroke-width="3" fill="none"/></g>
${tree(732,404,1.75)}
<g><path d="M24 286H34V404H24ZM196 286H206V404H196Z" fill="#8a5a34"/><path d="M12 276H218V290H12ZM24 336H206V344H24Z" fill="#a86f42"/>${[48,92,136,178].map((x,i)=>`<path d="M${x-17} 306L${x} 294L${x+17} 306V328H${x-17}Z" fill="${i%2?'#e8b878':'#d9a45f'}"/><path d="M${x-10} 312H${x+10}M${x-10} 320H${x+4}" stroke="#8a5a34" stroke-width="2.5"/><path d="M${x-17} 360L${x} 348L${x+17} 360V382H${x-17}Z" fill="${i%2?'#d9a45f':'#e8b878'}"/>`).join('')}</g>
<g id="yk" transform="translate(250 172) scale(.86)">${yukiG}<path d="M-92 370H92V392H-92Z" fill="#13726b"/></g>
<g id="mc" class="gone" style="transform:translate(430px,474px)">${cat(0,0,.95,'mochi')}</g>${you}
<g id="treemochi" hidden>${cat(716,440,.62,'mochi2')}</g>
<g id="food"></g>
${zone('m_tree',[668,340,128,112])}${zone('m_torii',[330,220,140,130])}${zone('m_ema',[14,274,204,130])}
</svg>`;
