'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COL={R:['Red','#e53935','#ff8a65'],O:['Orange','#fb8c00','#ffcc80'],Y:['Yellow','#fdd835','#fff59d'],G:['Green','#43a047','#a5d6a7'],B:['Blue','#1e88e5','#90caf9'],I:['Indigo','#3949ab','#9fa8da'],V:['Violet','#8e24aa','#ce93d8'],W:['White','#9e9e9e','#ffffff']};
const CN={Red:'R',Orange:'O',Yellow:'Y',Green:'G',Blue:'B',Indigo:'I',Violet:'V',White:'W'};
const TR={'CappyForm':'C','Fusion CappyForm':'F','Spell':'S','Trap':'T','Relic':'R','Field':'D','Fusion Spell':'X'};
const RR={Common:'c',Rare:'r',Epic:'e',Legendary:'l','God-tier':'g'};
const RAR={c:'Common',r:'Rare',e:'Epic',l:'Legendary',g:'God-tier'};
const ICON={C:'🦫',F:'✨',S:'📜',T:'🪤',R:'💎',D:'🌐',X:'🌀'};
let CARDS={},BASE={},DECKS=[];
(window.CARDS_DATA||[]).forEach(d=>{
  let k=DECKS.find(z=>z.name===d.deck);
  if(!k)DECKS.push(k={name:d.deck,list:[]});
  BASE[d.name]={n:d.name,c:CN[d.color]||'W',t:TR[d.type]||'C',p:d.power||0,h:d.hp||0,x:d.text||'',r:RR[d.rarity]||'c',k:d.kind||'cappy',bf:d.befriended_by||null,lo:d.lore||'',ap:d.art_prompt||'',file:d.file||''};
  k.list.push([d.name,d.qty||1]);
});
let S=Object.assign({sound:1,anim:1,shine:1,dark:1},ls('cl_set')||{});
let U=null,scr='login',D={edits:{},art:{},back:null,stats:{w:0,l:0}},edit=false;
const loadCards=()=>{CARDS={};Object.keys(BASE).forEach(n=>CARDS[n]={...BASE[n],...(D.edits[n]||{})})};
loadCards();
const save=()=>{if(U)ls('cl_d_'+U,D)};
const who=()=>{const el=$('#who');if(el)el.innerHTML=U?`👤 ${esc(U)} · ${D.stats.w}W/${D.stats.l}L`:'⚠ Guest: progress will not save'};
const USERS_KEY='cappylord_users';
const getUsers=()=>{try{return JSON.parse(localStorage.getItem(USERS_KEY))||[]}catch(e){return[]}};
const isNameTaken=n=>getUsers().some(u=>String(u).trim().toLowerCase()===n.trim().toLowerCase());
// FIX 5 - LOGIN = WELCOME BACK, NO BLOCK
function doLogin(name){
  name=(name||'').trim();
  if(!name) return msg('Type a username first');
  if(name.length<3) return msg('Name must be 3+ letters');
  const exists=isNameTaken(name);
  if(!exists){const u=getUsers(); u.push(name); localStorage.setItem(USERS_KEY,JSON.stringify(u));}
  U=name; D=Object.assign({edits:{},art:{},back:null,stats:{w:0,l:0}},ls('cl_d_'+name)||{});
  ls('cl_last',name); loadCards(); who(); go('menu');
  msg(exists?`Welcome back, ${name}!`:`Welcome, ${name}! New save created`);
}
function doGuest(){U=null;D={edits:{},art:{},back:null,stats:{w:0,l:0}};loadCards();who();go('menu')}
function go(id){
  scr=id;
  document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));
  const t=$('#top'); if(t)t.style.display=id==='login'?'none':'flex';
  const pv=$('#pv'); if(pv)pv.hidden=true;
  if(id==='col')renderCol();
  if(id==='fb')renderFb();
  if(id==='play')renderPlay();
  if(id==='set')renderSet();
}
const modal=h=>{$('#mb').innerHTML=h;$('#md').hidden=false};
const closeM=()=>{$('#md').hidden=true};
const soon=t=>modal(`<h3>Coming Soon</h3><p>${esc(t||'Not ready yet.')}</p>`);
const msg=t=>{const e=$('#ts');if(!e)return;e.textContent=t;e.style.display='block';clearTimeout(msg.t);msg.t=setTimeout(()=>e.style.display='none',2200)};
function applyS(){document.body.classList.toggle('light',!S.dark);document.body.classList.toggle('noanim',!S.anim);document.body.classList.toggle('noshine',!S.shine);ls('cl_set',S)}
function backSVG(){return `<svg viewBox="0 0 180 260" width="100%" height="100%"><rect width="180" height="260" rx="14" fill="#1b0f4d"/><rect x="6" y="6" width="168" height="248" rx="10" fill="none" stroke="#D4AF37" stroke-width="3"/><text x="90" y="42" text-anchor="middle" font-size="18" font-weight="900" fill="#FFE27A" font-family="Georgia">CAPPYLORD</text><circle cx="90" cy="135" r="55" fill="none" stroke="#FFD75E" stroke-width="4"/><ellipse cx="90" cy="142" rx="21" ry="16" fill="#d9a441"/><circle cx="74" cy="128" r="5" fill="#d9a441"/><circle cx="106" cy="128" r="5" fill="#d9a441"/><circle cx="83" cy="139" r="2.3" fill="#2a1766"/><circle cx="97" cy="139" r="2.3" fill="#2a1766"/><text x="90" y="236" text-anchor="middle" font-size="8.5" fill="#FFE27A">CAPPYLORD · CappyVerse</text></svg>`}
function backEl(){const d=document.createElement('div');d.className='card back nt';if(D.back)d.innerHTML=`<img src="${D.back}" style="width:100%;height:100%;border-radius:12px;object-fit:cover">`;else d.innerHTML=`<img src="assets/card-back.png" onerror="this.style.display='none';this.parentNode.innerHTML='${backSVG().replace(/'/g,"\\'")}'" style="width:100%;height:100%;border-radius:12px;object-fit:cover">`;return d}
function cardEl(n,o={}){
  const c=CARDS[n]; if(!c) return document.createElement('div');
  const cl=COL[c.c]||COL.W, cr=c.t==='C'||c.t==='F';
  const d=document.createElement('div'); d.className='card r-'+c.r+(o.sm?' sm':'')+(o.hd?' hd':'')+(o.nt?' nt':''); d.dataset.n=n;
  const u=D.art[n];
  const tagTxt=(c.k==='familiar'?'FAMILIAR - Befriended by '+(c.bf||'') : c.k==='spirit'?'SPIRIT' : c.k==='cappy'?'CAPPY' : c.t.toUpperCase())+' · '+cl[0];
  d.innerHTML=`<div class="in"><div class="nm">${esc(n)}</div><div class="bar"></div><div class="art" style="box-shadow:inset 0 0 16px ${cl[1]}">${u?`<img src="${u}">`:`<div class="ph" style="background:linear-gradient(145deg,${cl[1]},${cl[2]})"><span>${ICON[c.t]||'🦫'}</span><b>${esc(n)}</b></div>`}</div><div class="tp">${esc(tagTxt)}</div><div class="tx">${esc(c.x)}</div>${cr?`<div class="pw">${o.p??c.p}</div><div class="hp">${o.h??c.h}</div>`:''}<i class="gem"></i></div><div class="holo"></div>`;
  if(o.tag) d.insertAdjacentHTML('beforeend',`<em class="tag">${o.tag}</em>`);
  return d;
}
let V={rx:-8,ry:20,z:1.4,auto:1,t:null},raf=0;
function view(n){
  const c=CARDS[n]; if(!c) return;
  $('#ff').replaceChildren(cardEl(n,{nt:1})); $('#fk').replaceChildren(backEl());
  $('#vi').innerHTML=`<div class="tb">${esc(c.k.toUpperCase())}</div><h3>${esc(n)}</h3>${c.k==='familiar'?`<p>Befriended by <b>${esc(c.bf||'')}</b>. Bond: +1 Power, +1 HP for both when together.</p>`:''}<p><b>Color:</b> ${COL[c.c][0]} · <b>Rarity:</b> ${RAR[c.r]}</p>${c.t==='C'||c.t==='F'?`<p><b>Power</b> ${c.p} · <b>HP</b> ${c.h}</p>`:''}<p><b>Ability:</b> ${esc(c.x)}</p>${c.lo?`<p><b>Lore:</b> ${esc(c.lo)}</p>`:''}`;
  V={rx:-8,ry:20,z:1.4,auto:1,t:null}; $('#va').textContent='Spin: On'; $('#vw').hidden=false;
  cancelAnimationFrame(raf);
  (function f(){if($('#vw').hidden)return; if(V.auto)V.ry+=.5; $('#cube').style.transform=`scale(${V.z}) rotateX(${V.rx}deg) rotateY(${V.ry}deg)`; raf=requestAnimationFrame(f)})();
}
function renderCol(){
  const sel=$('#cf'); if(sel&&sel.options.length<2)Object.keys(COL).forEach(k=>sel.add(new Option(COL[k][0],k)));
  const g=$('#cg'); if(!g)return;
  const kf=$('#ck')?$('#ck').value:'*'; const q=($('#csearch')?$('#csearch').value:'').toLowerCase().trim();
  g.replaceChildren();
  Object.keys(CARDS).filter(n=>{
    const c=CARDS[n];
    if(sel&&sel.value!=='*'&&c.c!==sel.value)return false;
    if(kf==='fusion'){if(!(c.t==='X'||c.t==='F'))return false}
    else if(kf!=='*'&&c.k!==kf)return false;
    if(q&&!n.toLowerCase().includes(q))return false;
    return true;
  }).forEach(n=>{const e=cardEl(n); e.onclick=()=>edit?editCard(n):view(n); g.append(e)});
}
function editCard(n){
  const c=CARDS[n], cr=c.t==='C'||c.t==='F';
  modal(`<h3>Edit ${esc(n)}</h3><div style="text-align:center"><div id="ep"></div></div>${cr?`<p>Power <input id="e1" type="number" value="${c.p}" style="width:70px"> HP <input id="e2" type="number" value="${c.h}" style="width:70px"></p>`:''}<textarea id="e3" rows="3" style="width:100%">${esc(c.x)}</textarea><p><button id="e6" class="g">Reset card</button></p>`);
  $('#ep').replaceChildren(cardEl(n,{nt:1}));
  const up=()=>{const q=CARDS[n]; if(cr){q.p=+$('#e1').value||0;q.h=+$('#e2').value||0} q.x=$('#e3').value; D.edits[n]={p:q.p,h:q.h,x:q.x}; save();};
  document.querySelectorAll('#mb input[type=number],#e3').forEach(i=>i.oninput=up);
  $('#e6').onclick=()=>{delete D.edits[n]; CARDS[n]={...BASE[n]}; save(); editCard(n); renderCol()};
}
function renderPlay(){
  const pd=$('#pd'); if(!pd)return;
  pd.innerHTML='';
  DECKS.forEach(d=>{
    const b=document.createElement('button'); b.textContent=`▶ ${d.name} (${d.list.reduce((a,x)=>a+x[1],0)} cards)`;
    b.onclick=()=>startGame(d.name);
    pd.append(b);
  });
  if(!DECKS.length) pd.innerHTML='<p>No decks found. Check cards.js</p>';
}
let G=null;
function buildDeck(deckName){
  const d=DECKS.find(x=>x.name===deckName)||DECKS[0];
  const arr=[]; d.list.forEach(([name,qty])=>{for(let i=0;i<qty;i++)arr.push(name)});
  return shuffle(arr);
}
function startGame(deckName){
  const aiDeck=DECKS.find(x=>x.name!==deckName)||DECKS[0];
  G={deck:buildDeck(deckName),aiDeck:buildDeck(aiDeck.name),hand:[],aiHand:[],field:[],aiField:[],spell:[null,null,null],aiSpell:[null,null,null],grave:[],aiGrave:[],fieldZone:null,aiFieldZone:null,hp:20,aiHp:20,phase:'main',turn:'you',log:[],fm:0,aiFm:0,selected:null,aiName:aiDeck.name,youDeck:deckName};
  for(let i=0;i<5;i++){if(G.deck.length)G.hand.push(G.deck.shift()); if(G.aiDeck.length)G.aiHand.push(G.aiDeck.shift())}
  G.log.push(`Duel started! You: ${deckName} vs AI: ${aiDeck.name}`);
  go('game'); renderGame();
}
// FIX 7 - YGO BOARD RENDER - AI VISIBLE + TAPPABLE
function slotEl(content,cls='',onClick){
  const s=document.createElement('div'); s.className='slot'+(cls?' '+cls:'');
  if(content) s.append(content); else s.innerHTML='<span style="opacity:.5">—</span>';
  if(onClick) s.onclick=onClick;
  return s;
}
function renderGame(){
  if(!G)return;
  const hpPct=v=>Math.max(0,Math.min(100,v/20*100))+'%';
  const aiBar=$('#aiHpBar'), youBar=$('#youHpBar'), aiTxt=$('#aiHpTxt'), youTxt=$('#youHpTxt');
  if(aiBar)aiBar.style.width=hpPct(G.aiHp); if(youBar)youBar.style.width=hpPct(G.hp);
  if(aiTxt)aiTxt.textContent=`${G.aiHp} / 20 HP`; if(youTxt)youTxt.textContent=`${G.hp} / 20 HP`;
  const adn=$('#aiDeckName'); if(adn)adn.textContent=G.aiName||'';
  const yn=$('#youName'); if(yn)yn.textContent=U||'You';
  $('#h1').innerHTML=`Hand ${G.aiHand.length} · Deck ${G.aiDeck.length} · Fusion ${G.aiFm}`;
  $('#h0').innerHTML=`Fusion ${G.fm} · Deck ${G.deck.length}`;
  $('#ph').textContent=`${G.turn==='you'?'Your turn':'AI turn'} — ${G.phase} phase`;
  const bm=$('#battleMsg'); if(bm)bm.textContent=G.turn==='you'?(G.selected!=null?'Attacker picked — tap an AI Cappy!':'Your Turn — tap a Cappy in hand to play it'):'AI is playing…';
  // AI monsters - 5 slots, always visible, tappable
  const f1=$('#f1'); if(f1){f1.replaceChildren(); for(let i=0;i<5;i++){const m=G.aiField[i]; if(m){const e=cardEl(m.n,{hd:1,p:m.p,h:m.hp}); const sl=slotEl(e,'filled targetable',()=>{ if(G.selected!=null) attackTarget(i); else view(m.n); }); if(G.selected!=null)sl.classList.add('targetable'); f1.append(sl);} else {const sl=slotEl(null,'',()=>{ if(G.selected!=null) attackTarget(-1); }); f1.append(sl);}}}
  // AI spells - 3 slots
  const s1=$('#s1'); if(s1){s1.replaceChildren(); for(let i=0;i<3;i++){const n=G.aiSpell[i]; if(n){const e=cardEl(n,{hd:1}); s1.append(slotEl(e,'filled',()=>view(n)));} else s1.append(slotEl(null,'spell-slot'))}}
  // Your spells - 3 slots
  const s0=$('#s0'); if(s0){s0.replaceChildren(); for(let i=0;i<3;i++){const n=G.spell[i]; if(n){const e=cardEl(n,{hd:1}); s0.append(slotEl(e,'filled',()=>view(n)));} else s0.append(slotEl(null,'spell-slot'))}}
  // Your monsters - 5 slots
  const f0=$('#f0'); if(f0){f0.replaceChildren(); for(let i=0;i<5;i++){const m=G.field[i]; if(m){const e=cardEl(m.n,{hd:1,p:m.p,h:m.hp}); if(G.selected===i)e.classList.add('sel'); const sl=slotEl(e,'filled'+(G.selected===i?' selected':''),()=>{G.selected=i; renderGame()}); f0.append(sl);} else f0.append(slotEl(null,''));}}
  const hd=$('#hd'); hd.replaceChildren(); G.hand.forEach((n,i)=>{const e=cardEl(n,{hd:1}); e.onclick=()=>playCard(i); hd.append(e)});
  const setMini=(id,val)=>{const el=$(id); if(el)el.textContent=val};
  setMini('#aiFieldZone',G.aiFieldZone||'—'); setMini('#youFieldZone',G.fieldZone||'—');
  setMini('#aiDeckPile',G.aiDeck.length); setMini('#youDeckPile',G.deck.length);
  setMini('#aiGravePile',G.aiGrave.length); setMini('#youGravePile',G.grave.length);
  const ag=$('#aiGravePile'); if(ag)ag.onclick=()=>{if(G.aiGrave.length)modal(`<h3>AI Grave (${G.aiGrave.length})</h3><p>${G.aiGrave.map(esc).join('<br>')}</p>`)};
  const yg=$('#youGravePile'); if(yg)yg.onclick=()=>{if(G.grave.length)modal(`<h3>Your Grave (${G.grave.length})</h3><p>${G.grave.map(esc).join('<br>')}</p>`)};
  const ad=$('#aiDeckPile'); if(ad)ad.onclick=()=>msg(`AI Deck: ${G.aiDeck.length} cards left`);
  const yd=$('#youDeckPile'); if(yd)yd.onclick=()=>msg(`Your Deck: ${G.deck.length} cards left`);
  const af=$('#aiFieldZone'); if(af)af.onclick=()=>{if(G.aiFieldZone)view(G.aiFieldZone)};
  const yf=$('#youFieldZone'); if(yf)yf.onclick=()=>{if(G.fieldZone)view(G.fieldZone)};
  $('#deckPile').textContent=`Deck: ${G.deck.length}`; $('#gravePile').textContent=`Grave: ${G.grave.length} · AI Grave: ${G.aiGrave.length}`;
  $('#lg').innerHTML=G.log.slice(-6).map(l=>`<div>${esc(l)}</div>`).join('');
}
function playCard(i){
  if(!G||G.turn!=='you') return msg('Not your turn');
  const n=G.hand[i]; const c=CARDS[n];
  if(c.t==='S'||c.t==='X'||c.t==='D'||c.t==='R'||c.t==='T'){
    G.hand.splice(i,1);
    if(c.t==='D'){G.fieldZone=n; G.log.push(`You set Field: ${n}`); G.hp=Math.min(20,G.hp+2);}
    else if(c.t==='T'||c.t==='R'){const free=G.spell.findIndex(x=>!x); if(free>=0){G.spell[free]=n; G.log.push(`You set ${n} in Spell/Trap Zone`);} else {G.grave.push(n); G.log.push(`Spell Zone full — ${n} went to Grave`);}}
    else if(c.t==='S'){G.aiHp-=2; G.grave.push(n); G.log.push(`You cast ${n} — 2 damage to AI!`);}
    else if(c.t==='X'){G.log.push(`You cast ${n} — Fusion! +2 Fusion Meter`); G.fm+=2; G.grave.push(n);}
    if(G.aiHp<=0) return endGame(true);
    renderGame(); return;
  }
  if(G.field.length>=5) return msg('Field full (5 max)');
  G.hand.splice(i,1); G.field.push({n, hp:c.h, p:c.p, hasAttacked:false}); G.fm+=1;
  G.log.push(`You summoned ${n}`);
  if(G.deck.length) G.hand.push(G.deck.shift());
  renderGame();
}
function attackTarget(aiIdx){
  if(!G||G.turn!=='you') return;
  if(G.selected==null) return msg('Tap one of your Cappys first, then tap an AI Cappy');
  const atk=G.field[G.selected];
  if(!atk) return;
  if(atk.hasAttacked) return msg('That Cappy already attacked');
  atk.hasAttacked=true;
  if(aiIdx===-1||!G.aiField[aiIdx]){
    G.aiHp-=atk.p; G.log.push(`${atk.n} hit AI directly for ${atk.p}!`);
    if(G.aiHp<=0) return endGame(true);
  } else {
    const def=G.aiField[aiIdx];
    def.hp-=atk.p; atk.hp-=def.p;
    G.log.push(`${atk.n} attacked ${def.n} for ${atk.p}`);
    if(def.hp<=0){G.aiGrave.push(def.n); G.aiField.splice(aiIdx,1); G.log.push(`${def.n} destroyed!`)}
    if(atk.hp<=0){G.grave.push(atk.n); G.field.splice(G.selected,1); G.log.push(`${atk.n} destroyed!`)}
  }
  G.selected=null; renderGame();
}
function endTurn(){
  if(!G) return;
  if(G.turn==='you'){
    G.turn='ai'; G.phase='main'; renderGame();
    setTimeout(()=>{
      if(!G) return;
      // SMART AI: 1) Play a Spell if it has one and AI is losing / you have field
      const spellIdx=G.aiHand.findIndex(n=>CARDS[n].t==='S');
      if(spellIdx>=0&&(G.aiHp<14||G.field.length>0)){
        const sn=G.aiHand.splice(spellIdx,1)[0]; G.aiGrave.push(sn); G.hp-=2; G.log.push(`AI cast ${sn} — 2 damage to you!`);
        if(G.hp<=0) return endGame(false);
      }
      // 2) Summon STRONGEST Cappy
      let bestIdx=-1,bestP=-1; G.aiHand.forEach((n,i)=>{if((CARDS[n].t==='C'||CARDS[n].t==='F')&&CARDS[n].p>bestP){bestP=CARDS[n].p;bestIdx=i}});
      if(bestIdx>=0&&G.aiField.length<5){const n=G.aiHand.splice(bestIdx,1)[0]; G.aiField.push({n,hp:CARDS[n].h,p:CARDS[n].p,hasAttacked:false}); G.log.push(`AI summoned ${n}`); if(G.aiDeck.length)G.aiHand.push(G.aiDeck.shift())}
      // 3) Attack WEAKEST of your Cappys with strongest attacker
      if(G.aiField.length&&G.field.length){
        let aIdx=0; G.aiField.forEach((m,i)=>{if(m.p>G.aiField[aIdx].p)aIdx=i});
        let dIdx=0; G.field.forEach((m,i)=>{if(m.hp<G.field[dIdx].hp)dIdx=i});
        const a=G.aiField[aIdx], d=G.field[dIdx]; d.hp-=a.p; a.hp-=d.p;
        G.log.push(`AI ${a.n} attacked ${d.n} for ${a.p}`);
        if(d.hp<=0){G.grave.push(d.n); G.field.splice(dIdx,1);}
        if(a.hp<=0){G.aiGrave.push(a.n); G.aiField.splice(aIdx,1);}
      } else if(G.aiField.length){
        const dmg=G.aiField.reduce((s,m)=>s+m.p,0); G.hp-=dmg; G.log.push(`AI hit you directly for ${dmg}!`);
      }
      if(G.hp<=0) return endGame(false);
      if(G.aiHp<=0) return endGame(true);
      G.turn='you'; G.phase='main'; G.field.forEach(m=>m.hasAttacked=false);
      if(G.deck.length)G.hand.push(G.deck.shift());
      G.log.push('Your turn — draw 1');
      renderGame();
    },600);
    renderGame();
  }
}
function endGame(won){
  if(!G)return;
  if(U){ D.stats.w+=won?1:0; D.stats.l+=won?0:1; save(); who(); }
  modal(`<h2>${won?'🏆 You Win!':'💀 AI Wins'}</h2><p>Your HP: ${G.hp} · AI HP: ${G.aiHp}</p><p><button id="againBtn">Play Again</button> <button class="g" onclick="closeM();go('menu')">Menu</button></p>`);
  document.getElementById('againBtn').onclick=()=>{closeM(); go('play')};
  G=null;
}
function renderFb(){
  const sel=$('#fc'); if(sel&&!sel.options.length)['General','Bug','Balance','Art','Other'].forEach(x=>sel.add(new Option(x,x)));
  const fl=$('#fl'); if(!fl)return;
  const items=ls('cl_fb')||[];
  fl.innerHTML=items.slice(-10).map(f=>`<p><b>${esc(f.name||'Anon')}:</b> ${esc(f.text)}</p>`).join('')||'<p style="opacity:.6">No feedback yet.</p>';
}
function renderSet(){
  const sl=$('#sl'); if(!sl)return;
  sl.innerHTML='';
  [['Sound', 'sound'],['Animations','anim'],['Shine','shine'],['Dark Mode','dark']].forEach(([label,key])=>{
    const b=document.createElement('button'); b.textContent=`${label}: ${S[key]?'On':'Off'}`;
    b.onclick=()=>{S[key]=S[key]?0:1; applyS(); renderSet()};
    sl.append(b);
  });
}
function initBuddy(){
  const bm=$('#wbm'), bp=$('#wbp'), bx=$('#wbx'), bg=$('#wbg');
  if(!bm||!bp)return;
  const open=()=>{bp.classList.add('open'); bm.style.display='none'};
  const close=()=>{bp.classList.remove('open'); bm.style.display='grid'};
  bm.onclick=open; if(bx)bx.onclick=close; if(bg)bg.onclick=()=>{close(); go('menu')};
  const askBtn=$('#wbk'), inp=$('#wbi'), log=$('#wbl');
  if(askBtn) askBtn.onclick=()=>{
    const q=(inp.value||'').trim(); if(!q)return;
    const low=q.toLowerCase();
    const isGame=['cappy','card','deck','fusion','spell','trap','relic','field','attack','defense','hp','power','battle','phase','summon','collapse','chain','wavelord','rule','how','win','turn','grave','hand','ai','damage','heal'].some(w=>low.includes(w));
    const a=!isGame?"I only answer CAPPYLORD questions — cards, decks, rules, fusion, battle. Ask me about the game!"
    : low.includes('collapse')?'Collapse Chain: When Cosmic Wavelord destroys a monster in battle, play 1 Spell free. If that Spell destroys a monster, play 1 more. Max 2.'
    : low.includes('fusion')?'Fusion: Sacrifice the listed Cappys to summon the Fusion form.'
    : low.includes('attack')||low.includes('battle')?'Tap your Cappy, then tap an AI Cappy to attack. If AI has no Cappys, tap an empty AI slot for direct damage.'
    : low.includes('grave')?'Grave = destroyed cards. Tap the Grave pile to see what is in it.'
    : 'In CAPPYLORD, summon Cappys, play Spells, and reduce enemy HP to 0. Tap a Cappy in hand to play it, tap Battle Phase, tap your Cappy then an enemy Cappy to attack.';
    if(log) log.innerHTML+=`<p><b>You:</b> ${esc(q)}</p><p><b>Buddy:</b> ${esc(a)}</p>`; inp.value='';
  };
  const fab=$('#bubbleFab'), pop=$('#bubblePopup');
  window.collapseApp=()=>{ $('#appShell').classList.add('hidden'); if(fab)fab.hidden=false; if(pop)pop.hidden=true };
  window.expandApp=()=>{ $('#appShell').classList.remove('hidden'); if(fab)fab.hidden=true; if(pop)pop.hidden=true };
  if(fab) fab.onclick=()=>{ if(pop)pop.hidden=!pop.hidden };
  const ret=$('#bpReturn'); if(ret)ret.onclick=()=>window.expandApp();
  const talk=$('#bpTalk'); if(talk)talk.onclick=()=>{window.expandApp(); const b=$('#wbm'); if(b)b.click()};
  const ex=$('#bpExit'); if(ex)ex.onclick=()=>{ if(pop)pop.hidden=true; if(fab)fab.hidden=true };
  const notify=$('#wbn'); if(notify)notify.onclick=()=>msg('Notifications on!');
  close();
}
function init(){
  applyS();
  const li=$('#li'), gu=$('#gu'), un=$('#un');
  if(li) li.addEventListener('click',()=>doLogin(un?un.value:''));
  if(gu) gu.addEventListener('click',()=>doGuest());
  if(un) un.addEventListener('keydown',e=>{if(e.key==='Enter')doLogin(un.value)});
  const lo=$('#lo'); if(lo) lo.addEventListener('click',()=>{U=null; go('login')});
  const hm=$('#hm'); if(hm) hm.addEventListener('click',()=>go('menu'));
  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  document.querySelectorAll('[data-soon]').forEach(b=>b.addEventListener('click',()=>soon(b.dataset.soon)));
  const closeBtn=$('#closeM'); if(closeBtn) closeBtn.addEventListener('click',closeM);
  const bug=$('#bug'); if(bug) bug.addEventListener('click',()=>go('fb'));
  const db=$('#db'), dbNav=$('#dbNav');
  const openDeck=()=>modal(`<h3>Deck Builder</h3><p>Your decks:</p>${DECKS.map(d=>`<p><b>${esc(d.name)}</b> — ${d.list.reduce((a,x)=>a+x[1],0)} cards</p>`).join('')}<p style="opacity:.7">Full deck editor coming in next build. For now, decks are built from cards.js.</p>`);
  if(db) db.addEventListener('click',openDeck); if(dbNav) dbNav.addEventListener('click',openDeck);
  const ht=$('#ht'); if(ht) ht.addEventListener('click',()=>modal(`<h3>How To Play</h3><p>1. Pick a deck.<br>2. You draw 5 cards.<br>3. Tap a card in hand to summon / cast it.<br>4. Tap your Cappy, then tap an enemy Cappy to attack.<br>5. If AI has no Cappys, tap an empty AI slot for direct damage.<br>6. Reduce AI HP from 20 to 0 to win.<br>7. End Turn to let AI play.</p>`));
  const cf=$('#cf'); if(cf) cf.addEventListener('change',renderCol);
  const ck=$('#ck'); if(ck) ck.addEventListener('change',renderCol);
  const cs=$('#csearch'); if(cs) cs.addEventListener('input',renderCol);
  const ed=$('#ed'); if(ed) ed.addEventListener('click',()=>{edit=!edit; ed.textContent='Edit Mode: '+(edit?'On (click a card)':'Off')});
  const ua=$('#ua'); if(ua) ua.addEventListener('click',()=>$('#uf').click());
  const uf=$('#uf'); if(uf) uf.addEventListener('change',async e=>{
    let n=0; for(const f of e.target.files){ const r=new FileReader(); await new Promise(res=>{r.onload=()=>res(); r.readAsDataURL(f)}); if(f.name.toLowerCase().includes('card')&&f.name.toLowerCase().includes('back')){D.back=r.result; n++} else {const name=Object.keys(BASE).find(k=>f.name.toLowerCase().includes(k.toLowerCase().split(' ')[0])); if(name){D.art[name]=r.result; n++}} } save(); renderCol(); msg(n+' art files uploaded');
  });
  const np=$('#np'); if(np) np.addEventListener('click',()=>{if(!G)return; G.phase='battle'; renderGame(); msg('Battle Phase! Tap your Cappy then enemy Cappy')});
  const et=$('#endTurn'); if(et) et.addEventListener('click',endTurn);
  const sw=$('#sw'); if(sw) sw.addEventListener('click',()=>msg('ATK/DEF toggle — visual only in this build'));
  const ps=$('#ps'); if(ps) ps.addEventListener('click',()=>msg('Phase Shift — play a Fusion card to shift'));
  const cc=$('#cc'); if(cc) cc.addEventListener('click',()=>endGame(false));
  const fs=$('#fs'); if(fs) fs.addEventListener('click',()=>{
    const items=ls('cl_fb')||[]; const txt=$('#fm').value.trim(); if(!txt)return msg('Type a comment');
    items.push({name:U||'Guest', text:txt, cat:$('#fc').value}); ls('cl_fb',items); $('#fm').value=''; renderFb(); msg('Feedback sent!');
  });
  const admin=$('#adminLink'); if(admin) admin.addEventListener('click',()=>modal(`<h3>Admin</h3><p>Users: ${(getUsers().join(', ')||'none')}</p><p>Cards: ${Object.keys(BASE).length} unique · Decks: ${DECKS.map(d=>d.name).join(', ')}</p>`));
  const rs=$('#resetStats'); if(rs) rs.addEventListener('click',()=>{D.stats={w:0,l:0}; save(); who(); renderSet(); msg('Stats reset')});
  const v1=$('#v1'); if(v1)v1.onclick=()=>{V.auto=0; $('#va').textContent='Spin: Off'; V.t=0};
  const v2=$('#v2'); if(v2)v2.onclick=()=>{V.auto=0; $('#va').textContent='Spin: Off'; V.t=180};
  const va=$('#va'); if(va)va.onclick=()=>{V.auto=!V.auto; va.textContent='Spin: '+(V.auto?'On':'Off')};
  const v3=$('#v3'); if(v3)v3.onclick=()=>V.z=Math.min(3,V.z*1.2);
  const v4=$('#v4'); if(v4)v4.onclick=()=>V.z=Math.max(.6,V.z/1.2);
  const v5=$('#v5'); if(v5)v5.onclick=()=>$('#vw').hidden=true;
  const st=$('#stage'); if(st){let dragging=false,lastX=0,lastY=0; st.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY}); st.addEventListener('pointermove',e=>{if(!dragging)return; V.ry+=(e.clientX-lastX)*.6; V.rx=Math.max(-70,Math.min(70,V.rx-(e.clientY-lastY)*.4)); lastX=e.clientX; lastY=e.clientY}); st.addEventListener('pointerup',()=>dragging=false); st.addEventListener('pointercancel',()=>dragging=false);}
  document.addEventListener('mousemove',e=>{const c=e.target.closest&&e.target.closest('.card:not(.nt)'); if(!c||!S.anim)return; const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height; c.style.setProperty('--mx',x*100+'%'); c.style.setProperty('--my',y*100+'%')});
  // FIX 3 - HOVER PREVIEW DESKTOP ONLY
  document.addEventListener('mouseover',e=>{if(window.innerWidth<769)return; const c=e.target.closest&&e.target.closest('.card[data-n]'); if(c&&scr==='game'){const pv=$('#pv'); if(pv){pv.replaceChildren(cardEl(c.dataset.n,{nt:1})); pv.hidden=false}}});
  initBuddy();
  go('login');
  const ld=document.getElementById('ld'); if(ld)ld.classList.add('hide');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
