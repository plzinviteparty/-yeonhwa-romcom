
;(function residentProfileBook(){
"use strict";
const order=['서이준','강도윤','한시우','정태오','백지한','임하나','차유리','오세린','유지안','공재희'];
let selected=0;
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function button(text,id){const b=node('button','secondary',text);b.type='button';if(id)b.id=id;return b}
const openButton=button('주민 도감','residentBookOpen');
openButton.setAttribute('aria-haspopup','dialog');
const controls=document.querySelector('.header-controls');
if(!controls||document.getElementById('residentBookOpen'))return;
controls.append(openButton);
const style=node('style');
style.textContent=`
#residentBookDialog{width:min(92vw,660px);max-height:90vh;max-height:90dvh;box-sizing:border-box;overflow:auto;padding:20px;border:1px solid #d7ded7;border-radius:18px;background:#faf9f5;color:#30463b}
#residentBookDialog .rb-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}
#residentBookDialog .rb-heading h2{margin:0}
#residentBookDialog .rb-heading button{width:auto;margin:0}
#residentBookDialog .rb-card{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:16px;align-items:center;background:#edf1eb;border:1px solid #d7ded7;border-radius:14px;padding:12px}
#residentBookDialog .rb-portrait{margin:0;min-width:0;height:clamp(220px,46vh,420px);position:relative;overflow:hidden;border-radius:10px;background:linear-gradient(150deg,#e0e9df,#f8f5eb)}
#residentBookDialog .rb-portrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--face-x,50%) top;transform:scale(var(--zoom,1.35));transform-origin:var(--face-x,50%) top}
#residentBookDialog .rb-portrait img[data-standing="siwoo"]{--zoom:1.55}
#residentBookDialog .rb-portrait img[data-standing="taeo"]{--zoom:1.6}
#residentBookDialog .rb-portrait img[data-standing="hana"]{--face-x:65%;--zoom:1.18}
#residentBookDialog .rb-portrait img[data-standing="doyun"],
#residentBookDialog .rb-portrait img[data-standing="serin"]{--face-x:40%}
#residentBookDialog .rb-portrait:not(.locked){aspect-ratio:3/5;width:100%;max-width:252px;height:auto;justify-self:center}
#residentBookDialog .rb-portrait:not(.locked) img{transform:none;object-position:center}
#residentBookDialog .rb-portrait.locked img{filter: brightness(0) saturate(0);}
#residentBookDialog .rb-name{font-size:clamp(21px,4vw,30px);margin:0 0 10px;overflow-wrap:anywhere}
#residentBookDialog .rb-data{margin:0}
#residentBookDialog .rb-row{display:grid;grid-template-columns:3em minmax(0,1fr);gap:8px;padding:9px 0;border-bottom:1px solid #d7ded7;font-size:14px}
#residentBookDialog dt{color:#657569}#residentBookDialog dd{margin:0;font-weight:600;overflow-wrap:anywhere}
#residentBookDialog .rb-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;margin:12px 0 6px}
#residentBookDialog .rb-nav button{margin:0;width:100%}
#residentBookDialog .rb-index{display:flex;justify-content:center;gap:5px;flex-wrap:wrap}
#residentBookDialog .rb-index button{min-width:32px;width:auto;min-height:32px;padding:5px;margin:0;font-size:12px}
#residentBookDialog .rb-index button[aria-current="true"]{background:#345843;color:white}
#residentBookDialog .rb-index button[data-locked="true"]:not([aria-current="true"]){opacity:.65}
#residentBookDialog .rb-status{margin:8px 0 12px;color:#657569;font-size:13px}
@media(max-width:460px){#residentBookDialog{padding:13px}#residentBookDialog .rb-card{gap:9px;padding:8px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#residentBookDialog .rb-portrait{height:clamp(190px,36vh,300px)}#residentBookDialog .rb-row{font-size:12px;gap:5px;grid-template-columns:2.6em minmax(0,1fr)}}
`;
document.head.append(style);
const dialog=node('dialog');dialog.id='residentBookDialog';dialog.setAttribute('aria-labelledby','residentBookTitle');
const heading=node('div','rb-heading'),title=node('h2','','주민 도감');title.id='residentBookTitle';
const close=button('닫기','residentBookClose');heading.append(title,close);
const count=node('p','rb-status');count.id='residentBookCount';count.setAttribute('aria-live','polite');
const card=node('div','rb-card'),portrait=node('figure','rb-portrait'),img=node('img');img.id='residentBookPortrait';img.decoding='async';portrait.append(img);
const details=node('div'),name=node('h3','rb-name');name.id='residentBookName';const data=node('dl','rb-data');data.id='residentBookData';details.append(name,data);card.append(portrait,details);
const nav=node('div','rb-nav'),prev=button('‹ 이전','residentBookPrev'),next=button('다음 ›','residentBookNext'),position=node('span');position.id='residentBookPosition';position.setAttribute('aria-live','polite');nav.append(prev,position,next);
const index=node('div','rb-index');index.id='residentBookIndex';
const hint=node('p','rb-status','주민을 처음 만나면 프로필이 해금돼요.');dialog.append(heading,count,card,nav,index,hint);document.body.append(dialog);
function known(p){return !!state?.sim?.met?.[p]}
function render(){
 const p=order[selected],unlocked=known(p),x=npcProfiles[p];
 name.textContent=unlocked?p:'???';
 portrait.classList.toggle('locked',!unlocked);
 img.alt=unlocked?p+' 반신 스탠딩':'미해금 주민 실루엣';
 const file=standingPortraitFiles[p];
 img.dataset.standing=file;
 const src=unlocked?'assets/resident-cards/'+file+'.webp':storyPortraitSource(file);
 if(img.getAttribute('src')!==src)img.src=src;
 data.replaceChildren();
 const rows=[['나이',x.age+'세'],['키',x.height+' cm'],['직업',x.job],['MBTI',x.mbti],['생일',birthdayLabel(npcBirthdays[p])]];
 for(const [label,value] of rows){const row=node('div','rb-row');row.append(node('dt','',label),node('dd','',unlocked?value:'??'));data.append(row)}
 count.textContent='해금 '+order.filter(known).length+' / '+order.length+'명';
 position.textContent=(selected+1)+' / '+order.length;
 index.replaceChildren();
 order.forEach((who,i)=>{const b=button(String(i+1));b.dataset.locked=String(!known(who));b.setAttribute('aria-label',known(who)?who+' 프로필':(i+1)+'번 미해금 주민');if(i===selected)b.setAttribute('aria-current','true');b.onclick=()=>{selected=i;render();index.children[i].focus()};index.append(b)});
}
function move(delta){selected=(selected+delta+order.length)%order.length;render()}
openButton.onclick=()=>{render();if(!dialog.open)dialog.showModal()};
close.onclick=()=>dialog.close();
prev.onclick=()=>move(-1);next.onclick=()=>move(1);
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
dialog.addEventListener('close',()=>openButton.focus());
})();
