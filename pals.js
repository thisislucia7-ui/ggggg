// ===== 一起玩、睡覺時躺在一起且不打架、每隻寵物住在自己的房間、動畫電影風格的眼睛與柔和光影 =====
// ---------- 動畫電影風格：大眼睛（有虹膜和兩個反光點）、柔和光影 ----------
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="irisG" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#8a5a42"/><stop offset=".55" stop-color="#4a2c22"/><stop offset="1" stop-color="#1c1210"/></radialGradient>
<filter id="film" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/>
 <feDiffuseLighting in="b" surfaceScale="3" diffuseConstant="1" lighting-color="#ffffff" result="d"><feDistantLight azimuth="240" elevation="60"/></feDiffuseLighting>
 <feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/>
 <feComposite in="SourceGraphic" in2="d2" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="lit"/>
 <feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1="0" k2=".42" k3=".58" k4="0"/>
</filter></defs></svg>`);
document.head.insertAdjacentHTML('beforeend',`<style>
#petsL .pw .pet{filter:url(#film) drop-shadow(0 6px 6px #5a3a2a2a)}
#petsL .pw.sick .pet{filter:url(#film) grayscale(.55) drop-shadow(0 6px 6px #5a3a2a2a)}
@keyframes idle3{0%,100%{transform:scale(1,1)}50%{transform:scale(1.025,.975) translateY(1px)}}
@keyframes walk3{0%,100%{transform:translateY(0) rotate(-3deg) scale(1.02,.98)}25%{transform:translateY(-7%) scale(.98,1.03)}50%{transform:translateY(0) rotate(3deg) scale(1.02,.98)}75%{transform:translateY(-6%) scale(.98,1.03)}}
</style>`);
{const _eyesF=eyes;eyes=function(a,b,y,r,e,ring,dark){if(e==='happy')return _eyesF.apply(this,arguments);
 const R=r*1.22,one=x=>`<g class="blink">${ring?`<circle cx="${x}" cy="${y}" r="${R+3.5}" fill="${ring}" stroke="${INK}" stroke-width="1.5"/>`:''}<circle cx="${x}" cy="${y}" r="${R}" fill="url(#irisG)" stroke="#140c0a" stroke-width="${Math.max(1,R*.14)}"/><circle cx="${x}" cy="${y+R*.08}" r="${R*.5}" fill="#120a08"/><circle cx="${x+R*.36}" cy="${y-R*.38}" r="${Math.max(1.4,R*.36)}" fill="#fff"/><circle cx="${x-R*.34}" cy="${y+R*.36}" r="${Math.max(.8,R*.15)}" fill="#fff" opacity=".9"/></g>`;
 let out=one(a)+one(b);
 if(e==='sad')out+=`<path d="M${a-r-4} ${y-r-4}l${2*r+6} -6M${b+r+4} ${y-r-4}l-${2*r+6} -6" stroke="${dark?'#fff':INK}" stroke-width="3" stroke-linecap="round"/><path class="tear" d="M${a-2} ${y+r+5}q-4 9 0 12q4-3 0-12z" fill="#6fb2f0"/>`;
 return out}}
// 重新畫所有寵物，套用新的眼睛
document.querySelectorAll('#petsL .pet').forEach(sv=>{delete sv.dataset.e});

// ---------- 每隻寵物住在哪個房間 ----------
const roomOf=p=>{const r=p.room|0;return S.rooms&&S.rooms[r]?r:0};
document.head.insertAdjacentHTML('beforeend',`<style>
#petsL .pw.elsewhere{display:none!important}
.hpets{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}.hpets span{font-size:11px;background:var(--bg);border-radius:99px;padding:0 8px}
.roomsel{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.roomsel button{min-height:32px;padding:2px 12px;font-size:13px;border-radius:99px;background:var(--bg);border:2px solid var(--line);color:var(--ink)}
.roomsel button[aria-pressed=true]{border-color:var(--berry);color:var(--berry);font-weight:700}
#petsL .pw.asleep .pet{scale:1.06 .82;translate:0 9%;rotate:z -6deg}
#petsL .pw.flip.asleep .pet{rotate:y 180deg}
#petsL .pw.asleep::after{content:"";position:absolute;left:8%;right:8%;bottom:-4%;height:18%;border-radius:50%;background:radial-gradient(#ffd6e4,#ffb8cf);z-index:-1;box-shadow:0 3px 0 #f0a0b8}
</style>`);
function applyRooms(){if(typeof inRoom!=='undefined'&&inRoom)return;S.pets.forEach(p=>{const w=wOf(p);if(w)w.classList.toggle('elsewhere',roomOf(p)!==(S.roomIdx|0))});
 const cur=P();if(cur&&roomOf(cur)!==(S.roomIdx|0)){const i=S.pets.findIndex(p=>roomOf(p)===(S.roomIdx|0));if(i>=0&&i!==S.cur){S.cur=i;render()}}}
{const _syncR=syncPets;syncPets=function(){_syncR();applyRooms();layBeds()}}
{const _gh=goHouse;goHouse=function(i){_gh(i);setTimeout(()=>{applyRooms();const n=S.pets.filter(p=>roomOf(p)===i).length;if(!n)toast('這個房間還沒有寵物住，點寵物資料卡可以幫牠換房間')},460)}}
// 進餐廳／浴室／遊戲室時，醒著的寵物都會過來；回到家再依房間分開
{const _goR=goRoom;goRoom=function(k,pets){(pets||[]).forEach(p=>wOf(p)?.classList.remove('elsewhere'));return _goR(k,(pets||[]).filter(p=>!p.asleep))}}
{const _goH=goHome;goHome=function(d){_goH(d);setTimeout(()=>{applyRooms();layBeds()},(d||0)+500)}}
function setPetRoom(p,i){p.room=i;save();applyRooms();layBeds();toast(`${p.name} 搬到「${S.rooms[i].n}」住了`);sfx('chime')}
// 房間清單：顯示每間住了誰、可以安排寵物
{const _rh=renderHouse;renderHouse=function(){_rh();ensureRooms();$('hList').querySelectorAll('.hroom').forEach((el,i)=>{if(!S.rooms[i])return;const ps=S.pets.filter(p=>roomOf(p)===i);
  el.querySelector('div')?.insertAdjacentHTML('beforeend',`<div class="hpets">${ps.length?ps.map(p=>`<span>${esc(p.name)}${p.asleep?' 💤':''}</span>`).join(''):'<span>還沒有寵物住</span>'}</div>`)});
 if(S.rooms.length>1&&!$('hList').querySelector('.hassign'))$('hList').insertAdjacentHTML('beforeend',`<div class="hassign" style="margin-top:8px"><b>安排房間</b><p class="small" style="margin:2px 0 4px">選每隻寵物要住、要睡覺的房間：</p>${S.pets.map(p=>`<div style="margin:6px 0"><span>${esc(p.name)}</span><div class="roomsel">${S.rooms.map((r,i)=>`<button type="button" data-pr="${esc(p.id)}" data-ri="${i}" aria-pressed="${roomOf(p)===i}">${esc(r.n)}</button>`).join('')}</div></div>`).join('')}</div>`)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pr][data-ri]');if(!b)return;const p=S.pets.find(q=>q.id===b.dataset.pr);if(!p)return;setPetRoom(p,+b.dataset.ri);
 if($('hList'))renderHouse();if($('ovPetCard').classList.contains('on'))openPetCard(p.id)});
// 寵物資料卡：住在哪個房間
if(typeof openPetCard==='function'){const _opcR=openPetCard;openPetCard=function(pid){_opcR(pid);const p=S.pets.find(q=>q.id===pid)||P();if(!p||!S.rooms||S.rooms.length<2)return;const row=$('pcBody').querySelector('.row');
  row&&row.insertAdjacentHTML('beforebegin',`<p class="small" style="margin:8px 0 0">住在哪個房間（也會在那裡睡覺）：</p><div class="roomsel">${S.rooms.map((r,i)=>`<button type="button" data-pr="${esc(p.id)}" data-ri="${i}" aria-pressed="${roomOf(p)===i}">${esc(r.n)}</button>`).join('')}</div>`)}}

// ---------- 睡覺：躺在一起、不打架、不被打擾 ----------
function bedSpot(){const bed=(S.decor.items||[]).find(i=>['bed','cushion','tent'].includes(i.k));return bed?{x:bed.x,y:Math.max(2,bed.y)}:{x:28,y:3}}
function layBeds(){if(typeof inRoom!=='undefined'&&inRoom)return;const here=S.pets.filter(p=>p.asleep&&roomOf(p)===(S.roomIdx|0));if(!here.length)return;const c=bedSpot();
 here.forEach((p,k)=>{const off=k===0?0:(k%2?1:-1)*Math.ceil(k/2)*13;const pos={x:Math.max(8,Math.min(92,c.x+off)),y:c.y+(k%2)*2};const w=wOf(p);if(!w)return;
  const o=POS[p.id];if(!o||Math.abs(o.x-pos.x)>1||Math.abs(o.y-pos.y)>1){POS[p.id]=pos;place(w,pos)}w.classList.toggle('flip',off>0)})}
setInterval(layBeds,3000);
{const _spB=sleepPet;sleepPet=function(p){_spB(p);setTimeout(layBeds,300);const mates=S.pets.filter(q=>q!==p&&q.asleep&&roomOf(q)===roomOf(p));if(mates.length)setTimeout(()=>say(`${p.name}靠著${mates[0].name}躺下來，一起睡了～`),900)}}
// 睡著的寵物不打架、不會被吵
{const _sf=startFight;startFight=function(a,b,why){if(!a||!b||a.asleep||b.asleep||roomOf(a)!==roomOf(b)||(typeof BEH!=='undefined'&&(BEH[a.id]?.act==='nap'||BEH[b.id]?.act==='nap')))return;return _sf(a,b,why)}}
if(typeof choose==='function'){const _chP=choose;choose=function(p){const k=_chP(p);if((k==='zoom'||k==='tail')&&S.pets.some(q=>q!==p&&q.asleep&&roomOf(q)===roomOf(p)))return Math.random()<.5?'groom':'sniff';return k}}

// ---------- 遊戲室：大家一起玩 ----------
{const _rrP=renderRail;renderRail=function(){_rrP();if(view!=='play'||!$('rail'))return;const awake=S.pets.filter(p=>!p.asleep);if(awake.length<2)return;
 const hr=$('rail').querySelector('hr');const btn=`<button type="button" data-ra="playall" class="hot">${VIEWS.play.ic}一起玩</button>`;if(hr)hr.insertAdjacentHTML('beforebegin',btn);else $('rail').insertAdjacentHTML('beforeend',btn)}}
let playAllT=0;
function playAll(){if(busy||fight)return;const ps=S.pets.filter(p=>!p.asleep);if(ps.length<2){toast('要有兩隻以上醒著的寵物才能一起玩');return}
 if(Date.now()-playAllT<4000)return;playAllT=Date.now();const t=TOYS.find(x=>x.id===S.toy)||TOYS[0];
 const hungry=ps.filter(p=>p.full<15);if(hungry.length===ps.length){say('大家肚子都餓了，先吃飯再玩吧！');sfx('squeak');return}
 lock(2600);sfx('chime');setTimeout(()=>toyAnim(t.id),200);
 ps.forEach((p,i)=>{const w=wOf(p);if(!w)return;POS[p.id]={x:25+i*(50/Math.max(1,ps.length-1)),y:6+(i%2)*6};w.classList.add('dash');place(w,POS[p.id]);
  setTimeout(()=>{w.classList.remove('dash');animEl(w.querySelector('.pet'),'hop',700)},600+i*150);setTimeout(()=>animEl(w.querySelector('.pet'),'hop',700),1500+i*120)});
 setTimeout(()=>{ps.forEach(p=>{if(p.full<15)return;p.joy=clamp(p.joy+Math.round(t.j*.8));p.full=clamp(p.full-4);gain(Math.max(2,Math.round(t.a*.7)),p)});earn(3*ps.length);track('play');
  lastFight=Date.now()+300000; // 剛一起玩完，感情好，一陣子不會吵架
  say(pick([`${ps.map(p=>p.name).join('、')}玩成一團，好熱鬧！`,'大家一起追著玩具跑，開心得不得了！','一起玩的時候，牠們看起來是最好的朋友～']));
  if(!S.playAllOnce){S.playAllOnce=1;remember(P(),'大家第一次在遊戲室一起玩')}save();render();renderRail()},1700)}
document.addEventListener('click',e=>{const b=e.target.closest('#rail [data-ra=playall]');if(b)playAll()});
applyRooms();layBeds();
