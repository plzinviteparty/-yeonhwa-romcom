'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const OLD='f63e9f3f1f3244ce8ee4913b5371717b1fd5d9a0';
const PRE_CG='c99090b718074b8357efac4b833572ac0bba9940';
const URL='http://localhost:8765/index.html';
const bindings="v:()=>initSim(),root:()=>state,save,KEY,ALBUMKEY,professionRecord,beginDating,memoryFor,remember,albumUnlock,albumData,socialRecord,renderSim,switchTab,personalStoryData,flirtRecord,coupleIssueRecord,confessionGate,lovers,romanceNetwork,pairState,pairKey,bothConsented,dateBook,advanceDay,healthRecord,multiState,render:renderChoiceEvent,yearArchiveLoad";
const legacyBindings="v:()=>initSim(),root:()=>state,save,KEY,ALBUMKEY,professionRecord,beginDating,memoryFor,remember,albumUnlock,albumData,socialRecord,renderSim,switchTab";
function hook(html,name,api){
 const body=html.replace(/\}\)\(\);\s*<\/script>/,()=> 'window.'+name+'={'+api+'};})();</script>');
 assert.notEqual(body,html,'Test hook not installed');
 return body;
}
async function openHook(page,html,name='__release',api=bindings,query='release-test=1'){
 const url=URL+'?'+query;
 await page.route(url,route=>route.fulfill({contentType:'text/html',body:hook(html,name,api)}));
 await page.goto(url);
 await page.waitForFunction(n=>!!window[n],name);
}
async function dismissNotices(page){
 for(let i=0;i<10;i++){
  const festival=page.locator('#festivalNoticeDialog[open]');
  const help=page.locator('#helpDialog[open]');
  if(await festival.count())await festival.getByRole('button',{name:'확인',exact:true}).click();
  else if(await help.count())await help.getByRole('button',{name:'닫기',exact:true}).click();
  else return;
 }
}
async function clickChoice(page,label){
 const target=typeof label==='number'?page.locator('#suggest button').nth(label):page.locator('#suggest').getByText(label,{exact:true});
 for(let i=0;i<450;i++){
  await dismissNotices(page);
  if(await target.count()&&await target.first().isVisible()&&await target.first().isEnabled()){
   await target.first().click({timeout:4000});return;
  }
  const advance=page.locator('#storyAdvance');
  if(await advance.isVisible()&&await advance.isEnabled())await advance.click({timeout:4000});
  else await page.waitForTimeout(20);
 }
 throw Error('Choice not reachable '+label+' / '+await page.locator('#currentLine').innerText());
}
async function startNew(page,name,api='__release'){
 await page.locator('#name').fill(name);
 await page.locator('#birthday').fill('06-02');
 await page.locator('#job').selectOption('기타');
 await page.locator('#start').click();
 for(let i=0;i<200;i++){
  if(await page.evaluate(api=>window[api].v().day>1,api))break;
  let acted=false;
  for(const selector of ['#introNext','#storyAdvance','#suggest button:visible','#next']){
   const b=page.locator(selector).first();
   if(await b.count()&&await b.isVisible()&&await b.isEnabled()){
    await b.click({timeout:4000});acted=true;break;
   }
  }
  if(!acted)await page.waitForTimeout(20);
 }
 assert(await page.evaluate(api=>window[api].v().day>1,api),'Tutorial did not finish');
 await dismissNotices(page);
}
async function importFile(page,buffer,name='legacy.sav'){
 await dismissNotices(page);
 await page.locator('#transferOpen').click();
 await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('#transferFile').setInputFiles({name,mimeType:'application/octet-stream',buffer})]);
 await page.waitForFunction(()=>!!window.__release);
}
async function savedState(page){
 return page.evaluate(()=>{
  const a=__release,v=a.v(),r=a.professionRecord();
  return {name:a.root().name,day:v.day,money:v.money,energy:v.energy,affection:v.affection['강도윤'],
   dating:v.romance['강도윤'],target:r.target,field:r.startupField,prepared:r.prepared,
   note:a.memoryFor('차유리').facts['story:0'],album:a.albumData()['event:강도윤|story:0'],
   started:v.couple?.['강도윤']?.since,setupHidden:document.querySelector('#setup').classList.contains('hide')};
 });
}
async function legacySave(browser,html){
 const old=execFileSync('git',['show',OLD+':index.html'],{encoding:'utf8',maxBuffer:16*1024*1024});
 const context=await browser.newContext({acceptDownloads:true});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 try{
  await openHook(page,old,'__legacy',legacyBindings,'legacy-test=1');
  await startNew(page,'기존 진행 검증','__legacy');
  const baseline=await page.evaluate(()=>{
   const a=__legacy,v=a.v(),r=a.professionRecord();
   v.day=60;v.running=null;v.activeEvent=null;v.finished=false;a.beginDating('강도윤');
   v.day=71;v.slot=0;v.money=2363000;v.energy=73;v.affection['강도윤']=101;v.met['강도윤']=true;
   delete v.pendingDayStart;v.weekEnd=null;
   r.target='반려동물 관련 사업가';r.prepared=true;r.counts['반려견 돌봄 실습']=35;r.volunteerDays=[30,31,32,33];v.skills.생활력=80;
   a.remember('차유리','story:0','마감과 그림');
   a.albumUnlock('event','강도윤|story:0','강도윤','닫힌 문 뒤',[['강도윤','네. 매장은 잘 운영하고 있어요. 걱정하실 필요 없습니다.']],60);
   a.renderSim();a.switchTab('life');a.save();
   return {name:a.root().name,day:v.day,money:v.money,energy:v.energy,affection:v.affection['강도윤'],dating:v.romance['강도윤'],started:v.couple['강도윤'].since,note:a.memoryFor('차유리').facts['story:0'],album:a.albumData()['event:강도윤|story:0']};
  });
  await dismissNotices(page);
  await page.locator('#transferOpen').click();
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#transferDownload').click()]);
  assert(download.suggestedFilename().endsWith('.sav'),'Old game did not export a SAV');
  const buffer=fs.readFileSync(await download.path()),raw=JSON.parse(buffer.toString('utf8'));
  assert.equal(raw.format,'yeonhwa-save-1');assert.equal(raw.state.sim.day,71);
  assert.equal(raw.state.sim.profession.target,'반려동물 관련 사업가');
  const verify=async p=>{
   const got=await savedState(p);
   for(const [key,value] of Object.entries(baseline))assert.deepEqual(got[key],value,'Legacy field lost: '+key);
   assert.equal(got.target,'창업가');assert.equal(got.field,'반려동물');assert.equal(got.prepared,true);assert(got.setupHidden);
  };
  // Upgrade the same browser's real old-version autosave.
  await openHook(page,html);
  await verify(page);
  // Restore the real old-version SAV into a fresh browser context using the file input.
  const imported=await browser.newContext();
  try{
   const p=await imported.newPage(),newErrors=[];p.on('pageerror',e=>newErrors.push(e.message));p.on('dialog',d=>d.accept());
   await openHook(p,html);
   await importFile(p,buffer);
   await verify(p);
   await p.reload();await p.waitForFunction(()=>!!window.__release);await verify(p);
   // Broken imported dates must not silently roll back money or relationships.
   const bad=JSON.parse(buffer.toString('utf8'));
   bad.state.sim.day=15;bad.state.sim.running=null;bad.state.sim.activeEvent=null;
   bad.state.sim.journal.push({day:71,text:'DAY 70 일정 결과\n휴식'});
   await importFile(p,Buffer.from(JSON.stringify(bad)),'date-recovery.sav');
   const recover=p.getByRole('button',{name:'기록 기준 DAY 71 날짜 복구',exact:true});
   await recover.waitFor({state:'visible'});
   assert.equal(await p.evaluate(()=>__release.v().day),15,'Damaged date was silently rewritten');
   await Promise.all([p.waitForNavigation({waitUntil:'load'}),recover.click()]);
   await p.waitForFunction(()=>!!window.__release);
   await verify(p);
   const backup=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith(__release.KEY+'-date-recovery-backup-')).map(k=>JSON.parse(localStorage.getItem(k)).sim.day));
   assert(backup.includes(15),'Original damaged save backup missing');
   // Restore old file as a manual slot and reject a malformed import without erasing the autosave.
   await dismissNotices(p);await p.locator('#transferOpen').click();
   await p.locator('#slotFile').setInputFiles({name:'legacy-slot.sav',mimeType:'application/octet-stream',buffer});
   await p.locator('#slotStatus').getByText('1/30 슬롯',{exact:true}).waitFor({state:'visible'}).catch(async()=>assert.equal(await p.locator('#slotStatus').innerText(),'1/30 슬롯'));
   const beforeInvalid=await p.evaluate(()=>localStorage.getItem(__release.KEY));
   await p.locator('#transferFile').setInputFiles({name:'invalid.sav',mimeType:'application/octet-stream',buffer:Buffer.from('not valid JSON')});
   await p.waitForFunction(()=>document.querySelector('#transferStatus').textContent.includes('기존 진행은 그대로 유지됩니다'));
   assert.equal(await p.evaluate(()=>localStorage.getItem(__release.KEY)),beforeInvalid,'Invalid SAV replaced autosave');
   await Promise.all([p.waitForNavigation({waitUntil:'load'}),p.locator('#slotList').getByRole('button',{name:'불러오기',exact:true}).click()]);
   await p.waitForFunction(()=>!!window.__release);await verify(p);
   assert.deepEqual(newErrors,[],'Errors restoring SAV');
  }finally{await imported.close()}
  assert.deepEqual(errors,[],'Errors upgrading autosave');
  console.log('RELEASE legacy actual old build SAV, autosave, slot, damaged date backup and recovery passed');
 }finally{await context.close()}
}
async function verifyEnding(page,api='__release',expectedPartners=null){
 const before=await page.evaluate(api=>{
  const a=window[api],v=a.v?a.v():a.get();
  return {day:v.day,active:v.activeEvent?.christmasEvent,code:v.activeEvent?.lifeEnding?.code,player:document.querySelector('#name').value};
 },api);
 assert.equal(before.day,api==='__annual'||before.day>365?457:365);
 assert.equal(before.active,'ending','Ending should still be awaiting its final choice');
 await clickChoice(page,'한 해의 결산 보기');
 await page.locator('#yearFinale.active').waitFor({state:'visible'});
 const recorded=await page.evaluate(api=>{
  const a=window[api],v=a.v?a.v():a.get(),album=a.albumData?a.albumData():a.career.album();
  return {finished:v.finished,active:v.activeEvent,book:v.yearBook,life:album['ending:life:'+v.yearBook.code],career:Object.keys(album).filter(k=>k.startsWith('ending:career:'))};
 },api);
 assert(recorded.finished&&!recorded.active&&recorded.book,'Final ending was not committed');
 assert(recorded.life?.pages?.length&&recorded.career.length,'Actual ending album unlock missing');
 if(expectedPartners)assert.deepEqual(recorded.book.partners.map(p=>p.name).sort(),[...expectedPartners].sort(),'Ending lost current partners');
 await page.locator('#yearFinale').getByRole('button',{name:'엔딩 크레딧',exact:true}).click();
 await page.locator('#yearFinale').getByRole('heading',{name:'엔딩 크레딧',exact:true}).waitFor({state:'visible'});
 const credits=await page.locator('#yearFinale').innerText();
 assert(credits.includes(recorded.book.name)&&credits.includes('끝'),'Credit text missing');
 for(const p of recorded.book.partners)assert(credits.includes(p.name),'Credit partner missing '+p.name);
 await page.reload();await page.waitForFunction(api=>!!window[api],api);
 await page.locator('#yearFinale[data-page="credits"].active').waitFor({state:'visible'});
 await page.locator('#yearAlbumOpen').click();
 await page.locator('#albumEndings').click();
 assert(await page.locator('#albumList .album-card:not(.locked)').count()>0,'Ending album visible unlock missing');
 console.log('RELEASE ending choice, credits, actual ending album and reload passed',recorded.book.partners.map(p=>p.name));
}
async function multiPlay(browser,html){
 const context=await browser.newContext();
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 try{
  await openHook(page,html);await startNew(page,'관계 검증');
  const consentPartners=['한시우','차유리','유지안'];
  async function offer(p,mode){
   const info=await page.evaluate(p=>{
    const a=__release,v=a.v(),r=a.romanceNetwork(),prev=a.lovers();
    // Seed only the ordinary eligibility and calendar prerequisites; all relationship
    // decisions below use the actual confession buttons.
    v.day=Math.max(140,v.day+8);v.running=null;v.activeEvent=null;v.finished=false;v.conflicts={};delete v.pendingDayStart;v.weekEnd=null;
    v.money=5000000;v.energy=100;a.healthRecord().fatigue=0;a.healthRecord().sickDays=0;
    v.met[p]=true;v.affection[p]=110;v.talkCount[p]=15;v.personalEvents[p]=true;v.finalEvents[p]=true;
    const z=a.socialRecord(p);z.contact=true;z.interest=15;z.dateHistory=[{day:v.day-7,venue:'연화천 산책'},{day:v.day-5,venue:'연화천 산책'},{day:v.day-3,venue:'연화천 산책'}];
    v.storyProgress[p]={step:10,day:v.day-4};a.flirtRecord(p).interest=15;
    for(const q of [...prev,p]){const m=a.memoryFor(q);m.feelings.security=30;m.feelings.hurt=0;a.coupleIssueRecord(q).active=null;}
    if(!a.confessionGate()||v.activeEvent?.person!==p)throw Error('Real confession gate did not select '+p+' / '+v.activeEvent?.person);
    return {prev,day:v.day};
   },p);
   await clickChoice(page,info.prev.length?'저도 마음이 있어요. 관계에 대해 이야기하고 싶어요.':'저도 좋아해요. 우리 사귀어요.');
   if(info.prev.length){
    if(mode==='secret')await clickChoice(page,'기존 교제 사실을 숨기고 고백을 받아들인다');
    else{
     await clickChoice(page,'각 연인에게 개별적으로 관계를 설명하고 합의를 구한다');
     for(const q of info.prev)await clickChoice(page,'두 사람에게 서로의 관계를 설명하고 합의를 구한다');
     const answers=await page.evaluate(()=>__release.v().activeEvent.offerState.pairAnswers);
     if(mode==='hold'){
      assert(Object.values(answers).some(x=>!x.old||!x.new),'Exclusive partner accepted all proposals');
      await clickChoice(page,'고백을 보류한다');
     }else{
      assert(Object.values(answers).every(x=>x.old&&x.new&&x.disclosed),'Agreed pair missing consent');
      await clickChoice(page,'확인한 관계 조건으로 교제를 시작한다');
     }
    }
   }
   const outcome=await page.evaluate(({p,prev,mode})=>{
    const a=__release,v=a.v();
    return {kind:v.activeEvent?.offerState?.kind,partners:a.lovers(),
     pairs:prev.map(q=>({q,agreed:a.bothConsented(p,q),pair:a.pairState(p,q)})),
     npcLines:Array.from(document.querySelectorAll('#log .bubble')).filter(el=>el.querySelector('strong')?.textContent===p).map(el=>el.querySelector('.dialogue-text')?.textContent).filter(Boolean)};
   },{p,prev:info.prev,mode});
   assert.equal(outcome.partners.length,info.prev.length+(mode==='hold'?0:1),'Confession changed wrong number of partners');
   for(const q of info.prev)assert(outcome.partners.includes(q),'Previous partner lost '+q);
   if(mode==='secret')for(const x of outcome.pairs){assert.equal(x.pair.mode,'secret');assert(!x.pair.known[p]&&!x.pair.known[x.q]&&!x.agreed);}
   if(mode==='agreed')assert(outcome.pairs.every(x=>x.agreed));
   if(mode==='hold')assert.equal(outcome.kind,'held');
   else assert(outcome.partners.includes(p));
   await clickChoice(page,'일정 계속하기');
   const captured=await page.evaluate(p=>__release.albumData()['event:'+p+'|confession'],p);
   assert(captured?.pages?.some(page=>page.lines.some(([who,line])=>who===p&&outcome.npcLines.includes(line))),'Actual confession album lost NPC dialogue '+p);
   return outcome;
  }
  await offer('한시우','first');await offer('차유리','agreed');await offer('유지안','agreed');
  // Make a real group booking from the phone, then enter the booked schedule slot.
  await page.evaluate(()=>{
   const a=__release,v=a.v();v.running=null;v.activeEvent=null;delete v.pendingDayStart;v.finished=false;v.energy=100;
   for(const p of a.lovers()){a.coupleIssueRecord(p).active=null;a.memoryFor(p).feelings.hurt=0;}
   a.renderSim();a.switchTab('phone');
  });
  await dismissNotices(page);
  await page.locator('#phoneContacts button').filter({hasText:'한시우'}).click();
  const group=page.locator('#multiOutingInvite');
  await group.locator('select').nth(0).selectOption('차유리');
  await group.locator('select').nth(1).selectOption('연화천 산책');
  await group.getByRole('button',{name:'셋이 만나자고 제안하기',exact:true}).click({timeout:5000});
  const booking=await page.evaluate(()=>{
   const a=__release,found=Object.entries(a.dateBook()).find(([,b])=>b.group?.includes('한시우')&&b.group.includes('차유리'));
   if(!found)throw Error('Real group booking was not stored');
   const [day,b]=found,v=a.v();v.day=Number(day);v.slot=b.slot;v.money=5000000;v.energy=100;
   v.activeEvent=null;v.running={plan:['휴식','휴식','휴식','휴식'],slot:b.slot,notes:[],outing:false};a.advanceDay();
   return {day:Number(day),group:b.group,slot:b.slot,venue:v.activeEvent?.venue,actual:v.activeEvent?.groupPartners,spent:5000000-v.money,spark:!!v.activeEvent?.dateSpark};
  });
  assert.equal(booking.venue,'연화천 산책');assert.deepEqual(booking.actual,booking.group);assert.equal(booking.spent,20000);
  if(booking.spark)await clickChoice(page,1);
  await clickChoice(page,2);
  const groupResult=await page.evaluate(()=>{
   const a=__release,ev=a.v().activeEvent,d=a.multiState(...ev.groupPartners);
   return {answer:ev.groupDateAnswer,history:d.history.at(-1),dateCount:d.dates,lines:ev.multiReplies,key:'event:groupDate:'+a.pairKey(...ev.groupPartners)};
  });
  assert(groupResult.answer&&groupResult.dateCount>0&&groupResult.history.choice==='shared','Group activity was not applied');
  await clickChoice(page,'일정 계속하기');
  const savedGroup=await page.evaluate(k=>__release.albumData()[k],groupResult.key);
  assert(savedGroup?.pages?.length,'Actual group album not unlocked');
  for(const p of booking.group)assert(savedGroup.pages.some(page=>page.lines.some(([who,line])=>who===p&&line)),'Group album missing participant '+p);
  await page.evaluate(()=>__release.switchTab('album'));
  await page.locator('#albumEvents').click();await page.locator('#albumFilter').selectOption('all');
  const card=page.locator('#albumList .album-card:not(.locked)').filter({hasText:'함께하는 데이트'}).first();
  await card.click();
  for(const p of booking.group)assert((await page.locator('#albumReplay').innerText()).includes(p),'Album replay missing '+p);
  await page.locator('#albumClose').click();
  await page.reload();await page.waitForFunction(()=>!!window.__release);
  assert(await page.evaluate(k=>!!__release.albumData()[k],groupResult.key),'Group unlock lost after reload');
  await offer('서이준','hold');await offer('서이준','secret');
  for(const p of ['강도윤','정태오','백지한','임하나','오세린','공재희'])await offer(p,'secret');
  const all=await page.evaluate(()=>{
   const a=__release,v=a.v();v.running=null;v.activeEvent=null;delete v.pendingDayStart;
   a.coupleIssueRecord('서이준').active=null;a.coupleIssueRecord('서이준').queue=[];
   a.renderSim();a.switchTab('phone');return a.lovers();
  });
  assert.equal(all.length,10);
  await dismissNotices(page);await page.locator('#phoneContacts button').filter({hasText:'서이준'}).click();
  for(const p of all.filter(p=>p!=='서이준')){
   await page.locator('#phoneThread').getByRole('button',{name:p+'와 교제 중이라는 사실을 서이준에게 알리기',exact:true}).click({timeout:5000});
   assert(await page.evaluate(p=>{const pair=__release.pairState('서이준',p);return pair.known['서이준']===true&&!pair.known[p]&&pair.mode==='secret'},p),'Asymmetric disclosure lost '+p);
  }
  const disclosed=await page.evaluate(()=>{
   const a=__release,r=a.coupleIssueRecord('서이준');
   return {active:r.active?.kind,queued:r.queue.length,partners:a.lovers().length,confirmations:a.romanceNetwork().history.filter(x=>x.kind==='revealed'&&x.knower==='서이준').length};
  });
  assert.deepEqual(disclosed,{active:'betrayal',queued:8,partners:10,confirmations:9});
  await page.reload();await page.waitForFunction(()=>!!window.__release);
  assert.equal(await page.evaluate(()=>__release.lovers().length),10);
  assert.equal(await page.evaluate(()=>__release.coupleIssueRecord('서이준').queue.length),8);
  await page.evaluate(()=>__release.switchTab('phone'));
  await page.locator('#phoneContacts button').filter({hasText:'서이준'}).click();
  await page.locator('#phoneThread').getByRole('button',{name:'연인과 마음에 관해 이야기하기',exact:true}).click();
  await clickChoice(page,'이 관계를 끝내요.');
  const remaining=await page.evaluate(()=>__release.lovers());
  assert.equal(remaining.length,9);assert(!remaining.includes('서이준'));
  await clickChoice(page,'일정 계속하기');
  // Test actual multi-partner ending completion (calendar jumped, not a second annual simulation).
  await page.evaluate(()=>{
   const a=__release,v=a.v();v.day=365;v.slot=3;v.running=null;v.finished=true;
   v.activeEvent={place:'home',description:'한 해의 마지막 이야기',christmasEvent:'ending',day:365};a.render();
  });
  await verifyEnding(page,'__release',remaining);
  assert.deepEqual(errors,[],'N-dating page errors');
  console.log('RELEASE actual confession, consent/refusal, 10 partners, group booking/play/album, 9 one-way disclosures, queue/reload and selective breakup passed');
 }finally{await context.close()}
}
async function endingCgPlay(browser,html){
 const manifest=JSON.parse(fs.readFileSync('data/approved-ending-cg.json','utf8')).assets;
 const names=Object.keys(manifest);
 assert.equal(names.length,10,'All ten approved CGs required');
 for(const [p,a] of Object.entries(manifest)){
  const bytes=fs.readFileSync(a.path);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),a.sha256,'Approved image bytes changed: '+p);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 }
 async function seed(page,partners,api='__release'){
  await page.evaluate(({partners,api})=>{
   const a=window[api],v=a.v();
   v.day=100;v.slot=3;v.running=null;v.activeEvent=null;v.finished=false;v.romance={};
   delete v.yearBook;delete v.pendingDayStart;v.weekEnd=null;
   for(let i=0;i<partners.length;i++){
    const p=partners[i];a.beginDating(p);v.met[p]=true;v.affection[p]=100+i*5;v.talkCount[p]=12;
   }
   v.day=365;v.finished=true;
   v.activeEvent={place:'home',description:'한 해의 마지막 이야기',christmasEvent:'ending',day:365};
   a.render();a.save();
  },{partners,api});
  return page.evaluate(api=>window[api].v().yearBook.partners.map(p=>p.name),api);
 }
 function requestsFor(page){
  const hits=[];
  page.on('request',req=>{const u=new globalThis.URL(req.url());if(u.pathname.includes('/assets/ending_cg/'))hits.push(u.pathname.split('/').at(-1));});
  return hits;
 }
 const expectedFiles=people=>new Set(people.map(p=>manifest[p].path.split('/').at(-1)));
 function noPrematureRequests(hits,people){
  const allowed=expectedFiles(people);
  assert(hits.every(x=>allowed.has(x)),'Unexpected CG request '+JSON.stringify(hits));
 }
 async function checkImage(page,selector,p){
  const asset=manifest[p],img=page.locator(selector);
  await img.waitFor({state:'visible'});
  assert.equal(await img.count(),1,'Only one CG may be rendered');
  await img.evaluate(el=>el.decode());
  const info=await img.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return {src:el.getAttribute('src'),w:el.naturalWidth,h:el.naturalHeight,renderW:r.width,renderH:r.height,x:r.x,right:r.right,viewport:innerWidth,fit:getComputedStyle(el).objectFit};
  });
  assert.equal(info.src,asset.path,'Wrong CG path '+p);
  assert.equal(info.w,asset.width,'Wrong original image width '+p);
  assert.equal(info.h,asset.height,'Wrong original image height '+p);
  assert(info.renderW>0&&info.renderH>0&&Math.abs(info.renderW/info.renderH-info.w/info.h)<0.015,'Distorted CG '+p+' '+JSON.stringify(info));
  assert(info.x>=-1&&info.right<=info.viewport+1,'CG exceeds viewport '+p+' '+JSON.stringify(info));
  assert.equal(info.fit,'contain','CG may not crop');
 }
 async function sequence(page,order,hits,reloadAt=0){
  const shown=[];let reloaded=false,steps=0;
  const finish=page.locator('#suggest').getByText('한 해의 결산 보기',{exact:true});
  while(!(await finish.isVisible())){
   if(++steps>180)throw Error('Ending CG sequence did not reach career/record');
   await dismissNotices(page);
   const current=await page.locator('#currentLine .bubble').getAttribute('data-ending-cg');
   if(current){
    if(shown.at(-1)!==current)shown.push(current);
    assert.deepEqual(shown,order.slice(0,shown.length),'CG order or duplicate');
    await checkImage(page,'#endingCgArt img',current);
    assert.equal(await page.locator('#storyAdvance').innerText(),'계속하기');
    assert.equal(await page.locator('#storyStanding').isVisible(),false,'Standing obscures CG');
    if(reloadAt===shown.length&&!reloaded){
     const line=await page.locator('#currentLine').innerText();
     const savedIndex=await page.evaluate(()=>JSON.parse(localStorage.getItem(__release.KEY)).sim.activeEvent.endingReadIndex);
     assert(Number.isInteger(savedIndex),'CG reading position not saved');
     await page.reload();await page.waitForFunction(()=>!!window.__release);
     await page.waitForFunction(()=>!!document.querySelector('#currentLine .bubble[data-ending-cg]'));
     assert.equal(await page.locator('#currentLine .bubble').getAttribute('data-ending-cg'),current);
     assert.equal(await page.locator('#currentLine').innerText(),line,'Reading position changed on reload');
     await checkImage(page,'#endingCgArt img',current);
     reloaded=true;
    }
   }else{
    assert.equal(await page.locator('#endingCgArt').isVisible(),false,'CG displayed outside partner ending');
    assert.equal(await page.locator('#endingCgArt img').count(),0);
   }
   noPrematureRequests(hits,shown);
   const advance=page.locator('#storyAdvance');
   if(await advance.isVisible())await advance.click({timeout:4000});
   else if(!(await finish.isVisible()))throw Error('No continuation during CG sequence');
  }
  assert.deepEqual(shown,order);
  assert.equal(await page.locator('#endingCgArt').isVisible(),false,'CG did not release career scene');
  if(reloadAt)assert(reloaded,'Reload checkpoint not tested');
  assert((await page.locator('#log').innerText()).includes('직업과 자기계발'),'Career ending disappeared');
  assert.deepEqual(new Set(hits),expectedFiles(order),'All displayed CGs must load');
 }
 async function verifyAlbum(page,partners,hits){
  await page.evaluate(()=>__release.switchTab('album'));
  await page.locator('#albumEndings').click();await page.locator('#albumFilter').selectOption('all');
  const records=await page.evaluate(()=>Object.entries(__release.albumData()).filter(([k])=>k.startsWith('ending:cg:')));
  assert.deepEqual(records.map(([k])=>k.slice('ending:cg:'.length)).sort(),[...partners].sort(),'Only earned CGs may unlock');
  for(const [key,record] of records){
   assert(record.pages.some(page=>page.lines.some(([speaker])=>speaker===record.person)),'CG album lost partner dialogue');
   assert(!JSON.stringify(record).includes('data:image'),'Save contains image payload');
   const card=page.locator('#albumList .album-card:not(.locked)').filter({hasText:record.title});
   assert.equal(await card.count(),1,'Individual CG album card missing '+key);
   await card.click();await checkImage(page,'#albumReplay .ending-cg-figure img',record.person);
   await page.locator('#albumClose').click();
  }
  noPrematureRequests(hits,partners);
 }
 // Ten individual endings plus one solo ending. Use both phone orientations.
 for(const [index,partners] of [...names.map(p=>[p]),[]].entries()){
  const viewport=index%2===0?{width:390,height:844}:{width:812,height:375};
  const context=await browser.newContext({viewport});
  const page=await context.newPage(),errors=[],hits=requestsFor(page);
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  try{
   await openHook(page,html);await startNew(page,'CG 검증');
   assert.equal(hits.length,0,'CG eagerly loaded before an ending');
   const order=await seed(page,partners);
   assert.deepEqual(order,partners);
   assert.equal(await page.evaluate(()=>Object.keys(__release.albumData()).filter(k=>k.startsWith('ending:cg:')).length),0,'CG unlocked before finishing');
   await sequence(page,order,hits,0);
   await verifyEnding(page,'__release',partners);
   await verifyAlbum(page,partners,hits);
   assert.deepEqual(errors,[],'Single CG browser error');
  }finally{await context.close()}
 }
 // Ten partners: existing yearPartners order, resume the second CG after reload, then all album cards.
 {
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors=[],hits=requestsFor(page);
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  try{
   await openHook(page,html);await startNew(page,'다자연애 CG 검증');
   const order=await seed(page,names);
   assert.deepEqual(order,[...names].reverse(),'Existing partner sort order should remain');
   await sequence(page,order,hits,2);
   await verifyEnding(page,'__release',names);
   await verifyAlbum(page,names,hits);
   assert.deepEqual(errors,[],'Multi CG browser error');
  }finally{await context.close()}
 }
 // Pre-CG actual build: resume an unfinished ending, and migrate a completed ending
 // into the new album without unlocking other people or embedding images in saves.
 const old=execFileSync('git',['show',PRE_CG+':index.html'],{encoding:'utf8',maxBuffer:16*1024*1024});
 for(const completed of [false,true]){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors=[],hits=requestsFor(page);
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  try{
   await openHook(page,old,'__oldCg',legacyBindings+',render:renderChoiceEvent','old-cg-test=1');
   await startNew(page,'기존 엔딩 CG 복구','__oldCg');
   const partners=[completed?'서이준':'강도윤'];
   await seed(page,partners,'__oldCg');
   if(completed)await verifyEnding(page,'__oldCg',partners);
   assert.equal(hits.length,0,'Old game unexpectedly requested CG');
   await openHook(page,html);
   if(completed){
    assert(await page.locator('#yearFinale').isVisible(),'Completed old ending did not restore');
    assert.equal(hits.length,0,'Old album migration eagerly loaded images');
   }else{
    assert.equal(await page.evaluate(()=>Object.keys(__release.albumData()).filter(k=>k.startsWith('ending:cg:')).length),0,'Unfinished old ending prematurely unlocked CG');
    await sequence(page,partners,hits,0);
    await verifyEnding(page,'__release',partners);
   }
   await verifyAlbum(page,partners,hits);
   assert.deepEqual(errors,[],'Pre-CG save restoration error');
  }finally{await context.close()}
 }
 console.log('RELEASE CG: exact ten originals, ten single endings, solo, ten-partner sequence, saved position, actual album and old ending migration passed');
}


async function screenshotFixes(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  await openHook(page,html,'__fix',bindings+',arrivalText,encounterOptions,storyIllustration,approvedDailyBeat,dailySpeech,revisedStoryById,relationshipVoices');
  await startNew(page,'김연화','__fix');
  const setup=await page.evaluate(()=>{
   const a=__fix,v=a.v(),p='오세린';
   v.day=14;v.slot=3;v.running={plan:['휴식','휴식','휴식','자유외출'],slot:3,notes:[],outing:false};
   v.met[p]=false;v.affection[p]=0;v.talkCount[p]=0;
   const ev={person:p,place:'pool',day:v.day,slot:3,description:a.arrivalText('pool',p),quietArrival:true,answered:false};
   v.activeEvent=ev;
   const options=a.encounterOptions(ev).map(x=>x[0]);
   if(!ev.description.includes('수영장')||/진료|병원/.test(ev.description)||options.some(x=>/동물병원|반려동물|진료|하던 일은 그만/.test(x)))throw Error('Pool context mismatch '+JSON.stringify({description:ev.description,options}));
   if(!a.arrivalText('clinic',p).includes('진료 기록'))throw Error('Clinic introduction removed');
   a.render();
   return ev.description;
  });
  await dismissNotices(page);
  await page.waitForFunction(()=>document.querySelector('#storyStanding')?.dataset.person==='오세린'&&!document.querySelector('#storyStanding').hidden);
  assert((await page.locator('#log').innerText()).includes(setup),'Pool introduction not rendered');
  const check=await page.evaluate(()=>{
   const a=__fix,v=a.v(),p='강도윤',day=58;
   const story=a.revisedStoryById['05-01'];
   const start=story.lead.findIndex(x=>x[1]==='저녁은 드셨어요?');
   assertInGame(start>=0&&story.lead[start+1][1]==='아직요.'&&story.lead[start+2][1]==='마침 잘됐네요. 저도 아직인데.'&&story.lead[start+3][1]==='같이 드시게요?'&&story.lead[start+4][1]==='네. 괜찮으시면 제가 사 드리고 싶은데요.','Jihan dinner continuity');
   v.day=day;v.slot=0;v.running={plan:['자유외출','휴식','휴식','휴식'],slot:0,notes:[],outing:false};
   v.met[p]=true;v.affection[p]=65;v.talkCount[p]=4;v.romance[p]='none';a.socialRecord(p).contact=true;
   Object.assign(a.memoryFor(p).address,{npcSpeech:'반말',playerSpeech:'존댓말',offerDay:day-5,npcToPlayer:'연화야',playerToNpc:''});
   const ev={person:p,place:'cafe',day,slot:0,description:'',voiceMoment:a.relationshipVoices[p][2],meetingBeat:'daily:05',answered:false};
   v.activeEvent=ev;
   const b=a.approvedDailyBeat(ev),q=b.choices[0],reply=q.reply.find(x=>x[0]==='npc')[1];
   const opening=a.dailySpeech(ev,'npc',b.opening),label=a.dailySpeech(ev,'player',q.label),answer=a.dailySpeech(ev,'npc',reply);
   assertInGame(opening==='가끔 손님으로 다른 카페에 가면 나도 모르게 테이블부터 닦고 싶어져. 직업병인가 봐.','Doyun NPC casual '+opening);
   assertInGame(label==='쉬는 날에는 사장님 모드 좀 꺼 두세요.','Player polite '+label);
   assertInGame(!answer.includes('요')&&answer.includes('좋겠어'),'Doyun reply casual '+answer);
   a.render();
   return {opening,label,answer};
   function assertInGame(ok,message){if(!ok)throw Error(message);}
  });
  assert((await page.locator('#log').innerText()).includes(check.opening),'Doyun opening not rendered');
  await clickChoice(page,check.label);
  assert((await page.locator('#log').innerText()).includes(check.answer),'Doyun response not rendered');
  const illustration=await page.evaluate(()=>{
   const a=__fix,v=a.v(),p='강도윤';
   v.day=28;v.slot=3;v.running={plan:['휴식','휴식','휴식','외출 약속'],slot:3,notes:[],outing:false};
   const ev={person:p,place:'home',venue:'디저트 투어',day:v.day,slot:3,dateEvent:true,description:'약속 시간에 맞춰 도착했다.',answered:false};
   v.activeEvent=ev;
   const id=a.storyIllustration(ev,v.day,v.slot);
   if(id!=='cafeFour-evening')throw Error('Wrong dessert backdrop '+id);
   a.render();
   return id;
  });
  assert.equal(illustration,'cafeFour-evening');
  assert.equal(await page.locator('#where').textContent(),'디저트 투어');
  await page.waitForFunction(()=>document.querySelector('#storyArt')?.dataset.illustration==='cafeFour-evening');
  console.log('RELEASE SCREENSHOTS: pool context/standing, Jihan dinner continuity, mixed registers, dessert venue/background passed');
 }finally{await context.close();}
}


async function monthlyPlannerPlay(browser,html){
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 try{
  await openHook(page,html,'__month',bindings+',planFor,personalPlan,monthSpan,monthAuto,monthSource,monthCopy,monthRecommend,recordMonthPlan,selectMonthOuting,leaveBook,fixedActivity,bookingOccupies,syncSchedule');
  await startNew(page,'월간 일정 검사','__month');
  await page.evaluate(()=>{const a=__month,v=a.v();v.day=2;v.activeEvent=null;v.running=null;v.weekPlans={};v.datePlans={};a.root().job='기타';a.save();a.switchTab('planner');});await dismissNotices(page);
  assert.equal(await page.locator('#monthTitle').textContent(),'3월 · 봄');assert.equal(await page.locator('#weekPreview button[data-day]').count(),31);await page.evaluate(()=>__month.renderSim());assert.equal(await page.locator('#weekPreview button[data-day]').count(),31,'Life refresh must not replace the month calendar');assert(await page.locator('#weekPreview button[data-day="1"]').isDisabled());
  await page.locator('#weekPreview button[data-day="3"]').click();await page.locator('#schedule select').nth(0).selectOption('생활·휴식');await page.locator('#schedule select').nth(1).selectOption('요리');await page.locator('#copyPick').click();await page.locator('#weekPreview button[data-day="10"]').click();await page.locator('#weekPreview button[data-day="17"]').click();await page.locator('#applyCopyDays').click();
  assert(await page.evaluate(()=>__month.v().weekPlans[10][0]==='요리'&&__month.v().weekPlans[17][0]==='요리'));
  await page.locator('#weekPreview button[data-day="10"]').click();await page.locator('#lockPlanDay').click();
  const before=await page.evaluate(()=>{const a=__month,v=a.v();v.datePlans[12]={slot:2,p:'강도윤',venue:'디저트 투어'};v.weekPlans[12]=['공부','휴식','글쓰기','휴식'];a.syncSchedule();return JSON.stringify(v.weekPlans[10]);});
  await page.locator('#weekPreview button[data-day="3"]').click();await page.locator('#copyWeekday').click();assert.equal(await page.evaluate(()=>JSON.stringify(__month.v().weekPlans[10])),before);
  await page.locator('#autoMode').selectOption('social');await page.locator('#autoMonth').click();
  const result=await page.evaluate(()=>{const a=__month,v=a.v();return {plans:Object.keys(v.weekPlans).length,booking:v.datePlans[12],protected:v.weekPlans[12],hints:Object.values(v.plannerOutings||{}).flatMap(x=>Object.values(x)).map(x=>x.person),locked:v.plannerLockedDays[10],span:a.monthSpan(11)};});
  assert(result.plans>=29);assert.equal(result.booking.p,'강도윤');assert.deepEqual(result.protected,['공부','휴식','글쓰기','휴식']);assert(result.locked);assert(new Set(result.hints).size>=5);assert.deepEqual(result.span,[338,365]);
  await page.locator('#monthNext').click();assert.equal(await page.locator('#monthTitle').textContent(),'4월 · 봄');assert.equal(await page.locator('#weekPreview button[data-day]').count(),30);await page.locator('#copyPreviousMonth').click();assert(await page.evaluate(()=>!!__month.v().weekPlans[33]));
  await page.reload();await page.waitForFunction(()=>!!window.__month);assert(await page.evaluate(()=>!!__month.v().plannerLockedDays[10]&&!!__month.v().weekPlans[33]&&__month.v().datePlans[12].p==='강도윤'));
  const protectedSlots=await page.evaluate(()=>{const a=__month,v=a.v();a.root().job='회사원';v.day=2;v.running=null;v.activeEvent=null;v.weekPlans[4]=['공부','공부','공부','휴식'];v.datePlans[4]={p:'강도윤',slot:3,venue:'디저트 투어'};const count=a.monthCopy(v,[[4,['요리','요리','요리','요리']]]);return {count,plan:v.weekPlans[4],date:v.datePlans[4]};});assert.equal(protectedSlots.count,0);assert.deepEqual(protectedSlots.plan,['공부','공부','공부','휴식']);assert.equal(protectedSlots.date.slot,3);
  console.log('RELEASE MONTH: calendar, multi-date and weekday copy, locks, diversified autofill, bookings, next month and persistence passed');
 }finally{await context.close();}
}

async function householdShoppingPlay(browser,html){
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 try{
  await openHook(page,html,'__shop',bindings+',household,householdBuy,syncSchedule,monthAuto,playDay');
  await startNew(page,'생활 상점 검사','__shop');
  await page.evaluate(()=>{const a=__shop,v=a.v();v.day=10;v.activeEvent=null;v.running=null;v.finished=false;v.money=400000;v.weekPlans={10:['자유외출','휴식','휴식','휴식']};v.weekEnd=16;v.datePlans={12:{p:'강도윤',slot:3,venue:'디저트 투어'}};v.household=null;a.household();a.save();a.playDay();});
  await dismissNotices(page);
  assert(await page.evaluate(()=>__shop.v().running?.outing===true),'Real outing must be in progress');
  const life=page.locator('[data-tab="life"]').first();await life.click();
  const shop=page.locator('#householdPanel details');if(await shop.getAttribute('open')===null)await shop.locator('summary').click();
  const lamp=page.locator('[data-household-item="lamp"] button'),rug=page.locator('[data-household-item="rug"] button');
  const before=await page.evaluate(()=>{const v=__shop.v();return {money:v.money,day:v.day,run:JSON.stringify(v.running),active:JSON.stringify(v.activeEvent),weekEnd:v.weekEnd,plans:JSON.stringify(v.weekPlans),dates:JSON.stringify(v.datePlans),energy:v.energy};});
  assert(await lamp.isEnabled());await lamp.click();assert.equal(await lamp.textContent(),'보관');
  let after=await page.evaluate(()=>{const a=__shop,v=a.v();return {money:v.money,day:v.day,run:JSON.stringify(v.running),active:JSON.stringify(v.activeEvent),weekEnd:v.weekEnd,plans:JSON.stringify(v.weekPlans),dates:JSON.stringify(v.datePlans),energy:v.energy,owned:a.household().owned.lamp,display:a.household().display.lamp,count:a.household().history.filter(x=>x.kind==='purchase'&&x.id==='lamp').length};});
  assert.deepEqual(after,{...before,money:before.money-28000,owned:true,display:true,count:1});
  assert(!(await page.evaluate(()=>__shop.householdBuy('lamp'))),'Duplicate purchase rejected');
  await lamp.click();assert.equal(await lamp.textContent(),'전시');await lamp.click();assert.equal(await lamp.textContent(),'보관');assert.equal(await page.evaluate(()=>__shop.v().money),before.money-28000);
  // Visit a real place to enter an encounter rather than leaving the outing unfinished.
  await page.locator('[data-tab="map"]').first().click();
  await page.locator('#placeDetail').getByRole('button',{name:/방문하기/}).click();
  await page.waitForFunction(()=>!!__shop.v().activeEvent);
  await life.click();if(await shop.getAttribute('open')===null)await shop.locator('summary').click();
  const event=await page.evaluate(()=>{const v=__shop.v();return {day:v.day,event:JSON.stringify(v.activeEvent),run:JSON.stringify(v.running),money:v.money,weekEnd:v.weekEnd};});
  assert(await rug.isEnabled());await rug.click();
  assert.deepEqual(await page.evaluate(()=>{const v=__shop.v();return {day:v.day,event:JSON.stringify(v.activeEvent),run:JSON.stringify(v.running),money:v.money,weekEnd:v.weekEnd};}),{...event,money:event.money-35000});
  await page.reload();await page.waitForFunction(()=>!!window.__shop);await dismissNotices(page);await life.click();
  assert(await page.evaluate(()=>{const a=__shop,v=a.v();return a.household().owned.lamp&&a.household().display.lamp&&a.household().owned.rug&&!!v.running&&!!v.activeEvent&&v.weekEnd===16&&v.datePlans[12].p==='강도윤';}));assert.equal(await page.evaluate(()=>__shop.v().money),event.money-35000);
  await page.evaluate(()=>{const a=__shop,v=a.v();v.money=0;a.renderSim();});if(await shop.getAttribute('open')===null)await shop.locator('summary').click();
  assert(await page.locator('[data-household-item="books"] button').isDisabled());assert(!(await page.evaluate(()=>__shop.householdBuy('books'))));
  await page.evaluate(()=>{const a=__shop,v=a.v();v.money=400000;v.finished=true;a.renderSim();});if(await shop.getAttribute('open')===null)await shop.locator('summary').click();
  assert(await page.locator('[data-household-item="books"] button').isDisabled());assert(await lamp.isDisabled());assert(!(await page.evaluate(()=>__shop.householdBuy('books'))));
  console.log('RELEASE SHOP: actual outing and encounter purchase, display toggles, slot/booking preservation, reload, funds and finished guards passed');
 }finally{await context.close();}
}


async function parcelSmsPlay(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  await openHook(page,html,'__sms',bindings+',phoneData,phoneScripts,withAddress,changeCoupleAddresses');
  await startNew(page,'김연화','__sms');
  const forms=await page.evaluate(()=>{
   const a=__sms,p='서이준',v=a.v();
   const index=a.phoneScripts[p].findIndex(row=>row[0]==='현관 앞 택배가 와 있더라고요.');
   if(index<0)throw Error('Parcel SMS missing');
   const script=a.phoneScripts[p][index],line=script[4];
   v.day=40;
   a.socialRecord(p).contact=true;
   Object.assign(a.memoryFor(p).address,{offerDay:35,playerSpeech:'반말',npcSpeech:'반말',playerToNpc:'오빠'});
   a.phoneData().threads[p]=[
    {day:30,index,reply:2,replyDay:30},
    {day:32,index,reply:2,replyDay:38},
    {day:40,index,script:[...script]}
   ];
   a.save();
   return ['오빠','선배님','이준아','자기야'].map(term=>a.withAddress(line,term,p,'player'));
  });
  assert.deepEqual(forms,['이웃이 오빠라 다행이에요.','이웃이 선배님이라 다행이에요.','이웃이 이준이라 다행이에요.','이웃이 자기라 다행이에요.']);
  const thread=page.locator('#phoneThread'),group=i=>thread.locator('[data-history-index="'+i+'"]');
  async function openThread(){
   await dismissNotices(page);
   await page.locator('#phoneTab').click();
   await page.locator('#phoneContacts button').filter({hasText:'서이준'}).click();
  }
  await openThread();
  const reply='이웃이 오빠라 다행이야.';
  assert((await group(0).innerText()).includes('혹시 댁 물건인지 확인해 보세요.'));
  assert((await group(0).locator('.me').innerText()).includes('이웃이 이준 씨라 다행이에요.'));
  assert((await group(1).innerText()).includes('혹시 댁 물건인지 확인해 보세요.'));
  assert((await group(1).locator('.me').innerText()).includes(reply));
  assert((await group(2).innerText()).includes('혹시 네 물건인지 확인해 봐.'));
  await group(2).getByRole('button',{name:reply,exact:true}).click();
  assert((await group(2).locator('.me').innerText()).includes(reply));
  await page.evaluate(()=>{__sms.v().day=41;__sms.changeCoupleAddresses('서이준','선배님','')});
  await page.reload();await page.waitForFunction(()=>!!window.__sms);
  await openThread();
  assert((await group(2).locator('.me').innerText()).includes(reply));
  assert((await group(2).innerText()).includes('혹시 네 물건인지 확인해 봐.'));
  console.log('RELEASE SMS: parcel opening, reply button, saved reply, historical registers and renamed address passed');
 }finally{await context.close()}
}

async function doorwayKissPlay(browser,html){
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 const approved=JSON.parse(fs.readFileSync('data/approved-doorway-kiss.json','utf8'));
 const polite=JSON.parse(fs.readFileSync('data/approved-doorway-registers.json','utf8'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await openHook(page,html,'__door',bindings+',doorwayKissScenes,doorwayScene,doorwayKissRules,planDoorwayKiss,doorwayKissReady,doorwayCanStay,touchContext,homeDateScenes,homeDateVisit,albumCapture,storyIllustration,doorwayLineText');
  await startNew(page,'현관 이벤트 검증','__door');
  const raw=await page.evaluate(()=>__door.doorwayKissScenes);
  assert.equal(Object.keys(raw).length,10);
  assert.deepEqual(polite.entries.map(entry=>entry.npc).sort(),Object.keys(raw).sort(),'All ten residents have approved polite scenes');
  for(const entry of approved.entries)for(const phase of ['early','later']){
   const a=raw[entry.npc][phase];
   assert.equal(a.lines.map(([side,text])=>side==='narration'?text:'“'+text+'”').join('\n\n'),entry[phase].text,entry.npc+' '+phase+' approved original');
   assert.equal(a.source,entry[phase].setting==='홈데이트 중'?'home':'visit');
  }
  // Each fixture uses the real relationship system. Date/affection/eligibility are seeded;
  // candidate selection itself uses the actual source and chance checks.
  const tutorialSim=await page.evaluate(()=>__door.v());
  const seed=async(p,phase,mode='candidate',register='casual')=>page.evaluate(({p,phase,mode,register,tutorialSim})=>{
   const a=__door;
   // Each date belongs to its own playthrough. Later history in a reused save
   // legitimately triggers the game's backward-date recovery on reload.
   a.root().sim=tutorialSim;
   const v=a.v(),scene=a.doorwayScene(p,phase,register);
   v.day=20;v.running=null;v.activeEvent=null;v.finished=false;v.weekEnd=null;
   for(const k of Object.keys(v.romance))v.romance[k]='none';
   v.conflicts={};v.datePlans={};v.overnightPending=null;a.healthRecord().sickDays=0;
   a.beginDating(p);v.met[p]=true;v.affection[p]=150;v.talkCount[p]=30;
   const z=a.socialRecord(p),m=a.memoryFor(p),f=a.flirtRecord(p);
   Object.assign(z,{contact:true,doorwayKissLast:0,lastSeen:20,lastTogether:20});
   Object.assign(m.feelings,{security:20,hurt:0,longing:20});
   const npcSpeech=['polite','playerCasual'].includes(register)?'존댓말':'반말';
   const playerSpeech=['polite','npcCasual'].includes(register)?'존댓말':'반말';
   Object.assign(m.address,{npcSpeech,playerSpeech,offerDay:20,npcToPlayer:'',playerToNpc:p==='백지한'&&playerSpeech==='존댓말'?'지한 씨':''});
   f.interest=20;f.dates=4;f.touches=[];f.seen={};
   const host=scene.host==='npc'?'npc':'player';
   const source=scene.source;
   for(let day=phase==='early'?25:130;day<=(phase==='early'?50:170);day++){
    v.day=day;v.slot=3;v.running={plan:['휴식','휴식','휴식','휴식'],slot:3,notes:[],outing:false};
    z.lastSeen=z.lastTogether=day-6;
    const ev={person:p,place:'home',day,slot:3,description:source==='visit'?'집 안에서 현관 초인종 소리가 들렸다.':'약속 시간에 맞춰 도착했다.'};
    if(source==='visit'){
     ev.doorVisit={reason:'miss',gap:6,arrival:'return',variant:0};
     z.doorVisits={last:day};
    }else{
     const homeScene=host==='npc'?3:1,lines=homeScene===3?a.homeDateVisit[p]:a.homeDateScenes[p];
     Object.assign(ev,{venue:'홈데이트',dateEvent:true,answered:true,homeScene,selected:lines[3],response:lines[4],homeEvening:null,homeTouchText:'',flirtRecorded:true});
    }
    v.activeEvent=ev;
    const plan=a.planDoorwayKiss(ev,p,source,host,6,false,()=>0);
    if(!plan)continue;
    if(plan.register!==register)throw Error('Wrong doorway speech register');
    if(mode==='candidate'){
     if(plan.phase!==phase||plan.source!==source||plan.chance!==.35)throw Error('Candidate mismatch '+p+' '+phase);
     z.doorwayKissLast=day-6;if(a.planDoorwayKiss(ev,p,source,host,6,false,()=>0))throw Error('Cooldown bypass');
     z.doorwayKissLast=day-7;m.feelings.longing=0;
     if(a.planDoorwayKiss(ev,p,source,host,0,false,()=>.2))throw Error('Base chance bypass');
     if(!a.planDoorwayKiss(ev,p,source,host,5,false,()=>.2))throw Error('Missing longing chance');
     if(a.planDoorwayKiss(ev,p,source==='home'?'visit':'home',host,5,false,()=>0))throw Error('Wrong approved source');
     for(const [npc,player,expected] of [['반말','존댓말','npcCasual'],['존댓말','반말','playerCasual'],['존댓말','존댓말','polite']]){
      Object.assign(m.address,{npcSpeech:npc,playerSpeech:player});
      const other=a.planDoorwayKiss(ev,p,source,host,5,false,()=>0);
      if(!other||other.register!==expected||other.host!==plan.host||other.chance!==plan.chance)throw Error('Speech changed eligibility: '+p+' '+phase+' '+expected);
      const mixed=a.doorwayScene(p,phase,expected,host);
      if(mixed.lines.some(([side,text])=>typeof text!=='string'||!text.trim()))throw Error('Missing '+expected+' line: '+p+' '+phase);
     }
     m.address.npcSpeech='반말';
     m.address.playerSpeech='반말';m.feelings.hurt=10;if(a.planDoorwayKiss(ev,p,source,host,5,false,()=>0))throw Error('Conflict bypass');
     m.feelings.hurt=0;v.romance[p]='none';if(a.planDoorwayKiss(ev,p,source,host,5,false,()=>0))throw Error('Nonpartner bypass');
     v.romance[p]='dating';
    }else{
     ev.doorwayKiss=plan;a.save();a.render();
    }
    return {p,phase,source,host,day,stay:a.doorwayCanStay(ev,p),line:scene.lines[0][1]};
   }
   throw Error('No eligible candidate '+p+' '+phase);
  },{p,phase,mode,register,tutorialSim});
  for(const p of Object.keys(raw))for(const phase of ['early','later'])await seed(p,phase);
  for(const p of Object.keys(raw))for(const phase of ['early','later']){
   const entry=polite.entries.find(e=>e.npc===p);
   const scene=await page.evaluate(({p,phase})=>__door.doorwayScene(p,phase,'polite'),{p,phase});
   const expected=entry[phase],paragraphs=expected.text.split('\n\n');
   assert.equal(scene.source,expected.setting==='홈데이트 중'?'home':'visit');
   assert.equal(scene.lines.map(([s,t])=>s==='narration'?t:'“'+t+'”').join('\n\n'),expected.text);
   const fixture=await seed(p,phase,'render','polite');
   if(fixture.source==='visit')assert.equal(await page.locator('#where').textContent(),'연화빌라 · 복도');
   if(fixture.source==='visit')await clickChoice(page,0);
   if(p==='서이준'&&fixture.source==='home')await clickChoice(page,'좋아요. 뒤는 맡겨요.');
   await clickChoice(page,'상대의 행동에 응한다');
   if(p==='유지안'&&phase==='later'){
    await page.reload();await page.waitForFunction(()=>!!window.__door);
    assert.equal(await page.evaluate(()=>__door.v().activeEvent.doorwayKiss.register),'polite');
   }
   const bubbles=await page.locator('#log .bubble').evaluateAll(nodes=>nodes.map(el=>[el.dataset.voice,el.querySelector('.dialogue-text')?.textContent]));
   let cursor=0,spoken=0;
   for(const paragraph of paragraphs){
    const quoted=paragraph.startsWith('“');
    const speaker=quoted?expected.speakers[spoken++]:'narration',line=quoted?paragraph.slice(1,-1):paragraph;
    const offset=bubbles.slice(cursor).findIndex(([voice,text])=>voice===speaker&&text===line);
    assert(offset>=0,p+' '+phase+' missing '+speaker+' '+line+'; log starts '+JSON.stringify(bubbles.slice(0,4)));
    cursor+=offset+1;
   }
   if(fixture.stay)assert(await page.locator('#suggest').getByText(fixture.host==='npc'?'오늘 여기서 자고 가도 돼요?':'오늘은 우리 집에서 자고 갈래요?',{exact:true}).count());
   if(fixture.source==='visit'){
    await clickChoice(page,'서로를 끌어안는다');
    assert.deepEqual(await page.locator('#where,#storyLocation').allTextContents(),['연화빌라 · 우리 집','연화빌라 · 우리 집']);
   }
  }
  for(const p of Object.keys(raw))for(const phase of ['early','later']){
   for(const register of ['npcCasual','playerCasual']){
    const npcCasual=register==='npcCasual',fixture=await seed(p,phase,'render',register);
    if(fixture.source==='visit')await clickChoice(page,0);
    if(p==='서이준'&&fixture.source==='home')await clickChoice(page,/뒤는 맡겨/);
    if(p==='백지한'){
     await page.reload();await page.waitForFunction(()=>!!window.__door);
     assert.equal(await page.evaluate(()=>__door.v().activeEvent.doorwayKiss.register),register);
    }
    await clickChoice(page,'상대의 행동에 응한다');
    const lines=await page.locator('#log .bubble').evaluateAll(nodes=>nodes.map(el=>[el.dataset.voice,el.querySelector('.dialogue-text')?.textContent]));
    const expected=await page.evaluate(({p,phase,register,host,day})=>{
     const a=__door;
     return a.doorwayScene(p,phase,register,host).lines.map(([side,text])=>[side,side==='narration'?text:a.doorwayLineText(p,side,text,day)]);
    },{p,phase,register,...fixture});
    let cursor=0;
    for(const [speaker,line] of expected){
     const next=lines.slice(cursor).findIndex(([side,text])=>speaker===side&&line===text);
     assert(next>=0,p+' '+phase+' '+register+' missing '+speaker+' '+line);
     cursor+=next+1;
    }
    if(p==='백지한'){
     const pair=phase==='early'?(npcCasual?['보고 싶었어.','잠깐, 문. 문 안 닫았어요.']:['보고 싶었어요.','잠깐, 문, 문 안 닫았어.']):
      (npcCasual?['벌써 가려고?','그렇게 보면 가기 아쉽잖아요.']:['벌써 가려고요?','아쉽게 왜 그래.']);
     for(const [i,side] of ['npc','player'].entries())assert(lines.some(([s,t])=>s===side&&t===pair[i]));
    }
    if(fixture.stay){
     const choice=fixture.host==='npc'?'오늘 여기서 자고 가도 돼':'오늘은 우리 집에서 자고 갈래';
     assert(await page.locator('#suggest').getByText(choice+(npcCasual?'요?':'?'),{exact:true}).count());
    }
   }
  }
  const home=await seed('한시우','later','render');
  assert.equal(home.source,'home');assert(home.stay);
  assert((await page.locator('#log').textContent()).includes(home.line));
  assert(!(await page.locator('#log').textContent()).includes('뒷걸음질 치던 중 발치에 놓인 쿠션'));
  await clickChoice(page,'상대의 행동에 응한다');
  assert((await page.locator('#log').textContent()).includes('뒷걸음질 치던 중 발치에 놓인 쿠션'));
  let state=await page.evaluate(({p,day})=>{
   const a=__door,v=a.v();return {recorded:v.activeEvent.doorwayKiss.recorded,count:a.flirtRecord(p).touches.filter(x=>x.day===day&&x.scene==='doorway:later').length,fact:!!a.memoryFor(p).facts['doorway:kiss:'+day],affection:v.affection[p]};
  },home);
  assert.deepEqual(state,{recorded:true,count:1,fact:true,affection:152});
  await page.reload();await page.waitForFunction(()=>!!window.__door);
  assert.equal(await page.evaluate(({p,day})=>__door.flirtRecord(p).touches.filter(x=>x.day===day&&x.scene==='doorway:later').length,home),1);
  await clickChoice(page,'오늘은 우리 집에서 자고 갈래?');
  assert(await page.evaluate(({p,day})=>__door.v().overnightPending?.p===p&&__door.v().overnightPending.day===day&&__door.v().overnightPending.host==='player',home));
  assert(await page.evaluate(()=>Array.from(document.querySelectorAll('#log .bubble')).some(e=>e.dataset.illustration==='player-home-night')));
  await page.evaluate(()=>__door.albumCapture(__door.v().activeEvent));
  assert(await page.evaluate(()=>!!__door.albumData()['event:한시우|doorwayKiss:later']));
  const visit=await seed('공재희','later','render');
  assert.equal(visit.source,'visit');
  assert.equal(await page.locator('#where').textContent(),'연화빌라 · 복도');
  await clickChoice(page,0);
  assert(await page.evaluate(()=>Array.from(document.querySelectorAll('#log .bubble')).some(e=>e.dataset.illustration==='player-home-evening'&&e.dataset.location==='연화빌라 · 우리 집')));
  assert(!(await page.locator('#log').textContent()).includes('재희가 얼른 가방을 벗어'));
  await clickChoice(page,'조금 거리를 유지한다');
  assert(await page.evaluate(({p,day})=>!__door.flirtRecord(p).touches.some(x=>x.scene?.startsWith('doorway:'))&&!__door.memoryFor(p).facts['doorway:kiss:'+day]&&__door.v().activeEvent.doorwayKiss.consent===false,visit));
  await page.evaluate(()=>__door.albumCapture(__door.v().activeEvent));
  assert(!(await page.evaluate(()=>!!__door.albumData()['event:공재희|doorwayKiss:later'])));
  const early=await seed('백지한','early','render');
  await clickChoice(page,0);
  await clickChoice(page,'상대의 행동에 응한다');
  assert((await page.locator('#log').textContent()).includes('지한의 팔꿈치가 신발장에 부딪혔다.'));
  await clickChoice(page,'서로를 끌어안는다');
  assert(await page.evaluate(()=>__door.v().activeEvent.doorwayKiss.ending==='hug'&&!__door.v().overnightPending));
  await page.evaluate(()=>__door.albumCapture(__door.v().activeEvent));
  assert(await page.evaluate(()=>!!__door.albumData()['event:백지한|doorwayKiss:early']));
  assert.deepEqual(errors,[]);
  console.log('RELEASE DOORWAY: 20 casual scenes and '+(polite.entries.length*2)+' approved polite scenes and 40 mixed-register playthroughs; exact dialogue, speakers, home/visit UI, consent, reload, stay and album passed');
 }finally{await context.close();}
}


async function residentRoomPlay(browser,html){
 const names={'서이준':'ijun','강도윤':'doyun','한시우':'siwoo','정태오':'taeo','백지한':'jihan','임하나':'hana','차유리':'yuri','오세린':'serin','유지안':'jian','공재희':'jaehee'};
 const slots=['morning','day','afternoon','evening'];
 const expected=Object.values(names).flatMap(id=>slots.map(slot=>id+'-home-'+slot));
 const present=expected.filter(id=>fs.existsSync('assets/'+id+'.webp'));
 assert([0,40].includes(present.length),'No partially enabled room pack');
 const enabled=present.length===40;
 if(enabled){
  const manifest=JSON.parse(fs.readFileSync('data/resident-room-assets-manifest.json','utf8'));
  assert.equal(manifest.count,40);
  assert.deepEqual(new Set(manifest.files.map(row=>row.file)),new Set(expected.map(id=>'assets/'+id+'.webp')));
  for(const row of manifest.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(row.file)).digest('hex'),row.webp_sha256,row.file);
 }
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 try{
  await openHook(page,html,'__rooms',bindings+',residentHomeIllustration,residentHomeLocation,residentDayRoomAssetIds,sceneIllustrations,storyIllustration,homeDateVisit');
  await startNew(page,'집 배경 검사','__rooms');
  const checked=await page.evaluate(async({names,slots,enabled})=>{
   const a=__rooms,v=a.v(),rows=[];
   if(a.residentDayRoomAssetIds.size!==(enabled?40:0))throw Error('Build asset manifest mismatch');
   for(const [p,prefix] of Object.entries(names)){
    for(let slot=0;slot<4;slot++){
     const id=enabled?prefix+'-home-'+slots[slot]:['sky-morning','sky-noon','sky-afternoon','sky-evening'][slot];
     if(a.residentHomeIllustration(p,slot)!==id)throw Error('Wrong resident room '+p+' '+slot);
     if(a.storyIllustration({person:p,place:'home',venue:'홈데이트',dateEvent:true,homeScene:3,slot},50,slot)!==id)throw Error('Wrong booked home backdrop '+p);
     if(a.storyIllustration({person:p,place:'home',venue:'홈데이트',dateEvent:true,homeScene:1,slot},50,slot)!=='player-home-'+slots[slot])throw Error('Player room changed');
     if(enabled){
      const asset=a.sceneIllustrations[id],img=new Image();img.src=asset.file;await img.decode();
      if(img.naturalWidth!==936||img.naturalHeight!==1664)throw Error('Bad asset dimensions '+id);
     }
     rows.push(id);
    }
    if(a.storyIllustration({person:p,place:'home',coupleMorning:true,host:'npc'},51,3)!==a.residentHomeIllustration(p,0))throw Error('Wrong morning backdrop '+p);
    if(!a.sceneIllustrations[prefix+'-home-night'])throw Error('Night asset removed '+p);
   }
   if(a.storyIllustration({person:'서이준',place:'home',doorVisit:{reason:'miss'},slot:1},50,1)!=='villaHall-noon')throw Error('Door corridor changed');
   if(a.storyIllustration({person:'한시우',groupPartners:['한시우','강도윤'],place:'home',venue:'한시우 집 홈데이트',slot:2},50,2)!==a.residentHomeIllustration('한시우',2))throw Error('Wrong group host');
   const p='서이준';v.day=50;v.slot=1;v.running={plan:['휴식','휴식','휴식','휴식'],slot:1,notes:[],outing:false};
   v.activeEvent={person:p,place:'home',venue:'홈데이트',day:50,slot:1,homeScene:3,dateEvent:true,answered:false,description:'약속 시간에 맞춰 도착했다.'};
   a.beginDating(p);v.affection[p]=150;v.talkCount[p]=30;v.met[p]=true;a.socialRecord(p).contact=true;
   a.render();
   return {count:rows.length,home:a.residentHomeIllustration(p,1)};
  },{names,slots,enabled});
  assert.equal(checked.count,40);
  await page.waitForFunction(id=>document.querySelector('#storyArt')?.dataset.illustration===id,checked.home);
  assert.equal(await page.locator('#where').textContent(),'서이준의 집');
  await page.evaluate(()=>{const a=__rooms,v=a.v();v.day=51;v.slot=0;v.running=null;v.activeEvent={person:'서이준',place:'home',day:51,description:'다음 날 아침.',coupleMorning:true,host:'npc'};a.save();a.render()});
  await page.waitForFunction(id=>document.querySelector('#storyArt')?.dataset.illustration===id,enabled?'ijun-home-morning':'sky-morning');
  assert.equal(await page.locator('#where').textContent(),'서이준의 집');
  console.log('RELEASE ROOMS: 40 time/host routes, player/corridor/night preservation, group and morning mapping, actual UI passed; '+(enabled?'all 40 WebPs decoded and verified':'asset ZIP pending; fallback verified only'));
 }finally{await context.close();}
}

function checkOutingResidents(api){
 const v=api.v(),p='서이준';
 const check=(ok,reason)=>{if(!ok)throw Error(reason)};
 const labels=id=>[...document.querySelectorAll('#'+id+' button')];
 const talk=id=>labels(id).find(b=>b.textContent===p+'에게 말 걸기');
 function prepare(outing){
  v.day=259;v.slot=1;v.activeEvent=null;
  v.running={slot:1,plan:['휴식','자유외출','휴식','휴식'],notes:outing?[]:['낮 · 자유외출'],outing};
  v.affection[p]=309;v.talkCount[p]=24;v.met[p]=true;
  v.jaeheeIntro={day:2};v.crossPastSeen={[p]:true};api.socialRecord(p).contact=true;
  v.storyProgress[p]={step:1,day:44};
 }
 function oldRoom(){
  prepare(false);
  v.activeEvent={place:'cafe',person:null,activity:null,jobEvent:null,day:259,
   description:'카페 안에 커피 향이 퍼진다.\n\n지금은 특별히 말을 걸 만한 사람이 보이지 않는다.',expression:'neutral',answered:false};
  api.renderChoiceEvent();
 }
 oldRoom();
 const residents=api.availablePeople('cafe','noon');
 check(residents.includes(p)&&residents.length>1,'카페 주민 목록');
 check(residents.every(n=>labels('suggest').some(b=>b.textContent===n+'에게 말 걸기')),'기존 방문에서 모든 주민 표시');
 check(!document.querySelector('#log').textContent.includes('사람이 보이지 않는다'),'빈 장소 지문');
 const button=talk('suggest');button.click();
 check(v.activeEvent.person===p&&v.activeEvent.personalStory?.title==='오래된 게임','기존 방문에서 이준 2화');
 const started=v.activeEvent;button.click();check(v.activeEvent===started,'중복 클릭');
 check(v.running.notes.length===1&&v.storyProgress[p].step===1,'시간·진행도 중복');
 prepare(true);api.drawTown();
 document.querySelector('[aria-label="오후 네 시 장소 선택"]').click();
 check(residents.every(n=>labels('placeDetail').some(b=>b.textContent===n+'에게 말 걸기')),'지도 주민 선택');
 talk('placeDetail').click();
 check(v.activeEvent.personalStory?.title==='오래된 게임'&&!v.running.outing&&v.running.notes.length===1,'지도에서 직접 말 걸기');
 prepare(true);api.visitPlace('cafe','정태오');
 check(!v.activeEvent&&v.running.outing,'현장에 없는 주민');
 prepare(false);
 v.activeEvent={day:259,place:'pc',person:null,answered:false,description:api.arrivalText('pc',null)};
 api.renderChoiceEvent();check(!labels('suggest').some(b=>b.textContent.endsWith('말 걸기')),'빈 장소');
 oldRoom();v.running.plan[1]='아르바이트';api.renderChoiceEvent();
 check(!talk('suggest'),'다른 일정');
 oldRoom();return residents;
}

async function freeOutingResidentPlay(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage();
 try{
  await openHook(page,html,'__freeOuting',bindings+',availablePeople,arrivalText,drawTown,visitPlace,renderChoiceEvent');
  await startNew(page,'김연화','__freeOuting');
  await page.addScriptTag({content:checkOutingResidents.toString()});
  await page.evaluate(()=>checkOutingResidents(window.__freeOuting));
  await page.evaluate(()=>window.__freeOuting.save());
  await page.reload();
  await page.waitForFunction(()=>window.__freeOuting?.v()?.activeEvent?.day===259);
  await clickChoice(page,'서이준에게 말 걸기');
  assert.equal(await page.evaluate(()=>window.__freeOuting.v().activeEvent.personalStory?.title),'오래된 게임');
 }finally{await ctx.close()}
}

async function outingContinuityPlay(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  await openHook(page,html,'__outing',bindings+',bookFriend,friendBookingSlots,friendshipRecord,storyIllustration,dateHistory');
  await startNew(page,'김연화','__outing');
  const river='연화천 산책',teaChoice='사장님만의 가게도 보고 싶어요.';
  const newBooking=await page.evaluate(()=>{
   const a=__outing,v=a.v(),p='유지안';
   v.day=141;v.slot=0;v.activeEvent=null;v.running=null;v.met[p]=true;v.affection[p]=60;v.talkCount[p]=5;
   a.socialRecord(p).contact=true;
   const day=Array.from({length:14},(_,i)=>142+i).find(d=>a.friendBookingSlots(p,d).includes(3));
   if(!day||!a.bookFriend(p,day,3))throw Error('Evening friend booking failed');
   v.day=day;v.energy=90;v.money=50000;v.running={plan:['휴식','휴식','휴식','약속'],slot:3,notes:[]};
   a.advanceDay();
   return [v.activeEvent?.venue,v.activeEvent?.slot,v.activeEvent?.friendScene?.kind,v.money];
  });
  assert.deepEqual(newBooking,[river,3,'outing',40000]);
  async function where(venue,art){
   await page.waitForFunction(([venue,art])=>document.querySelector('#where').textContent===venue&&
    document.querySelector('#storyLocation').textContent===venue&&document.querySelector('#storyArt').dataset.illustration===art&&
    document.querySelector('#storyArt img')?.naturalWidth>0,[venue,art]);
  }
  await where(river,'yeonhwaRiverSunset');
  // Older saves only kept place:home, including when a friend outing was already in progress.
  await page.evaluate(()=>{
   const a=__outing,v=a.v(),e=v.activeEvent;
   v.day=e.day=142;v.slot=3;e.place='home';delete e.venue;delete e.slot;a.save();
  });
  await page.reload();await where(river,'yeonhwaRiverSunset');
  assert.equal(await page.locator('#progress').textContent(),'친구와 외출 · '+river);
  await clickChoice(page,1);await where(river,'yeonhwaRiverSunset');
  assert.equal(await page.evaluate(()=>__outing.friendshipRecord('유지안').outings.at(-1).venue),river);
  const otherPlaces=await page.evaluate(()=>{
   const a=__outing,v=a.v(),ev={place:'home',friendScene:{kind:'outing'}};
   return ['서이준','강도윤','한시우','정태오','백지한','임하나','차유리','오세린','공재희'].map(person=>{
    v.activeEvent={...ev,person,day:142,slot:3};a.render();return [document.querySelector('#where').textContent,a.storyIllustration(v.activeEvent,142,3)];
   }).concat([a.storyIllustration({person:'유지안',place:'home',friendScene:{kind:'talk'}},142,3)]);
  });
  assert.deepEqual(otherPlaces,[
   ['서점','date-bookstore-indoor'],[river,'yeonhwaRiverSunset'],['오락실','arcadeRoom-evening'],['수영장','poolLobby-evening'],
   ['건축 산책','sky-evening'],['서점','date-bookstore-indoor'],['소품 공방','date-workshop-indoor'],['디저트 카페','cafeFour-evening'],['오락실','arcadeRoom-evening'],'player-home-evening'
  ]);
  async function market(closed,spark=false){
   await page.evaluate(([closed,spark])=>{
    const a=__outing,v=a.v(),p='강도윤';v.day=142;v.slot=3;v.running=null;
    v.affection[p]=65;v.met[p]=true;v.talkCount[p]=4;
    const f=a.flirtRecord(p);f.interest=closed?8:0;f.seen={outing1:100,outing2:110};
    Object.assign(a.memoryFor(p).address,{offerDay:100,playerSpeech:'존댓말',npcSpeech:'반말',playerToNpc:'사장님'});
    v.activeEvent={person:p,day:v.day,slot:3,place:'home',venue:'시장 구경',dateEvent:true,description:'',
     dateSpark:spark?{venue:'시장 구경',people:[p]}:null};
    a.render();a.save();
   },[closed,spark]);
  }
  for(const answer of ['다음에 다시 와요.','우리 처음 보는 가게에 가 봐요.']){
   const spark=answer==='우리 처음 보는 가게에 가 봐요.';
   await market(true,spark);
   await clickChoice(page,answer);
   if(spark)await clickChoice(page,'가볍게 웃고 넘어간다');
   const log=await page.locator('#log').textContent();
   assert(log.includes('임시 휴업')&&log.includes('작은 찻집')&&!log.includes('호떡 굽는 냄새')&&!log.includes('호떡 하나 사서'),log);
   assert.equal(await page.evaluate(()=>__outing.v().activeEvent.dateSteps[0].label),answer);
   await page.reload();
   assert.equal(await page.locator('#suggest').getByText(teaChoice,{exact:true}).count(),1);
   await clickChoice(page,teaChoice);
   assert((await page.locator('#log').textContent()).includes(teaChoice));
   assert(!(await page.locator('#log').textContent()).includes('도윤 씨만의'));
  }
  await market(false);
  assert((await page.locator('#log').textContent()).includes('호떡 하나 사서'));
  await clickChoice(page,'좋아요. 반씩 나눠 먹어요.');
  await clickChoice(page,teaChoice);
  assert((await page.locator('#log').textContent()).includes(teaChoice));
  console.log('RELEASE OUTINGS: booked and restored friend venues, both closed-stall branches, normal market and agreed address passed');
 }finally{await context.close()}
}

async function relationshipCorrectionsPlay(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 const api=bindings+',phoneData,jealousPhoneScript,npcAutonomyVoices,npcVenueOfferLine,acceptNpcOffer,dateBookingSlots,homeAffectionScene,touchContext,revisedStoryById,revisedStorySpeech,revisedStoryRows,withAddress,thread:p=>{phoneSelected=p;switchTab("phone");renderPhone()}';
 try{
  await openHook(page,html,'__rel',api);await startNew(page,'김연화','__rel');
  const labels=await page.evaluate(()=>{
   const a=__rel,v=a.v(),p='서이준',f=a.flirtRecord(p);
   f.touches.push({day:90,type:'손잡기',scene:'home2'});v.day=Array.from({length:10},(_,i)=>120+i).find(d=>!a.touchContext(p,d).tired);v.slot=1;
   v.romance[p]='dating';const cached=a.homeAffectionScene(p,f);v.romance[p]='none';
   v.activeEvent={person:p,day:v.day,slot:1,place:'home',venue:'홈데이트',homeScene:4,dateEvent:true,description:'',homeAffection:cached,dateSpark:null};
   a.save();return [cached[5],a.homeAffectionScene(p,f)[5]];
  });
  assert.deepEqual(labels,['입맞춤','손잡기']);
  await page.reload();await page.waitForFunction(()=>window.__rel&&__rel.v().activeEvent.homeAffection?.[5]==='손잡기');
  assert.doesNotMatch(await page.locator('#log').textContent(),/입 맞|입맞춤|입술/);
  await clickChoice(page,0);
  assert.doesNotMatch(await page.locator('#log').textContent(),/입 맞|입맞춤|입술/);
  assert.equal(await page.evaluate(()=>__rel.flirtRecord('서이준').touches.at(-1).type),'손잡기');
  const resumed=await page.evaluate(()=>{
   const a=__rel,v=a.v(),p='서이준',f=a.flirtRecord(p),e=v.activeEvent;
   v.romance[p]='dating';e.homeAffection=a.homeAffectionScene(p,f);e.answered=false;e.homeEvening=null;a.render();
   const datingPrompt=document.querySelector('#log').textContent;
   v.romance[p]='none';e.answered=true;e.homeTouchText='이준의 입술이 짧게 닿았다.';
   const before=JSON.stringify(f.touches);a.render();
   return [datingPrompt,document.querySelector('#log').textContent,document.querySelector('#suggest').textContent,before===JSON.stringify(f.touches)];
  });
  assert.match(resumed[0],/입 맞추고 싶/);assert.doesNotMatch(resumed[1],/입 맞|입술/);
  assert.equal(resumed[2],'일정 계속하기');assert.equal(resumed[3],true);
  const stories=await page.evaluate(()=>{
   const a=__rel,v=a.v(),p='오세린',s=a.revisedStoryById['08-02'];
   Object.assign(a.memoryFor(p).address,{npcSpeech:'반말',playerSpeech:'존댓말',playerToNpc:'언니',offerDay:30});
   v.activeEvent={person:p,day:v.day,slot:2,place:'clinic',personalStory:{richId:s.id,step:1,options:[]},description:'',answered:true,richChoice:'B'};
   a.render();return document.querySelector('#log').textContent;
  });
  assert.match(stories,/푹 쉬게 해 주세요/);
  assert.match(stories,/언니는 상대가 편해질 때까지 기다려 주는 사람이네요/);
  assert.match(stories,/으음, 되도록 그러려고 해\./);assert.match(stories,/나 역시 누군가가 내 마음을 재촉하는 건 싫거든\./);
  const seen=await page.evaluate(()=>{
   const a=__rel,v=a.v();v.day=145;v.activeEvent=null;v.running=null;
   for(const p of ['서이준','임하나','유지안','공재희','한시우']){
    a.socialRecord(p).contact=true;
    Object.assign(a.memoryFor(p).address,{offerDay:90,playerSpeech:'반말',npcSpeech:'반말',playerToNpc:p==='서이준'?'오빠':'언니'});
    const person='강도윤',s=a.jealousPhoneScript(p,{person,source:'heard',witness:'한시우'});
    s[0]=s[0].replace('강도윤과','강도윤와');
    if(p==='유지안')s[2]='다음엔 지안 씨랑 놀아요.';
    a.phoneData().threads[p]=[{day:140,contextKey:'jealous:139',script:s}];
   }
   a.thread('서이준');a.save();
   return [a.jealousPhoneScript('공재희',{source:'seen',person:'강도윤'})[0],a.jealousPhoneScript('유지안',{source:'heard',witness:'임하나',person:'한시우'})[0],a.withAddress('이준 씨와도','선배님','서이준','player')];
  });
  assert.deepEqual(seen,['지난번 강도윤과 함께 있는 모습을 봤어요.','임하나에게 한시우와 만났다는 이야기를 들었어요.','선배님과도']);
  const thread=page.locator('#phoneThread'),body=async()=>(await thread.locator('[data-history-index]').allTextContents()).join('\n');
  assert.match(await body(),/강도윤과 만났다는/);assert.match(await body(),/……아니, 뭐/);
  await thread.getByRole('button',{name:'오빠와도 둘이 만나고 싶어.'}).click();
  await page.evaluate(()=>__rel.thread('임하나'));
  assert.match(await body(),/요즘 다른 사람이랑도 자주 만나는 것 같아서\. ……나도 다음에 같이 나가고 싶어\./);
  await page.evaluate(()=>__rel.thread('유지안'));
  await thread.getByRole('button',{name:'다음엔 우리 둘이 놀자.'}).click();
  assert.match(await body(),/다음엔 우리 둘이 놀자/);
  await page.evaluate(()=>{
   const a=__rel,p='한시우',v=a.v(),day=Array.from({length:14},(_,i)=>v.day+i+1).find(d=>a.dateBookingSlots(p,d).length&&!a.touchContext(p,d).tired&&!a.touchContext(p,v.day).conflicted);
   if(!day)throw Error('No available date');
   a.phoneData().threads[p]=[{day:v.day,npcOffer:{day,venue:'영화관'},npcLine:a.npcAutonomyVoices[p][1]}];a.thread(p);
  });
  assert.match(await body(),/보고 싶은 영화 생겼어! 같이 보러 갈래\?/);assert.doesNotMatch(await body(),/보드게임/);
  await thread.getByRole('button',{name:/그날 만나/}).click();
  assert.match(await body(),/콜! 그날 영화관에서 봐\./);
  const venue=await page.evaluate(()=>{
   const a=__rel,p='한시우',m=a.phoneData().threads[p][0],venue=a.dateBook()[m.npcOffer.day]?.venue;
   m.offerReply=a.npcAutonomyVoices[p][3];a.save();a.thread(p);
   return [venue,a.npcVenueOfferLine(p,'보드게임 카페'),a.npcVenueOfferLine(p,'보드게임 카페',true)];
  });
  assert.match(await body(),/콜! 그날 영화관에서 봐\./);
  assert.equal(venue[0],'영화관');assert.match(venue[1],/보드게임/);assert.match(venue[2],/게임 설명/);
  console.log('RELEASE RELATIONSHIPS: nonpartner and partner home touch, restored scenes, Serin speech, jealousy texts and Siwoo venue passed');
 }finally{await context.close()}
}

async function doyunDatingPlayerSpeech(browser,html){
 const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
 const p='강도윤',ids=['07','12','16','17','18','19','20'];
 const polite=[
  ['사장님이 해 주시는 거면 다 좋아요.','같이 장 보러 갈까요?'],
  ['카페에만 계셔서 답답하셨어요?','앞으로 자주 산책해요.'],
  ['빨리 퇴근하고 싶으세요?','사장님이 그런 말씀 하셔도 돼요?'],
  ['저 만나려고요?','오늘 좀 잘생기셨던데요.'],
  ['왜요?','양손을 내민다.'],['지금처럼 웃으실 때요.','비밀이에요.'],
  ['그런데요?','오늘은 제가 안 보내 줄 건데요?']
 ];
 try{
  await openHook(page,html,'__doyunDate',bindings+',people,approvedDailyBeat,openingAnswerLabel');
  await startNew(page,'김연화','__doyunDate');
  const checks=await page.evaluate(({p,ids})=>{
   const a=__doyunDate,v=a.v(),address=a.memoryFor(p).address,slot=2;
   // Choose the turn on which Doyun uses the player's name.
   const day=164-((164+a.people.indexOf(p)+slot)%4);
   v.day=day;v.slot=slot;v.running={plan:['휴식','휴식','자유외출','휴식'],slot,notes:[],outing:false};
   v.romance[p]='dating';v.met[p]=true;v.affection[p]=160;v.talkCount[p]=12;a.socialRecord(p).contact=true;
   const ev={person:p,day,slot,place:'cafe',description:'도윤이 앞치마를 벗었다.',answered:false};
   const rows=id=>{
    ev.meetingBeat='daily:'+id;
    return a.approvedDailyBeat(ev).choices.map(c=>a.openingAnswerLabel(ev,c.label));
   };
   const modes={};
   for(const npc of ['반말','존댓말'])for(const player of ['반말','존댓말']){
    Object.assign(address,{offerDay:20,npcSpeech:npc,playerSpeech:player,playerToNpc:'사장님',npcToPlayer:'연화야'});
    modes[npc+player]=ids.map(rows);
   }
   address.playerToNpc='오빠';const other=rows('07')[0],owner=rows('16')[1];
   address.playerSpeech='반말';address.playerToNpc='';const original=rows('07');
   Object.assign(address,{npcSpeech:'반말',playerSpeech:'존댓말',playerToNpc:'사장님'});
   ev.meetingBeat='daily:07';ev.voiceMoment=a.approvedDailyBeat(ev).opening;
   v.activeEvent=ev;a.render();a.save();return {modes,other,owner,original};
  },{p,ids});
  assert.deepEqual(checks.modes['반말존댓말'],polite);assert.deepEqual(checks.modes['존댓말존댓말'],polite);
  assert.deepEqual(checks.modes['반말반말'],checks.modes['존댓말반말']);
  assert.deepEqual(checks.modes['반말반말'][0],['사장님이 해 주는 거라면 다 좋아.','같이 장 보러 갈래?']);
  assert.equal(checks.other,'오빠가 해 주시는 거면 다 좋아요.');assert.equal(checks.owner,'오빠가 그런 말씀 하셔도 돼요?');
  assert.deepEqual(checks.original,['도윤이가 해 주는 거라면 다 좋아.','같이 장 보러 갈래?']);
  // Begin each reply from the same saved, already-offered scene.
  const initialSave=await page.evaluate(()=>localStorage.getItem(__doyunDate.KEY));
  for(const [i,label] of polite[0].entries()){
   if(i)await page.evaluate(saved=>localStorage.setItem(__doyunDate.KEY,saved),initialSave);
   await page.reload();await page.waitForFunction(()=>!!window.__doyunDate);
   await clickChoice(page,label);
   const selected=await page.evaluate(()=>__doyunDate.v().activeEvent.selected);
   assert.equal(selected,checks.original[i]);
   await page.reload();await page.waitForFunction(()=>!!window.__doyunDate);
   const bubbles=await page.locator('#log .bubble').evaluateAll(nodes=>nodes.map(n=>[n.dataset.voice,n.querySelector('.dialogue-text')?.textContent]));
   assert(bubbles.some(([s,t])=>s==='player'&&t===label));
   assert(bubbles.some(([s,t])=>s==='npc'&&t?.includes('먹고 싶은 거 있어?')));
   assert(bubbles.some(([s,t])=>s==='npc'&&t?.includes(i?'장바구니는 내가 들 테니까':'그렇게 말하면 욕심나는데.')));
   assert(!bubbles.some(([s,t])=>s==='player'&&t===checks.original[i]));
  }
  console.log('RELEASE Doyun dating: seven daily encounters, both speakers’ settings, chosen addresses, unchanged action and saved old answer keys passed');
 }finally{await context.close()}
}

async function jihanDailyPlayerSpeech(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  await openHook(page,html,'__jihan',bindings+',approvedDailyBeat,openingAnswerLabel');
  await startNew(page,'김연화','__jihan');
  const day=143,p='백지한';
  const labels=await page.evaluate(({day,p})=>{
   const a=__jihan,v=a.v(),address=a.memoryFor(p).address;
   v.day=day;v.slot=1;v.running={plan:['휴식','부동산 근무','휴식','휴식'],slot:1,notes:[],outing:false};
   v.met[p]=true;v.affection[p]=100;v.talkCount[p]=10;v.romance[p]='dating';a.socialRecord(p).contact=true;
   Object.assign(address,{offerDay:50,npcSpeech:'반말',playerSpeech:'존댓말',npcToPlayer:'연화야',playerToNpc:'지한 씨'});
   const ev={day,slot:1,person:p,place:'realty',description:'유리문 너머로 지한과 눈이 마주쳤다.',answered:false};
   function choices(id){
    ev.meetingBeat='daily:'+id;
    return a.approvedDailyBeat(ev).choices.map(c=>a.openingAnswerLabel(ev,c.label));
   }
   const polite=['16','17','18','19','20'].map(choices);
   address.playerSpeech='반말';address.playerToNpc='';const casual=choices('17');
   address.playerToNpc='오빠';const casualTerm=choices('19')[0];
   address.playerSpeech='존댓말';const politeTerm=choices('17')[0];
   address.playerToNpc='지한 씨';ev.voiceMoment=a.approvedDailyBeat(ev).opening;
   v.activeEvent=ev;a.render();a.save();
   return {polite,casual,casualTerm,politeTerm};
  },{p,day});
  assert.deepEqual(labels.polite,[
   ['못 기다렸어요?','저도 연락하려고 했어요.'],
   ['지한 씨한테 보여 주려고요.','그냥 제가 좋아서 꾸민 건데요?'],
   ['매듭을 직접 묶어 준다.','혼자서도 잘 매잖아요.'],
   ['지한 씨도 질투해요?','질투하는 모습도 보고 싶어요.'],
   ['매일 보고 싶어요?','제가 있으면 뭐 하고 싶은데요?']
  ]);
  assert.deepEqual(labels.casual,['지한이 보여 주려고.','그냥 나 좋으라고 꾸민 건데?']);
  assert.equal(labels.casualTerm,'오빠도 질투해?');
  assert.equal(labels.politeTerm,'오빠한테 보여 주려고요.');
  await page.reload();
  await clickChoice(page,labels.polite[1][0]);
  let log=await page.locator('#log').innerText();
  assert(log.includes('누구 보여 주려고 이렇게 꾸몄어?')&&log.includes(labels.polite[1][0])&&log.includes('그래? 아주 마음에 드는 대답인데.'),log);
  assert.equal(await page.evaluate(()=>__jihan.v().activeEvent.selected),'지한이 보여 주려고.');
  // The legacy save stored only the original choice text, including for an answered scene.
  await page.reload();
  log=await page.locator('#log').innerText();
  assert(log.includes(labels.polite[1][0])&&!log.includes('지한이 보여 주려고.'),log);
  console.log('RELEASE JIHAN: player speech in five dating encounters, custom address, old options and answered saves passed');
 }finally{await context.close()}
}

async function taeoPhoneSpeech(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  const api=bindings+',phoneData,nextMeetReply,dateConfirmLines,thread:()=>{phoneSelected="정태오";switchTab("phone");renderPhone()}';
  await openHook(page,html,'__taeo',api);await startNew(page,'김연화','__taeo');
  await page.evaluate(()=>{
   const a=__taeo,v=a.v(),p='정태오';v.day=167;v.activeEvent=null;v.running=null;
   a.socialRecord(p).contact=true;
   Object.assign(a.memoryFor(p).address,{offerDay:30,playerSpeech:'존댓말',npcSpeech:'반말'});
   a.phoneData().threads[p]=[
    {day:164,script:['오늘 즐거웠습니다.','','저도요.','감사합니다.','또 둘이 만나고 싶어요.',a.nextMeetReply(p,164)]},
    {day:166,booking:true,playerLine:'8월 19일 저녁에 시장 구경 같이 갈래요?',npcLine:a.dateConfirmLines[p][0],reply:1},
    {day:166,booking:true,playerLine:'그날 봬요.',npcLine:a.dateConfirmLines[p][0],reply:1,replySpeech:{player:'존댓말',npc:'존댓말'}}
   ];
   a.save();a.thread();
  });
  const messages=page.locator('#phoneThread .phone-message-group'),first=messages.nth(0),second=messages.nth(1);
  await first.getByRole('button',{name:'또 둘이 만나고 싶어요.',exact:true}).click();
  assert.match(await first.textContent(),/다음 일정 확인해 볼게\./);
  assert.match(await second.locator('.me').textContent(),/같이 갈래요\?/);
  assert.match(await second.textContent(),/알겠어\. 시간 맞춰 갈게\./);
  assert.match(await messages.nth(2).textContent(),/알겠습니다\. 약속 시간에 맞춰 가겠습니다\./);
  await page.evaluate(()=>{
   const a=__taeo,p='정태오',messages=a.phoneData().threads[p];
   messages[0].script[5]='다음 일정을 확인해 보겠어.';
   messages[1].npcLine='알겠어. 약속 시간에 맞춰 가겠어.';
   a.memoryFor(p).address.npcSpeech='존댓말';a.save();
  });
  await page.reload();await page.evaluate(()=>__taeo.thread());
  assert.match(await first.textContent(),/다음 일정 확인해 볼게\./);
  assert.match(await second.textContent(),/알겠어\. 시간 맞춰 갈게\./);
  assert.doesNotMatch(await messages.allTextContents().then(x=>x.join(' ')),/보겠어\.|가겠어\./);
  console.log('RELEASE TAEO: dated formal and casual SMS, player invitation, legacy replies after reload passed');
 }finally{await context.close()}
}

async function doyunCafeRegisters(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 const question=[
  '기분이 안 좋을 때는 혼자 있는 게 편하세요? 아니면 누가 옆에 있어 주는 게 좋아요?',
  '기분이 안 좋을 때는 혼자 있는 게 편해? 아니면 누가 옆에 있어 주는 게 좋아?'
 ];
 const lines=[
  ['혼자 생각을 정리하는 게 좋아요.','혼자 생각을 정리하는 게 좋아.'],
  ['누가 옆에 있어 주면 좋겠어요.','누가 옆에 있어 주면 좋겠어.']
 ];
 const answers=[
  ['그래요? 그럼 괜찮아질 때까지 기다릴게요.','그렇구나. 그럼 괜찮아질 때까지 기다릴게.'],
  ['그럼 나중에라도 생각나면 연락하세요. 제가 말동무는 잘해요.','그럼 나중에라도 생각나면 연락해. 내가 말동무는 잘해.']
 ];
 try{
  await openHook(page,html,'__cafe',bindings+',approvedDailyBeat');await startNew(page,'김연화','__cafe');
  for(const npc of [0,1])for(const player of [0,1])for(const option of [0,1]){
   await page.evaluate(({npc,player})=>{
    const a=__cafe,v=a.v(),p='강도윤',day=77;
    v.day=day;v.slot=1;v.running={plan:['휴식','아르바이트','휴식','휴식'],slot:1,notes:[],outing:false};
    v.met[p]=true;v.affection[p]=65;v.talkCount[p]=4;v.romance[p]='none';a.socialRecord(p).contact=true;
    Object.assign(a.memoryFor(p).address,{offerDay:day-10,npcSpeech:npc?'반말':'존댓말',playerSpeech:player?'반말':'존댓말',npcToPlayer:'',playerToNpc:'사장님'});
    v.activeEvent={day,slot:1,person:p,place:'cafe',description:'카페에서 아르바이트를 했다.',meetingBeat:'daily:15',voiceMoment:'기분이 안 좋을 때는 혼자 있는 게 편하세요, 아니면 누가 옆에 있어 주는 게 좋아요?',answered:false};
    a.render();a.save();
   },{npc,player});
   assert((await page.locator('#log').textContent()).includes(question[npc]));
   const choices=await page.locator('#suggest button').allTextContents();
   for(const pair of lines)assert(choices.includes(pair[player]),JSON.stringify(choices));
   await clickChoice(page,lines[option][player]);
   if(npc===1&&player===0){
    await page.reload();await page.waitForFunction(()=>window.__cafe&&__cafe.v().activeEvent?.answered);
   }
   const log=await page.locator('#log').textContent();
   for(const line of [question[npc],lines[option][player],answers[option][npc]])assert(log.includes(line),log);
  }
  console.log('RELEASE DOYUN CAFE: both answers in all four register combinations, plus mixed-register saves after reload passed');
 }finally{await context.close()}
}

async function conversationalOutingChoices(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  await openHook(page,html,'__spoken',bindings+',dateLines,flirtOutingThree');await startNew(page,'김연화','__spoken');
  const scenes=[
   ['임하나','직원분한테 행주 좀 빌릴까요?','직원분한테 행주 좀 빌릴까?','네. 제가 물어보고 올게요.','응. 내가 물어보고 올게.'],
   ['정태오','다른 길로 가 볼까요?','다른 길로 가 볼까?','좋습니다. 지도를 같이 보시죠.','좋아. 지도 같이 보자.'],
   ['백지한','근처에 뭐가 있나 같이 볼까요?','근처에 뭐가 있나 같이 볼까?','네. 이번에는 같이 고르죠.','응. 이번엔 같이 고르자.']
  ];
  for(const [p,polite,casual,npcPolite,npcCasual] of scenes){
   for(const [player,npc] of [[0,1],[1,0],...(p==='임하나'?[[1,1],[0,0]]:[])]){
    await page.evaluate(({p,player,npc})=>{
     const a=__spoken,v=a.v(),raw=a.flirtOutingThree[p],venue=raw[0],day=142;
     v.day=day;v.slot=3;v.activeEvent=null;v.running=null;v.met[p]=true;v.affection[p]=65;v.talkCount[p]=4;
     const f=a.flirtRecord(p);f.interest=8;f.seen={outing1:100,outing2:110};
     Object.assign(a.memoryFor(p).address,{offerDay:90,playerSpeech:player?'반말':'존댓말',npcSpeech:npc?'반말':'존댓말'});
     const main=a.dateLines[p][0]===venue,count=p==='임하나'?(main?3:1):(main?1:0);
     v.activeEvent={person:p,day,slot:3,venue,place:'home',dateEvent:true,dateChronology:true,description:'',
      dateSteps:Array.from({length:count},()=>({label:'같이 걸어요.',reply:'좋아요.'})),dateSpark:null,flirtOuting:{id:'outing3',npcLine:raw[2]}};
     a.render();a.save();
    },{p,player,npc});
    const expected=player?casual:polite;
    if(p==='임하나'){
     const opening=await page.locator('#log').textContent();
     assert(opening.includes(npc?'미안해. 모처럼 같이 나왔는데 내가…':'죄송해요. 모처럼 같이 나왔는데 제가…'),opening);
    }
    await clickChoice(page,expected);
    await page.reload();await page.waitForFunction(()=>window.__spoken&&__spoken.v().activeEvent.flirtOuting?.answer);
    const log=await page.locator('#log').textContent();
    assert(log.includes(expected)&&log.includes(npc?npcCasual:npcPolite),log);
    assert.doesNotMatch(log,/직원에게 도움을 요청|다른 경로를 같이 찾아|죄송해\./);
    const saved=await page.evaluate(p=>__spoken.v().activeEvent.flirtOuting.answer.label===__spoken.flirtOutingThree[p][5],p);
    assert(saved,'Legacy choice identity changed');
   }
  }
  console.log('RELEASE OUTING VOICES: spill apology and help, detour and restaurant choices, mixed registers and restored answers passed');
 }finally{await context.close()}
}

async function taeoDialogueAudit(browser,html){
 const context=await browser.newContext(),page=await context.newPage();
 try{
  const api=bindings+',approvedTaeoCasual,formatSpeech,personalSocialVoice,reunionLines,phoneData,thread:()=>{phoneSelected="정태오";switchTab("phone");renderPhone()}';
  await openHook(page,html,'__audit',api);await startNew(page,'김연화','__audit');
  const checked=await page.evaluate(()=>{
   const a=__audit,p='정태오',v=a.v();v.day=100;v.slot=1;v.running=null;v.activeEvent=null;
   v.met[p]=true;v.affection[p]=65;a.socialRecord(p).contact=true;
   Object.assign(a.memoryFor(p).address,{npcSpeech:'반말',playerSpeech:'존댓말',offerDay:40});
   for(const row of a.approvedTaeoCasual){
    const side=row.side||'npc';
    for(const raw of [row.source,row.previous,...(row.alsoSeen||[]),row.casual].filter(Boolean)){
     if(a.formatSpeech(p,raw,side,'반말',100)!==row.casual)throw Error('Incorrect Taeo speech: '+raw);
    }
    if(a.formatSpeech(p,row.source,side,'존댓말',100)!==row.source)throw Error('Formal manuscript changed: '+row.source);
   }
   for(const text of ['알겠어.','잘 모르겠어.','이런 날이 많으면 좋겠어.','조카가 올려다보기 힘들겠어.']){
    if(a.formatSpeech(p,text,'npc','반말',100)!==text)throw Error('Natural ending changed: '+text);
   }
   if(a.formatSpeech('한시우','못 하겠어.','npc','반말',100)!=='못 하겠어.')throw Error('Other character changed');
   if(a.formatSpeech(p,'긴장이 풀리는군요.','npc','반말',100)!=='긴장이 풀리네.')throw Error('Conjugation of 풀리는군요');
   v.activeEvent={day:100,slot:1,person:p,place:'police',description:'순찰을 마친 태오와 눈이 마주쳤다.',reunion:true};
   a.render();a.save();return a.approvedTaeoCasual.length;
  });
  assert(checked>0);
  const log=page.locator('#log');
  assert((await log.textContent()).includes('지난번에 보낸 문자 기억하고 있어. 다시 보니까 좋네.'));
  await clickChoice(page,'저도 오늘 만나서 좋아요.');
  assert((await log.textContent()).includes('나도 반가워. 다음에 또 봐.'));
  await page.evaluate(()=>{
   const a=__audit,ev=a.v().activeEvent;
   ev.reunionOpening='지난번에 보내신 문자 기억하고 있어. 다시 보게 되어 좋아.';
   ev.reunionAnswer.reply='나도 반가워. 다음에 또 보겠어.';a.save();
  });
  await page.reload();await page.waitForFunction(()=>window.__audit&&__audit.v().activeEvent?.reunionAnswer);
  assert((await log.textContent()).includes('다시 보니까 좋네.'));
  assert((await log.textContent()).includes('다음에 또 봐.'));
  await page.evaluate(()=>{
   const a=__audit,v=a.v(),p='정태오';v.activeEvent={day:100,slot:1,person:p,place:'home',venue:'근교 나들이',dateEvent:true,answered:true,
    description:'',dateSpark:null,dateSteps:[{label:'같이 걸어요.',reply:'좋아요.'},{label:'좋아요.',reply:'좋아요.'},{label:'다음에 또 봐요.',reply:'좋아요.'}],
    heartMoment:{i:0,answer:{label:'네. 저도 잡고 싶어요.',reply:'…고마워. 조금 긴장되는네.',warm:true,accepted:true}}};
   a.render();a.save();
  });
  assert((await log.textContent()).includes('…고마워. 조금 긴장되네.'));
  assert.doesNotMatch(await log.textContent(),/긴장되는네/);
  await page.evaluate(()=>{
   const a=__audit,p='정태오';a.v().activeEvent=null;
   a.phoneData().threads[p]=[{day:97,booking:true,playerLine:'다음에 봬요.',npcLine:'다음에 또 보겠어.',reply:1,replySpeech:{player:'존댓말',npc:'반말'}},
    {day:98,booking:true,playerLine:'다음에 봬요.',npcLine:'예. 다음에 뵙겠습니다.',reply:1,replySpeech:{player:'존댓말',npc:'존댓말'}}];
   a.save();a.thread();
  });
  const texts=await page.locator('#phoneThread .phone-message-group').allTextContents();
  assert(texts[0].includes('다음에 또 봐.')&&texts[1].includes('예. 다음에 뵙겠습니다.'),JSON.stringify(texts));
  console.log('RELEASE TAEO AUDIT: '+checked+' reviewed lines, original formal speech, saved reunion, handholding typo and dated SMS passed');
 }finally{await context.close()}
}

async function phoneContextAndTrip(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage();
 try{
  const api=bindings+',people,formatSpeech,storyLine,phoneData,friendCheckTexts,friendshipVoices,trianglePartner,triangleTies,triangleRecord,triangleReportNight,reportedOutingReply,afterFriendOutingScript,coupleRecord,friendshipRecord,show:p=>{phoneSelected=p;switchTab("phone")}';
  await openHook(page,html,'__context',api);await startNew(page,'김연화','__context');
  await page.evaluate(()=>{
   const a=__context,v=a.v();v.day=140;v.slot=1;v.running=null;v.activeEvent=null;
   const sn='오세린',hn='임하나',jn='백지한',day=138;
   for(const p of [sn,hn,jn]){
    v.met[p]=true;v.affection[p]=85;v.talkCount[p]=9;a.socialRecord(p).contact=true;
    Object.assign(a.memoryFor(p).address,{offerDay:40,npcSpeech:'반말',playerSpeech:'존댓말'});
   }
   const samples={'소금빵이요.':'소금빵이야.','연근조림이요.':'연근조림이야.','소금빵이에요.':'소금빵이야.',
    '라테요.':'라테야.','라테예요.':'라테야.','소금빵이야.':'소금빵이야.','생선구이요.':'생선구이야.',
    '작은 메모지요.':'작은 메모지야.','아직이요.':'아직.','둘이요?':'둘이?','같이요?':'같이?',
    '칼도 없이요.':'칼도 없이.','빵이 맛있어요.':'빵이 맛있어.','연근조림이 맛있어.':'연근조림이 맛있어.',
    '담요.':'담요.','알겠어.':'알겠어.','소금빵이.':'소금빵이야.','연근조림이.':'연근조림이야.'};
   for(const p of a.people)for(const side of ['npc','player'])for(const [raw,expected] of Object.entries(samples)){
    if(a.formatSpeech(p,raw,side,'반말',day)!==expected||a.formatSpeech(p,raw,side,'존댓말',day)!==raw)
     throw Error('Register: '+p+' '+side+' '+raw);
   }
   const ev={person:hn,day};if(a.storyLine(hn,'소금빵이요.',false,false,ev)!=='소금빵이야.'||
     a.storyLine('김연화','소금빵이.',true,true,ev)!=='소금빵이.')throw Error('Story speech or typed text');
   for(const p of a.people){
    const script=a.afterFriendOutingScript(p,137,day);
    if(script[0]===a.friendshipVoices[p][2]||script[5]===a.friendshipVoices[p][3]||!script[5])throw Error('Wrong SMS source: '+p);
    for(const level of [0,2])if(a.trianglePartner[p].includes(a.reportedOutingReply(p,level)))throw Error('Face-to-face reply: '+p);
   }
   if(!a.afterFriendOutingScript(jn,135,138)[0].startsWith('지난번엔'))throw Error('Wrong time reference after several days');
   const raw=a.friendshipVoices[sn],old=[raw[2],'지난번처럼 편하게 시간 보내요.','좋았어요. 또 놀아요.',raw[4],'요즘 어떻게 지내요?',raw[3]];
   const threads=a.phoneData().threads;
   threads[sn]=[{day:135,smsId:'03',reply:1},{day,contextKey:'friend:after:137',friendMessage:true,script:old,reply:2,
    calledOpening:'연화야, '+a.formatSpeech(sn,raw[2],'npc','반말',day),callAtSend:'연화야',speechAtSend:{npc:'반말'},replySpeech:{player:'존댓말',npc:'반말'}},
    {day:139,contextKey:'friend:after:138',friendMessage:true,script:a.afterFriendOutingScript(sn,138,139),speechAtSend:{npc:'존댓말'}}];
   threads[hn]=[{day,index:0,script:a.friendCheckTexts[hn][0],reply:1}];
   v.romance[jn]='dating';a.coupleRecord(jn).since=45;a.memoryFor(jn).feelings.security=90;a.coupleIssueRecord(jn).resolved=2;
   const first='정태오에게 수영장에서 오세린와 함께 계셨다는 이야기를 들었어요.\n';
   threads[jn]=[{day:137,booking:true,playerLine:'',npcLine:first+a.trianglePartner[jn][1],reply:1,speechAtSend:{npc:'반말'}},
    {day,booking:true,playerLine:'',npcLine:first+a.trianglePartner[jn][1],reply:1,speechAtSend:{npc:'존댓말'}}];
   a.triangleRecord(jn).reports.push({key:'regression',day:139,place:'pool',other:'오세린',witness:'정태오'});
   a.triangleReportNight(140);a.triangleReportNight(140);
   if(threads[jn].filter(m=>m.reportedOuting).length!==1)throw Error('Report duplicated or absent');
   v.running={plan:['휴식','휴식','휴식','휴식'],slot:1,notes:[],outing:false};
   v.activeEvent={person:jn,place:'realty',day:140,slot:1,description:'근무 중',answered:false};
   a.save();a.show(sn);
  });
  const thread=page.locator('#phoneThread'),text=()=>thread.innerText();
  assert((await text()).includes('연근조림이야.'));
  assert((await text()).includes('연화야, 지난번에 같이 간 카페, 차 맛있었지?'));
  assert((await text()).includes('잘 지내. 요즘은 집에 오면 차 한 잔 마시면서 책 읽어.'));
  assert((await text()).includes('지난번에 같이 간 카페, 차 맛있었죠?'));
  await thread.getByRole('button',{name:'요즘 어떻게 지내요?',exact:true}).click();
  assert(!(await text()).includes('마음이 복잡'));
  await page.evaluate(()=>__context.show('임하나'));assert((await text()).includes('소금빵이야.'));
  await page.evaluate(()=>__context.show('백지한'));
  const rendered=await text();
  assert(rendered.includes('수영장에서 오세린과 함께')&&rendered.includes('둘이 재밌게 놀았어? 다음엔 나랑도 가자.')&&rendered.includes('둘이 재밌게 놀았어요? 다음엔 저랑도 가요.')&&!rendered.includes('여기서 만날 줄'));
  const travel=thread.locator('details[data-travel="ordinary"]');await travel.locator('summary').click();
  const day=Number(await travel.locator('[aria-label="여행 날짜"]').inputValue());
  const slot=Number(await travel.locator('[aria-label="여행 출발 시간대"]').inputValue());
  const button=travel.getByRole('button',{name:'계절 여행 예약 (80,000원)',exact:true});
  assert(day>140&&await button.isEnabled());await button.click();await travel.getByText(/여행 예약 완료/).waitFor();
  const check=()=>page.evaluate(({day,slot})=>{
   const a=__context,v=a.v(),book=a.dateBook();return book[day]?.trip.stage===1&&book[day].slot===slot&&
    book[day+1]?.trip.stage===2&&book[day].trip.id===book[day+1].trip.id&&v.running?.slot===1&&v.activeEvent?.description==='근무 중';
  },{day,slot});
  assert(await check());await page.reload();await page.waitForFunction(()=>!!window.__context);assert(await check());
  await page.evaluate(()=>__context.show('오세린'));assert(!(await text()).includes('마음이 복잡'));
  await page.evaluate(()=>{
   const a=__context;a.friendshipRecord('오세린').bond=true;a.socialRecord('오세린').friendship=6;
   a.v().money=79999;a.show('오세린');
  });
  await travel.locator('summary').click();
  assert(await travel.getByText('여행에 80,000원이 필요해요.').isVisible());
  assert(!(await button.isEnabled()));
  await page.evaluate(()=>{__context.v().money=80000;__context.show('오세린')});
  await travel.locator('summary').click();
  const friendDay=Number(await travel.locator('[aria-label="여행 날짜"]').inputValue());
  assert(friendDay>140);await button.click();await travel.getByText(/여행 예약 완료/).waitFor();
  const booked=await page.evaluate(day=>{
   const plans=__context.dateBook(),trip=plans[day].trip;
   return trip.group===true&&trip.people.includes('오세린')&&plans[day+1].trip.id===trip.id;
  },friendDay);
  assert(booked&&await check());
  console.log('RELEASE verified dated friend/outing texts, noun answers, and two-day reservation during an active scene after reload');
 }finally{await ctx.close()}
}


function checkCoupleMugs(a,approved){
 const p='서이준',j='백지한',name='커플 머그컵',v=a.v(),address=a.memoryFor(p).address;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 v.day=100;v.running=null;v.activeEvent=null;v.finished=false;v.gifts={};v.giftHistory={};v.money=500000;
 v.romance[p]=v.romance[j]='none';v.met[p]=v.met[j]=true;v.affection[p]=425;v.affection[j]=100;
 Object.assign(address,{offerDay:20,playerSpeech:'존댓말',npcSpeech:'반말'});
 function give(person,day,gain,reaction,expected){
  v.day=day;a.renderSim();a.switchTab('relations');
  const card=Array.from(document.querySelectorAll('#relationships .relationship-card')).find(e=>e.querySelector('b')?.textContent===person);
  const button=Array.from(card.querySelectorAll('button')).find(b=>b.textContent==='선물하기');
  button.click();document.getElementById('giftItem').value=name;
  const before=v.affection[person],money=v.money;document.getElementById('gift').click();
  const feedback=document.getElementById('giftFeedback').textContent;
  check(v.affection[person]===before+gain&&v.money===money-24000,feedback);
  check(v.giftHistory[person][name].reaction===reaction,feedback);
  if(expected)check(feedback.includes(expected),feedback);
  return feedback;
 }
 give(p,100,0,'보통');
 v.romance[p]='dating';v.romance[j]='dating';
 give(j,108,-2,'부담스러워함');
 give(p,109,3,'좋아함',approved.casual);
 const repeated=give(p,115,1,'좋아함');
 check(!/요[.!?]|습니다/.test(repeated),'반말 반복 선물: '+repeated);
 address.npcSpeech='존댓말';address.playerSpeech='반말';
 give(p,122,3,'좋아함',approved.polite);
 address.npcSpeech='반말';address.playerSpeech='존댓말';
 give(p,129,3,'좋아함',approved.casual);
 a.save();
}

async function giftPreferencesPlay(browser,html){
 const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const added=[["고양이 츄르",3000,"서이준"],["LP 클리닝 브러시",8000,"백지한"],["와인 오프너",12000,"백지한"],["LP 레코드",22000,"백지한"],["수영용 안티포그",6000,"정태오"],["수면 안대",6000,"임하나"],["온열 찜질팩",8000,"임하나"],["동물 자수 파우치",8000,"오세린"],["동물 에세이",10000,"오세린"],["스포츠 양말",7000,"정태오"],["가죽 안경집",22000,"서이준"],["손목시계",68000,"서이준"],["금속 볼펜",24000,"서이준"]];
 const people=["공재희","서이준","강도윤","한시우","정태오","백지한","임하나","차유리","오세린","유지안"];
 try{
  await openHook(page,html,'__gifts',bindings+',items,giftPrefs');
  await startNew(page,'선물 검증','__gifts');
  await page.evaluate(people=>{
   const a=__gifts,v=a.v();v.day=20;v.finished=false;v.activeEvent=null;v.running=null;v.money=2000000;
   v.gifts={};v.giftHistory={};v.romance={};for(const p of people){v.met[p]=true;v.affection[p]=50;}a.renderSim();a.save();
  },people);
  await page.locator('[data-tab="relations"]').click();
  async function give(p,name,cost,gain,reaction){
   const card=page.locator('#relationships .relationship-card').filter({has:page.locator('b').filter({hasText:new RegExp('^'+p+'$')})});
   await card.getByRole('button',{name:'선물하기',exact:true}).click();
   await page.locator('#giftItem').selectOption(name);
   const before=await page.evaluate(p=>{const v=__gifts.v();return {money:v.money,aff:v.affection[p],day:v.day}},p);
   await page.locator('#gift').click();
   const after=await page.evaluate(({p,name})=>{const v=__gifts.v();return {money:v.money,aff:v.affection[p],day:v.day,history:v.giftHistory[p][name],given:v.gifts[v.day+'-'+p]}},{p,name});
   assert.deepEqual(after,{money:before.money-cost,aff:before.aff+gain,day:before.day,history:{day:before.day,reaction},given:true},p+'/'+name);
  }
  const day=async n=>page.evaluate(n=>{const a=__gifts;a.v().day=n;a.renderSim();a.save()},n);
  for(const p of people)await give(p,'꽃다발',25000,3,'좋아함');
  await day(21);await give('백지한','꽃다발',25000,1,'좋아함');
  await day(28);await give('백지한','꽃다발',25000,3,'좋아함');
  for(let i=0;i<added.length;i++){const [name,cost,p]=added[i];await day(40+i);await give(p,name,cost,6,'매우 좋아함')}
  await day(57);await give('서이준','케이블 정리 키트',15000,3,'좋아함');
  await day(60);
  for(const p of people){
   await page.evaluate(p=>{const a=__gifts,v=a.v();v.romance={};v.romance[p]='dating';a.renderSim();a.save()},p);
   await give(p,'꽃다발',25000,6,'매우 좋아함');
  }
  await page.reload();await page.waitForFunction(()=>!!window.__gifts);await dismissNotices(page);
  assert(await page.evaluate(people=>people.every(p=>__gifts.v().giftHistory[p]['꽃다발'].reaction==='매우 좋아함'&&__gifts.v().giftHistory[p]['꽃다발'].day===60),people));
  await page.locator('[data-tab="relations"]').click();
  const p='오세린',card=page.locator('#relationships .relationship-card').filter({has:page.locator('b').filter({hasText:new RegExp('^'+p+'$')})});
  await card.getByRole('button',{name:'선물하기',exact:true}).click();await page.locator('#giftItem').selectOption('꽃다발');
  const money=await page.evaluate(()=>__gifts.v().money);await page.locator('#gift').click();assert.equal(await page.evaluate(()=>__gifts.v().money),money);
  assert((await page.locator('#giftFeedback').textContent()).includes('하루 한 번'));
  assert.deepEqual(errors,[]);
  const mugCopy=JSON.parse(fs.readFileSync('data/approved-ijun-couple-mugs.json','utf8'));
  await page.evaluate('('+checkCoupleMugs.toString()+')(__gifts,'+JSON.stringify(mugCopy)+')');
  console.log('RELEASE gifts: 10 bouquet recipients before and during dating, new favorites, 7-day repeat, reload and daily limit passed');
 }finally{await ctx.close()}
}


async function ijunWatchGiftPlay(browser,html){
 const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const p='서이준';
 try{
  await openHook(page,html,'__watch',bindings+',coupleRecord,dateLines,extraDatePlaces');
  await startNew(page,'시계 선물 검사','__watch');
  await page.evaluate(p=>{
   const a=__watch,v=a.v();v.day=100;v.finished=false;v.activeEvent=null;v.running=null;v.money=400000;
   v.gifts={};v.giftHistory={};v.romance={};v.met[p]=true;v.affection[p]=100;
   v.met['백지한']=true;v.affection['백지한']=80;
   v.romance[p]='dating';a.coupleRecord(p).since=80;
   Object.assign(a.memoryFor(p).address,{npcSpeech:'반말',playerSpeech:'반말',offerDay:80});
   a.renderSim();a.save();
  },p);
  async function date(day,mode='dating',extra=false,steps=0,register='반말'){
   await page.evaluate(({p,day,mode,extra,steps,register})=>{
    const a=__watch,v=a.v();v.day=day;v.romance[p]=mode;v.running=null;
    Object.assign(a.memoryFor(p).address,{npcSpeech:register,playerSpeech:register,offerDay:80});
    const venue=extra?a.extraDatePlaces[p].find(x=>x!=='홈데이트'&&x!==a.dateLines[p][0]):a.dateLines[p][0];
    v.activeEvent={person:p,day,slot:1,place:'home',venue,dateEvent:true,description:'약속 장소에서 만났다.',answered:false,dateChronology:true,dateSpark:null,dateSteps:Array.from({length:steps},()=>({label:'좋아요.',reply:'좋아요.'}))};
    a.save();a.render();
   },{p,day,mode,extra,steps,register});
   await dismissNotices(page);
  }
  const scene=()=>page.evaluate(()=>__watch.v().activeEvent?.ijunWatchGift??null);
  await date(100);assert.equal(await scene(),null,'Watch must not be inferred from dating');
  async function give(person){
   await page.evaluate(()=>{const a=__watch;a.v().activeEvent=null;a.renderSim();a.save()});
   await page.locator('[data-tab="relations"]').click();
   const card=page.locator('#relationships .relationship-card').filter({has:page.locator('b').filter({hasText:new RegExp('^'+person+'$')})});
   await card.getByRole('button',{name:'선물하기',exact:true}).click();
   await page.locator('#giftItem').selectOption('손목시계');await page.locator('#gift').click();
  }
  await give('백지한');await date(101);assert.equal(await scene(),null,'Other recipient must not unlock');
  await give(p);assert.equal(await page.evaluate(p=>__watch.v().giftHistory[p]['손목시계'].reaction,p),'매우 좋아함');
  await date(101);assert.equal(await scene(),null,'Same-day gift must not become retrospective');
  await date(102,'ended');assert.equal(await scene(),null,'Ex-partner must not unlock');
  await date(103,'dating',false,1);assert.equal(await scene(),null,'Existing date must not gain a new arrival scene');
  await date(104);
  assert((await scene())?.opening.includes('이거 회사에서 누가 어디서 샀냐고 물어보더라.'));
  assert.equal(await page.evaluate(p=>__watch.memoryFor(p).facts['gift:watch:worn']??null,p),null,'No use record before a response');
  await page.reload();await page.waitForFunction(()=>!!window.__watch);await dismissNotices(page);
  assert((await scene())?.giftDay===101);
  const before=await page.evaluate(p=>__watch.v().affection[p],p);
  await clickChoice(page,'애인이 사 줬다고 했어?');
  assert.equal((await scene()).answer.reply,'응. 사실이잖아.');
  assert.equal(await page.evaluate(p=>__watch.v().affection[p],p),before+2);
  assert.equal(await page.evaluate(p=>__watch.memoryFor(p).facts['gift:watch:worn'].day,p),104);
  await page.reload();await page.waitForFunction(()=>!!window.__watch);await dismissNotices(page);
  assert((await scene())?.answer);assert.equal(await page.evaluate(p=>__watch.v().affection[p],p),before+2);
  await date(105);assert.equal(await scene(),null,'One-time scene must not repeat');
  // Independent branch of the test: same real gift, polite extra outing, with the completion record reset only in this test.
  await page.evaluate(p=>{const m=__watch.memoryFor(p);delete m.facts['gift:watch:worn'];m.history=m.history.filter(x=>x.id!=='gift:watch:worn')},p);
  await date(106,'dating',true,0,'존댓말');
  assert((await scene())?.opening.includes('지난번에 주신 거, 잘 쓰고 있어요.'));
  await clickChoice(page,'마음에 들었다니 다행이에요.');
  assert((await scene())?.answer.reply.includes('제 취향을 기억하고 계실 줄은 몰랐거든요.'));
  assert.deepEqual(errors,[]);
  console.log('RELEASE Ijun watch: actual recipient and gift day, dating guard, ongoing date guard, two venues/registers, save/reload and one-time reward passed');
 }finally{await ctx.close()}
}

async function checkStoryCursor(a){
 const v=a.v(),p='강도윤',day=165,slot=1;
 v.day=day;v.slot=slot;v.running={plan:['휴식','아르바이트','휴식','휴식'],slot,notes:[]};
 v.romance[p]='dating';v.met[p]=true;v.affection[p]=160;v.talkCount[p]=12;a.socialRecord(p).contact=true;
 const ev={person:p,day,slot,place:'cafe',activity:'아르바이트',description:'카페에서 아르바이트를 했다.\n\n일을 마치자 강도윤이 카운터에서 고개를 들었다.',answered:false,meetingBeat:'daily:15'};
 ev.voiceMoment=a.approvedDailyBeat(ev).opening;
 v.activeEvent=ev;a.render();
 const tick=()=>new Promise(resolve=>setTimeout(resolve,0)),el=id=>document.getElementById(id);
 const current=()=>el('currentLine').querySelector('.dialogue-text')?.textContent;
 const require=(ok,why)=>{if(!ok)throw Error(why+' / 현재 '+current())};
 await tick();
 const advance=el('storyAdvance');
 for(let n=0;n<20&&!advance.hidden;n++){advance.click();await tick()}
 require(advance.hidden,'도입부 끝에 도달하지 못함');
 const choice=el('suggest').querySelector('button'),answer=choice.textContent;
 choice.click();await tick();
 require(current()===answer,'선택 후 읽은 도입부가 재생됨');
 require(!advance.hidden,'후속 대사 없음');
 advance.click();await tick();const reply=current();
 a.render();await tick();require(current()===reply,'같은 장면을 다시 그린 뒤 위치 변경');
 for(let n=0;n<60&&!advance.hidden;n++){advance.click();await tick()}
 const last=current();
 a.add(p,last,false,false,'기본',true);
 a.add(p,'다음 줄',false,false,'기본',true);
 await tick();
 require(current()===last&&!advance.hidden,'같은 문장의 새 발화 누락');
 advance.click();await tick();
 require(current()==='다음 줄','직접 추가된 대화가 이전 줄부터 재생됨');
 v.activeEvent={person:null,place:'clinic',day,description:'새 장면의 첫 지문',answered:false};
 a.render();await tick();require(current()==='새 장면의 첫 지문','새 장면 첫 줄 누락');
}

async function storyCursorPlay(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage();
 try{
  await openHook(page,html,'__release',bindings+',approvedDailyBeat,add');
  await startNew(page,'김연화');
  await page.evaluate('('+checkStoryCursor.toString()+')(__release)');
 }finally{await ctx.close()}
}

async function checkAlleyWitness(a){
 const v=a.v(),p='강도윤',w='서이준',q='차유리',day=165,byId=id=>document.getElementById(id);
 const check=(ok,reason)=>{if(!ok)throw Error(reason)};
 const settle=()=>new Promise(resolve=>setTimeout(resolve,0));
 const buttons=()=>Array.from(byId('suggest').querySelectorAll('button'));
 const near=()=>buttons().find(b=>b.textContent==='눈을 맞추고 입을 맞춘다');
 function withRoll(value,fn){
  const random=Math.random;let calls=0;Math.random=()=>{calls++;return value};
  try{return [fn(),calls]}finally{Math.random=random}
 }
 v.day=day;v.slot=3;v.running={day,slot:3,plan:['휴식','휴식','휴식','휴식'],notes:[]};
 a.beginDating(p);
 check(withRoll(0,()=>a.drawAlleyKissWitness(p))[1]===0,'다른 연인이 없는데 추첨');
 a.beginDating(w);a.setPair(w,p,'secret');
 check(!a.triangleTies[w].includes(p)&&!a.triangleTies[p].includes(w),'접점 없는 조합 필요');
 check(withRoll(0.19999,()=>a.drawAlleyKissWitness(p))[0]===w,'20% 미만의 목격');
 check(withRoll(0.2,()=>a.drawAlleyKissWitness(p))[0]===null,'20% 경계에서 목격');
 a.beginDating(q);a.setPair(q,p,'secret');
 const [miss,rollCount]=withRoll(0.22,()=>a.drawAlleyKissWitness(p));
 check(miss===null&&rollCount===1,'연인 수에 따라 목격 확률이 증가함');
 a.setPair(q,p,'agreed',{[q]:true,[p]:true},{[q]:true,[p]:true});
 a.setPair(w,p,'secret',{}, {[w]:true});
 check(withRoll(0,()=>a.drawAlleyKissWitness(p))[1]===0,'알고 있거나 합의한 연인을 추첨');
 delete a.romanceNetwork().pairs[a.pairKey(w,p)];
 const make=(alley={})=>({day,slot:3,place:'home',person:p,venue:'시장 구경',dateEvent:true,answered:true,triangleChecked:true,
  dateChronology:true,dateFarewellReady:true,dateSpark:null,description:'',dateSteps:Array.from({length:3},()=>({label:'좋아요.',reply:'같이 가요.'})),
  alleyDate:{fromSlot:3,walking:true,...alley}});
 const show=async ev=>{v.activeEvent=ev;a.render();await settle()};
 const choices=async()=>{for(let i=0;i<150&&!byId('storyAdvance').hidden;i++){byId('storyAdvance').click();await settle()}};
 await show(make({kiss:'yes'}));check(!v.activeEvent.alleyDate.witness&&!a.pairState(w,p),'기존 입맞춤에 목격 소급');
 await show(make());await choices();
 const hand=buttons().find(b=>b.textContent.includes('손만 잡고'));
 check(hand,'손잡기 선택지 없음');withRoll(0,()=>hand.click());await settle();
 check(!v.activeEvent.alleyDate.witness&&!a.pairState(w,p),'손만 잡아도 목격');
 await show(make());await choices();check(near(),'입맞춤 선택지 없음');
 withRoll(0.2,()=>near().click());await settle();
 check(v.activeEvent.alleyDate.witness===null&&!a.pairState(w,p),'빗나간 판정이 발각됨');
 v.activeEvent=JSON.parse(JSON.stringify(v.activeEvent));withRoll(0,()=>a.render());await settle();
 check(v.activeEvent.alleyDate.witness===null&&!a.pairState(w,p),'재표시 후 다시 추첨');
 await show(make());await choices();check(near(),'입맞춤 선택지 없음');
 withRoll(0.01,()=>near().click());await settle();await choices();
 const ev=v.activeEvent,issue=a.coupleIssueRecord(w).active;
 check(ev.alleyDate.witness===w&&a.pairState(w,p)?.known[w]&&!a.pairState(w,p).known[p],'목격자만 알게 되어야 함');
 check(issue?.kind==='betrayal'&&issue.other===p,'발각 후속 미연결');
 check(byId('currentLine').innerText.includes('이준과 눈이 마주쳤다.'),'목격 지문 누락');
 check(buttons().length===1&&buttons()[0].textContent==='일정 계속하기','목격 뒤 데이트 종료');
 const count=()=>a.romanceNetwork().history.filter(h=>h.kind==='revealed').length;
 const before=count();a.render();await settle();check(count()===before&&before===1,'같은 목격 중복 처리');
 a.save();
}

async function alleyWitnessPlay(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage();
 try{
  await openHook(page,html,'__release',bindings+',drawAlleyKissWitness,setPair,triangleTies');
  await startNew(page,'김연화');
  await page.evaluate('('+checkAlleyWitness.toString()+')(__release)');
  await page.reload();
  const restored=await page.evaluate(()=>[__release.v().activeEvent.alleyDate.witness,__release.romanceNetwork().history.filter(h=>h.kind==='revealed').length]);
  assert.deepEqual(restored,['서이준',1]);
 }finally{await ctx.close()}
}

async function secondSpringPlay(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage(),p='서이준';
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 try{
  const api=bindings+',lastSpringPhoto,tripControls,tripStart,tripDepartureSlots,finishEvent,displayDate,specialRecord,tripScenes,transferData,validSave';
  await openHook(page,html,'__release',api);
  await startNew(page,'김연화');
  await page.evaluate(p=>{
   const a=__release,v=a.v();v.day=40;a.beginDating(p);a.socialRecord(p).contact=true;
   Object.assign(a.memoryFor(p).address,{playerToNpc:'오빠',playerSpeech:'존댓말',npcSpeech:'반말'});
   v.money=1800000;v.day=365;v.activeEvent=null;v.running=null;v.finished=true;v.christmas={endingDone:true};a.save();
  },p);
  await page.reload();await page.locator('#continueSecondSpring').waitFor();
  assert.match(await page.locator('#clock').innerText(),/1년 차 2월 28일 \(월\)/);
  await page.locator('#continueSecondSpring').click();assert.match(await page.locator('#clock').innerText(),/2년 차 3월 1일 \(화\)/);
  const initial=await page.evaluate(p=>{const a=__release,v=a.v();return [v.day,v.couple[p].since,v.money,a.memoryFor(p).address.playerToNpc,a.memoryFor(p).address.npcSpeech,v.yearBook.money,v.romance[p]]},p);
  assert.deepEqual(initial,[366,40,1800000,'오빠','반말',1800000,'dating']);
  await page.locator('[data-tab="planner"]').click();assert.match(await page.locator('#monthTitle').innerText(),/2년 차 3월/);
  await page.locator('#monthNext').click();await page.locator('#monthNext').click();assert(await page.locator('#monthNext').isDisabled());assert(await page.locator('[data-day="457"]').count());
  await page.locator('[data-tab="life"]').click();assert(await page.locator('#yearReopen').isHidden());

  const tripDay=await page.evaluate(p=>{
   const a=__release,v=a.v(),root=document.createElement('div');document.body.append(root);a.tripControls(p,root);
   const days=root.querySelector('[aria-label="여행 날짜"]'),time=root.querySelector('[aria-label="여행 출발 시간대"]');
   const day=Array.from(days.options,o=>+o.value).find(d=>a.tripDepartureSlots([p],d,false).some(s=>s<3));
   if(!day)throw Error('No daytime spring trip available');
   days.value=day;days.onchange();time.value=a.tripDepartureSlots([p],day,false).find(s=>s<3);root.querySelector('button').click();
   if(a.dateBook()[day+1]?.trip.stage!==2)throw Error('Return day missing');root.remove();return day;
  },p);
  const recalled=JSON.parse(fs.readFileSync('data/approved-second-spring.json','utf8')).springTripPhotoRecall;
  await page.evaluate(({p,tripDay})=>{
   const a=__release,v=a.v(),plan=a.dateBook()[tripDay];v.day=tripDay;v.slot=plan.slot;
   v.running={slot:v.slot,notes:[],plan:['휴식','휴식','휴식','휴식']};
   if(!a.tripStart(plan,v.running))throw Error('Departure failed');
   const t={id:'old-trip',day:52,people:[p],group:false,status:'complete'};
   a.specialRecord().trips.push(t);const id='trip:'+t.id+':1',fact={day:52,detail:'작은 찻집에 들른다'};
   a.memoryFor(p).facts[id]=fact;
   if(a.lastSpringPhoto(p))throw Error('Tea shop counted as a photo');
   fact.detail='벚꽃 아래에서 사진을 찍는다 / 꽃길을 함께 걷는다';
   if(!a.lastSpringPhoto(p)||a.lastSpringPhoto('강도윤'))throw Error('Wrong photo companion');
   a.render();a.save();
  },{p,tripDay});
  await page.reload();await page.locator('#storyArt img').waitFor();
  assert((await page.locator('#log').textContent()).includes(recalled));
  assert.match(await page.locator('#storyArt img').getAttribute('src'),/trip-blossom-view.webp/);
  await clickChoice(page,'벚꽃 아래에서 사진을 찍는다');
  // An optional date spark can precede the evening choices.
  for(let n=0;n<15&&await page.evaluate(()=>__release.v().activeEvent.tripScene.steps.length<2);n++)await clickChoice(page,0);
  assert.match(await page.locator('#storyArt img').getAttribute('src'),/trip-blossom-lodge.webp/);
  await clickChoice(page,'오늘은 각자 편하게 쉰다');await clickChoice(page,'일정 계속하기');
  await page.evaluate(()=>{const a=__release,v=a.v();if(v.activeEvent?.scheduleResult)a.finishEvent();const plan=a.dateBook()[v.day];v.slot=0;v.running={slot:0,notes:[],plan:['휴식','휴식','휴식','휴식']};if(plan?.trip.stage!==2||!a.tripStart(plan,v.running))throw Error('Return failed')});
  await clickChoice(page,'함께 아침 산책을 한다');await clickChoice(page,'일정 계속하기');
  const transfer=await page.evaluate(()=>__release.transferData());
  const bytes=Buffer.from(typeof transfer==='string'?transfer:JSON.stringify(transfer));
  await importFile(page,bytes,'spring.sav');
  assert.deepEqual(await page.evaluate(p=>{const v=__release.v();return [v.day,v.couple[p].since,v.money<v.yearBook.money,__release.specialRecord().trips.some(t=>t.status==='complete'&&t.day>=366)]},p),[tripDay+2,40,true,true]);
  await page.evaluate(()=>{const a=__release,v=a.v();v.activeEvent=null;v.day=457;v.slot=3;v.running={slot:4,doorBooked:true,notes:[],plan:['휴식','휴식','휴식','휴식']};a.advanceDay();});
  assert.match(await page.locator('#clock').innerText(),/2년 차 5월 31일 \(화\)/);
  await verifyEnding(page,'__release',[p]);await page.reload();
  assert.equal(await page.evaluate(()=>__release.v().yearBook.day),457);assert.equal(await page.evaluate(()=>__release.v().day),457);
  assert.deepEqual(errors,[]);console.log('RELEASE second spring: legacy ending, date header, planner, photo memory, two-day trip, save import and season end passed');
 }finally{await ctx.close()}
}


async function residentProfileBookPlay(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await openHook(page,html);
  const open=page.locator('#residentBookOpen'),dialog=page.locator('#residentBookDialog');
  await open.click();
  assert.equal(await page.locator('#residentBookCount').innerText(),'해금 0 / 10명');
  assert.equal(await page.locator('#residentBookName').innerText(),'???');
  assert.deepEqual(await page.locator('#residentBookData dd').allTextContents(),Array(5).fill('??'));
  assert.equal(await page.locator('#residentBookPortrait').getAttribute('alt'),'미해금 주민 실루엣');
  assert.equal(await page.locator('#residentBookPortrait').evaluate(el=>getComputedStyle(el).filter),'brightness(0) saturate(0)');
  assert.equal(await page.locator('#residentBookIndex button').count(),10);
  for(const file of ['ijun','doyun','siwoo','taeo','jihan','hana','yuri','serin','jian','jaehee']){
   const portrait=page.locator('#residentBookPortrait');
   assert.equal(await portrait.getAttribute('src'),'assets/story-busts/'+file+'.webp');
   await portrait.evaluate(el=>el.decode());
   assert.equal(await page.locator('#residentBookName').innerText(),'???');
   assert.deepEqual(await page.locator('#residentBookData dd').allTextContents(),Array(5).fill('??'));
   await page.locator('#residentBookNext').click();
  }
  await page.locator('#residentBookPrev').click();
  assert.equal(await page.locator('#residentBookPosition').innerText(),'10 / 10');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#residentBookPosition').innerText(),'1 / 10');
  await page.locator('#residentBookClose').click();
  assert(!(await dialog.isVisible()));
  await startNew(page,'도감 검사');
  const met=await page.evaluate(()=>Object.entries(__release.v().met).filter(([,yes])=>yes).map(([p])=>p));
  await open.click();
  assert.equal(await page.locator('#residentBookCount').innerText(),'해금 '+met.length+' / 10명');
  await page.locator('#residentBookClose').click();
  await page.evaluate(()=>{const a=__release,v=a.v();v.met={'서이준':true};a.save()});
  await open.click();
  assert.equal(await page.locator('#residentBookPortrait').getAttribute('src'),'assets/resident-cards/ijun.webp');
  assert.equal(await page.locator('#residentBookName').innerText(),'서이준');
  assert.deepEqual(await page.locator('#residentBookData dd').allTextContents(),['29세','181 cm','IT 보안 엔지니어','INTJ','1월 12일']);
  assert.equal(await page.locator('#residentBookPortrait').evaluate(el=>getComputedStyle(el).filter),'none');
  await page.locator('#residentBookPortrait').evaluate(el=>el.decode());
  await page.locator('#residentBookNext').click();
  assert.equal(await page.locator('#residentBookName').innerText(),'???');
  assert.deepEqual(await page.locator('#residentBookData dd').allTextContents(),Array(5).fill('??'));
  await page.locator('#residentBookPortrait').evaluate(el=>el.decode());
  await page.locator('#residentBookClose').click();
  await page.reload();await dismissNotices(page);
  await open.click();
  assert.equal(await page.locator('#residentBookPortrait').getAttribute('src'),'assets/resident-cards/ijun.webp');
  assert.equal(await page.locator('#residentBookName').innerText(),'서이준');
  assert.equal(await page.locator('#residentBookCount').innerText(),'해금 1 / 10명');
  assert.deepEqual(errors,[]);
  console.log('RELEASE RESIDENT BOOK: locked silhouettes, profile fields, pagination, meeting flags and reload passed');
 }finally{await ctx.close()}
}

async function friendContactPlay(browser,html){
 const ctx=await browser.newContext(),page=await ctx.newPage();
 try{
  await openHook(page,html,'__friendContacts',bindings+',initSim,people,deliverPhone,optionalContactDay,phoneData,show:p=>{phoneSelected=p;switchTab("phone")}');
  await startNew(page,'연화','__friendContacts');
  console.log(await page.evaluate(()=>{const a=window.__friendContacts,v=a.initSim(),d=a.phoneData();v.day=130;v.activeEvent=null;v.running=null;
 for(const p of a.people){a.socialRecord(p).contact=false}
 function prep(p){v.met[p]=true;v.affection[p]=100;v.talkCount[p]=10;Object.assign(a.socialRecord(p),{contact:true,friendship:8});}
 const p='한시우';prep(p);a.deliverPhone(v.day);a.show(p);const group=()=>document.querySelector('#phoneThread .phone-message-group:last-child');if(!group().textContent.includes('기록 깨러')||d.threads[p].at(-1).unreadNote)throw Error('Invite/read');group().querySelector('button').click();if(Object.values(a.dateBook()).filter(x=>x.friendOuting&&x.p===p).length!==1)throw Error('booking');if(a.optionalContactDay(130,d))throw Error('duplicate');
 a.socialRecord(p).contact=false;for(const who of ['서이준','백지한','강도윤']){v.day+=10;prep(who);const z=a.socialRecord(who);v.romance[who]='ended';z.exRelationship={day:80};z.aftermath={status:'friend',friendDay:95,history:[]};Object.assign(a.memoryFor(who).address,{offerDay:40,npcSpeech:'반말',playerSpeech:'존댓말',playerToNpc:{서이준:'오빠',백지한:'지한 씨',강도윤:'사장님'}[who]});a.deliverPhone(v.day);a.show(who);const g=group();if(!d.threads[who].at(-1)?.socialContact)throw Error('missing '+who);const btn=g.querySelector('button');if(!btn||!btn.textContent.includes({서이준:'오빠는요?',백지한:'지한 씨는',강도윤:'사장님은'}[who]))throw Error('address '+g.textContent);btn.click();z.contact=false;}
 return '친구 예약, 읽음, 일일 제한과 전 연인 3명 호칭·선택 통과'}));
 }finally{await ctx.close()}
}

async function main(){
 const browser=await chromium.launch({headless:true}),html=fs.readFileSync('index.html','utf8'),failures=[];
 try{
  for(const [name,run] of [['friend-contacts',friendContactPlay],['resident-profile-book',residentProfileBookPlay],['second-spring',secondSpringPlay],['alley-kiss-witness',alleyWitnessPlay],['story-cursor',storyCursorPlay],['ijun-watch-gift',ijunWatchGiftPlay],['gift-preferences',giftPreferencesPlay],['phone-context-trip',phoneContextAndTrip],['taeo-dialogue-audit',taeoDialogueAudit],['conversational-outing-choices',conversationalOutingChoices],['doyun-cafe-registers',doyunCafeRegisters],['taeo-phone-speech',taeoPhoneSpeech],['doyun-dating-player',doyunDatingPlayerSpeech],['jihan-daily-player',jihanDailyPlayerSpeech],['relationship-corrections',relationshipCorrectionsPlay],['free-outing-residents',freeOutingResidentPlay],['outing-continuity',outingContinuityPlay],['resident-rooms',residentRoomPlay],['doorway-kiss',doorwayKissPlay],['parcel-sms',parcelSmsPlay],['household-shop',householdShoppingPlay],['monthly-planner',monthlyPlannerPlay],['screenshot-fixes',screenshotFixes],['legacy-save',legacySave],['multi-play',multiPlay],['ending-cg',endingCgPlay]]){
   try{await run(browser,html)}catch(e){failures.push(name+': '+e.stack);console.error('RELEASE '+name+' failed',e)}
  }
 }finally{await browser.close()}
 if(failures.length)throw Error(failures.join('\n'));
}
module.exports={verifyEnding};
if(require.main===module)main().catch(e=>{console.error(e);process.exit(1)});
