// These optional conversations never hold the incoming queue open.
function socialContactRoute(p,day){
 const past=aftermathRecord(p),ex=exRecord(p);
 if(vIsDating(p)||!socialRecord(p).contact||everydayIssue(p)||crushRecord(p).status==='cooling')return null;
 if(ex?.after?.reply==='no'||ex?.after?.decision==='stop')return null;
 if(past&&past.status!=='friend'){
  if(p==='서이준'&&ex&&past.status==='ready'&&day>=past.readyDay+3&&!past.history?.length)return 'ex';
  return null;
 }
 if(past?.status==='friend'&&day-past.friendDay<4)return null;
 if(ex&&past?.status==='friend'&&friendContactCopy.ex[p])return 'ex';
 return friendAvailable(p)&&(socialRecord(p).friendship>=2||closeFriend(p))?'friend':null;
}
function optionalContactDay(day,d){
 if(Object.values(d.threads).some(t=>t.some(m=>m.socialContact&&m.day===day)))return null;
 for(let i=0;i<people.length;i++){
  const p=people[(day+i)%people.length],t=d.threads[p]||[];
  if(day-(d.last[p]||0)<8||t.some(m=>!m.reply&&!m.friendMessage))continue;
  const route=socialContactRoute(p,day);
  if(!route)continue;
  const exDay=exRecord(p)?.day;
  const seen=kind=>t.some(m=>m.socialContact===kind&&(kind==='friend'||m.exDay===exDay));
  const kind=route==='ex'&&!seen('ex')?'ex':'friend';
  if(seen(kind)||kind==='friend'&&!friendAvailable(p))continue;
  const invite=(p==='한시우'&&kind==='friend')||(p==='강도윤'&&kind==='ex');
  if(invite&&!friendDates(p).length)continue;
  const m={day,socialContact:kind,exDay,invite,reply:1,unreadNote:true,
   lines:friendContactCopy[kind][p][speechRegisterIndex(p,'npc',day)]};
  (d.threads[p]||=[]).push(m);
  d.last[p]=day;friendshipRecord(p).lastMessage=day;
  return p;
 }
 return null;
}
function contactAnswerText(p,variants,side,day){
 const line=variants[speechRegisterIndex(p,side,day)];
 if(!line.includes('{'))return line;
 const term=agreedAddress(p,'player',day)||p.slice(1)+' 씨';
 const final=term.charCodeAt(term.length-1)-0xac00;
 return line.replace('{은}',term+(final>=0&&final<11172&&final%28?'은':'는')).replace('{호칭}',term);
}
function renderSocialContact(p,m,group,bubble){
 for(const line of m.lines)bubble(p,line,false,true);
 if(m.answer){
  bubble(state.name,m.answer,true,true);
  if(m.response)bubble(p,m.response,false,true);
  return;
 }
 const v=initSim();
 if(v.finished||v.day-m.day>7||vIsDating(p))return;
 const route=socialContactRoute(p,v.day);
 if(!route||m.socialContact==='ex'&&(route!=='ex'||m.exDay!==exRecord(p)?.day))return;
 const finish=()=>{save();renderPhone();phoneBadge();renderSim();syncSchedule()};
 function option(line,action){
  const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=line;
  b.onclick=()=>{if(!m.answer&&action()!==false){m.answer=line;finish()}};
  group.append(b);return b;
 }
 if(m.invite){
  if(!friendDates(p).length)return;
  const picker=bookingPicker(group,v.day+1,Math.min(lastOutingDay(v),v.day+14),day=>friendBookingSlots(p,day),()=>{});
  const label=contactAnswerText(p,friendContactCopy.choices[p][0],'player',v.day);
  option(label,()=>{
   const day=picker.day(),slot=picker.slot();
   if(!bookFriend(p,day,slot,false)){renderPhone();return false}
   m.response=calendarDate(day).label+' '+dayLabels[slot]+' · '+friendshipVoices[p][0]+'\n'+friendBookingReplies[p][speechRegisterIndex(p,'npc',v.day)];
  });
  option(phoneChoiceText(p,{day:v.day},'이번에는 어려워요.'),()=>{});
 }else if(m.socialContact==='ex'){
  for(const [choice,response] of friendContactCopy.choices[p]){
   option(contactAnswerText(p,choice,'player',v.day),()=>{m.response=contactAnswerText(p,response,'npc',v.day)});
  }
 }
}
