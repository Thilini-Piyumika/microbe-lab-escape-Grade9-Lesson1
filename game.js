'use strict';
{const $=i=>document.getElementById(i),svg=$('svg'),dlg=$('dlg'),KEY='microlab-lesson1';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const FULL=5;let S=null,mode='menu',x=110,face=1,target=null,want=null,cam=0,held=0,moeX=50,walk=0,open=null,exiting=false;
// ---------- sound
let ac,snd=true;
const tone=(f,t=0,d=.13,ty='triangle',v=.12)=>{if(!snd||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),s=ac.currentTime+t;o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(v,s);a.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(a).connect(ac.destination);o.start(s);o.stop(s+d)};
const sfx={ok(){[523,659,784].forEach((f,i)=>tone(f,i*.08))},no(){tone(180,0,.25,'sawtooth',.07);tone(130,.12,.3,'sawtooth',.07)},tap(){tone(420,0,.05)},step(){tone(95,0,.05,'sine',.1)},door(){[110,140,180,240].forEach((f,i)=>tone(f,i*.12,.2,'square',.05))},alarm(){for(let i=0;i<4;i++)tone(i%2?600:850,i*.25,.24,'square',.06)},win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i*.13,.25))}};
document.addEventListener('pointerdown',wake);document.addEventListener('keydown',wake);
function wake(){try{ac=ac||new AudioContext();ac.resume()}catch(e){}}
$('snd').onclick=()=>{snd=!snd;$('snd').textContent=snd?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',snd)};
// ---------- state
const picks=i=>ROOMS[i]?ROOMS[i].stations.map(s=>s.pool?Math.random()*s.pool.length|0:0):[];
const fresh=()=>{const k=Math.random()*CODES.length|0,w=CODES[k][0];let o;do o=shuf([0,1,2,3,4]);while(o.map(j=>w[j]).join('')===w);return{room:0,solved:[false,false,false,false],picks:picks(0),power:FULL,code:k,order:o,miss:0,resets:0,t:0,facts:[],weak:[],done:false}};
const valid=s=>s&&s.room>=0&&s.room<=5&&Array.isArray(s.solved)&&Array.isArray(s.order)&&CODES[s.code]&&!s.done;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const word=()=>CODES[S.code][0],letter=i=>word()[S.order[i]],got=()=>S.room+(S.room<5&&S.solved.every(Boolean)?1:0);
const clock=t=>`${t/60|0}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function hud(){$('rname').innerHTML=S.room<5?`<i>Room ${S.room+1} of 5: </i>${ROOMS[S.room].name}`:'The final gate';
 $('cells').innerHTML=Array.from({length:FULL},(_,i)=>`<i class="cell ${i<S.power?'':'off'}"></i>`).join('');$('cells').setAttribute('aria-label',`${S.power} of ${FULL} power cells left`);$('cells').hidden=S.room>4;
 $('lets').innerHTML=[0,1,2,3,4].map(i=>`<b class="let ${i<got()?'on':''}">${i<got()?letter(i):'?'}</b>`).join('');$('lets').setAttribute('aria-label',`${got()} of 5 code letters found`)}
let sayT;function say(t,ms=7000){$('say').textContent=t;$('say').hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>$('say').hidden=true,ms)}
function draw(){svg.innerHTML=scene(S.room,S.solved);exiting=false;x=S.room==5?200:110;moeX=x-60;face=1;target=want=null;cam=0;hud()}
function enter(){draw();mode='play';$('pad').hidden=false;say(S.room<5?ROOMS[S.room].say:'This is the way out! Use your five letters to open the gate.');save()}
function shutter(then){mode='trans';$('act').hidden=true;$('say').hidden=true;const R=ROOMS[S.room];$('t1').textContent=R?R.name:'The final gate';$('t2').textContent=R?R.topic:'Spell the secret code';$('stage').classList.add('shut');sfx.door();
 setTimeout(()=>{then();mode='trans';setTimeout(()=>{$('stage').classList.remove('shut');mode='play'},calm?700:1300)},650)}
// ---------- loop
const spots=()=>S.room==5?[[750,'v','Open the keypad']]:[...ST.map((a,k)=>[a,k,S.solved[k]?null:'Use: '+ROOMS[S.room].stations[k].name]),[1400,'d',S.solved.every(Boolean)?'Go through the door':null]];
const near=()=>spots().find(s=>s[2]&&Math.abs(s[0]-x)<100);
let last=0,stepT=0,lastSec=-1;
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;requestAnimationFrame(frame);
 if(S&&(mode=='play'||mode=='exit'||mode=='dialog')&&mode!='exit'){S.t+=dt;const s=S.t|0;if(s!=lastSec){lastSec=s;$('time').textContent=clock(S.t);if(s%10==0)save()}}
 if(!$('hero'))return;
 let v=0;if(mode=='play'){if(held){v=held;target=want=null}else if(target!=null){const d=target-x;if(Math.abs(d)<6){target=null;const w=want;want=null;if(w!=null)use(w)}else v=Math.sign(d)}}
 if(mode=='exit'&&target!=null)v=Math.abs(target-x)<6?0:Math.sign(target-x);
 const door=S&&S.room<5&&S.solved.every(Boolean);
 if(v){face=v;x=Math.max(70,Math.min(1430,x+v*(mode=='exit'?230:310)*dt));walk+=dt*11;stepT+=dt;if(stepT>.29){stepT=0;sfx.step()}}else walk=0;
 const a=v?Math.sin(walk)*34:0,b=v?Math.abs(Math.cos(walk))*5:(calm?0:Math.sin(now/450)*1.6);
 $('hero').setAttribute('transform',`translate(${x} 585)`);$('hf').setAttribute('transform',`scale(${face*1.12} 1.12)`);$('hb').setAttribute('transform',`translate(0 ${-b})`);
 const rot=(id,ang,px,py)=>$(id).setAttribute('transform',`translate(${px} 0) rotate(${ang} 0 ${py})`);
 rot('legF',a,5,-64);rot('legB',-a,-7,-64);rot('armF',-a*.9,-4,-118);rot('armB',a*.9,8,-118);
 $('eye').style.opacity=now%3400<130?0:1;
 moeX+=(x-face*82-moeX)*Math.min(1,dt*3.5);$('moe').setAttribute('transform',`translate(${moeX} ${385+(calm?0:Math.sin(now/600)*10)})`);
 const bx=svg.clientWidth||800,by=svg.clientHeight||500,as=bx/by,H=as<.9?860:680,vw=Math.min(1500,H*as);
 const cx=Math.max(0,Math.min(1500-vw,x-vw/2+face*vw*.06));cam+=(cx-cam)*Math.min(1,dt*(calm?99:4));if(mode=='menu')cam=cx;
 svg.setAttribute('viewBox',`${cam} ${640-H} ${vw} ${H}`);$('back').setAttribute('transform',`translate(${cam*.28} 0)`);
 if(mode=='play'){const n=near();if(n){if($('act').textContent!==n[2])$('act').textContent=n[2];$('act').hidden=false}else $('act').hidden=true;if(door&&x>1385)leave()}}
function use(k){if(mode!='play')return;if(k==='d'){if(S.solved.every(Boolean))leave();else{const n=S.solved.filter(z=>!z).length;say(`The door still needs power from ${n} more station${n>1?'s':''}.`)}}else if(k==='v')keypad();else if(S.solved[k])say('This station already has power.');else station(k)}
function leave(){if(exiting)return;exiting=true;S.room++;S.solved=[false,false,false,false];S.picks=picks(S.room);S.power=FULL;save();shutter(()=>{enter()})}
$('act').onclick=()=>{const n=near();if(n)use(n[1])};
svg.onclick=e=>{const t=e.target.closest('[data-s]');if(mode!='play')return;let k=null,tx;if(t){k=t.dataset.s;if(k!='d'&&k!='v')k=+k;tx=k==='d'?1400:k==='v'?750:ST[k];if(typeof k=='number')tx-=40}else{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());tx=q.x}target=Math.max(70,Math.min(1430,tx));want=k};
for(const[id,d]of[['L',-1],['R',1]]){const b=$(id);b.onpointerdown=e=>{held=d;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held=0;b.oncontextmenu=e=>e.preventDefault()}
const DIR={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1};
addEventListener('keydown',e=>{if(mode=='dialog'){if(e.key=='Escape'&&open?.closable)close();const n=+e.key;if(n>0){const b=dlg.querySelectorAll('.opts .o')[n-1];if(b&&!b.disabled)b.click()}
  if(e.key=='Tab'){const f=[...dlg.querySelectorAll('button:not(:disabled)')];if(f.length){const i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i==f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}}return}
 if(mode!='play')return;if(e.key in DIR){held=DIR[e.key];e.preventDefault()}else if((e.key=='Enter'||e.key==' '||e.key=='e')&&(e.target===document.body)){const n=near();if(n){e.preventDefault();use(n[1])}}});
addEventListener('keyup',e=>{if(DIR[e.key]===held)held=0});addEventListener('blur',()=>held=0);
// ---------- dialogs
function show(html,closable=true){mode='dialog';held=0;$('act').hidden=true;$('say').hidden=true;open={closable};dlg.innerHTML=`<div class="card" tabindex="-1">${closable?'<button class="x" aria-label="Close">×</button>':''}${html}</div>`;dlg.hidden=false;const x=dlg.querySelector('.x');if(x)x.onclick=close;dlg.firstChild.focus({preventScroll:true})}
function close(){dlg.hidden=true;dlg.innerHTML='';open=null;mode='play';document.activeElement?.blur()}
function wrong(hint,fact){S.miss++;S.power--;if(fact&&!S.weak.includes(fact))S.weak.push(fact);sfx.no();hud();save();const cd=dlg.querySelector('.card');cd.classList.remove('shake');void cd.offsetWidth;cd.classList.add('shake');feed(`<b>Not that one. One power cell lost.</b> Clue: ${esc(hint)}`,0);if(S.power<=0){dlg.querySelectorAll('button').forEach(b=>b.disabled=true);setTimeout(lockdown,1500);return true}}
function feed(h,good){let f=dlg.querySelector('.fb');if(f)f.remove();f=document.createElement('div');f.className='fb'+(good?' good':'');f.setAttribute('role','status');f.innerHTML=h;dlg.firstChild.append(f);f.scrollIntoView({block:'nearest'});return f}
function lockdown(){S.resets++;S.power=FULL;S.solved=[false,false,false,false];S.picks=picks(S.room);save();sfx.alarm();$('stage').classList.add('alarm');setTimeout(()=>$('stage').classList.remove('alarm'),2700);
 show(`<h2 id="dt">Power failure!</h2><p>All five power cells are used up, so this room has locked itself again. The stations have reset and some questions have changed.</p><p>The clues you read will help. Your code letters from earlier rooms are safe.</p><button class="go">Try this room again</button>`,false);dlg.querySelector('.go').onclick=()=>{close();draw()}}
function right(k,fact){if(!S.facts.includes(fact))S.facts.push(fact);S.solved[k]=true;sfx.ok();save();open.closable=false;const xb=dlg.querySelector('.x');if(xb)xb.remove();const f=feed(`<b>Correct!</b> ${esc(fact)}<div class="row"><button class="go">Power up the door</button></div>`,1);const b=f.querySelector('.go');b.focus();b.onclick=()=>{close();lit(k)}}
function lit(k){$('lamp'+k).innerHTML=lamp(true);$('cab'+k).classList.add('on');setTimeout(()=>{$('dl'+k)?.setAttribute('fill','#ffd24a');tone(900,0,.12)},calm?0:1200);const left=S.solved.filter(z=>!z).length;hud();
 if(left)say(`${left} more station${left>1?'s':''} to power the door.`);else{mode='trans';setTimeout(()=>{$('door').classList.add('open');sfx.door();setTimeout(reveal,calm?100:1000)},calm?0:1300)}}
function reveal(){show(`<div style="text-align:center"><h2 id="dt" style="padding:0">You found a code letter!</h2><div class="tile">${letter(S.room)}</div><p>${S.room<4?'Keep it safe. The letters are not in order, so you will need to unscramble them at the final gate.':'That is the last letter. Now get to the final gate.'}</p><button class="go">Take it</button></div>`,false);sfx.win();hud();dlg.querySelector('.go').onclick=()=>{close();say('The door is open. Walk through it!')}}
function station(k){const s=ROOMS[S.room].stations[k];({mcq,sort,match,order})[s.kind](s,k)}
function mcq(s,k){const q=s.pool[S.picks[k]]||s.pool[0],o=shuf(q.a);show(`<h2 id="dt">${esc(s.name)}</h2><p>${esc(q.q)}</p><div class="opts">${o.map(a=>`<button class="o">${esc(a)}</button>`).join('')}</div>`);
 dlg.querySelectorAll('.o').forEach((b,i)=>b.onclick=()=>{if(o[i]===q.a[0]){b.classList.add('ok');dlg.querySelectorAll('.o').forEach(z=>z.disabled=true);right(k,q.fact)}else{b.classList.add('no');b.disabled=true;wrong(q.hint,q.fact)}})}
function sort(s,k){let its=[];do its=shuf(s.items).slice(0,s.take);while(s.bins.some((_,b)=>!its.some(i=>i[1]==b)));let n=0,busy=false;
 show(`<h2 id="dt">${esc(s.name)}</h2><p>${esc(s.q)} <span id="left"></span></p><div class="drop"><div class="blob" aria-live="polite"></div></div><div class="bins">${s.bins.map(b=>`<button class="bin">${esc(b)}<small></small></button>`).join('')}</div>`);
 const blob=dlg.querySelector('.blob'),next=()=>{blob.textContent=its[n][0];dlg.querySelector('#left').textContent=`${n+1} of ${its.length}`;blob.animate([{transform:'scale(0)'},{transform:'scale(1)'}],{duration:calm?1:260,easing:'ease-out'});busy=false};next();
 dlg.querySelectorAll('.bin').forEach((b,i)=>b.onclick=()=>{if(busy)return;const it=its[n];if(it[1]!==i){wrong(s.hints[it[1]],s.fact);return}
  busy=true;tone(500+n*70,0,.12);dlg.querySelector('.fb')?.remove();const A=blob.getBoundingClientRect(),B=b.getBoundingClientRect();
  blob.animate([{transform:'none'},{transform:`translate(${(B.x+B.width/2-A.x-A.width/2)/2}px,-40px) scale(.9)`,offset:.4},{transform:`translate(${B.x+B.width/2-A.x-A.width/2}px,${B.y+20-A.y-A.height/2}px) scale(.15)`}],{duration:calm?1:480,easing:'ease-in'}).onfinish=()=>{if(!b.isConnected)return;const m=b.querySelector('small');m.textContent+=(m.textContent?', ':'')+it[0];n++;if(n<its.length)next();else{blob.style.visibility='hidden';dlg.querySelectorAll('.bin').forEach(z=>z.disabled=true);right(k,s.fact)}}})}
function match(s,k){const L=shuf(s.pairs),R=shuf(s.pairs);let sel=null,n=0;
 show(`<h2 id="dt">${esc(s.name)}</h2><p>${esc(s.q)} Tap a word, then tap its partner.</p><div class="two"><div>${L.map(a=>`<button class="o l">${esc(a[0])}</button>`).join('')}</div><div>${R.map(a=>`<button class="o r">${esc(a[1])}</button>`).join('')}</div></div>`);
 const l=[...dlg.querySelectorAll('.l')],rr=[...dlg.querySelectorAll('.r')];l.forEach((b,i)=>b.onclick=()=>{l.forEach(z=>z.classList.remove('sel'));b.classList.add('sel');sel=i;sfx.tap()});
 rr.forEach((b,i)=>b.onclick=()=>{if(sel==null){feed('Tap a word on the left first.',1);return}if(L[sel]!==R[i]){wrong(s.hint,s.fact);return}
  n++;tone(500+n*80,0,.12);dlg.querySelector('.fb')?.remove();for(const z of[l[sel],b]){z.classList.remove('sel');z.classList.add('ok');z.disabled=true;z.insertAdjacentHTML('afterbegin',`<span class="num">${n}</span>`)}sel=null;if(n==L.length)right(k,s.fact)})}
function order(s,k){const o=shuf(s.steps);let n=0;show(`<h2 id="dt">${esc(s.name)}</h2><p>${esc(s.q)}</p><div class="opts">${o.map(a=>`<button class="o">${esc(a)}</button>`).join('')}</div>`);
 dlg.querySelectorAll('.o').forEach((b,i)=>b.onclick=()=>{if(o[i]!==s.steps[n]){wrong(n?`The last correct step was “${s.steps[n-1]}”. What comes straight after it?`:s.hint,s.fact);return}n++;tone(450+n*60,0,.12);dlg.querySelector('.fb')?.remove();b.classList.add('ok');b.disabled=true;b.insertAdjacentHTML('afterbegin',`<span class="num">${n}</span>`);if(n==o.length)right(k,s.fact)})}
function keypad(){const w=word(),have=[0,1,2,3,4].map(letter);let put=[];show(`<h2 id="dt">Secret code</h2><p>Put your five letters in order to answer this riddle.</p><p class="big" style="font-size:22px">${esc(CODES[S.code][1])}</p><div class="slots" id="sl"></div><div class="slots" id="ti"></div><div class="row"><button class="go">Unlock the gate</button><button class="go2">Clear</button></div>`);
 const paint=()=>{$('sl').innerHTML=[0,1,2,3,4].map(i=>`<button class="${put[i]!=null?'f':''}" aria-label="Place ${i+1}">${put[i]!=null?have[put[i]]:''}</button>`).join('');$('ti').innerHTML=have.map((l,i)=>`<button class="f" ${put.includes(i)?'disabled':''}>${l}</button>`).join('');
  [...$('sl').children].forEach((b,i)=>b.onclick=()=>{if(i<put.length){put.splice(i,1);sfx.tap();paint()}});[...$('ti').children].forEach((b,i)=>b.onclick=()=>{if(put.length<5){put.push(i);sfx.tap();paint()}})};paint();
 dlg.querySelector('.go2').onclick=()=>{put=[];paint()};
 dlg.querySelector('.go').onclick=()=>{if(put.length<5){feed('Use all five letters first.',1);return}if(put.map(i=>have[i]).join('')===w)win();else{sfx.no();const cd=dlg.querySelector('.card');cd.classList.remove('shake');void cd.offsetWidth;cd.classList.add('shake');feed('The gate stays shut. Read the riddle again and try another order.',0)}}}
function win(){close();S.done=true;save();mode='exit';$('pad').hidden=true;$('vaultg').classList.add('vopen');sfx.door();target=x;
 setTimeout(()=>{target=750;sfx.win();confetti()},calm?200:3000);
 setTimeout(()=>{const h=$('hero');h.style.transition='opacity 1s';h.style.opacity=0;$('moe').style.transition='opacity 1s';$('moe').style.opacity=0},calm?1200:5400);setTimeout(end,calm?1800:6500)}
function confetti(){if(calm)return;for(let i=0;i<70;i++){const d=document.createElement('i');d.className='conf';d.style.cssText=`left:${Math.random()*100}%;background:${['#ffd24a','#ff8a3c','#d9573f','#5fbfe0','#fff'][i%5]};animation:fall ${2+Math.random()*3}s ${Math.random()*1.5}s linear forwards`;$('stage').append(d);setTimeout(()=>d.remove(),7000)}}
function end(){show(`<h2 id="dt">You escaped!</h2><p>The code was ${word()}. ${S.miss==0?'You did not make a single mistake.':'Every station in the lab has power again.'}</p><div class="stats"><div><b>${clock(S.t)}</b>time</div><div><b>${S.miss}</b>wrong answer${S.miss==1?'':'s'}</div><div><b>${S.resets}</b>room reset${S.resets==1?'':'s'}</div></div>${S.weak.length?`<p><b>Revise these before you play again</b></p><ul class="facts">${S.weak.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}<div class="row"><button class="go">Play again</button></div>`,false);mode='dialog';dlg.querySelector('.go').onclick=()=>{close();S=fresh();begin()}}
$('notes').onclick=()=>{if(mode!='play')return;show(`<h2 id="dt">Notebook</h2>${S.facts.length?`<p>Facts you have proved so far:</p><ul class="facts">${S.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:'<p>It is empty for now. Every station you solve adds its fact here.</p>'}`)};
function begin(){$('menu').hidden=true;shutter(enter)}
$('new').onclick=()=>{wake();S=fresh();begin()};$('cont').onclick=()=>{wake();S=old;begin()};
let old;function start(d){old=valid(d)?d:load();if(!valid(old))old=null;$('cont').hidden=!old;S=fresh();draw();x=innerWidth>900?940:300;$('cont').hidden=!old;requestAnimationFrame(frame)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>S&&mode!='menu'?S:{});
hot?.ready?hot.ready(start):start(hot?.data);
window.__lab={get S(){return S},get mode(){return mode},get x(){return x}};
}
