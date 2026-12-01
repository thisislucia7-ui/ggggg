// ===== 寵物更立體（光影、圓潤感、左右轉身）＋長按小動物可以拖到別的位置 =====
// 用 SVG 光照濾鏡幫平面圖加上圓滾滾的立體光影
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="puff3d" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/>
 <feDiffuseLighting in="b" surfaceScale="6" diffuseConstant="1.05" lighting-color="#ffffff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
 <feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/>
 <feSpecularLighting in="b" surfaceScale="6" specularConstant=".7" specularExponent="22" lighting-color="#ffffff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
 <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
 <feComposite in="SourceGraphic" in2="d2" operator="arithmetic" k1="1.15" k2="0" k3="0" k4="0" result="lit"/>
 <feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1="0" k2=".7" k3=".3" k4="0" result="mix"/>
 <feComposite in="s2" in2="mix" operator="arithmetic" k1="0" k2=".45" k3="1" k4="0"/>
</filter></defs></svg>`);
document.head.insertAdjacentHTML('beforeend',`<style>
#petsL .pw .pet{filter:url(#puff3d) drop-shadow(0 8px 8px #5a3a2a33)}
#petsL .pw.sick .pet{filter:url(#puff3d) grayscale(.55) drop-shadow(0 8px 8px #5a3a2a33)}
@keyframes idle3{0%,100%{transform:rotateY(-5deg) scale(1,1)}25%{transform:rotateY(0deg) scale(1.02,.98)}50%{transform:rotateY(5deg) scale(1.025,.975) translateY(1px)}75%{transform:rotateY(0deg) scale(1.01,.99)}}
@keyframes walk3{0%,100%{transform:translateY(0) rotate(-4deg) rotateY(-12deg) scale(1.03,.97)}25%{transform:translateY(-8%) rotate(0deg) rotateY(0deg) scale(.97,1.04)}50%{transform:translateY(0) rotate(4deg) rotateY(12deg) scale(1.03,.97)}75%{transform:translateY(-7%) rotate(0deg) rotateY(0deg) scale(.97,1.04)}}
#petsL .pw.held{transition:none!important;z-index:200!important;cursor:grabbing}
#petsL .pw.held .pet{animation:dangle .5s ease-in-out infinite!important;scale:1.08}
#petsL .pw.held::before{transform:scale(.6) translateY(16px);opacity:.5}
#petsL .pw.lifting .pet{animation:liftp .4s ease-out forwards!important}
@keyframes dangle{0%,100%{transform:translateY(-10%) rotate(-6deg)}50%{transform:translateY(-12%) rotate(6deg)}}
@keyframes liftp{to{transform:translateY(-10%) scale(1.06)}}
.holdtip{position:absolute;left:50%;translate:-50% 0;top:10px;z-index:20;background:#3a2a30dd;color:#fff;font-size:13px;border-radius:99px;padding:4px 12px;pointer-events:none}
@media(prefers-reduced-motion:reduce){#petsL .pw .pet{filter:none}}
</style>`);
// ---------- 長按移動 ----------
{const st=$('stage');let h=null;
 const pidOf=w=>w&&S.pets.find(q=>q.id===w.dataset.pid);
 const blocked=()=>editMode||fight||busy||document.body.classList.contains('deco');
 st.addEventListener('pointerdown',e=>{const w=e.target.closest('#petsL .pw');if(!w||blocked())return;const p=pidOf(w);if(!p)return;
  h={w,p,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,t:setTimeout(()=>lift(),450)}},true);
 function lift(){if(!h)return;const {w,p}=h;h.on=true;if(p.asleep){say(`${p.name}睡著了，抱起來會吵醒牠喔……先讓牠睡吧。`);h=null;return}
  w.classList.add('held','lifting');setTimeout(()=>w.classList.remove('lifting'),400);try{st.setPointerCapture(h.id)}catch(e){}
  if(typeof BEH!=='undefined'){BEH[p.id]={act:'held',until:Date.now()+864e5}}navigator.vibrate&&navigator.vibrate(25);sfx('squeak');
  st.querySelector('.holdtip')?.remove();st.insertAdjacentHTML('beforeend',`<div class="holdtip">拖到想要的位置再放開</div>`)}
 st.addEventListener('pointermove',e=>{if(!h)return;if(!h.on){if(Math.hypot(e.clientX-h.x,e.clientY-h.y)>10){clearTimeout(h.t);h=null}return}
  e.preventDefault();e.stopImmediatePropagation();const r=st.getBoundingClientRect(),x=Math.max(6,Math.min(94,(e.clientX-r.left)/r.width*100)),
  y=Math.max(0,Math.min(30,(r.bottom-e.clientY)/r.height*100-8));POS[h.p.id]={x,y};place(h.w,POS[h.p.id]);if(h.p===P())posBubble()},true);
 const drop=e=>{if(!h)return;clearTimeout(h.t);if(!h.on){h=null;return}e.preventDefault();e.stopImmediatePropagation();const {w,p}=h;h=null;
  w.classList.remove('held');st.querySelector('.holdtip')?.remove();if(typeof BEH!=='undefined')BEH[p.id]={act:'rest',until:Date.now()+20000};
  sfx('pop');animEl(w.querySelector('.pet'),'hop',500);if(Date.now()-lastSay>4000)say(`${p.name}：「${pick(['這裡好舒服～','我就待在這裡吧！','咻～被你抱過來了！','好喔，我在這裡等你。'])}」`)};
 st.addEventListener('pointerup',drop,true);st.addEventListener('pointercancel',drop,true);
 // 長按時不要跳出系統選單
 st.addEventListener('contextmenu',e=>{if(e.target.closest('.pw'))e.preventDefault()})}
// 浴室：浴缸放在寵物後面，不會遮住寵物
document.head.insertAdjacentHTML('beforeend','<style>.stage[data-room=bath] #frontL{z-index:1}.stage[data-room=bath] #petsL{z-index:3;position:absolute;inset:0}</style>');
