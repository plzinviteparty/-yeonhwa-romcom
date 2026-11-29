
;(function player(tracks,character,chooseEvent){
"use strict";
if(window.YeonhwaBGM)return;
const root=new URL("assets/bgm/",document.baseURI),prefKey="yeonhwa_bgm_settings_v1",unlocksKey="yeonhwa_bgm_unlocked_v1";
const seasonal=["spring","summer","autumn","winter"],special=new Set(["conflict","sad","reconcile","comedy","romance","intimate"]);
const order=["title",...seasonal,...Object.values(character)];
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const prefs=get(prefKey,{})||{};let volume=Number.isFinite(prefs.volume)?Math.max(0,Math.min(1,prefs.volume)):.42,muted=prefs.muted===true;
const known=get(unlocksKey,[]),unlocked=new Set(["title",...(Array.isArray(known)?known:[])]);
let ready=false,checking=false,gesture=false,blocked=false,failed=null,active=null,preview=null,desired="title";
let scope=null,lastEvent=null,lastBase=null,sticky=null,scheduled=false,hooked=false,initError=null;
const id=k=>document.getElementById(k);
const audio=new Audio();audio.preload="none";audio.loop=true;
let gainValue=1,fadeTimer=null,transition=null,epoch=0,attempt=null;
function el(tag,txt,klass){const n=document.createElement(tag);if(txt)n.textContent=txt;if(klass)n.className=klass;return n}
// This module is built inside the game closure, not in global scope.
const game=()=>state;
const ev=()=>game()?.sim?.activeEvent||null;
function season(){const d=game()?.sim?.day||1;return seasonal[d<=92?0:d<=184?1:d<=275?2:3]}
function baseCue(){
 if(!game()||id("game")?.classList.contains("hide"))return "title";
 const e=ev(),p=e?.person,story=e?.personalStory;
 if(story&&p&&character[p]&&story.step>=0&&story.step===personalStoryData[p]?.length-1)return character[p];
 return season();
}
function cue(){return baseCue()}
function unlock(k){if(!tracks[k]||unlocked.has(k))return;unlocked.add(k);put(unlocksKey,[...unlocked]);if(dialog.open)refreshList()}
function refreshList(){
 const before=list.value;list.replaceChildren();
 for(const k of order){const o=el("option",unlocked.has(k)?tracks[k]:"🔒 미해금 곡");o.value=k;o.disabled=!unlocked.has(k);list.append(o)}
 list.value=order.includes(before)&&unlocked.has(before)?before:unlocked.has(desired)?desired:"title";
 count.textContent=order.filter(k=>unlocked.has(k)).length+" / "+order.length+"곡 해금";
}
function status(msg){
 header.textContent=muted?"♪ 음악 끔":"♪ 음악";
 header.title=active&&!audio.paused?"재생 중 · "+tracks[active.key]:"선택곡 · "+tracks[preview||desired];
 info.textContent=msg||(!ready?(checking?"음원 목록 확인 중…":initError?"음악 초기화 실패 · "+initError:"음원 파일 등록이 필요해요."):muted?"음소거 중":blocked?"재생 대기 · "+tracks[preview||desired]+" · 음악 재생 버튼을 눌러 주세요.":failed===(preview||desired)?"음원 재생 실패 · 다시 시도해 주세요.":transition?"전환 중 · "+tracks[transition]:active&&!audio.paused?"재생 중 · "+tracks[active.key]:"재생 대기 · "+tracks[preview||desired]);
}
// Reuse a single media element so a failed transition cannot leave old music playing.
function gain(){try{audio.volume=Math.max(0,Math.min(1,volume*gainValue));audio.muted=muted}catch{}}
function cancelFade(){if(fadeTimer!==null){clearInterval(fadeTimer);fadeTimer=null}}
function fade(to,ms,done){
 cancelFade();const from=gainValue,t0=performance.now();
 if(Math.abs(from-to)<.001){gainValue=to;gain();done?.();return}
 fadeTimer=setInterval(()=>{const t=Math.min(1,(performance.now()-t0)/ms);gainValue=from+(to-from)*t;gain();if(t>=1){cancelFade();done?.()}},25);
}
function fail(e,key,version){
 if(version!==epoch||active?.key!==key)return;
 attempt=null;audio.pause();cancelFade();gainValue=1;gain();
 if(e?.name==="NotAllowedError"){blocked=true;failed=null}else{blocked=false;failed=key}
 status();
}
function playCurrent(){
 if(!ready||!gesture||muted||blocked||!active||failed===active.key||attempt===epoch||!audio.paused)return;
 const version=epoch,key=active.key;
 attempt=version;gain();
 let result;try{result=audio.play()}catch(e){result=Promise.reject(e)}
 Promise.resolve(result).then(()=>{
  if(version!==epoch)return;attempt=null;
  if(muted){audio.pause();return}
  blocked=false;failed=null;
  if(!transition)fade(1,350);status();
 }).catch(e=>fail(e,key,version));
}
function switchTo(key){
 transition=null;cancelFade();epoch++;attempt=null;
 audio.pause();active={key,audio};failed=null;
 gainValue=0;gain();
 audio.src=new URL(key+".mp3",root).href;
 audio.load();
 if(!muted&&!blocked)playCurrent();
 status();
}
function select(k,immediate=false){
 if(!ready||!tracks[k]||muted||!gesture)return;
 if(transition===k&&!immediate)return;
 if(transition){transition=null;cancelFade()}
 if(active?.key===k){
  if(!audio.paused&&!blocked&&gainValue<.999&&!fadeTimer)fade(1,180);
  else if(!blocked)playCurrent();
  return;
 }
 if(!immediate&&!audio.paused&&!blocked){
  transition=k;fade(0,160,()=>{if(transition===k)switchTo(k)});status();return;
 }
 switchTo(k);
}
audio.addEventListener("error",()=>{if(audio.error&&active)fail(audio.error,active.key,epoch)});
function sync(){
 scheduled=false;desired=cue();unlock(desired);

 if(!preview)select(desired);
 if(dialog.open)status();
}
function soon(){if(!scheduled){scheduled=true;requestAnimationFrame(sync)}}
function start(){gesture=true;blocked=false;failed=null;desired=cue();if(muted)mute(false);if(!ready){check();return}if(audio.error&&active?.key===(preview||desired)){switchTo(active.key)}else select(preview||desired,true);status()}
function mute(value){
 muted=value;put(prefKey,{volume,muted});toggle.textContent=muted?"음악 켜기":"음악 끄기";
 transition=null;cancelFade();epoch++;attempt=null;gain();
 if(muted){audio.pause()}
 else{gesture=true;blocked=false;failed=null;desired=cue();if(audio.error&&active?.key===(preview||desired))switchTo(active.key);else select(preview||desired,true)}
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
dialog.append(heading,info,label,range,percent,toggle,startBtn,el("hr"),el("h3","OST 감상실"),el("p","계절 음악과 개인서사 최종장의 테마곡이 해금됩니다.","muted-note"),count,list,previewBtn,back,close);
document.body.append(dialog);(id("helpOpen")?.parentElement||document.querySelector("header"))?.append(header);
function open(){refreshList();status();if(!dialog.open)dialog.showModal();if(!ready)check()}
header.onclick=open;const albumBtn=button("♪ OST 감상실");albumBtn.onclick=open;id("albumCount")?.before(albumBtn);
range.oninput=()=>{volume=Number(range.value)/100;percent.textContent=range.value+"%";gain();put(prefKey,{volume,muted})};
toggle.onclick=()=>mute(!muted);startBtn.onclick=()=>{preview=null;start()};
previewBtn.onclick=()=>{if(order.includes(list.value)&&unlocked.has(list.value)){preview=list.value;start()}};
back.onclick=()=>{preview=null;start()};close.onclick=()=>dialog.close();
dialog.addEventListener("close",()=>{preview=null;soon()});
function wrap(fn,pick,after){return function(...args){const prior=scope,k=pick(...args);if(k)scope=k;try{const r=fn.apply(this,args);after?.(...args);return r}finally{scope=prior;soon()}}}
function tail(k,n=2){const lines=[...(id("log")?.children||[])].filter(x=>x.dataset.voice!=="system");for(const line of lines.slice(-n))line.dataset.bgm=k}
function install(){
 if(hooked)return;
 const oldChoice=renderChoiceEvent;renderChoiceEvent=function(...args){const r=oldChoice.apply(this,args);soon();return r};
 const oldScene=scene;scene=function(...args){const r=oldScene.apply(this,args);soon();return r};
 const oldPlayback=renderStoryPlayback;renderStoryPlayback=function(...args){const r=oldPlayback.apply(this,args);soon();return r};
 const oldSwitch=switchTab;switchTab=function(...args){const r=oldSwitch.apply(this,args);soon();return r};
 const oldFinish=finishEvent;finishEvent=function(...args){const r=oldFinish.apply(this,args);soon();return r};
 const obs=new MutationObserver(soon);
 for(const k of ["currentLine","progress"])if(id(k))obs.observe(id(k),{childList:true,subtree:true,characterData:true});
 if(id("scheduleResult"))obs.observe(id("scheduleResult"),{attributes:true,attributeFilter:["hidden"]});
 for(const n of document.querySelectorAll("#setup,#game,.panel"))obs.observe(n,{attributes:true,attributeFilter:["class"]});
 function userGesture(){
  const retry=!gesture||blocked||failed===(preview||desired);
  gesture=true;blocked=false;desired=cue();
  if(retry){failed=null;if(audio.error&&active?.key===(preview||desired))switchTo(active.key);else select(preview||desired,true)}
 }
 document.addEventListener("pointerdown",userGesture,{capture:true,passive:true});
 document.addEventListener("keydown",userGesture,true);
 // Bubble after the game click handler has updated state.
 document.addEventListener("click",()=>{userGesture();sync()});
 hooked=true;
}
async function check(){
 if(checking||ready)return;checking=true;initError=null;status();
 try{const r=await fetch(new URL("tracks.json",root),{cache:"no-cache"});if(!r.ok)throw Error("missing");const rows=await r.json();if(!Array.isArray(rows)||!Object.keys(tracks).every(k=>rows.some(t=>t.id===k&&t.file===k+".mp3")))throw Error("incomplete");install();ready=true;soon()}catch(e){initError=String(e?.message||e);console.error("BGM initialization failed",e)}finally{checking=false;status()}
}
window.YeonhwaBGM={get current(){return active?.key||null},get desired(){return desired},get ready(){return ready},get error(){return initError},get build(){return "seasonal-final-story-v1"},get actualFile(){return audio.currentSrc||audio.src||null}};
check();
})({"title":"연화동에 어서오세요","christmas":"메리, 우리의 크리스마스","festival":"소란스러운 낭만","reconcile":"그래도 너와","comedy":"잠깐만요!","sad":"아직 여기","conflict":"우리는 왜","intimate":"우리만 아는 시간","romance":"사랑하게 될 거야","winter":"하얀 고요","autumn":"낙엽 책갈피","summer":"푸름은 여전히","spring":"꽃이 피는 골목","jaehee":"마음은 반칙이야","jian":"나만의 템포","serin":"Gentle Pulse","yuri":"In Your Palette","jihan":"Exclusive","taeo":"Off Duty","siwoo":"8-bit Heart","ijun":"허용된 접근","hana":"나의 몫, 나의 바다","doyun":"내가 고른 향"},{"서이준":"ijun","강도윤":"doyun","한시우":"siwoo","정태오":"taeo","백지한":"jihan","임하나":"hana","차유리":"yuri","오세린":"serin","유지안":"jian","공재희":"jaehee"},function chooseEvent(ev,season,character,tracks){return season;});
