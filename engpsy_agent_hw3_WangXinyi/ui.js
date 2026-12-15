const $=s=>document.getElementById(s), first=s=>document.querySelector(s);
function el(tag,txt='',cls=''){const node=document.createElement(tag);node.textContent=txt;node.className=cls;return node}
function button(t,fn,cls=''){const b=el('button',t,cls);b.type='button';b.onclick=fn;return b}
const storage='psycraft-class-dev-2', blank=()=>({mode:'week',ch:10,bSteps:{},i:9,steps:{},answers:{},variant:0,still:matchMedia('(prefers-reduced-motion: reduce)').matches});
let level='major';try{if(!window.inStudy&&localStorage.getItem('iris-level')==='new')level='new'}catch{}
$('level').value=level;
let state=blank(),canSave=true;
try{const v=JSON.parse(!window.inStudy&&localStorage.getItem(storage));if(v&&COURSE[v.i]&&v.steps&&v.answers)state=v}catch{canSave=false}
state.mode=state.mode==='book'?'book':'week';state.ch=BOOK[state.ch-1]?state.ch:10;state.bSteps??={};
$('level').onchange=()=>{level=$('level').value;try{if(!window.inStudy)localStorage.setItem('iris-level',level)}catch{}draw();if(!messages.length&&!pending)start()};
let c,step=0,session=newSession(),messages=[],pending=null,spoken=0,active=false,gestureTimer,life=createQuizViewLifetime();
const syn=window.speechSynthesis,board=$('board'),teacher=$('teacher'),q=first('textarea'),log=$('log');
function save(){if(window.inStudy)return;try{localStorage.setItem(storage,JSON.stringify(state))}catch{canSave=false}}
function gesture(kind){clearTimeout(gestureTimer);teacher.classList.remove('nod','wave');if(state.still)return;void teacher.offsetWidth;teacher.classList.add(kind);gestureTimer=setTimeout(()=>teacher.classList.remove(kind),1750)}
function light(target){board.querySelector('.focus')?.remove();const r=measureSpotlightRect(board,target);if(!r)return;const n=el('div','','focus');Object.assign(n.style,{left:r.x+'%',top:r.y+'%',width:r.w+'%',height:r.h+'%'});board.append(n);if(!state.still)gesture('wave');setTimeout(()=>n.remove(),1550)}
let speechText='',clipKey='';
function say(txt,peer=false,key=''){teacher.classList.toggle('peer',peer);$('name').textContent=peer?'同桌酱':activeBook().role;clipKey=key;speechText=TRACKS[key]||txt;$('speech').textContent=speechText}
$('figure').onclick=()=>gesture('wave');$('read').onclick=()=>speak(speechText,clipKey);syn?.getVoices();
$('motion').onclick=()=>{state.still=!state.still;motion();save()};
function motion(){teacher.classList.toggle('still',!!state.still||state.mode==='week'&&step===2&&state.answers[c.id]==null&&!active);$('motion').textContent=state.still?'开启动作':'减少动作';$('motion').setAttribute('aria-pressed',String(state.still))}
function correct(x){return gradeChoiceQuestions([x.quiz],{[x.quiz.id]:state.answers[x.id]})[0].correct}
function menu(){if(state.mode==='book')return bookMenu();$('directory').textContent='课程目录';$('progress').hidden=false;const n=COURSE.filter(correct).length;$('progress').value=n;$('total').textContent=n+' 周已完成';const nav=first('nav');nav.replaceChildren();COURSE.forEach((x,i)=>{const b=button('',()=>{state.i=i;draw();if(innerWidth<795)first('.lesson').scrollIntoView({block:'start'})},x===c?'on':'');b.append(el('b',x.id),el('span',x.title),el('i',correct(x)?'✓':state.answers[x.id]!=null?'↺':''));if(x===c)b.setAttribute('aria-current','true');nav.append(b)});if(innerWidth<=1140)nav.scrollLeft=nav.children[state.i].offsetLeft-nav.offsetLeft-40}
function matrix(target){
 const k=state.variant;const modes=['听另一段话','听同一段话','读完再听'];
 const bar=el('div','','tabs');modes.forEach((v,i)=>{const b=button(v,()=>{state.variant=i;target.replaceChildren();matrix(target);save();light($('matrix').children[7])},i===k?'onpick':'');b.setAttribute('aria-pressed',i===k);bar.append(b)});
 const rows=[['任务','读课件',modes[k]],['通道','视觉','听觉'],['编码','言语','言语'],['时序','先读',k===2?'随后听':'同时听']];
 if(k!==2)rows[3][1]='同时读';
 const grid=el('div');grid.id='matrix';rows.forEach((row,j)=>row.forEach((v,i)=>grid.append(el('div',v,j===0?'cap':i===0?'lbl':j===2&&k!==2?'clash':''))));
 target.append(bar,grid,el('p',['两段不同的内容都要理解。通道分开了，言语加工仍有重叠。','听到和读到的是同一段内容。重复呈现可能提供线索，也可能增加负担，要看材料和节奏。','言语加工需求还在，但时间错开了。可以比较理解成绩，同时记录总用时。'][k],'info'));

}
function quiz(){const a=state.answers[c.id],done=a!=null;board.append(el('small','情境练习　·　单选'),el('h3',c.quiz.q));
 for(const o of c.quiz.options){const b=button(o.label,()=>{state.answers[c.id]=o.value;draw();gesture(correct(c)?'nod':'wave')},'choice');if(done){b.disabled=true;const right=answerIncludesOption(c.quiz,o.value);b.classList.add(right?'good':a===o.value?'bad':'idle');b.textContent=(right?'✓ 正确　':a===o.value?'你的选择　':'')+o.label}board.append(b)}
 if(done){board.append(button('再练本周 3 题 →',()=>practiceWeeks([state.i+1]),'choice'));board.append(button('重新作答',()=>{delete state.answers[c.id];draw()},'choice'));say((correct(c)?'答对了。':'再看一个条件。')+c.quiz.why,false,c.id+'q')}else say('先选一个答案，想一想你用的是哪条原理。没想好也可以在随堂问答里要一点提示。',true,'waitp')
}
function draw(){if(state.i===8&&state.mode==="week"&&!state.steps.W09)window.noteStudy?.("查看工作记忆");clearTimeout(labTimer);sceneInfo=null;
 silence();$('voiceState').textContent='';c=COURSE[state.i];syncTabs();if(state.mode==='book'){bookDraw();return}setLook();step=state.steps[c.id]||0;save();menu();motion();evidence();$('wk').textContent=c.id+' · '+c.title;$('title').textContent=c.question;
 $('steps').replaceChildren(...['看一看','同桌追问','情境练习'].map((v,i)=>button((i+1)+'　'+v,()=>go(i),i===step?'on':'')));
 board.replaceChildren();$('cit').open=false;
 if(!step)experiment(state.i+1,c);
 if(step===1){board.append(el('small','先判断，再看解释'),el('h3',c.peer));say('我想听听你的理由。可以先选一种判断，或把想法写在随堂问答里。',true,c.id+'p');const box=el('div','','tabs');
 ['我赞同','我有疑问','还拿不准'].forEach((s,i)=>box.append(button(s,()=>{silence();board.querySelector('.feedback')?.remove();[...box.children].forEach((b,k)=>b.classList.toggle('onpick',k===i));const feedback=el('div','','feedback');feedback.append(el('b',['再核对一个条件','你的疑问可以从这里入手','先找一个判断依据'][i]),el('p',c.fix));board.append(feedback);say([c.lead+' 想一想，同桌的推断在哪一步跳得太快？',c.lead+' 试试用自己的话解释给同桌听。',c.lead+' 把这个条件带到下一题试试。'][i],false,c.id+'f');light(feedback)})));board.append(box)}
 if(step===2)quiz();if(step){glossary(c,state.i+1);showPrint(c)}
 $('back').disabled=step===0;$('next').textContent=step===0?'听听同桌怎么想 →':step===1?'换个情境试试 →':state.answers[c.id]==null?'先选一个答案':state.i===9?'回到本周讲解':'学习下一周 →';$('next').disabled=step===2&&state.answers[c.id]==null;
 $('suggest').replaceChildren(...[step===2?'只给这道练习一个提示，先不揭晓答案。':step===1?'我想反驳同桌的说法，请引导我找依据。':level==='new'?'用一句话讲清什么是'+c.title+'。':'换个校园里的例子讲讲'+c.title+'。',level==='new'?'给我一个不需要基础的练习。':'帮我检查这段理解：'].map(v=>button(v,()=>{if(q.value.trim()&&q.value!==v){q.focus();return}q.value=v;q.focus()})));
 $('suggest').querySelectorAll('button').forEach(b=>b.disabled=!!pending);
 $('status').textContent=pending?'正在等课程模型回复…':activeId()+' · 联网提问';
}
function go(i){if(state.mode==='book'){state.bSteps[state.ch]=i;draw();return}state.steps[c.id]=i;draw()}
$('back').onclick=()=>go(step-1);$('next').onclick=()=>{if(state.mode==='book'&&step===2){openBook(state.ch%12+1,0);return}if(step<2)go(step+1);else{state.i=Math.min(9,state.i+1);state.steps[COURSE[state.i].id]=0;draw()}};
$('clear').onclick=()=>{$('prefs').close();$('dialog').showModal()};$('cancel').onclick=()=>$('dialog').close();$('yes').onclick=()=>{state=blank();draw();$('dialog').close()};
function bubble(role,txt,cls=''){const box=el('div','','msg '+cls);if(role)box.append(el('strong',role));box.append(el('p',txt));log.append(box);log.scrollTop=log.scrollHeight;return box}
function start(){life.invalidate();pending?.abort();pending=null;silence();messages=[];session=newSession();log.replaceChildren();q.value='';busy(false);bubble('同桌酱',level==='new'?'第一次学也没关系。告诉我一个生活中的小困惑，咱们从那里开始。':'正在复习哪一步？你可以先说说自己的理解，我们一起看看还差哪个条件。')}
$('reset').onclick=start;
function busy(b){$('send').disabled=b;q.readOnly=b;$('status').textContent=b?'正在等课程模型回复…':activeId()+' · 联网提问';$('suggest').querySelectorAll('button').forEach(x=>x.disabled=b)}
async function ask(text){if(window.inStudy)return;
 text=text.trim();if(!text||pending)return;
 const token=life.capture(),ctx={level,lab:sceneInfo?{...sceneInfo}:null,week:state.mode==='week'?c.id:null,ch:activeBook().ch,peer:teacher.classList.contains('peer'),step,selected:state.answers[c.id],variant:state.variant},who=ctx.peer?'同桌酱':activeBook().role;
 const outgoing=messages.concat({role:'user',content:text});const pool=findCards(outgoing,ctx);const books=relevantBook(ctx,outgoing);
 const ctrl=new AbortController();pending=ctrl;busy(true);q.value='';bubble('',text,'user');const box=bubble(who+' · '+activeId(),'正在查阅课程资料…');
 const timer=setTimeout(()=>ctrl.abort(),60000);
 try{
  const r=await askAgent(outgoing,{session,context:ctx,signal:ctrl.signal});if(!life.isCurrent(token))return;
  if(!r.reply?.trim())throw Error('模型未返回正文。');
  messages=outgoing.concat({role:'assistant',content:r.reply}).slice(-12);
  const cards=[...(pool.length?pool:COURSE),...books];
  const permitted=new Set(cards.flatMap(x=>[x.id,...getPrintIDs(x).map(i=>'T'+i)]));
  const pane=el('div','','replyBody');box.querySelector('p').replaceWith(pane);
  const {body,ids}=AnswerView.paint(pane,r.reply,{q:text,allowed:permitted});
  const valid=cards.filter(x=>ids.includes(x.id));
  if(ctx.lab&&ids.includes('E'+ctx.lab.n))box.append(el('small',experimentCite(ctx.lab.n),'sourceGrey'));
  for(const t of ids.filter(x=>x.startsWith('T')&&permitted.has(x))){
   const id=+t.slice(1),d=el('details');d.append(el('summary','教材原文　'+printed[id-1][0]),excerpt(id));box.append(d)
  }
  for(const x of valid)box.append(button(x.id+' · '+(x.pages?'教材正文 '+x.pages+' 页':'本周课件')+' ↗',()=>{if(x.pages)openBook(x.ch);else openWeek(COURSE.indexOf(x));$('cit').open=true;$('cit').scrollIntoView({block:'nearest'})}));
  box.append(button('▷ 朗读或停止',()=>speak(body||r.reply,'',false,ctx.peer)),el('small',[(r.latency_ms!=null?(r.latency_ms/1000).toFixed(1)+' 秒':''),r.quota?.calls_left!=null?'今日剩余 '+r.quota.calls_left+' 次':''].filter(Boolean).join(' · ')));
  if(ctx.ch===activeBook().ch&&ctx.step===step)gesture('nod')
 }catch(e){if(!life.isCurrent(token))return;box.classList.add('err');box.querySelector('p').textContent=ctrl.signal.aborted?'等待超时，问题已保留。':e.message+' 问题已保留，可重试。';q.value=text;box.append(button('重新发送',()=>{if(!pending){if(ctx.week){state.steps[ctx.week]=ctx.step;state.variant=ctx.variant;openWeek(COURSE.findIndex(x=>x.id===ctx.week))}else openBook(ctx.ch,ctx.step);ask(text)}}))}
 finally{clearTimeout(timer);if(life.isCurrent(token)){pending=null;busy(false);log.scrollTop=log.scrollHeight}}
}
first('form').onsubmit=e=>{e.preventDefault();ask(q.value)};q.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();first('form').requestSubmit()}};
function activeBook(){return BOOK[(state.mode==='book'?state.ch:WEEK_CH[state.i])-1]}
function activeId(){return state.mode==='book'?activeBook().id:c.id}
const emblems=['M85 42l5-6 5 6v7h-10z','M82 43h4l2-6 4 12 2-6h4','M82 43q8-11 16 0q-8 11-16 0M89 43h2','M83 49h14M85 46v-5m5 5V36m5 10v-8','M86 49l3-10 7-3-3 10z','M83 37h14v9h-6l-4 4v-4h-4z','M83 37l7 2 7-2v12l-7 1-7-1zM90 39v11','M90 50v-6l-6-7m6 7 6-7M84 41v-4h4m4 0h4v4','M92 35l-8 9h6l-1 7 7-10h-6z','M83 39h14m-4-3 4 3-4 3M97 47H83m4-3-4 3 4 3','M82 47a8 8 0 0 1 16 0M90 46l4-7','M90 40a4 4 0 1 0 0 6m0-6a4 4 0 1 1 0 6M87 43h6'];
function setLook(){
 const x=activeBook(),n=x.ch;teacher.style.setProperty('--band',['#80dee6','#ffc275','#fc9eb2','#a7a6f8','#74d8be','#ec9cc5','#9db5ff','#fcb497','#f9ce6c','#66ddd4','#ff9aae','#a3acff'][n-1]);$('emblem').setAttribute('d',emblems[n-1]);teacher.dataset.ch=n;
 const row=$('path');row.replaceChildren();const label=el('span','第 '+n+' 章　·　'+UNIT_NAME[x.group]);row.append(label);
 if(state.mode==='week'){for(let id of [n,...BOOK.filter(b=>b.weeks.includes(state.i+1)&&b.ch!==n).map(b=>b.ch)])row.append(button(id===n?'看本章脉络 ↗':'第 '+id+' 章 · '+['导论','信号检测','注意','显示','空间认知','语言','记忆','决策','动作选择','多任务','工作负荷','自动化'][id-1]+' ↗',()=>openBook(id,0)))}
 else row.append(el('span','正文 p. '+x.start+' 起'));
}
function syncTabs(){document.querySelectorAll('[data-mode]').forEach(b=>{const on=b.dataset.mode===($('exam').hidden?state.mode:'exam');b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
function showClass(){first('main').hidden=false;$('exam').hidden=true;syncTabs()}
function openWeek(i){state.mode='week';state.i=i;showClass();draw()}
function openBook(n,s){state.mode='book';state.ch=n;if(s!=null)state.bSteps[n]=s;showClass();draw()}
function bookMenu(){
 $('directory').textContent='教材第四版';$('total').textContent='第 '+state.ch+' 章';$('progress').hidden=true;const nav=first('nav');nav.replaceChildren();
 BOOK.forEach(x=>{const b=button('',()=>openBook(x.ch,0),state.ch===x.ch?'on':'');b.append(el('b',String(x.ch).padStart(2,'0')),el('span',['导论与方法','信号检测','注意分配','空间显示','空间认知','语言与沟通','记忆与训练','决策制定','动作选择','多任务处理','心理工作负荷','人机自动化'][x.ch-1]));b.title=x.title;if(state.ch===x.ch)b.setAttribute('aria-current','true');nav.append(b)});if(innerWidth<=1140)nav.scrollLeft=nav.children[state.ch-1].offsetLeft-nav.offsetLeft-40
}
function bookDraw(){
 if(state.ch===7&&!state.bSteps[7])window.noteStudy?.("查看工作记忆");
 const x=activeBook();step=state.bSteps[state.ch]||0;setLook();save();menu();motion();evidence();$('wk').textContent=x.title;$('title').textContent=x.question;
 $('steps').replaceChildren(...['看一看','同桌追问','前后串联'].map((s,i)=>button((i+1)+'　'+s,()=>go(i),i===step?'on':'')));board.replaceChildren();
 if(!step){
  experiment(LABMAP[x.ch-1],x);const d=el('details');d.append(el('summary','全书脉络'));
  const rail=el('div','','rail');UNIT_NAME.forEach((g,i)=>{let xs=BOOK.filter(z=>z.group===i);let b=button(g,()=>openBook(xs[0].ch,0),x.group===i?'onpick':'');b.title=xs.map(z=>z.title).join(' · ');rail.append(b)});d.append(rail);board.append(d);
 }else if(step===1){
  board.append(el('small','合上教材，试着解释给同桌听'),el('h3',x.peer));say(x.peer,true,x.id+'p');const b=button('我想好了，核对思路',()=>{silence();b.remove();board.append(el('p',x.fix,'feedback'));say(x.fix,false,x.id+'f');gesture('nod')});board.append(b)
 }else{
  const pre=BOOK[(x.ch+10)%12],next=BOOK[x.ch%12];board.append(el('small','换一个角度，把几章连起来'),button('← '+pre.role+'　'+pre.title,()=>openBook(pre.ch,0),'concept'),el('p',x.bridge,'bridge'),button(next.role+'　'+next.title+' →',()=>openBook(next.ch,0),'concept'));
  const links=el('div','','tabs');for(let w of x.weeks)links.append(button('回到 W'+String(w).padStart(2,'0')+' '+COURSE[w-1].title,()=>openWeek(w-1)));if(x.weeks.length)links.append(button('练习相关周次 →',()=>practiceWeeks(x.weeks),'blue'));board.append(links);if(!x.weeks.length)board.append(el('small','教材拓展章节。当前十周课件没有单列本章。'));say(x.bridge,false,x.id+'b')
 }
 if(step){glossary(x,LABMAP[x.ch-1]);showPrint(x)}$('cit').open=false;
 $('back').disabled=!step;$('next').disabled=false;$('next').textContent=['听同桌提问 →','串起这两章 →',x.ch===12?'回到导论 →':'下一章 →'][step];
 $('suggest').replaceChildren(...(level==='new'?['我第一次学，能不能举个大学生活里的例子？','这个概念和刚才的例子有什么关系？']:['用一个生活例子解释'+x.terms[0][0]+'。','我想复习这章，先考我一道简答题。']).map(t=>button(t,()=>{if(!q.value.trim())q.value=t;q.focus()})));busy(!!pending)
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{silence();if(b.dataset.mode==='exam'){first('main').hidden=true;$('exam').hidden=false;syncTabs();reviewHome()}else if(b.dataset.mode==='book')openBook(activeBook().ch);else openWeek(state.i)});
$('safety').onclick=()=>{const a=first('#prefs details:not(#proxyPanel)');a.open=true;$('prefs').showModal();a.scrollIntoView({block:'nearest'})};
$('more').onclick=()=>$('prefs').showModal();

window.addEventListener('pagehide',silence);
window.addEventListener('resize',()=>{board.querySelector('.focus')?.remove();if(innerWidth<=1140)menu()});draw();start();
