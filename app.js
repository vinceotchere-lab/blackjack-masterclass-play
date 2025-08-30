// ===== Blackjack Edge AI (Advanced) =====

// Suits and faces (visual only)
const SUITS = ['♠','♥','♦','♣'];
const RED = new Set(['♥','♦']);
const FACES = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

const dealerHandEl = document.getElementById('dealerHand');
const playerHandEl = document.getElementById('playerHand');
const dealerPicker = document.getElementById('dealerPicker');
const playerPicker = document.getElementById('playerPicker');
const tcBadge = document.getElementById('tcBadge');
const edgeBadge = document.getElementById('edgeBadge');

let dealer = [];   // single upcard
let player = [];   // multiple

// --- Helpers ---
function makeCard(face, suit){
  const d = document.createElement('div');
  d.className = 'cardface'+(RED.has(suit)?' red':'');
  d.textContent = face + suit;
  return d;
}
function render(){
  dealerHandEl.innerHTML=''; playerHandEl.innerHTML='';
  dealer.forEach(f => dealerHandEl.appendChild(makeCard(f, '♠')));
  player.forEach(f => playerHandEl.appendChild(makeCard(f, '♣')));
  updateTC();
}
function norm(f){ return (f==='J'||f==='Q'||f==='K')?'10':f; }
function upIdx(card){
  const c = card.toUpperCase();
  if(['J','Q','K'].includes(c)) return 8;
  return {'2':0,'3':1,'4':2,'5':3,'6':4,'7':5,'8':6,'9':7,'10':8,'A':9}[c] ?? 0;
}
function cardVal(face){
  if(face==='A') return 11;
  if(face==='10'||face==='J'||face==='Q'||face==='K') return 10;
  return parseInt(face,10);
}
function handInfo(cards){
  let total=0, aces=0;
  for(const f of cards){ total += cardVal(f); if(f==='A') aces++; }
  while(total>21 && aces>0){ total-=10; aces--; }
  const isSoft = cards.includes('A') && total<=21 && aces<cards.filter(x=>x==='A').length;
  return { total, isSoft };
}
function isPair(cards){ return cards.length===2 && norm(cards[0])===norm(cards[1]); }

// Build pickers
FACES.forEach(f => {
  const bd = document.createElement('button'); bd.className='btn chip'; bd.textContent=f;
  bd.onclick = ()=>{ dealer=[f]; render(); };
  dealerPicker.appendChild(bd);

  const bp = document.createElement('button'); bp.className='btn chip'; bp.textContent=f;
  bp.onclick = ()=>{ if(player.length<8){ player.push(f); render(); } };
  playerPicker.appendChild(bp);
});

document.getElementById('clearDealer').onclick = ()=>{ dealer=[]; render(); };
document.getElementById('clearPlayer').onclick = ()=>{ player=[]; render(); };
document.getElementById('undoPlayer').onclick = ()=>{ player.pop(); render(); };

// Count tracker buttons
document.querySelectorAll('[data-rc]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const delta = parseInt(btn.getAttribute('data-rc'),10);
    const rcEl = document.getElementById('rc');
    rcEl.value = (parseInt(rcEl.value||'0',10) + delta).toString();
    updateTC();
  });
});

function updateTC(){
  const rc = parseInt(document.getElementById('rc').value||'0',10);
  const dr = parseFloat(document.getElementById('dr').value||'1');
  const tc = dr>0 ? rc/dr : 0;
  tcBadge.textContent = `TC: ${tc.toFixed(2)}`;
  document.getElementById('tcOut').textContent = tc.toFixed(2);
  // rough edge estimate ~ 0.5% per +1 TC above 0
  const edge = Math.max(0, tc) * 0.5;
  edgeBadge.textContent = `Edge: ~${edge.toFixed(1)}%`;
}

// ===== Strategy Tables =====
const HARD = {
  5:['H','H','H','H','H','H','H','H','H','H'],
  6:['H','H','H','H','H','H','H','H','H','H'],
  7:['H','H','H','H','H','H','H','H','H','H'],
  8:['H','H','H','H','H','H','H','H','H','H'],
  9:['H','D','D','D','D','H','H','H','H','H'],
  10:['D','D','D','D','D','D','D','D','H','H'],
  11:['D','D','D','D','D','D','D','D','D','H'],
  12:['H','H','S','S','S','H','H','H','H','H'],
  13:['S','S','S','S','S','H','H','H','H','H'],
  14:['S','S','S','S','S','H','H','H','H','H'],
  15:['S','S','S','S','S','H','H','H','H','H'],
  16:['S','S','S','S','S','H','H','H','H','H'],
  17:['S','S','S','S','S','S','S','S','S','S'],
  18:['S','S','S','S','S','S','S','S','S','S'],
  19:['S','S','S','S','S','S','S','S','S','S'],
  20:['S','S','S','S','S','S','S','S','S','S'],
  21:['S','S','S','S','S','S','S','S','S','S']
};
const SOFT = {
  13:['H','H','H','D','D','H','H','H','H','H'],
  14:['H','H','H','D','D','H','H','H','H','H'],
  15:['H','H','D','D','D','H','H','H','H','H'],
  16:['H','H','D','D','D','H','H','H','H','H'],
  17:['H','D','D','D','D','H','H','H','H','H'],
  18:['S','D','D','D','D','S','S','H','H','H'],
  19:['S','S','S','S','S','S','S','S','S','S'],
  20:['S','S','S','S','S','S','S','S','S','S']
};
const PAIRS = {
  'A,A':['Y','Y','Y','Y','Y','Y','Y','Y','Y','Y'],
  '10,10':['N','N','N','N','N','N','N','N','N','N'],
  '9,9':['Y','Y','Y','Y','Y','N','Y','Y','N','N'],
  '8,8':['Y','Y','Y','Y','Y','Y','Y','Y','Y','Y'],
  '7,7':['Y','Y','Y','Y','Y','Y','N','N','N','N'],
  '6,6':['Y','Y','Y','Y','Y','N','N','N','N','N'],
  '5,5':['N','N','N','N','N','N','N','N','N','N'],
  '4,4':['N','N','N','Y','Y','N','N','N','N','N'],
  '3,3':['Y','Y','Y','Y','Y','Y','N','N','N','N'],
  '2,2':['Y','Y','Y','Y','Y','Y','N','N','N','N']
};
const DIDX = {'2':0,'3':1,'4':2,'5':3,'6':4,'7':5,'8':6,'9':7,'10':8,'J':8,'Q':8,'K':8,'A':9};

// Index deviations (subset of Illustrious 18 + useful)
const INDEX_DEVS = {
  "16|10": {idx:0, act:"Stand"},
  "15|10": {idx:4, act:"Stand"},
  "10,10|5": {idx:5, act:"Split"},
  "10,10|6": {idx:4, act:"Split"},
  "12|3": {idx:2, act:"Stand"},
  "12|2": {idx:3, act:"Stand"},
  "9|2": {idx:1, act:"Double"},
  "11|A": {idx:1, act:"Double"},
  "10|A": {idx:4, act:"Hit"},
  "9|7": {idx:3, act:"Double"},
  "A,8|6": {idx:1, act:"Double"},
  "Insurance|A": {idx:3, act:"TakeInsurance"}
};

function basicDecision(cards, up, rules){
  const idx = DIDX[up];
  const firstTwo = cards.length===2;
  if(firstTwo && isPair(cards)){
    const key = norm(cards[0])+','+norm(cards[1]);
    const row = PAIRS[key];
    if(row){ const v = row[idx]; if(v==='Y') return 'Split'; }
  }
  const {total,isSoft} = handInfo(cards);
  if(!isSoft){
    if(firstTwo && rules.surr==='late'){
      if(total===16 && idx>=7) return 'Surrender';
      if(total===15 && up==='10') return 'Surrender';
    }
    const row = HARD[Math.min(Math.max(total,5),21)]; const v = row[idx];
    if(v==='D') return firstTwo?'Double':'Hit';
    return v==='H'?'Hit':'Stand';
  }else{
    const row = SOFT[Math.min(Math.max(total,13),20)]; const v=row[idx];
    if(v==='D') return firstTwo?'Double':'Hit';
    return v==='H'?'Hit':'Stand';
  }
}

function applyDeviations(cards, up, tc, suggested){
  const {total,isSoft} = handInfo(cards);
  let key;
  if(isPair(cards)){
    key = norm(cards[0])+','+norm(cards[1])+"|"+up;
  }else if(isSoft){
    if(cards.includes('A')){
      const other = cards.find(c=>c!=='A')||'7';
      key = 'A,'+norm(other)+'|'+up;
    }
  }else{
    key = total+"|"+up;
  }
  if(INDEX_DEVS[key] && tc >= INDEX_DEVS[key].idx) return INDEX_DEVS[key].act;
  if(up==='A' && tc >= (INDEX_DEVS["Insurance|A"]?.idx||99)) return 'Consider Insurance';
  return suggested;
}

function betSizer(bankroll, minBet, tc){
  let units=1;
  if(tc>=2 && tc<3) units=2;
  else if(tc>=3 && tc<4) units=3;
  else if(tc>=4 && tc<5) units=5;
  else if(tc>=5) units=8;
  let bet = units*minBet;
  const cap = Math.floor(bankroll*0.05);
  bet = Math.min(Math.max(minBet, bet), cap>0?cap:bet);
  return bet;
}

function evNote(action, tc){
  if(action==='Surrender') return 'Highly negative EV spot; surrender halves expected loss.';
  if(action==='Stand' && tc>=0) return 'Neutral/positive count: tens are plentiful, standing can outperform hitting.';
  if(action==='Hit' && tc<0) return 'Negative count: fewer tens reduce bust risk when hitting.';
  if(action==='Double') return 'Doubling exploits initiative vs weak upcards and positive counts.';
  if(action==='Split') return 'Splitting (A,A or 8,8; high-count 10,10 spots) increases EV by creating stronger hands.';
  if(action==='Consider Insurance') return 'At TC ≥ +3, insurance can be +EV due to excess tens.';
  return 'Action chosen to maximize long-run EV with current rules & count.';
}

function decide(){
  const rules = {
    h17: document.getElementById('h17').value==='true',
    das: document.getElementById('das').value==='true',
    surr: document.getElementById('surr').value
  };
  if(dealer.length!==1 || player.length<2){
    document.getElementById('decision').innerHTML = '<div class="kv"><span class="pill">Enter dealer upcard and at least two player cards.</span></div>';
    document.getElementById('notes').textContent='';
    return;
  }
  const up = norm(dealer[0]);
  const rc = parseInt(document.getElementById('rc').value||'0',10);
  const dr = parseFloat(document.getElementById('dr').value||'1');
  const tc = dr>0? rc/dr : 0;
  const bankroll = parseFloat(document.getElementById('bankroll').value||'0');
  const minBet = parseFloat(document.getElementById('minbet').value||'5');

  let action = basicDecision(player, up, rules);
  action = applyDeviations(player, up, tc, action);
  const bet = betSizer(bankroll, minBet, tc);

  const {total,isSoft} = handInfo(player);
  const tStr = (isSoft?'Soft ':'Hard ')+total;

  document.getElementById('decision').innerHTML = `
    <div class="action">Best Move: ${action}</div>
    <div class="kv">
      <span class="pill">Your Total: ${tStr}</span>
      <span class="pill">Dealer: ${up}</span>
      <span class="pill">True Count: ${tc.toFixed(2)}</span>
      <span class="pill">Next Bet: $${bet}</span>
    </div>
  `;
  document.getElementById('notes').textContent = evNote(action, tc);
}

document.getElementById('decideBtn').addEventListener('click', decide);
document.getElementById('demoBtn').addEventListener('click', ()=>{
  dealer=['10']; player=['8','J']; render(); decide();
});

// Keep TC badges updated when inputs change
['rc','dr'].forEach(id=>document.getElementById(id).addEventListener('input', updateTC));

// Initial render
render();
