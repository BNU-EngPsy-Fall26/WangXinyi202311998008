(()=>{
 const modal=el('dialog','','respondent'),bar=el('div','','studybar');bar.hidden=true;document.body.prepend(bar);document.body.append(modal);modal.id='studybox';modal.setAttribute('aria-label','同学试用');
 let draft={};
 const sample={version:US.tag,interfaceRevision:'study-2',rows:[]};let j=0,started=0,elapsed=0,run=false,events=[],results='',done=false;
 const row=(...nodes)=>{let div=el('div','','responses');div.append(...nodes);return div};
 function page(head){modal.replaceChildren(el('small','心工匠 AI　·　同学试用'),el('h2',head));if(!modal.open)modal.showModal();modal.scrollTop=0}
 function quit(){if(done||confirm('结束本轮试用？没有下载的记录会丢失。')){window.onbeforeunload=null;location.href=location.href.split('#')[0];location.reload()}}
 function guard(){if(!done){window.onbeforeunload=e=>{e.preventDefault();e.returnValue=true}}}
 function begin(){
  silence();page('三个任务，一份简短问卷');
  const code=el('input');code.type='text';code.placeholder='例如 P01';code.maxLength=3;code.autocomplete='off';code.id='pid';code.setAttribute('aria-label','试用编号');
  const ok=el('input');ok.type='checkbox';ok.id='agree';const lab=el('label');lab.append(ok,' 我了解用途，自愿参加。');
  const warn=el('p','','studywarn');
  modal.append(el('p','请用电脑完成三个任务。每项可以求助，也可以如实记录没有完成。这里想了解哪些地方好用、哪些让你犯难。'),el('p','只记录编号、页面版本、操作节点、任务用时、练习结果、回答、问卷和本人填写声明，供项目作者及课程教师核查。请勿填写姓名或学号。试用记录不会自动上传，最后由你决定是否将下载的文件交给组织者。随时可退出。'),el('p','本轮无需联网。试用期间暂停课程问答，结束后恢复。'),el('b','请输入组织者分配的编号　'),code,lab,warn,row(button('退出',quit),button('查看任务',()=>{
   let id=code.value.trim().toUpperCase();if(!/^P(0[1-9]|[1-9][0-9])$/.test(id)){warn.textContent='编号为 P01 至 P99，请向组织者确认。';return}
   if(!ok.checked){warn.textContent='请先确认自愿参加，或点击退出。';return}
   sample.id=id;guard();intro()
  },'blue enroll')))
 }
 function intro(){
  page('任务 '+(j+1)+'　共 3 项');events=[];results='';elapsed=0;draft={};
  modal.append(el('p',US.tasks[j]),el('p','准备好后再开始计时。完成或遇到困难时，点击屏幕上方的「记录结果」。'),row(button('退出试用',quit),button('开始计时',()=>{modal.close();goTask()},'blue beginTask')))
 }
 function goTask(){
  bar.replaceChildren(el('span','任务 '+(j+1)+'　'+US.tasks[j]),button('记录结果',stop,'blue recordTask'),button('退出',quit));bar.hidden=false;run=true;started=performance.now();
 }
 window.noteStudy=(key,summary='')=>{
  if(!run)return;
  const allowed=[['查看工作记忆','展开第九周出处'],['完成视觉搜索'],['查看第十周解析','从解析返回第十周']][j];
  if(!allowed.includes(key))return;
  if(events.some(e=>e.key===key)){
   if(key==='完成视觉搜索'){results=summary;events=events.filter(e=>e.key!==key)}
   else return;
  }
  events.push({key,sec:Math.round((elapsed+performance.now()-started)/100)/10});if(key==='完成视觉搜索')results=summary
 };
 function stop(){
  if(!run)return;
  elapsed+=performance.now()-started;run=false;silence();bar.hidden=true;
  page('任务 '+(j+1)+'　记录结果');
  const pick=el('select');pick.setAttribute('aria-label','完成情况');pick.id='taskStatus';pick.append(new Option('请选择完成情况',''),...US.states.map(x=>new Option(x,x)));
  const answer=el('textarea');answer.placeholder=US.prompts[j];answer.maxLength=380;answer.id='taskNote';answer.setAttribute('aria-label',answer.placeholder);
  const stuck=el('textarea');stuck.placeholder='哪一步最难找？需要了什么帮助？没有困难可留空。';stuck.maxLength=300;stuck.id='stuck';stuck.setAttribute('aria-label','遇到的问题');
  const warn=el('p','','studywarn');
  pick.value=draft.status||'';answer.value=draft.answer||'';stuck.value=draft.issue||'';
  modal.append(el('p',US.tasks[j]),el('small','用时 '+(elapsed/1000).toFixed(1)+' 秒'),pick);
  if(results)modal.append(el('small',results));
  if(j===1){
   if(!results)modal.append(el('p','本轮尚未记录到完整的视觉搜索结果。可以返回第六周继续操作，也可以保留当前情况，写下卡住的地方。','studywarn'));
   else modal.append(el('small','分别写下两种搜索的正确题数，再比较答对时的用时。还有哪些结论，仅凭这一轮不能确定？'));
  }
  modal.append(el('p',US.prompts[j]),answer,stuck,warn,row(button('返回继续操作',()=>{draft={status:pick.value,answer:answer.value,issue:stuck.value};modal.close();goTask()}),button('保存并继续',()=>{
   if(!pick.value){warn.textContent='请选择完成情况。';return}
   if(!answer.value.trim()&&pick.value!==US.states[2]){warn.textContent='请简短记录你的结果。';return}
   if(pick.value!==US.states[0]&&!stuck.value.trim()){warn.textContent='请记下卡住的地方或获得的帮助。';return}
   sample.rows.push({status:pick.value,seconds:Math.round(elapsed/100)/10,answer:answer.value.trim(),issue:stuck.value.trim(),events,results});j++;
   if(j===3)survey();else intro()
  },'blue saveTask')))
 }
 function survey(){
  page('使用感受');const form=el('form');form.id='susform';form.append(el('p','按第一感受作答。前十题从 1 到 5，1 为非常不同意，3 为中立，5 为非常同意。'));
  [...US.sus,US.trust].forEach((v,i)=>{
   if(i===10)form.append(el('h3','信任评分'),el('p','本题从 1 到 7，1 为非常不同意，4 为中立，7 为非常同意。'));
   let box=el('fieldset'),options=el('div','','ratings');box.append(el('legend',(i<10?(i+1)+'．':'')+v));
   for(let k=1;k<=(i===10?7:5);k++){
    let label=el('label'),r=el('input');r.type='radio';r.name='a'+i;r.value=k;r.required=true;label.append(r,String(k));options.append(label)
   }box.append(options);form.append(box)
  });
  const comment=el('textarea');comment.placeholder='如果只改一个地方，你会选哪里？可留空。';comment.setAttribute('aria-label','改进建议');comment.maxLength=400;
  let submit=el('button','生成试用记录','blue');submit.type='submit';const own=el('input');own.type='checkbox';own.id='selfReport';own.required=true;
  const declaration=el('label');declaration.append(own,' 我本人参加了这次试用，三项任务的记录和问卷均由我自己填写。');
  form.append(comment,declaration,row(button('退出试用',quit),submit));
  form.onsubmit=e=>{e.preventDefault();if(!form.reportValidity()||!own.checked)return;const data=new FormData(form);sample.sus=US.sus.map((_,i)=>Number(data.get('a'+i)));sample.total=US.score(sample.sus);sample.trust=Number(data.get('a10'));sample.comment=comment.value.trim();
   page('感谢你的试用');modal.append(el('p','已记录 3 项任务、10 道可用性评分与 1 道信任评分。请下载记录，将这个 JSON 文件交给组织者。关闭网页后不再保留本轮记录。'),el('p','本轮编号　'+sample.id),row(button('下载试用记录',()=>{US.save('心工匠试用_'+sample.id+'.json',JSON.stringify({version:sample.version,rows:sample.rows,id:sample.id,sus:sample.sus,total:sample.total,trust:sample.trust,comment:sample.comment,interfaceRevision:sample.interfaceRevision,real_participant:own.checked,participant_declaration:'self_reported'},null,2),'application/json');done=true;window.onbeforeunload=null},'blue downloadStudy'),button('结束并清空',quit)))
  };
  modal.append(form)
 }
 modal.oncancel=e=>{e.preventDefault();quit()};
 const open=button('同学试用',()=>{location.hash='study';location.reload()});open.id='invite';first('#prefs .line:last-of-type').prepend(open);
 if(!window.inStudy)return;
 $('chat').hidden=true;$('more').disabled=true;$('voices').disabled=true;document.body.classList.add('trialmode');
 $('cit').addEventListener('toggle',()=>{if($('cit').open&&((state.mode==='week'&&state.i===8)||(state.mode==='book'&&state.ch===7)))noteStudy('展开第九周出处')});
 begin()
})();
