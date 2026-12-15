const exam=$('exam'),reviewKey='psycraft-review-1';
let progress={scores:{},attempt:null,history:[]},tempOnly=false;
try{let r=JSON.parse(!window.inStudy&&localStorage.getItem(reviewKey));if(r?.scores&&Array.isArray(r.history))progress=r}catch{}
const item=id=>BANK.find(x=>x.id===id),mistakes=()=>BANK.filter(x=>progress.scores[x.id]?.correct===false);
function remember(){if(window.inStudy)return;try{localStorage.setItem(reviewKey,JSON.stringify(progress))}catch{tempOnly=true}}
function shuffle(arr){arr=[...arr];for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function resetExam(){silence();exam.replaceChildren()}
function panel(name,desc){const node=el('section','','reviewpanel');if(name)node.append(el('h2',name));if(desc)node.append(el('p',desc));return node}
function practiceWeeks(weeks){
 const ids=weeks.map(w=>COURSE[w-1].id);
 startSet(BANK.filter(x=>weeks.includes(x.week+1)),ids.join(' · ')+' 专项')
}
function startSet(items,mode,timed=false){
 if(!items.length)return;
 if(progress.attempt&&!confirm('开始新练习将结束未完成的一组。已提交的成绩会保留。'))return;
 first('main').hidden=true;exam.hidden=false;syncTabs();
 progress.attempt={mode,items:items.map(x=>x.id),pos:0,records:{},step:'write',draft:'',choice:null,start:Date.now(),timed};remember();playExam()
}
function reviewHome(){
 resetExam();let incorrect=mistakes(),graded=Object.values(progress.scores),n=graded.filter(s=>s.correct).length;
 const top=panel('考前复习','先做题，再核对依据。练习来自 W01–W10，题目根据课程材料改编。');
 top.classList.add('examtop');
 const counts=el('div','','statrow');
 for(const [v,l] of [[graded.length+' 题','已练题目'],[n,'最近答对或自评达标'],[incorrect.length,'还要巩固']]){const block=el('div');block.append(el('b',String(v)),el('small',l));counts.append(block)}top.append(counts);
 if(progress.attempt)top.append(button('继续'+progress.attempt.mode+'　'+(progress.attempt.pos+1)+' · '+progress.attempt.items.length+' →',playExam,'blue'));
 exam.append(top);
 const grid=el('div','','rgrid');exam.append(grid);
 const menus=[['十分钟自测','每周一道客观题，先独立作答，交卷后查看解析。','开始自测',()=>startSet(COURSE.map((c,i)=>shuffle(BANK.filter(x=>x.week===i&&x.opts))[0]),'十分钟自测',true)],['简答与案例','每周一题。写下答案，对照三个采分点自评。','练习简答',()=>startSet(shuffle(BANK.filter(x=>x.criteria)),'简答与案例')],['错题重练','最近答错或采分点未勾全的题会留在这里。','重练 '+incorrect.length+' 题',()=>startSet(shuffle(incorrect),'错题重练')]];
 menus.forEach(([t,d,l,fn],i)=>{let p=panel(t,d);let b=button(l,fn,i===0?'blue':'');b.disabled=i===2&&!incorrect.length;p.append(b);grid.append(p)});
 const panel2=panel('按周复习','每周 3 题，包含单选、判断改错和简答或案例。');const g=el('div','','byweek');
 COURSE.forEach((c,i)=>{const bank=BANK.filter(x=>x.week===i),b=button('',()=>startSet(bank,c.id+' 专项'));b.append(el('b',c.id+'　'+c.title),el('small',bank.filter(x=>progress.scores[x.id]?.correct).length+' 题达标'));g.append(b)});panel2.append(g);exam.append(panel2);exam.append(textPractice());
 if(incorrect.length){const list=panel('错题本');for(const x of incorrect)list.append(button(COURSE[x.week].id+'　'+x.q,()=>startSet([x],'错题回看'),'choice'));exam.append(list)}
 if(progress.history.length){const h=panel('最近完成');progress.history.slice(0,5).forEach(x=>h.append(el('p',x.date+'　'+x.mode+'　'+x.ok+' 题达标，共 '+x.count+' 题')));exam.append(h)}
 const end=el('div','','line spread');end.append(button('清空个人复习记录',()=>{if(!confirm('清空复习进度、未完练习和错题本？'))return;progress={scores:{},attempt:null,history:[]};remember();reviewHome()}));exam.append(end)
}
let tick;
function addSolution(p,x){if(x.week===9)window.noteStudy?.("查看第十周解析");
 p.append(el('h3',x.opts?'参考判断　'+x.opts[x.key]:'参考思路'));
 if(x.criteria){for(let k of x.criteria)p.append(el('p',k))}else p.append(el('p',x.why));
 const ref=x.week===9&&x.id!=='CW10'?11:WEEK_CH[x.week],ch=BOOK[ref-1];
 p.append(el('small',reference(COURSE[x.week])));
 const jump=button(ch.role+' · 第 '+ref+' 章 ↗',()=>{openBook(ref,0);window.scrollTo(0,0)});
 const row=el('div','','line');
 row.append(button('▷ 听解析',()=>speak(x.why,x.id)),jump,button('回到这周讲解 ↗',()=>{if(x.week===9)window.noteStudy?.('从解析返回第十周');state.steps[COURSE[x.week].id]=0;openWeek(x.week);window.scrollTo(0,0)}));p.append(row);
}
function playExam(){
 resetExam();clearInterval(tick);const a=progress.attempt;if(!a)return reviewHome();
 const x=item(a.items[a.pos]);const p=panel();p.classList.add('paper');exam.append(p);
 const head=el('div','','line spread');head.append(button('← 保存并返回',reviewHome),el('b',a.mode+'　第 '+(a.pos+1)+' 题，共 '+a.items.length+' 道'));p.append(head);
 let clock=el('span','','clock');head.append(clock);
 if(a.timed){
  const time=()=>{if(!p.isConnected||exam.hidden){clearInterval(tick);return}const s=Math.ceil(600-(Date.now()-a.start)/1000);if(s<=0){clearInterval(tick);finishSet(true);return}clock.textContent=String(Math.floor(s/60)).padStart(2,'0')+' : '+String(s%60).padStart(2,'0')};if(Date.now()-a.start>=600000)return finishSet(true);time();tick=setInterval(time,500)
 }
 const meta=el('small',COURSE[x.week].id+'　·　'+x.kind+(a.timed?'　·　退出后计时继续':''));p.append(meta,el('h2',x.q));
 const record=a.records[x.id];if(x.opts){
 x.opts.forEach((t,i)=>{const b=button((x.opts.length>2?'ABCD'[i]+'　':'')+t,()=>{a.choice=i;remember();[...p.querySelectorAll('.choice')].forEach((z,j)=>z.classList.toggle('chosen',j===i));submit.disabled=false},'choice');if(i===(record?.answer??a.choice))b.classList.add('chosen');if(record){b.disabled=true;if(i===x.key)b.classList.add('good');else if(record.answer===i)b.classList.add('bad')}p.append(b)})
 }
 let submit;
 if(!record&&(x.criteria||x.kind==='判断改错'&&!a.timed)){
  let ta=el('textarea');ta.rows=x.criteria?6:3;ta.placeholder=x.criteria?'先独立作答，写下要点和例子。':'如果认为错误，请写下改正后的说法。';ta.maxLength=3500;ta.value=a.draft;ta.readOnly=a.step!=='write';ta.oninput=()=>{a.draft=ta.value;remember()};p.append(ta)
 }
 function after(score,answer){
 const result={answer,correct:score};a.records[x.id]=result;progress.scores[x.id]=result;if(x.criteria)a.draft='';a.step='graded';remember();
 if(a.timed)advance();else playExam()
 }
 function advance(){if(a.pos+1>=a.items.length){finishSet(false);return}a.pos++;a.choice=null;a.draft='';a.step='write';remember();playExam()}
 if(record){
  if(a.draft)p.append(el('p','你的改写　'+a.draft));p.append(el('h3',record.correct?'已达标':'已放入错题本'));addSolution(p,x);p.append(button(a.pos+1===a.items.length?'查看本组结果':'下一题 →',advance,'blue'))
 }else if(a.step==='check'){
   p.append(el('h3','逐项自评　·　勾选你实际写出的要点'));
   x.criteria.forEach(k=>{let line=el('label'),check=el('input');check.type='checkbox';line.append(check,el('span',k));p.append(line)});
   p.append(el('small',reference(COURSE[x.week])+'。三项全中记为达标，未勾全进入错题本。'));
   p.append(button('确认自评',()=>after(p.querySelectorAll('input:checked').length===3,p.querySelectorAll('input:checked').length),'blue'))
 }else{
  submit=button(x.criteria?'对照采分点':a.timed?(a.pos===a.items.length-1?'交卷':'提交并继续'):'核对答案',()=>{
  if(x.criteria){a.step='check';remember();playExam()}else if(a.choice!=null)after(a.choice===x.key,a.choice)
  },'blue');submit.disabled=!!x.opts&&a.choice==null;p.append(submit);
  if(x.kind==='判断改错'&&!a.timed)p.append(el('small','自动判分只看正误选项，改写内容请自行对照解析。'))
 }
 const status=el('small');status.id='examAudio';p.append(status);window.scrollTo(0,0)
}
function finishSet(timeout){
 clearInterval(tick);resetExam();let a=progress.attempt;if(!a)return reviewHome();
 const ok=Object.values(a.records).filter(r=>r.correct).length,N=a.items.length;
 const p=panel((timeout?'时间到　':'本轮完成　')+ok+' 题达标，共 '+N+' 题','单选和判断按选项计，简答按自评计。未提交题列入待巩固。');
 exam.append(p);let wrong=[];
 for(let id of a.items){
 const x=item(id),r=a.records[id];if(!r?.correct){wrong.push(x);if(!r)progress.scores[id]={correct:false,answer:null}}
 const d=el('details');d.open=!r?.correct;d.append(el('summary',(!r?'未提交':r.correct?'✓ 已达标':'待巩固')+'　'+x.q));if(r)d.append(el('p',x.opts?'你的选择　'+x.opts[r.answer]:'自评覆盖　'+r.answer+' 项'));addSolution(d,x);p.append(d)
 }
 progress.history.unshift({date:new Date().toLocaleDateString('zh-CN'),mode:a.mode,ok,count:N});progress.history.length=Math.min(10,progress.history.length);progress.attempt=null;remember();
 const row=el('div','','line');row.append(button('返回复习',reviewHome));if(wrong.length)row.append(button('再练这 '+wrong.length+' 题',()=>startSet(wrong,'错题重练'),'blue'));p.append(row);const n=el('small');n.id='examAudio';p.append(n);window.scrollTo(0,0)
}
