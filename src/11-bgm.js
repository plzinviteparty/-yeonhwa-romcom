
;(function player(tracks,character,chooseEvent){
"use strict";
if(window.YeonhwaBGM)return;
const root=new URL("assets/bgm/",document.baseURI),prefKey="yeonhwa_bgm_settings_v1",unlocksKey="yeonhwa_bgm_unlocked_v1";
const seasonal=["spring","summer","autumn","winter"],special=new Set(["conflict","sad","reconcile","comedy","romance","intimate"]);
const order=["title",...Object.values(character),...seasonal,"romance","intimate","conflict","sad","comedy","reconcile","festival","christmas"];
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const prefs=get(prefKey,{})||{};let volume=Number.isFinite(prefs.volume)?Math.max(0,Math.min(1,prefs.volume)):.42,muted=prefs.muted===true;
const known=get(unlocksKey,[]),unlocked=new Set(["title",...(Array.isArray(known)?known:[])]);
let ready=false,checking=false,gesture=false,blocked=false,failed=null,active=null,preview=null,desired="title";
let scope=null,lastEvent=null,lastBase=null,sticky=null,scheduled=false,hooked=false;
const channels=new Set(),id=k=>document.getElementById(k);
function el(tag,txt,klass){const n=document.createElement(tag);if(txt)n.textContent=txt;if(klass)n.className=klass;return n}
const game=()=>typeof state==="undefined"?null:state;
const ev=()=>game()?.sim?.activeEvent||null;
function season(){const d=game()?.sim?.day||1;return seasonal[d<=92?0:d<=184?1:d<=275?2:3]}
function baseCue(){
 if(!game()||(!id("setup")?.classList.contains("hide"))||id("yearFinale")?.classList.contains("active"))return "title";
 if(ev())return chooseEvent(ev(),season(),character,tracks);
 if(game()?.sim?.day===1&&game()?.introDone!==false&&id("story")?.classList.contains("active"))return character[scenes[game().scene]?.who]||season();
 if(id("intro")?.classList.contains("active"))return "title";
 return season();
}
function cue(){
 const base=baseCue(),e=ev();
 if(e!==lastEvent||base!==lastBase){lastEvent=e;lastBase=base;sticky=null}
 if(base==="title"||base==="festival"||base==="christmas"||!e)return base;
 if(id("story")?.classList.contains("active")){
  if(id("scheduleResult")?.hidden===false)return season();
  const line=typeof visibleStoryLine!=="undefined"?visibleStoryLine:null;
  const mark=line?.dataset?.bgm;
  if(mark&&special.has(mark)&&(sticky!=="intimate"||mark==="intimate"))sticky=mark;
 }
 return sticky||base;
}
function unlock(k){if(!tracks[k]||unlocked.has(k))return;unlocked.add(k);put(unlocksKey,[...unlocked]);if(dialog.open)refreshList()}
function refreshList(){
 const before=list.value;list.replaceChildren();
 for(const k of order){const o=el("option",unlocked.has(k)?tracks[k]:"🔒 미해금 곡");o.value=k;o.disabled=!unlocked.has(k);list.append(o)}
 list.value=unlocked.has(before)?before:unlocked.has(desired)?desired:"title";
 count.textContent=[...unlocked].filter(k=>tracks[k]).length+" / 23곡 해금";
}
function status(msg){
 header.textContent=muted?"♪ 음악 끔":"♪ 음악";
 info.textContent=msg||(!ready?(checking?"음원 목록 확인 중…":"음원 파일 등록이 필요해요."):muted?"음소거 중":blocked?"재생하려면 음악 재생 버튼을 눌러 주세요.":active&&!active.audio.paused?"재생 중 · "+tracks[active.key]:"재생 대기 · "+tracks[preview||desired]);
}
function gain(c){try{c.audio.volume=Math.max(0,Math.min(1,c.g*volume));c.audio.muted=muted}catch{}}
function cancel(c){if(c.timer){clearInterval(c.timer);c.timer=null}}
function dispose(c){cancel(c);c.audio.pause();c.audio.removeAttribute("src");c.audio.load();channels.delete(c);if(active===c)active=null}
function fade(c,to,done){
 cancel(c);const from=c.g,t0=performance.now();
 c.timer=setInterval(()=>{if(!channels.has(c)){cancel(c);return}const t=Math.min(1,(performance.now()-t0)/650);c.g=from+(to-from)*t;gain(c);if(t===1){cancel(c);done?.()}},35);
}
function play(c){
 if(c.pending||!c.audio.paused||muted||!gesture)return;
 c.pending=true;gain(c);
 let result;try{result=c.audio.play()}catch(e){result=Promise.reject(e)}
 Promise.resolve(result).then(()=>{c.pending=false;if(!channels.has(c))return;if(active!==c){dispose(c);return}if(muted){c.audio.pause();return}blocked=false;failed=null;fade(c,1);for(const old of [...channels])if(old!==c)fade(old,0,()=>dispose(old));status()}).catch(e=>{c.pending=false;if(!channels.has(c))return;if(active!==c){dispose(c);return}if(e?.name==="NotAllowedError"){blocked=true;status();return}failed=c.key;dispose(c);const old=[...channels].find(x=>!x.audio.paused);if(old){active=old;fade(old,1)}status("음원 재생 실패 · 다시 시도해 주세요.")});
}
function select(k){
 if(!ready||!gesture||muted||blocked||failed===k||!tracks[k])return;
 if(active?.key===k){play(active);return}
 for(const c of [...channels])if(c.audio.paused)dispose(c);
 const a=new Audio(new URL(k+".mp3",root).href);a.preload="none";a.loop=true;
 const c={audio:a,key:k,g:0,timer:null,pending:false};channels.add(c);active=c;
 a.addEventListener("error",()=>{if(!channels.has(c))return;failed=c.key;dispose(c);const old=[...channels].find(x=>!x.audio.paused);if(old){active=old;fade(old,1)}status("음원 파일을 읽지 못했어요.")});
 play(c);
}
function sync(){
 scheduled=false;desired=cue();unlock(desired);
 for(const [p,k] of Object.entries(character))if(game()?.sim?.met?.[p])unlock(k);
 if(!preview)select(desired);
 if(dialog.open)status();
}
function soon(){if(!scheduled){scheduled=true;requestAnimationFrame(sync)}}
function start(){gesture=true;blocked=false;failed=null;if(muted)mute(false);if(!ready){check();return}select(preview||desired);status()}
function mute(value){
 muted=value;put(prefKey,{volume,muted});toggle.textContent=muted?"음악 켜기":"음악 끄기";
 if(muted){for(const c of [...channels]){if(c!==active)dispose(c);else{cancel(c);c.audio.muted=true;c.audio.pause()}}}
 else{gesture=true;blocked=false;failed=null;for(const c of channels)gain(c);select(preview||desired)}
 status();
}
const header=el("button",muted?"♪ 음악 끔":"♪ 음악","secondary");header.type="button";header.setAttribute("aria-haspopup","dialog");
const dialog=el("dialog");dialog.id="yeonhwaBgmDialog";dialog.setAttribute("aria-labelledby","yeonhwaBgmHeading");dialog.style.cssText="max-height:85vh;overflow:auto;width:min(92vw,480px);box-sizing:border-box;border:1px solid #d8dfd5;border-radius:16px";
const heading=el("h2","음악 · OST 감상실");heading.id="yeonhwaBgmHeading";
const info=el("p","","muted-note");info.setAttribute("role","status");
const label=el("label","BGM 음량");label.htmlFor="yeonhwaBgmVolume";
const range=el("input");range.type="range";range.id="yeonhwaBgmVolume";range.min="0";range.max="100";range.value=String(Math.round(volume*100));range.style.width="100%";
const percent=el("small",range.value+"%","muted-note");
function button(t){const b=el("button",t,"secondary");b.type="button";return b}
const toggle=button(muted?"음악 켜기":"음악 끄기"),startBtn=button("게임 음악 재생"),count=el("p","","muted-note"),list=el("select");list.setAttribute("aria-label","해금한 OST");
const previewBtn=button("선택곡 감상"),back=button("게임 음악으로 돌아가기"),close=button("닫기");
dialog.append(heading,info,label,range,percent,toggle,startBtn,el("hr"),el("h3","OST 감상실"),el("p","만난 캐릭터와 경험한 장면의 음악이 해금됩니다.","muted-note"),count,list,previewBtn,back,close);
document.body.append(dialog);(id("helpOpen")?.parentElement||document.querySelector("header"))?.append(header);
function open(){refreshList();status();if(!dialog.open)dialog.showModal();if(!ready)check()}
header.onclick=open;const albumBtn=button("♪ OST 감상실");albumBtn.onclick=open;id("albumCount")?.before(albumBtn);
range.oninput=()=>{volume=Number(range.value)/100;percent.textContent=range.value+"%";for(const c of channels)gain(c);put(prefKey,{volume,muted})};
toggle.onclick=()=>mute(!muted);startBtn.onclick=()=>{preview=null;start()};
previewBtn.onclick=()=>{if(unlocked.has(list.value)){preview=list.value;start()}};
back.onclick=()=>{preview=null;start()};close.onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{preview=null;soon()});
function wrap(fn,pick,after){return function(...args){const prior=scope,k=pick(...args);if(k)scope=k;try{const r=fn.apply(this,args);after?.(...args);return r}finally{scope=prior;soon()}}}
function tail(k,n=2){const lines=[...(id("log")?.children||[])].filter(x=>x.dataset.voice!=="system");for(const line of lines.slice(-n))line.dataset.bgm=k}
function install(){
 if(hooked)return;hooked=true;
 const oldAdd=add;
 add=function(...args){const line=oldAdd.apply(this,args),base=baseCue();if(line?.dataset)line.dataset.bgm=(base==="festival"||base==="christmas")?base:scope||base;return line};
 renderDateSpark=wrap(renderDateSpark,()=>"romance");
 renderSensoryRomance=wrap(renderSensoryRomance,()=>"romance");
 renderIntimateEvening=wrap(renderIntimateEvening,(_e,_p,beat)=>beat?.kiss||beat?.ending==="stay"?"intimate":null);
 renderPlayfulCouple=wrap(renderPlayfulCouple,()=>"comedy");
 renderNewConfession=wrap(renderNewConfession,()=>"romance",e=>{if(e.offerState?.stage==="done"&&e.offerState.kind==="declined")tail("sad")});
 renderEverydayArgument=wrap(renderEverydayArgument,()=>"conflict",e=>{if(e.everydayArgument?.outcome==="repaired")tail("reconcile",3)});
 renderCoupleIssue=wrap(renderCoupleIssue,()=>"conflict",e=>{if(e.issueSnapshot?.status==="ready"&&e.issueAnswer?.label==="다시 이야기해 줘서 고마워요. 함께 맞춰 가요.")tail("reconcile")});
 const oldPlayback=renderStoryPlayback;renderStoryPlayback=function(...args){const r=oldPlayback.apply(this,args);soon();return r};
 const oldSwitch=switchTab;switchTab=function(...args){const r=oldSwitch.apply(this,args);soon();return r};
 const oldFinish=finishEvent;finishEvent=function(...args){const r=oldFinish.apply(this,args);soon();return r};
 const obs=new MutationObserver(soon);
 for(const k of ["currentLine","progress"])if(id(k))obs.observe(id(k),{childList:true,subtree:true,characterData:true});
 if(id("scheduleResult"))obs.observe(id("scheduleResult"),{attributes:true,attributeFilter:["hidden"]});
 for(const n of document.querySelectorAll("#setup,#game,.panel"))obs.observe(n,{attributes:true,attributeFilter:["class"]});
 function userGesture(){if(gesture&&!blocked)return;gesture=true;blocked=false;failed=null;desired=cue();select(preview||desired);soon()}
 document.addEventListener("pointerdown",userGesture,{capture:true,passive:true});
 document.addEventListener("keydown",userGesture,true);
 document.addEventListener("click",()=>{if(!gesture)userGesture();soon()},true);
}
async function check(){
 if(checking||ready)return;checking=true;status();
 try{const r=await fetch(new URL("tracks.json",root),{cache:"no-cache"});if(!r.ok)throw Error("missing");const rows=await r.json();if(!Array.isArray(rows)||!Object.keys(tracks).every(k=>rows.some(t=>t.id===k&&t.file===k+".mp3")))throw Error("incomplete");install();ready=true;soon()}catch{}finally{checking=false;status()}
}
window.YeonhwaBGM={get current(){return active?.key||null},get desired(){return desired},get ready(){return ready}};
check();
})({"title":"연화동에 어서오세요","christmas":"메리, 우리의 크리스마스","festival":"소란스러운 낭만","reconcile":"그래도 너와","comedy":"잠깐만요!","sad":"아직 여기","conflict":"우리는 왜","intimate":"우리만 아는 시간","romance":"사랑하게 될 거야","winter":"하얀 고요","autumn":"낙엽 책갈피","summer":"푸름은 여전히","spring":"꽃이 피는 골목","jaehee":"마음은 반칙이야","jian":"나만의 템포","serin":"Gentle Pulse","yuri":"In Your Palette","jihan":"Exclusive","taeo":"Off Duty","siwoo":"8-bit Heart","ijun":"허용된 접근","hana":"나의 몫, 나의 바다","doyun":"내가 고른 향"},{"서이준":"ijun","강도윤":"doyun","한시우":"siwoo","정태오":"taeo","백지한":"jihan","임하나":"hana","차유리":"yuri","오세린":"serin","유지안":"jian","공재희":"jaehee"},function chooseEvent(ev,season,character,tracks){
 if(!ev)return season;
 if(ev.christmasEvent)return "christmas";
 if(ev.festival)return "festival";
 if(ev.bgmCue&&Object.hasOwn(tracks,ev.bgmCue))return ev.bgmCue;
 if(ev.breakup||ev.npcBreakup||ev.exMemory||ev.exBelonging||ev.exAfter||ev.exTalk||ev.aftermath)return "sad";
 if(ev.everydayArgument||ev.coupleIssue||ev.betrayalAnswer||ev.triangle?.level>=2||["hurtMeet","jealousMeet"].includes(ev.flirtScene))return "conflict";
 if(ev.conflictStage)return ["start","awkward","reflect"].includes(ev.conflictStage)?"conflict":"reconcile";
 if(ev.newConfession||ev.friendCrush||ev.flirtScene==="almost")return "romance";
 if(ev.tripScene)return season;
 return character[ev.person]||season;
});
