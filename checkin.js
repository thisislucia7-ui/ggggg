// ===== 每日簽到：每天領金幣，連續 7 天一輪，第 7 天大獎 =====
const SIGN_R=[100,150,200,300,400,500,1000];
function signSt(){if(!S.sign)S.sign={last:'',n:0,total:0};return S.sign}
const yday=()=>new Date(new Date(today()+'T12:00:00+08:00').getTime()-864e5).toISOString().slice(0,10);
const signedToday=()=>signSt().last===today();
// 今天簽到會是第幾天（斷掉就從第 1 天開始）
const signNext=()=>{const g=signSt();if(g.last===today())return g.n;return g.last===yday()&&g.n<7?g.n+1:1};
document.head.insertAdjacentHTML('beforeend',`<style>
.signg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}
.signd{background:var(--bg);border-radius:16px;padding:8px 4px;text-align:center;font-size:13px;border:2px solid transparent;display:flex;flex-direction:column;align-items:center;gap:2px}
.signd b{font-size:15px;display:flex;align-items:center;gap:2px}.signd svg{flex:none}
.signd.done{background:#e3f7ec;color:#2a7a4c}.signd.done b::after{content:" ✔"}
.signd.now{border-color:var(--berry);background:light-dark(#fff0f4,#3a2433);animation:wxw 1.6s ease-in-out infinite}
.signd.big{grid-column:span 2;background:linear-gradient(135deg,#fff6d8,#ffe0ea)}
#menuGrid [data-extra=sign] i{background:var(--berry)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="ovSign"><div class="dlg"><h2>每日簽到</h2><p class="small" id="signSub"></p><div class="signg" id="signG"></div><div class="row"><button class="ghost" id="signX">等一下</button><button class="save" id="signGo">簽到領金幣</button></div></div></div>`);
$('ovSign').style.zIndex=16;
function renderSign(){const g=signSt(),done=signedToday(),nx=signNext(),base=done?g.n:nx-1;
 $('signSub').textContent=done?`今天已經簽到了！連續第 ${g.n} 天，明天再來喔。`:`連續簽到 7 天，第 7 天有 ${SIGN_R[6]} 金幣大獎！斷掉的話會從第 1 天重新開始。`;
 $('signG').innerHTML=SIGN_R.map((c,i)=>{const d=i+1,cls=d<=base?'done':(!done&&d===nx)?'now':'';return `<div class="signd ${cls} ${d===7?'big':''}">第 ${d} 天<b>${COIN(16)} ${c}</b>${d===7?'<span>大獎</span>':''}</div>`}).join('');
 $('signGo').disabled=done;$('signGo').textContent=done?'今天已簽到':`簽到領 ${SIGN_R[nx-1]} 金幣`}
function openSign(){$('ovMenu').classList.remove('on');renderSign();$('ovSign').classList.add('on');sfx('click')}
function doSign(){if(signedToday())return;const g=signSt(),d=signNext(),c=SIGN_R[d-1];g.n=d;g.last=today();g.total=(g.total||0)+1;earn(c,1);save();render();
 sfx(d===7?'level':'coin');if(d===7&&typeof confetti==='function')confetti();toast(`簽到成功！第 ${d} 天，拿到 ${c} 金幣`);
 const p=P();if(p)say(`${p.name}：「${d===7?'連續一整個星期都有來看我，好開心！':pick(['今天也來看我了，謝謝你！','簽到完成～我們今天要做什麼？','金幣入袋！'])}」`);renderSign();setTimeout(()=>$('ovSign').classList.remove('on'),1400)}
$('signGo').onclick=doSign;$('signX').onclick=()=>$('ovSign').classList.remove('on');$('ovSign').onclick=e=>{if(e.target.id==='ovSign')$('ovSign').classList.remove('on')};
// 每天第一次進房間：等其他視窗（心情、暱稱）關掉後跳出簽到
let signAsked='';
setInterval(()=>{if(signedToday()||signAsked===today()||!P()||$('ovTitle').classList.contains('on')||document.querySelector('.ov.on')||document.hidden||playing)return;setTimeout(()=>{if(!document.querySelector('.ov.on')&&!signedToday()&&signAsked!==today()){signAsked=today();openSign()}},1500)},2500);
// 選單：每日簽到（還沒簽到時有紅點）
MENU_EXTRA.splice(0,0,['sign','每日簽到','<svg viewBox="0 0 40 40"><rect x="5" y="8" width="30" height="27" rx="5" fill="#fff" stroke="#e8507a" stroke-width="2.5"/><path d="M5 15h30" stroke="#e8507a" stroke-width="5"/><path d="M13 4v8M27 4v8" stroke="#a8643a" stroke-width="3" stroke-linecap="round"/><path d="M14 25l4 4 8-8" stroke="#3cc47c" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',()=>openSign()]);
{const _rmS2=renderMenu;renderMenu=function(){_rmS2();if(!signedToday()){const b=$('menuGrid').querySelector('[data-extra=sign]');if(b)b.insertAdjacentHTML('beforeend','<i>!</i>')}}}
