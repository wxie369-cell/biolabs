export {formDefs, sheetText, textFile, bindDownload};

const formDefs=[
 ['學員','學員準備單',['希望參加的組別',['企業實戰組','創業驗證組','想先探索兩組']],['想研究的問題','試著用一句話描述使用者和現在的困難'],['可投入時段','例如每週二晚上、週六早上，共約 4 小時'],['能帶給團隊的專長或作品','簡述經驗、練習作品或可分享的作品網址'],['後續媒合意願',['尚未決定','願意另行討論','暫無意願']]],
 ['企業','企業出題單',['公司與負責窗口','可先寫部門與職務'],['要做的決定與公開題目','希望團隊協助釐清什麼問題？'],['工作範圍及資料界線','可用的公開資料、不宜揭露的內容'],['開題、期中與結案時間','依序填入三個預計日期'],['希望收到的成果','例如流程圖、決策報告與驗收條件']],
 ['業師','業師合作單',['參與方式',['固定帶隊','單次專業顧問','課程講師','企業導師','創業轉介諮詢']],['熟悉的領域','例如產業研究、設計、技轉'],['願意討論的問題','能帶領團隊解決什麼問題？'],['可投入時段及頻率','例如每兩週一次，週三晚上']]
];
function sheetText(def,values){
 return ['Bio Labs ｜ '+def[1]+'（個人草稿，未送出）','',
  ...values.map((value,i)=>def[i+2][0]+'\n'+(value.trim()||'〔待補〕')+'\n'),
  '生技青年創業孵化平台 ｜ 第一期試辦籌備中'
 ].join('\n');
}

// Keep the download inside the dialog and let a real tap activate the link.
// Only the user's browser sees the text. CRLF and a UTF-8 BOM support desktop editors.
function textFile(title, text) {
 const bytes = ['\uFEFF', text.replace(/\r\n?|\n/g, '\r\n')];
 return new File(bytes, 'Bio-Labs-'+title+'.txt', {type:'text/plain'});
}
function bindDownload(link, title, compose, status) {
 let file=null, url='', previous=null, used=false;
 function release() {
  if(url.startsWith('blob:')){
   const old=url;
   if(used)setTimeout(()=>URL.revokeObjectURL(old),60000);
   else URL.revokeObjectURL(old);
  }
  file=previous=null;url='';used=false;
  link.removeAttribute('href');
  link.removeAttribute('download');
 }
 function update() {
  const text=compose();
  if(text===previous)return file;
  release();
  link.setAttribute('aria-disabled',String(!text));
  if(!text)return null;
  previous=text;
  file=textFile(title,text);
  url=URL.createObjectURL(file);
  link.download=file.name;
  link.href=url;
  return file;
 }
 link.addEventListener('click',event=>{
  if(!update()){event.preventDefault();return}
  used=true;
  status.textContent='請在瀏覽器的下載項目中查看「'+file.name+'」。若開啟文字預覽，可從裝置的分享選單儲存檔案。';
 });
 update();
 return {release,update};
}

function start(){
const $ = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const ico = name => '<svg class="ico" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad = n => String(n).padStart(2,'0');
const labels = ['企業實戰組','創業驗證組'];
const action = (name, label, style='primary', icon='arrow') => '<button class="btn '+ style +'" data-open="'+ name +'">'+label+ico(icon)+'</button>';
const note = (title, body) => '<div class="note"><strong>'+title+'</strong>'+body+'</div>';
const choices = (list,prefix) => '<div class="choices">'+list.map((label,i)=>'<button class="choice" data-open="'+prefix+i+'"><span>'+pad(i+1)+'</span>'+label+ico('arrow')+'</button>').join('')+'</div>';
const mast = $('.mast'), menu = $('#nav-toggle'), navs = all('nav a'), sections = navs.map(a=>$(a.hash));
function expand(open) {
  mast.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'關閉導覽':'開啟導覽');
}
menu.onclick = () => expand(!mast.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!e.target.closest('#nav-toggle')) expand(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && mast.classList.contains('expanded')) {expand(false);menu.focus()}
});
function follow(){
  mast.classList.toggle('fixed',scrollY>20);
  const active = Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.33));
  navs.forEach((a,i)=>{
    a.classList.toggle('active',active===i);
    if(active===i) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
  });
}
let scheduled=false;
addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{follow();scheduled=false})}},{passive:true});
follow();

// Line studies for the two routes. All shapes are native SVG.
all('.diagram').forEach((root,id)=>{
  const lines = Array.from({length:26},(_,n)=>{
    const a=.13+.55*n/26;
    return id===0
    ? '<path d="M110 16 198 62 110 108 22 62Z" transform="translate(0 '+(4*n)+')" fill="currentColor" fill-opacity=".017" stroke-opacity="'+a+'"/>'
    : '<ellipse cx="110" cy="110" rx="86" ry="42" transform="rotate('+(n*7)+' 110 110)" stroke-opacity="'+a+'"/>';
  }).join('');
  root.innerHTML='<svg viewBox="0 0 220 220" fill="none" stroke="currentColor" stroke-width=".95">'+lines+'</svg>';
});

const routes = [[
 ['認識企業的決策','跨域組隊，從企業想做的決定回推問題，了解誰需要這份答案。','十週後，企業希望我們協助做出什麼決定？'],
 ['界定研究範圍','確認可使用的資料、成果格式與時段，寫下初步看法和訪談提綱。','哪些問題可以用公開資料回答？哪些需要訪談？'],
 ['訪談第一線使用者','請受訪者說明最近一次使用經驗，從具體事件整理使用流程。','我們記下的是實際經過，還是受訪者對未來的推測？'],
 ['找出不同觀點','補訪管理者、採購人員等角色，找出一項和原先想法相反的證據。','還有哪些人會影響決定，卻沒有機會說明？'],
 ['對照不同解釋','把訪談和公開資料整理成一頁期中摘要，列出最值得再查的問題。','同一個結果，有沒有其他合理的解釋？'],
 ['和企業確認方向','邀企業主管及業師檢視摘要，記下要追查的阻礙，調整接下來的分工。','再取得哪一項資料會讓我們改變判斷？'],
 ['畫出決策流程','整理各角色在每一步的顧慮、資訊來源及現行替代方案。','流程圖裡有哪些步驟還缺少直接證據？'],
 ['比較改善方案','提出至少兩種做法，對照預期效果、投入成本和已知限制。','如果企業只能先做一件事，你會推薦哪一件？'],
 ['試報與修改','練習向主管報告，查核每個來源，和企業確認可公開的內容。','哪些內容可放入自己的作品集？'],
 ['交付企業報告','交出決策建議和獲准公開的摘要，說明個人貢獻，請企業回覆採用、再驗證或暫緩。','如果要再驗證，下一步由誰在何時完成？']
],[
 ['選出要驗證的問題','整理團隊成員能投入的時間、已知的困難和最關鍵的假設。','什麼結果會讓我們決定放下這個構想？'],
 ['描繪使用情境','用一頁說明目標使用者、付費者、現行替代方案和目前的未知之處。','誰最常遇到這件事？現在怎麼解決？'],
 ['展開第一輪訪談','訪談自願參與者，請對方回想真實事件，記錄時間、做法和代價。','哪些行為能顯示問題值得解決？'],
 ['尋找反例','比較不同受訪者的做法，刻意找到一個不支持原來想法的例子。','對誰來說，現在的做法已經夠好？'],
 ['期中檢查假設','帶著訪談紀錄和反例，說明哪一項假設已經改變，為保留、轉向或停止寫下理由。','團隊的決定依據是什麼？'],
 ['設計小規模測試','選定最需要釐清的問題，寫下觀察方法、成功條件和停止條件。','不用先開發產品，有什麼方式能試試看？'],
 ['完成第一版原型','用既有工具、流程圖或互動稿呈現情境，請潛在使用者走過一次。','哪些操作出乎預期？'],
 ['評估可行性','整理轉換成本、可用資源與限制，列出需要向技轉或專業顧問確認的問題。','要讓第一位使用者願意試用，還缺哪個條件？'],
 ['準備成果發表','區分證據和推測，說明團隊分工，練習回應對市場或技術的不同看法。','我們能清楚說明還不知道什麼嗎？'],
 ['決定下一步','報告證據、反例與限制。決定繼續、轉向或結案，交出未來 90 天的行動或收尾計畫。','下一個里程碑需要什麼人與資源？']
]];
let track=0,week=0;
const route = $('#week-route'), weekBox = $('#week-item');
route.innerHTML=routes[0].map((_,i)=>'<button data-week="'+i+'" aria-label="第 '+(i+1)+' 週">'+pad(i+1)+'</button>').join('');
function pressed(selector,attr,val){
 all(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===String(val))));
}
function journey(t,w,focusStep=0) {
 track=Number(t);week=Math.min(9,Math.max(0,Number(w)));
 const info=routes[track][week];
 $('#weeks').classList.toggle('violet',!!track);
 pressed('[data-track]','track',track);pressed('[data-week]','week',week);
 route.style.setProperty('--pct',week/9*100+'%');
 weekBox.innerHTML='<div><span class="code" aria-hidden="true" data-scramble>WEEK '+pad(week+1)+' / 10</span><h3><span class="sr">'+labels[track]+'第 '+(week+1)+' 週</span>'+info[0]+'</h3><div class="stepper"><button data-step="-1" aria-label="上一週" '+(week===0?'disabled':'')+'>'+ico('arrow')+'</button><button data-step="1" aria-label="下一週" '+(week===9?'disabled':'')+'>'+ico('arrow')+'</button></div></div><div><h4>團隊任務</h4><p>'+info[1]+'</p></div><div><h4>和業師討論</h4><p>'+info[2]+'</p></div>';
 if(focusStep) ($('[data-step="'+focusStep+'"]:enabled')||$('[data-step]:enabled')).focus({preventScroll:true});
 document.dispatchEvent(new Event('weekchange'));
}
journey(0,0);
route.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();journey(track,week+(e.key==='ArrowLeft'?-1:1));
 $('[data-week="'+week+'"]').focus();
});

const marquee=$('#marquee'), topicsBox=$('#topic-list');
const fields=['新藥開發','醫療器材','數位健康','人工智慧','技術轉譯','精準醫療','生技投資','研究工具','臨床需求','市場分析'];
marquee.innerHTML='<span>'+fields.map(s=>'<b>'+s+'</b>').join('')+'</span>';
marquee.append(marquee.firstElementChild.cloneNode(true));
marquee.lastElementChild.setAttribute('aria-hidden','true');
marquee.onclick=()=>{const pause=marquee.getAttribute('aria-pressed')==='false';marquee.setAttribute('aria-pressed',pause);marquee.setAttribute('aria-label',pause?'繼續領域跑馬燈':'暫停領域跑馬燈')};
let topics=null,filter='all';
function list(){
 pressed('[data-type]','type',filter);
 if(!topics)return;
 topicsBox.innerHTML=topics.map(([id,field,question],i)=>{
  if(filter!=='all'&&Number(filter)!==id)return '';
  return '<button class="topic spot '+(id?'violet':'')+'" data-open="topic'+i+'"><span class="row">'+esc(field)+'<span class="code">'+(id?'B':'A')+' / '+pad(i+1)+'</span></span><strong>'+esc(question)+'</strong><span class="row">'+labels[id]+ico('open')+'</span></button>';
 }).join('');
 topicsBox.setAttribute('aria-busy','false');
}
async function loadTopics(){
 topicsBox.setAttribute('aria-busy','true');
 try {
  const local = $('#embedded-topics');
  if(local) topics = JSON.parse(local.textContent);
  else {
   try {
    const res=await fetch('topics.json',{signal:AbortSignal.timeout(4000)});
    if(!res.ok)throw Error();
    topics=await res.json();
   } catch (err) {
    const fallback=$('#fallback-topics');
    if(!fallback)throw err;
    topics=JSON.parse(fallback.textContent);
   }
  }
  if(!Array.isArray(topics)||!topics.every(row=>Array.isArray(row)&&[0,1].includes(row[0])&&row.length===6))throw Error();
  list();
 } catch {
  topics=null;
  topicsBox.innerHTML='<p>暫時無法載入示例。<button class="link" data-retry>重新載入</button></p>';
  topicsBox.setAttribute('aria-busy','false');
 }
}
const lazy=new IntersectionObserver(items=>{if(items[0].isIntersecting){lazy.disconnect();loadTopics()}},{rootMargin:'320px'});
lazy.observe($('#topics'));


// Private preparation tools. No form values leave this document.
const dialog=$('#dialog'),body=$('#dialog-body');
let currentDownload=null;
function releaseDraft(){
 currentDownload?.release();
 currentDownload=null;
}
function modal(kicker,title,html,violet=false){
 releaseDraft();
 dialog.classList.toggle('violet',violet);
 body.innerHTML='<div class="eyebrow">'+kicker+'</div><h2 id="dialog-title" tabindex="-1">'+title+'</h2>'+html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 $('#dialog-title').focus({preventScroll:true});
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
dialog.onclose=()=>{if(!dialog.open){releaseDraft();body.replaceChildren()}};
const goals=[
 ['我想探索生技產業的職務',0,'先選兩種有興趣的職務，訪談從業者，記下他們最近做過的三個決定。把差異整理成一份職務比較表。'],
 ['我想累積能帶去面試的作品',0,'從一個企業問題開始，記錄自己如何找資料、做判斷和採納建議。結案時就能說明你對團隊的具體貢獻。'],
 ['我想用商管、工程或設計專長參與',0,'挑一個不熟悉的生技情境，和隊友一起畫出目前的工作流程。從中找出你能用專長改善的一個步驟。'],
 ['我想找出研究成果的應用場景',1,'先向研究團隊確認可公開的範圍。列出兩種可能的使用者，請他們分享上次遇到這個問題的經驗。'],
 ['我想知道自己的創業點子有沒有需求',1,'寫下誰會使用、誰願意付費，以及什麼證據會讓你改變主意。帶著這三個問題做第一輪訪談。'],
 ['我們已有團隊，想尋找產業夥伴',1,'整理可公開的證據與合作條件。若已有穩定產品，可以準備一頁摘要，評估直接尋求外部加速器或企業合作。']
];
function trackInfo(t){
 const lead=t?'把構想拆成可以驗證的問題。第 2 週釐清需求，第 5 週檢視反例，第 10 週決定繼續、轉向或結束。':'選一項企業需要做的決定，和不同背景的隊友一起訪談、查證，在開題、期中和結案三次討論中修正方向。';
 modal(t?'TRACK B':'TRACK A',labels[t],
 '<p class="copy">'+lead+'</p>'+note('適合誰',t?'手上有研究成果的碩博士生、已有點子或原型的早期團隊。':'想探索產業、準備實習，或希望用設計、工程與商管能力參與的學生。')+
 note('試辦題目示例',t?'團隊打算開發實驗室庫存系統，訪談後卻發現大家最常找不到交接人。先試做交接卡，再評估是否需要開發軟體。':'一家研究工具公司想知道為什麼試用沒有轉成採購。訪談使用者和核准人，比較價格、採購時程和現有工具的影響。')+
 note('完成後帶走',t?'訪談摘要、驗證紀錄與 90 天計畫。若希望轉介，需經團隊同意和另外評估。':'企業決策報告、獲准公開的作品摘要和個人分工紀錄。正式實習需另行申請。')+
 '<div class="foot">'+action('journey'+t,'看十週旅程')+action(t?'score':'student0',t?'構想自評':'準備參與','glass','open')+'</div>',!!t);
}
const scoreConfig=[['問題與需求',25],['團隊與執行',25],['技術可行性',20],['市場潛力',15],['差異化',10],['簡報表達',5]];
const scores=[3,3,3,3,3,3];
function grade(){
 const total=scores.reduce((s,n,i)=>s+n*scoreConfig[i][1]/5,0);
 const msg=scores[0]<3||scores[1]<3?'先替需求與執行各補上一項可查證的紀錄。':total>=75?'已達試辦建議的自評門檻。可整理一頁摘要，準備接受業師提問。':'可優先補強「'+scoreConfig[scores.indexOf(Math.min(...scores))][0]+'」的證據，再重新評估。';
 $('#grade').textContent=total+' / 100';$('#advice').textContent=msg;
}
function score(){
 modal('SELF REVIEW','創業構想自評','<p class="copy">依目前掌握的證據打 1 至 5 分。只有想法給 1 分，有初步佐證給 3 分，多方佐證且能解釋反例給 5 分。</p>'+
 scoreConfig.map(([k,w],i)=>'<label class="score-line"><span>'+k+'<small>'+w+'%</small></span><input aria-label="'+k+'" type="range" min="1" max="5" step="1" value="'+scores[i]+'"><output>'+scores[i]+'</output></label>').join('')+
 '<div class="note" aria-live="polite"><div id="grade"></div><p id="advice"></p></div><p class="field-note">試辦建議總分 75 分以上，且需求、執行各達 3 分。正式評估取兩位評審的平均，這份自評僅供練習。</p><div class="foot">'+action('student1','準備創業驗證')+'<button class="link" data-reset>重設自評</button></div>',true);
 all('.score-line input').forEach((input,i)=>{input.oninput=()=>{scores[i]=+input.value;input.nextElementSibling.textContent=input.value;grade()}});
 grade();
}
const courses=[
 ['生技產業','比較新藥、醫材、委託研究（CRO）與委託開發製造（CDMO）各自負責的工作。','畫一張產業價值鏈圖，圈出一個想向企業查證的問題。'],
 ['創新與創業','用設計思考與第一性原理拆解問題。訪談使用者，找出他想完成的任務（JTBD），再用精實創業方法檢驗假設。','記下一段真實事件，寫出需求與關鍵假設。'],
 ['商業與策略','估算目標市場、比較競品，辨認誰會採購，以及商業開發可以從哪裡開始。','製作一份註明假設和資料來源的市場估算表。'],
 ['技術商業化','從研究成果的應用情境討論專利與技術移轉，辨認可以公開的內容。','整理技術限制和待向技轉單位確認的問題。'],
 ['法規與臨床','從案例分辨臨床需求、產品用途、主管機關與支付者，找出需要諮詢的環節。','畫出利害關係人圖，附上待諮詢事項。'],
 ['財務與投資','從成本、營收與現金需求出發，理解股權、估值和投資人會問的問題。','試算三個月的資源需求，說明募資或尋求合作的用途。']
];
$('.module-list').innerHTML=courses.map(([title,lesson,work],i)=>
 '<details name="module"'+(i===0?' open':'')+'><summary><span class="code">'+pad(i+1)+'</span>'+title+'</summary><div class="lesson"><p>'+lesson+'</p><p>'+ico('book')+'<b>課後作品</b><span>'+work+'</span></p></div></details>'
).join('');
const options=[
 ['AI 製藥','從公開案例看技術應用和限制'],
 ['智慧醫療','畫出醫院導入工具的決策流程'],
 ['精準醫療','比較不同角色的需求和付費方式'],
 ['投資人如何讀提案','從匿名提案找出三個投資疑慮'],
 ['醫材設計','測試產品說明是否容易理解']
];
const wish=new Set(),wishStatus=$('#wish-message');
const wishFile=bindDownload($('[data-wishfile]'),'選修清單',()=>wish.size
 ?'Bio Labs 個人選修清單（未送出）\n\n'+[...wish].map(i=>options[i].join('　')).join('\n')
 :'',wishStatus);
$('#wishes').innerHTML=options.map(([title,lesson],i)=>
 '<button class="pick" data-pick="'+i+'"><span>'+title+'</span><small>'+lesson+'</small><b></b></button>'
).join('');
function course(key,jump=false){
 pressed('[data-course]','course',key);
 $('#core').hidden=key!=='core';
 $('#electives').hidden=key!=='electives';
 $('#courses').classList.toggle('elective',key==='electives');
 if(jump){
  $('[data-course="electives"]').focus({preventScroll:true});
  $('#courses').scrollIntoView({block:'start'});
 }
}
function showWishes(){
 all('.pick').forEach((b,i)=>{
  const yes=wish.has(i);
  b.setAttribute('aria-pressed',yes);
  b.setAttribute('aria-disabled',!yes&&wish.size>=3);
  $('b',b).innerHTML=yes?ico('check')+' 已選':'＋ 選取';
 });
 $('#wish-count').textContent='已選 '+wish.size+' / 3';
 wishStatus.textContent=wish.size===3?'已選滿三項，取消一項即可更換。':'';
 wishFile.update();
}
showWishes();
function workshops(){
 modal('WORKSHOPS','三次團隊工坊','<p class="copy">第一期規劃六小時實作工坊。兩組都會帶著自己的專案來，和業師一起檢查方向。</p>'+
 note('01　選題','企業實戰組釐清主管要做的決策與可用資料。創業驗證組找出使用者、付費者和現有替代方案。')+
 note('02　期中檢討','企業組用一頁摘要比較可能的原因。創業組帶著訪談和反例，說明哪個假設需要改變。')+
 note('03　成果檢討','企業組提出改善方案，確認成果用途。創業組決定繼續、轉向或結案，列出未來九十天的計畫。')+
 '<div class="foot">'+action('journey0','企業實戰週程')+action('journey1','創業驗證週程','glass')+'</div>');
}
function team(){
 modal('OUR TEAM','籌備分工與參與方式','<p class="copy">第一期規劃由五到八位核心成員分工，邀請四位固定業師各帶一隊，另由兩位專家提供諮詢。</p>'+
 note('召集與治理','確認合作範圍、經費、決策分工與爭議處理方式。')+
 note('企業與實習','訪談企業、整理專案問題，追蹤企業回饋與實習機會。')+
 note('課程與業師','依提案安排課程、媒合業師，定期追蹤課後應用。')+
 note('學員與校友','安排招募、組隊及回訪，邀請校友分享作品、出題或回來帶隊。')+
 note('平台與成效','管理資料權限，追蹤作品、企業採用情況與團隊後續進展。')+
 '<div class="foot">'+action('company','企業出題')+action('mentor','參與帶隊','glass')+'</div>');
}
const drafts=[{}, {}, {}];
function plan(role=0,preset=null,topic=''){
 const def=formDefs[role],values=drafts[role];
 if(preset!==null&&role===0)values[0]=labels[preset];
 if(topic)values[1]=topic;
 const roles=formDefs.map(([r],i)=>'<button data-role="'+i+'" aria-pressed="'+(i===role)+'">'+r+'</button>').join('');
 const inputs=def.slice(2).map(([k,type],i)=>{
   const field=Array.isArray(type)?'<select>'+type.map(v=>'<option '+(values[i]===v?'selected':'')+'>'+v+'</option>').join('')+'</select>':'<textarea rows="2" maxlength="800" placeholder="'+type+'">'+esc(values[i]||'')+'</textarea>';
   return '<label>'+k+field+'</label>';
 }).join('');
 modal('GET INVOLVED','參與計畫',
  '<p class="copy">第一期正在籌備，尚未開放報名。先選擇身分，帶走一份自己的準備單。</p>'+
  '<div class="switch" role="group" aria-label="參與身分">'+roles+'</div><div id="form-fields">'+inputs+'</div>'+
  '<p class="field-note">僅在本頁暫存，重新整理即清除。請勿填入未公開研究、病歷或企業機密。</p>'+
  '<div class="foot export-actions"><a class="btn primary" data-save>下載'+def[1]+ico('download')+'</a>'+
  '<button class="btn glass" data-copy>複製內容'+ico('copy')+'</button><button class="link" data-clear>清空</button></div>'+
  '<div class="file-help"><span>TXT 文字檔 · UTF-8</span><button class="link" data-share hidden>'+ico('share')+'分享或儲存檔案</button></div>'+
  '<div id="form-message" class="msg" role="status"></div>'+
  '<details class="form-export"><summary>預覽準備單</summary><textarea readonly aria-label="準備單全文"></textarea></details>');
 const fields=all('#form-fields textarea,#form-fields select'),msg=$('#form-message');
 const makeText=()=>sheetText(def,fields.map(el=>el.value));
 const preview=$('.form-export'),area=$('textarea',preview);
 const download=bindDownload($('[data-save]'),def[1],makeText,msg);
 currentDownload=download;
 const refresh=()=>{
  fields.forEach((el,i)=>{values[i]=el.value});
  area.value=makeText();
  msg.textContent='';
  download.update();
 };
 $('#form-fields').addEventListener('input',refresh);
 $('#form-fields').addEventListener('change',refresh);
 refresh();
 const share=$('[data-share]');
 try{share.hidden=!(navigator.share&&navigator.canShare?.({files:[download.update()]}))}catch{share.hidden=true}
 function manual(text){
  preview.open=true;
  area.value=makeText();
  area.focus();
  area.select();
  msg.textContent=text;
 }
 share.onclick=async()=>{
  try{
   await navigator.share({files:[download.update()],title:'Bio Labs '+def[1]});
  }catch(err){
   if(err.name!=='AbortError')manual('目前無法分享檔案，請下載或複製全文。');
  }
 };
 $('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(makeText());msg.textContent='已複製到剪貼簿。'}
  catch{manual('請長按文字或使用複製快捷鍵。')}
 };
 $('[data-clear]').onclick=()=>{drafts[role]={};plan(role);$('#form-message').textContent='本張準備單已清空。'};
}
function open(which){
 const id=Number(which.slice(-1));
 if(which==='quiz')modal('FIND YOUR TRACK','你最想完成哪件事？','<p class="copy">選一個最接近現況的目標，看看適合從哪一組開始。</p>'+choices(goals.map(g=>g[0]),'goal'));
 else if(which.startsWith('goal')){
   const [goal,t,advice]=goals[id];
   modal('YOUR PATH','推薦你從'+labels[t]+'開始',note('你的目標',goal)+'<h3>可以先做的事</h3><p class="copy">'+advice+'</p><div class="foot">'+action('track'+t,'認識這一組')+action('quiz','重新選擇','glass','compass')+'</div>',!!t);
 }else if(which.startsWith('track'))trackInfo(id);
 else if(which.startsWith('journey')){dialog.close();journey(id,0);$('#weeks').scrollIntoView()}
 else if(which.startsWith('topic')){
   const [t,field,q,first,work,out]=topics[id];
   modal('PROJECT '+pad(id+1),esc(q),'<p class="copy">'+labels[t]+'　／　'+esc(field)+'　／　示例</p>'+note('先想一想',esc(first))+note('第一步',esc(work))+note('試做成果',esc(out))+'<div class="foot">'+action('take'+id,'帶入學員準備單')+(t?action('score','創業自評','glass','open'):action('offer'+id,'企業出題','glass','open'))+'</div>',!!t);
 }else if(which.startsWith('take')||which.startsWith('offer'))plan(which.startsWith('take')?0:1,topics[id][0],topics[id][2]);
 else if(which.startsWith('student'))plan(0,id);
 else if(which==='plan')plan(0);
 else if(which==='company')plan(1);
 else if(which==='mentor')plan(2);
 else if(which==='score')score();
 else if(which==='workshops')workshops();
 else if(which==='team')team();
 else if(which==='privacy')modal('PRIVACY','資料使用說明','<p class="copy">選組結果、評分、選修清單與準備單只保留在這次開啟的頁面。關閉或重新整理後就會清除。網站只記住你選擇的動態開關。</p><p class="copy">下載的檔案與複製到剪貼簿的內容由你保管。網站不會代為送件、分享履歷或把填寫內容傳給企業。請只記錄可公開討論的資訊。</p>');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('open'in d)open(d.open);
 else if('role'in d)plan(+d.role);
 else if('track'in d)journey(d.track,week);
 else if('week'in d)journey(track,d.week);
 else if('step'in d)journey(track,week+Number(d.step),Number(d.step));
 else if('type'in d){filter=d.type;list()}
 else if('retry'in d)loadTopics();
 else if('pick'in d){const i=+d.pick;if(wish.has(i))wish.delete(i);else if(wish.size<3)wish.add(i);showWishes()}
 else if('course'in d)course(d.course);
 else if('viewElectives'in d)course('electives',true);
 else if('reset'in d){scores.fill(3);score()}
});
}
if(typeof document!=='undefined')start();
