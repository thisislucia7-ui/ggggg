// ===== 住院（不會死亡）、一起擦乾梳毛、點一下選擇／點兩下看資料／長按移動、動畫流暢化 =====
// ---------- 住院 1～2 天：沒睡覺、沒吃飯、食物中毒、太冷感冒 ----------
const HOSP={sleep:['太久沒睡覺，累到昏倒了','以後晚上記得哄牠睡覺喔。'],hunger:['太久沒吃飯，餓到沒有力氣','記得每天餵牠吃飯喔。'],
 poison:['吃太多、吃壞肚子（食物中毒）','吃飽了就不要再一直餵囉。'],cold:['在太冷的地方待太久，感冒發燒了','天氣冷要開暖氣、幫牠穿保暖的衣服。']};
const isHosp=p=>!!(p&&p.hosp&&p.hosp.until>Date.now());
document.head.insertAdjacentHTML('beforeend',`<style>
#petsL .pw.inhosp{display:none!important}
.slot .hospb{position:absolute;left:4px;right:4px;bottom:4px;font-size:11px;line-height:1.3;background:#e8507a;color:#fff;border-radius:10px;padding:2px 4px}
.slot{position:relative}
</style>`);
function hospitalize(p,why){if(!p||isHosp(p))return;const days=Math.random()<.5?1:2,fee=300+300*days,paid=Math.min(S.coins,fee);S.coins-=paid;
 p.hosp={until:Date.now()+days*864e5,why,days};p.asleep=false;delete p.sleepStart;p.sick=false;p.tired=false;p.coldMin=0;p.starveSince=null;p.awakeSince=Date.now();
 if(typeof BEH!=='undefined')delete BEH[p.id];
 const i=S.pets.findIndex(q=>!isHosp(q));if(P()===p&&i>=0)S.cur=i;save();syncPets();render();
 const [t,tip]=HOSP[why]||HOSP.sleep;
 $('vetT').textContent=`${p.name} 住院了`;$('vetFace').innerHTML=petSvg(p.sp,'sad');$('vetFace').style.filter='';
 $('vetTxt').innerHTML=`<p>${esc(p.name)} ${t}，已經送到動物醫院照顧了。</p><p>醫生說要住院 <b>${days} 天</b>，出院後就會恢復健康，不用擔心！</p><p class="small">醫療費 ${COIN(13)} ${fee}${paid<fee?`（付了 ${paid}，其他醫院讓你先欠著）`:''}・${tip}</p>`;
 $('vetBtns').innerHTML='<button class="save" id="vetOk">我知道了</button>';$('ovVet').classList.add('on');sfx('lose');
 $('vetOk').onclick=()=>{$('ovVet').classList.remove('on');vetFor=null;busy=false};remember(p,`因為${t}住院 ${days} 天`)}
// 原本的昏倒 → 改成住院
faint=function(p){hospitalize(p,'sleep')};
function discharge(p){delete p.hosp;p.full=Math.max(p.full,70);p.joy=Math.max(p.joy,60);if(p.water!=null)p.water=Math.max(p.water,70);p.awakeSince=Date.now();p.sick=false;p.tired=false;p.coldMin=0;p.starveSince=null;
 toast(`🎉 ${p.name} 出院回家了！`);sfx('chime');save();syncPets();render();setTimeout(()=>{if(P()===p)say(`${p.name}：「我回來了！好想你～」`)},600)}
// 住院中的寵物：不能餵、玩、照顧
const hospNote=p=>{const h=Math.max(1,Math.ceil((p.hosp.until-Date.now())/36e5));return `${p.name}還在醫院（${(HOSP[p.hosp.why]||HOSP.sleep)[0]}），大約 ${h} 小時後出院。`};
{const f=feed;feed=function(){const p=P();if(isHosp(p)){say(hospNote(p));return}const before=p?p.full:0;const r=f();
  if(p&&before>=90&&Math.random()<.15)setTimeout(()=>{if(!isHosp(p))hospitalize(p,'poison')},2600);else if(p&&before>=85)setTimeout(()=>say(`${p.name}：「我好飽……再吃肚子會痛痛的。」`),2400);return r}}
{const f=play;play=function(){const p=P();if(isHosp(p)){say(hospNote(p));return}return f()}}
{const f=care;care=function(id){const p=P();if(isHosp(p)){say(hospNote(p));return}return f(id)}}
// 每分鐘檢查：出院、餓太久、冷太久
function hospTick(){const now=Date.now();
 for(const p of S.pets){if(p.hosp){if(p.hosp.until<=now)discharge(p);continue}
  if(p.full<=0){p.starveSince=p.starveSince||now;if(now-p.starveSince>=6*36e5){hospitalize(p,'hunger');continue}}else p.starveSince=null;
  if(!document.hidden&&typeof feels==='function'){if(feels(p)<16){p.coldMin=(p.coldMin||0)+1;if(p.coldMin===60)toast(`${p.name}一直在發抖，快開暖氣或幫牠穿衣服，不然會感冒！`);if(p.coldMin>=120){hospitalize(p,'cold');continue}}else p.coldMin=Math.max(0,(p.coldMin||0)-2)}}
 if(isHosp(P())){const i=S.pets.findIndex(q=>!isHosp(q));if(i>=0){S.cur=i;render()}}}
setInterval(hospTick,60000);setTimeout(hospTick,4000);
// 畫面：住院中的寵物不出現在房間；寵物格顯示「住院中」
{const s=syncPets;syncPets=function(){s();S.pets.forEach(p=>wOf(p)?.classList.toggle('inhosp',isHosp(p)))}}
{const r=render;render=function(){r();S.pets.forEach((p,i)=>{if(!isHosp(p))return;const b=$('slots').querySelector(`[data-i="${i}"]`);if(b&&!b.querySelector('.hospb'))b.insertAdjacentHTML('beforeend',`<span class="hospb">🏥 住院中・${Math.max(1,Math.ceil((p.hosp.until-Date.now())/36e5))} 小時</span>`)})}}
$('slots').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const p=S.pets[+b.dataset.i];if(isHosp(p)){e.stopImmediatePropagation();toast(hospNote(p));sfx('squeak')}},true);
// 不會死亡：生病一律住院（保留舊函式以免出錯）
if(typeof bury==='function')bury=function(p){$('ovVet').classList.remove('on');vetFor=null;busy=false;hospitalize(p,'sleep')};

// ---------- 浴室：一起洗完可以一起擦乾、一起梳毛 ----------
{const rr=renderRail;renderRail=function(){rr();if(view!=='bath'||!$('rail')||S.pets.length<2)return;const r=$('rail'),wet=S.pets.some(p=>p.wetUntil>Date.now()&&!isHosp(p));
 const anchor=r.querySelector('[data-ra=bathall]');const html=`<button type="button" data-ra="dryall" ${wet?'class="hot"':''}><svg viewBox="0 0 40 40"><rect x="4" y="10" width="32" height="20" rx="5" fill="#ffb3c6"/><path d="M4 16h32M4 24h32" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/></svg>${wet?'一起擦乾！':'一起擦乾'}</button><button type="button" data-ra="brushall"><svg viewBox="0 0 40 40"><rect x="20" y="16" width="18" height="6" rx="3" fill="#c98a4b"/><rect x="3" y="12" width="20" height="12" rx="4" fill="#ff9fb4"/><path d="M6 24v6M10 24v6M14 24v6M18 24v6" stroke="#8a6f68" stroke-width="2"/></svg>一起梳毛</button>`;
 if(anchor)anchor.insertAdjacentHTML('afterend',html);else r.insertAdjacentHTML('beforeend',html)}}
function dryAll(){if(busy||fight)return;const ps=S.pets.filter(p=>p.wetUntil>Date.now()&&!isHosp(p));if(!ps.length){say('大家身上都乾乾的喔～洗完澡再一起擦乾吧！');return}
 lock(2000);sfx('swoosh');add('t-towel',`<svg viewBox="0 0 120 60"><rect x="4" y="6" width="112" height="48" rx="10" fill="#ffb3c6"/><path d="M4 18h112M4 42h112" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/></svg>`,1800);
 ps.forEach(p=>animEl(wOf(p)?.querySelector('.pet'),'purr',1600));
 setTimeout(()=>{ps.forEach(p=>{p.wetUntil=0;clearDrips(p);p.joy=clamp(p.joy+6);gain(2,p)});earn(ps.length*2);sfx('heart');hearts(5);say(`${ps.map(p=>p.name).join('、')}都擦乾了，蓬蓬鬆鬆的好可愛！`);save();syncPets();render();renderRail()},1700)}
function brushAll(){if(busy||fight)return;const ps=S.pets.filter(p=>!isHosp(p)&&!p.asleep);if(ps.length<2)return;const d=daily(),n=d.c.c_brushall||0;
 if(n>=2){say('今天大家的毛都梳得好蓬好順了，明天再梳～');return}if(ps.some(p=>p.wetUntil>Date.now())){say('毛還濕濕的，先一起擦乾再梳毛吧！');return}d.c.c_brushall=n+1;
 lock(2300);sfx('swoosh');add('toyfx t-brush',`<svg viewBox="0 0 80 40"><rect x="40" y="14" width="38" height="10" rx="5" fill="#c98a4b"/><rect x="4" y="8" width="40" height="22" rx="8" fill="#ff9fb4"/><path d="M8 30v8M14 30v8M20 30v8M26 30v8M32 30v8M38 30v8" stroke="#8a6f68" stroke-width="2"/></svg>`,2100);setTimeout(()=>sfx('swoosh'),700);
 ps.forEach(p=>animEl(wOf(p)?.querySelector('.pet'),'purr',2000));
 setTimeout(()=>{ps.forEach(p=>{p.joy=clamp(p.joy+8);gain(3,p)});earn(ps.length*2);track('care');sfx('heart');hearts(6);say('大家的毛都變得好蓬鬆，排排站好整齊！');save();render()},2200)}
document.addEventListener('click',e=>{const b=e.target.closest('#rail [data-ra]');if(!b)return;if(b.dataset.ra==='dryall')dryAll();if(b.dataset.ra==='brushall')brushAll()});

// ---------- 點一下：選擇這隻；點兩下：看資料卡；長按：移動 ----------
{let last={pid:null,t:0,x:0,y:0},allowCard=0;
 $('stage').addEventListener('pointerup',e=>{const w=e.target.closest('#petsL .pw');if(!w)return;const now=Date.now(),pid=w.dataset.pid;
  if(last.pid===pid&&now-last.t<380&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<30){last={pid:null,t:0};allowCard=now;setTimeout(()=>openPetCard(pid),30)}
  else last={pid,t:now,x:e.clientX,y:e.clientY}},true);
 if(typeof openPetCard==='function'){const o=openPetCard;openPetCard=function(pid){if(Date.now()-allowCard<700||$('ovPetCard').classList.contains('on'))return o(pid)}}}

// ---------- 流暢化：用 GPU 位移（translate）取代 left/bottom 動畫、拿掉昂貴的濾鏡 ----------
document.head.insertAdjacentHTML('beforeend',`<style>
#petsL .pw{left:0!important;bottom:0!important;transition:translate 2.6s ease-in-out,scale 2.6s ease-in-out!important;filter:none!important;will-change:translate}
#petsL .pw.dash,#petsL .pw.come{transition:translate .55s ease-in-out,scale .55s ease-in-out!important}
#petsL .pw.held,#petsL .pw.noanim{transition:none!important}
#petsL .pw .pet{filter:none!important;will-change:transform}
#petsL .pw.sick .pet{filter:grayscale(.5)!important}
</style>`);
{let W=0,H=0;const sz=()=>{const L=$('petsL');W=L.clientWidth;H=L.clientHeight};sz();
 const depthOf3=y=>({sc:Math.max(.78,1.08-(y||0)*.016)});
 const _placeOld=place;
 place=function(w,pos){if(!w||!w.closest||!w.closest('#petsL'))return _placeOld(w,pos);if(!W)sz();
  const ox=w._x;w._x=pos.x;w._y=pos.y;w.style.translate=`${(pos.x/100*W).toFixed(1)}px ${(-pos.y/100*H).toFixed(1)}px`;w.style.zIndex=Math.round(100-pos.y*2);
  w.style.setProperty('--dz',depthOf3(pos.y).sc.toFixed(3));
  if(ox!=null&&Math.abs(pos.x-ox)>1.2){w.classList.toggle('flip',pos.x<ox);w.classList.remove('look');w.classList.add('walking');clearTimeout(w._wt);
   w._wt=setTimeout(()=>w.classList.remove('walking'),w.classList.contains('dash')||w.classList.contains('come')?600:2600)}};
 const replaceAll=()=>{sz();document.querySelectorAll('#petsL .pw').forEach(w=>{const p=S.pets.find(q=>q.id===w.dataset.pid);const pos=p&&POS[p.id];if(!pos)return;w.classList.add('noanim');place(w,pos);requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.remove('noanim')))})};
 if(window.ResizeObserver)new ResizeObserver(replaceAll).observe($('petsL'));else addEventListener('resize',replaceAll);
 replaceAll()}
// 背景分頁時暫停動畫，回來時不卡
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('paused',document.hidden));
document.head.insertAdjacentHTML('beforeend','<style>body.paused *{animation-play-state:paused!important}</style>');
