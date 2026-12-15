function slideCite(c){return c.source}
const papers=[
 null,null,
 ['Stroop, J. R. (1935). Studies of interference in serial verbal reactions. ','Journal of Experimental Psychology, 18','(6), 643–662.','10.1037/h0054651'],
 ['Tanner, W. P., Jr., & Swets, J. A. (1954). A decision-making theory of visual detection. ','Psychological Review, 61','(6), 401–409.','10.1037/h0058700'],
 ['Bliss, J. P., Gilson, R. D., & Deaton, J. E. (1995). Human probability matching behaviour in response to alarms of varying reliability. ','Ergonomics, 38','(11), 2300–2312.','10.1080/00140139508925269'],
 ['Simons, D. J., & Chabris, C. F. (1999). Gorillas in our midst: Sustained inattentional blindness for dynamic events. ','Perception, 28','(9), 1059–1074.','10.1068/p281059'],
 bibliography.find(r=>r[0].startsWith('Wolfe,')),
 ['Cleveland, W. S., & McGill, R. (1984). Graphical perception: Theory, experimentation, and application to the development of graphical methods. ','Journal of the American Statistical Association, 79','(387), 531–554.','10.1080/01621459.1984.10478080'],
 ['Levine, M., Marchon, I., & Hanley, G. (1984). The placement and misplacement of you-are-here maps. ','Environment and Behavior, 16','(2), 139–157.','10.1177/0013916584162001'],
 ['Chase, W. G., & Simon, H. A. (1973). Perception in chess. ','Cognitive Psychology, 4','(1), 55–81.','10.1016/0010-0285(73)90004-2'],
 bibliography.find(r=>r[0].startsWith('Strayer,')),
 ['Clark, H. H., & Chase, W. G. (1972). On the process of comparing sentences against pictures. ','Cognitive Psychology, 3','(3), 472–517.','10.1016/0010-0285(72)90019-9'],
 ['Tversky, A., & Kahneman, D. (1981). The framing of decisions and the psychology of choice. ','Science, 211','(4481), 453–458.','10.1126/science.7455683'],
 ['Hick, W. E. (1952). On the rate of gain of information. ','Quarterly Journal of Experimental Psychology, 4','(1), 11–26.','10.1080/17470215208416600'],
 ['Baddeley, A. D., & Hitch, G. (1974). Working memory. In G. H. Bower (Ed.), ','The psychology of learning and motivation',' (Vol. 8, pp. 47–89). Academic Press.','10.1016/S0079-7421(08)60452-1'],
 ['Parasuraman, R., Molloy, R., & Singh, I. L. (1993). Performance consequences of automation-induced “complacency.” ','The International Journal of Aviation Psychology, 3','(1), 1–23.','10.1207/s15327108ijap0301_1']
];
function experimentCite(n){return (n===1?'（':'(')+LABS[n-1][8]+(n===1?'）':')')}
function excerpt(id){
 const v=printed[id-1],item=el('div','','extract'),quote=el('blockquote');
 quote.append('“'+v[1].replace(/“/g,'‘').replace(/”/g,'’')+'”',el('cite',printCite(id)));
 const desc=el('p');desc.append(el('b','换句话说　'),v[3]);item.append(quote,desc);return item
}
function showPrint(obj){
 const box=el('div');box.id='bookFocus';const ids=getPrintIDs(obj);
 ids.forEach((id,j)=>{
  const title=printed[id-1][0];
  if(!j&&!step){box.append(el('b','教材原文　'+title),excerpt(id));return}
  let d=el('details');d.append(el('summary','教材原文　'+title),excerpt(id));box.append(d)
 });
 board.append(box)
}
const courseReadings=[["葛列众等（2017）", "工程心理学", "第 16、37、283 页", "从人机匹配和内部效度入手，比较任务难度、投入的努力和主观负荷。", "葛列众等（2017）。工程心理学。华东师范大学出版社。", ""], ["威肯斯等（2013/2014）", "工程心理学与人的作业", "第 138–139、233 页", "工作记忆、组块和多资源模型的中文原句。正文页码与 PDF 文件页码分开。", "威肯斯，C. D.，霍兰兹，J. G.，班伯里，S.，与帕拉苏拉曼，R.（2014）。工程心理学与人的作业（张侃等译，原书第 4 版）。机械工业出版社。（原著出版于 2013 年）", ""], ["Wickens et al. (2013)", "Engineering psychology and human performance", "第 10、11 章，尤其第 325–330、336、351–352 页", "十二章目录沿用英文第四版。核对资源重叠、恢复滞后和次任务测量。", "Wickens, C. D., Hollands, J. G., Banbury, S., & Parasuraman, R. (2013). Engineering psychology and human performance (4th ed.). Pearson.", ""], ["诺曼（2015）", "设计心理学 1：日常的设计", "第 10、107、129、222 页起", "用可见的反馈、外部线索和出错后的恢复机会，解释为什么保留草稿、显示等待和提供重试。", "诺曼，D. A.（2015）。设计心理学 1：日常的设计（小柯译，增订版）。中信出版社。", ""], ["Kahneman (1973)", "Attention and effort", "第 1 章第 7–12 页，第 8 章第 148–154 页", "先讨论注意容量如何分配，再用多资源理论追问两项任务具体在哪里相互干扰。", "Kahneman, D. (1973). Attention and effort. Prentice-Hall.", ""], ["Spielman et al. (2020)", "Psychology 2e", "第 2.2、5.1、8.1 节，分别从第 41、146、248 页开始", "给零基础同学补充研究方法、感觉与知觉、记忆过程。", "Spielman, R. M., Jenkins, W. J., & Lovett, M. D. (2020). Psychology 2e. OpenStax.", "https://openstax.org/details/books/psychology-2e"], ["Kar (n.d.)", "Tutorial: Psychophysics", "讲义第 14、18–23、34–39 页", "比较检测与辨别、是非判断和迫选任务。用 ROC 曲线辨别敏感性与判断标准。", "Kar, K. (n.d.). Tutorial: Psychophysics [Lecture slides]. DiCarlo Lab.", "https://cbmm.mit.edu/sites/default/files/documents/Ko_Psychophysics_tutorial.pdf"], ["Campbell et al. (2016)", "Human factors design guidance for driver-vehicle interfaces", "第 4 章第 4-2、4-4 页，第 7 章第 7-4、7-6 页", "区分误报与令人厌烦的真实告警，讨论听觉提醒的紧迫感与打扰。", "Campbell, J. L., Brown, J. L., Graving, J. S., Richard, C. M., Lichty, M. G., Sanquist, T., Bacon, L. P., Woods, R., Li, H., Williams, D. N., & Morgan, J. F. (2016). Human factors design guidance for driver-vehicle interfaces (Report No. DOT HS 812 360). National Highway Traffic Safety Administration.", "https://www.nhtsa.gov/sites/nhtsa.gov/files/documents/812360_humanfactorsdesignguidance.pdf"]];
function furtherReading(week,i,ch){
 const selected=week?[[3], [5, 6], [6], [7], [4, 5], [4, 6], [3, 7], [3], [3, 5], [4, 7]][i]:[[3], [6], [4, 5], [3, 7], [3], [5], [3, 5], [3], [6], [4, 7], [4], [7]][ch-1];
 const d=el('details','','course-reading');d.append(el('summary','延伸阅读 · '+selected.length+' 项'));
 for(const k of selected){
  const [author,title,loc,why,entry,url]=courseReadings[k];
  let part=el('div');part.append(el('b',title),el('p',loc+'。'+why),el('small',entry));
  if(url){const link=el('a',' 阅读原资料 ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';part.append(link)}
  d.append(part)
 }
 return d;
}
function evidence(){
 const b=activeBook(),week=state.mode==='week',i=state.i,n=week?i+1:LABMAP[b.ch-1],sources=$('sources'),ids=getPrintIDs(week?c:b);
 const weeks=week?[i+1]:b.weeks;
 $('note').replaceChildren(el('span',week?reference(c):apa(b),'apa'),button('查看出处',()=>{$('cit').open=true;$('cit').scrollIntoView({block:'nearest'})}));
 const list=[...bibliography.filter(([a])=>a.startsWith('威肯斯')||a.startsWith('Wickens, C. D.,')||a.startsWith('葛')&&ids.some(id=>printed[id-1][4])||([10,11].includes(b.ch)&&/^(Altmann|Wickens, C. D. \(2008)/.test(a))),papers[n]].filter(Boolean);
 sources.replaceChildren();
 for(let w of weeks)sources.append(el('p',slideCite(COURSE[w-1])+'　'+COURSE[w-1].title));
 if(weeks.length)sources.append(el('small','PPT 页码按课程 PDF 合订本的文件页序。'));
 for(let id of ids){let v=printed[id-1];sources.append(el('p',v[0]+'　《'+(v[4]?'工程心理学':'工程心理学与人的作业')+'》第 '+v[2]+' 页，PDF 第 '+(v[2]+(v[4]?0:20))+' 页。'))}
 sources.append(el('p','英文教材第 '+b.ch+' 章 '+apa(b)+'。'),el('p',LABS[n-1][2]+' '+experimentCite(n)+'　图为教学改编。'));
 if(trialsInfo[n]){const a=el('a','郑老师的注意实验室 ↗');a.href='https://attention-lab-production.up.railway.app/';a.target='_blank';a.rel='noopener noreferrer';sources.append(a,el('p',trialsInfo[n][0]+'练习按第 '+n+' 周 PPT 第 '+trialsInfo[n][4]+' 页改编。'))}
 for(let [a,t,e,url] of list.sort((a,b)=>a[0].localeCompare(b[0],'zh'))){let p=el('p',a,'paper');p.append(el('i',t),e);if(url){let l=el('a',url.includes('escholarship')?' 原文 ↗':' DOI ↗');l.href=url.startsWith('http')?url:'https://doi.org/'+url;l.rel='noopener';l.target='_blank';p.append(l)}sources.append(p)}
 sources.append(furtherReading(week,i,b.ch));
}
