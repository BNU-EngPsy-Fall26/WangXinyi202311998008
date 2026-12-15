// 本地短练习。独立实现，不读取课程账号或访问摄像头。
const trialsInfo={
 5:['变化盲','两幅图交替出现。找出形状发生变化的那一格。','插入短暂空白后，你还看得出变化发生在哪里吗？','变化盲是先后两幅画面的差别没有被发现。刚才数星星漏看月亮，则是注意投向另一项任务。','61、70'],
 6:['视觉搜索','找红色的 O。看到按 F，没看到按 J。每屏最多 4 秒。','如果还要分辨形状，图形越多，搜索会慢多少？','特征搜索可以只看颜色。联合搜索要把颜色和形状结合起来。先看两类的正确率，再比较答对时的用时。','88–89、94–96'],
 7:['比例判断','以甲为 100，估一估乙是甲的百分之几。只填数字。','位置、长度、角度、面积，哪种画法让你估得最准？','每题先算估计值离真值差多少，再按课堂公式换算。误差越小越准。数值小于零也可能是准确的估计。','146–148、156–157'],
 8:['地图方向','金色箭头是你的朝向。蓝色星星在你的左手边，还是右手边？按方向键作答。','地图跟你同向时，还需要在脑子里转一下吗？','北向上保留固定方位，航向上让前方对着屏幕上方。当前任务要判断左右，若改成记住全局方位，适合的地图也可能改变。','181–187、193–194']
};
function labEntry(n){
 const trigger=button('动手试试　'+trialsInfo[n][0]+'  →',()=>launchTrial(n),'tryIt');
 trigger.title='参考郑老师注意实验室的课堂任务改编';return trigger
}
function launchTrial(n){
 silence();
 let modal=el('dialog','','trybox'),header=el('div','','line spread'),place=el('div','','tryspace'),title=trialsInfo[n],timers=[],phase='',idx=0,records=[],start=0,plan=[],cur,keys={},trialID=0;
 modal.tabIndex=-1;modal.id='bench';modal.setAttribute('aria-label',title[0]);document.body.append(modal);
 const later=(f,ms)=>timers.push(setTimeout(f,ms));
 function clear(){timers.forEach(clearTimeout);timers=[];keys={};place.replaceChildren();trialID++}
 function close(){clear();modal.close();modal.remove()}
 header.append(el('h2',title[0]),button('退出',close));modal.append(header,place);
 modal.oncancel=e=>{e.preventDefault();close()};
 modal.onkeydown=e=>{if(e.repeat)return;const key=e.key.toLowerCase();if(keys[key]){e.preventDefault();keys[key]()}};
 const random=l=>Math.floor(Math.random()*l);
 function mix(a){for(let j=a.length-1;j>0;j--){let k=random(j+1);[a[k],a[j]]=[a[j],a[k]]}return a}
 const pack=(c,size,value)=>({c,size,value});
 if(n===5)for(let k=0;k<3;k++)plan.push(...mix(['直接切换','插入空白']).map(c=>pack(c,12,random(12))));
 if(n===6)for(let c of ['特征搜索','联合搜索'])for(let k of [4,8,16,24])for(let v of [true,false])plan.push(pack(c,k,v));
 if(n===7){let v=[22+random(14),44+random(14),70+random(20)];for(let c of ['位置','长度','角度','面积'])for(let val of v)plan.push(pack(c,0,val))}
 if(n===8)for(let c of ['北向上','航向上'])for(let angle of [0,45,90,135,180])for(let dir of [-1,1])plan.push(pack(c,angle,dir));
 if(n!==5)mix(plan);
 function cover(){
  clear();phase='cover';
  const web=el('a','郑老师的注意实验室 ↗');web.href='https://attention-lab-production.up.railway.app/';web.target='_blank';web.rel='noopener noreferrer';
  place.append(el('small','第 '+n+' 周 PPT　第 '+title[4]+' 页　·　课堂改编'),el('h3',title[2]),el('p',title[1]),el('p',({5:'共 6 轮。也可手动交替画面。',6:'共 16 轮，目标有时会缺席。',7:'共 12 轮，每种画法 3 轮。',8:'共 20 轮，两种地图各 10 轮。'})[n]),button('开始练习',()=>begin(false),'blue startTrial'));
  if(n===5)place.append(button('手动切换',()=>begin(true)));
  place.append(el('p','结果仅供本次练习，不上传。'),web)
 }
 let manual=false;
 function begin(m){manual=m;idx=0;records=[];next()}
 function next(){
  clear();phase='pause';modal.focus();if(idx>=plan.length){finish();return}
  cur=plan[idx];let count=el('small','第 '+(idx+1)+' 轮　共 '+plan.length+' 轮　·　'+cur.c+(n===6?'　'+cur.size+' 个图形':'')),stage=el('div','','trialstage'),line=el('div','','responses'),task=el('p',title[1]);
  place.append(count,task,stage,line);stage.textContent='＋';let id=trialID;
  later(()=>{
   if(id!==trialID)return;
   stage.replaceChildren();phase='go';
   function option(txt,key,value){let b=button(txt,()=>answer(value),'answerTrial');line.append(b);keys[key]=b.onclick}
   if(n===5){
    let grid=el('div','','changegrid'),shapes=['▲','●','■','◆'],data=Array.from({length:12},()=>random(4)),shown=0,blank=false;
    let flip=()=>{if(blank||phase!=='go')return;const paint=()=>{shown=1-shown;grid.children[cur.value].textContent=shapes[(data[cur.value]+shown)%4];grid.style.visibility='';blank=false};
     if(cur.c==='插入空白'){blank=true;grid.style.visibility='hidden';later(paint,180)}else paint()};
    data.forEach((x,i)=>{let b=button(shapes[x],()=>{if(!blank)answer(i)},'shape');b.setAttribute('aria-label','第 '+(i+1)+' 格');b.style.color=['#c6affe','#f9d78d','#75deed'][i%3];grid.append(b)});stage.append(grid);
    if(manual)line.append(button('换一幅',flip));else {const cycle=()=>{flip();later(cycle,cur.c==='插入空白'?1060:880)};later(cycle,880)}
    later(()=>answer(null),20000)
   }
   if(n===6){
    const slots=mix(Array.from({length:24},(_,i)=>i)).slice(0,cur.size),mark=cur.value?slots[0]:-1;
    let grid=el('div','','searchgrid');
    for(let j=0;j<24;j++){let x=slots.indexOf(j),target=j===mark;let red=target||cur.c==='联合搜索'&&x%2===1;let s=el('b',x<0?'':target?'O':red?'X':'O');s.style.color=red?'#ff757f':'#70e2c2';grid.append(s)}
    stage.append(grid);option('F　有','f',true);option('J　没有','j',false);later(()=>answer(null),4000)
   }
   if(n===7){
    const a=cur.value/100;
    function mark(x,v,color,label){
     const h=v*128,r=63*Math.sqrt(v),ang=Math.PI*.8*v;
     let pic=cur.c==='长度'?'<rect x="-23" width="46" y="'+(153-h)+'" height="'+h+'" rx="3" fill="'+color+'"/>':cur.c==='面积'?'<circle cy="89" r="'+r+'" fill="'+color+'"/>':cur.c==='位置'?'<path d="M0 25V153M-14 153H14M-14 25H14" stroke="#aaaacc" stroke-width="2"/><circle cy="'+(153-h)+'" r="8" fill="'+color+'"/>':'<path d="M-53 127H55 M-53 127l'+(108*Math.cos(ang))+' '+(-108*Math.sin(ang))+'" stroke="'+color+'" fill="none" stroke-linecap="round" stroke-width="5"/><path d="M-53 127h30A30 30 0 0 0 '+(-53+30*Math.cos(ang))+' '+(127-30*Math.sin(ang))+'Z" fill="'+color+'"/>';
     return '<g transform="translate('+x+' 0)">'+pic+'<text y="191" fill="white" text-anchor="middle" font-size="19">'+label+'</text></g>'
    }
    stage.innerHTML='<svg viewBox="0 0 430 210" aria-label="甲乙两图">'+mark(115,1,'#beadff','甲')+mark(320,a,'#80e8de','乙')+'</svg>';
    const input=el('input');input.type='number';input.min=0;input.max=100;input.step='any';input.placeholder='0 至 100';input.setAttribute('aria-label','估计百分比');
    const submit=()=>{if(!input.value||!input.checkValidity()){input.focus();input.reportValidity();return}answer(input.valueAsNumber)};line.append(input,el('span','%'),button('确定',submit,'blue answerTrial'));keys.enter=submit;input.focus()
   }
   if(n===8){
    let angle=cur.c==='北向上'?cur.size:0,rad=angle*Math.PI/180,sx=200+cur.value*84*Math.cos(rad),sy=120+cur.value*84*Math.sin(rad),north=angle-cur.size;
    stage.innerHTML='<svg viewBox="0 0 400 240" aria-label="以箭头朝向为准，判断蓝星的左右位置"><g transform="rotate('+angle+' 200 120)"><path d="M90 120H310M200 10V230" stroke="#424667" stroke-width="32"/><path d="M90 120H310M200 10V230" stroke="#ccc6ed" stroke-dasharray="7 7" stroke-width="2"/><path d="M200 88L220 146L200 135L180 146Z" fill="#ffcd74" stroke="#11132e" stroke-width="3"/></g><g transform="translate(42 45) rotate('+north+')"><path d="M0 -24L11 10L0 6L-11 10Z" fill="white"/></g><text x="42" y="86" text-anchor="middle" fill="white" font-size="16">北</text><text x="'+sx+'" y="'+(sy+13)+'" font-size="42" fill="#6edaff" text-anchor="middle">★</text></svg>';
    option('← 左边','arrowleft',-1);option('右边 →','arrowright',1)
   }
   start=performance.now()
  },360)
 }
 function answer(val){
  if(phase!=='go')return;phase='done';
  const ms=Math.round(performance.now()-start),ok=val===cur.value,err=n===7?Math.abs(val-cur.value):0;
  records.push({...cur,val,ms,ok,err});idx++;
  clear();
  if(n===7||n===5){
   place.append(el('h3',n===7?'你估了 '+val+'%，实际是 '+cur.value+'%':(ok?'找到了！':val==null?'本轮时间到':'再看一下位置')+'　变化在第 '+(Math.floor(cur.value/4)+1)+' 行第 '+(cur.value%4+1)+' 列'),el('p',n===7?'相差 '+Number(err.toFixed(2))+' 个百分点。':'这一轮用了 '+(ms/1000).toFixed(1)+' 秒。'),button(idx===plan.length?'看结果':'下一轮',next,'blue continueTrial'))
  }else next()
 }
 function finish(){
  clear();phase='result';const groups=[...new Set(records.map(r=>r.c))],mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  let summary=[],rows=el('div','','trialrows');
  for(let key of groups){
   let group=records.filter(r=>r.c===key),right=group.filter(r=>r.ok),ms=mean(right.map(r=>r.ms));
   let msg=n===7?'平均相差 '+mean(group.map(r=>r.err)).toFixed(1)+' 个百分点，平均对数误差 '+mean(group.map(r=>Math.log2(r.err+.125))).toFixed(2):'答对 '+right.length+' 题，共 '+group.length+' 题'+(ms!=null?'，答对时平均 '+Math.round(ms)+' 毫秒':'');
   summary.push(key+' '+msg);let row=el('div');row.append(el('b',key),el('span',msg));rows.append(row)
  }
  const text='第'+n+'周'+title[0]+'课堂短练习。'+summary.join('。')+'。'+(manual?'采用手动切图，时间包含操作。':'')+'样本很少，仅描述本次表现。';
  if(n===6)window.noteStudy?.("完成视觉搜索",text);
  place.append(el('h3','这一次，你的结果'),rows,el('p',title[3]),el('small',(n===7?'对数误差取绝对误差加 0.125 后以 2 为底的对数。':'')+(manual?'手动切图的时间包含按键操作。':'')+'轮次较少，只描述本次表现。'));
  if(n===6){
   const example=el('details','','search-help');
   example.append(el('summary','怎么把这组结果讲清楚？'),
    el('p','想一想，画面里只有绿色的 O 时，看到红色就够了吗？如果再加上红色的 X，哪一步还要看形状？'),
    el('p','试着用自己的结果补完这句话。特征搜索答对了 __ 题，联合搜索答对了 __ 题。只看答对的轮次，我发现 __ 。仅凭这一次练习，我还不能断定 __ 。'),
    el('small','某一类没有答对时，只比较正确题数。两类用时相近或顺序相反也可以如实写。'));
   place.append(example)
  }
  const detail=el('details');detail.append(el('summary','逐轮核对'));
  function showVal(x){return x==null?'超时':n===6?(x?'有':'无'):n===8?(x<0?'左':'右'):n===7?x+'%':'第'+(x+1)+'格'}
  records.forEach((r,i)=>detail.append(el('p',(i+1)+'　'+r.c+(n===6?' '+r.size+' 个':n===8?' '+r.size+'°':'')+'　回答 '+showVal(r.val)+'　实际 '+showVal(r.value)+'　'+r.ms+' 毫秒')));
  const row=el('div','','responses');
  row.append(button('再做一次',()=>{close();launchTrial(n)}),button('回到课本',()=>{close();$('bookFocus').scrollIntoView({block:'center'})}),button('带着结果追问',()=>{
   if(q.value.trim()||pending){row.after(el('p','先发完随堂问答中的问题，再带入结果。'));return}
   close();q.value=text+'请用这一周的教材概念解释，哪些地方还不能下结论？';q.focus()
  },'blue'));
  if(window.inStudy)row.lastElementChild.remove();
  place.append(detail,row);
 }
 cover();modal.showModal()
}
