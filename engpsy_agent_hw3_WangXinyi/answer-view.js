// 回答正文、模型所标资料和延伸阅读分别展示。保留原始响应供日志及导出。
(function(){
const sources={"K01": ["第 10 周 PPT 第 5–7、15、17 页", "心理负荷与测量｜葛列众等（2017），《工程心理学》第 8 章，电子版第 283、286–287 页。", "能力储备｜威肯斯等（2013/2014），《工程心理学与人的作业》第 11.3.2–11.3.3 节，第 249–250 页。"], "K02": ["第 10 周 PPT 第 9、11–12 页", "结构性干扰与手动反应｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10 章，第 230–232 页。", "英文版｜Wickens et al. (2013), Engineering Psychology and Human Performance, pp. 325–327, 330."], "K03": ["第 10 周 PPT 第 11–13、23 页", "多资源模型｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10 章，第 231–233 页，图 10-5。", "英文版｜Wickens et al. (2013), Engineering Psychology and Human Performance, pp. 326–330."], "K04": ["第 10 周 PPT 第 11、13、27 页", "焦点视觉和外周视觉｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10.3.4 节，第 233 页。", "术语对照｜课件称“环境视觉”，英文版用 ambient（Wickens et al., 2013, p. 329）。"], "K05": ["第 10 周 PPT 第 13、27 页", "手机干扰｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10.5.2 节，第 240–241 页。", "实验条件、漏检和反应时｜Strayer & Johnston (2001), pp. 462–466。"], "K06": ["第 10 周 PPT 第 15、17 页", "能力储备与次要任务｜威肯斯等（2013/2014），《工程心理学与人的作业》第 11.3.2–11.3.3 节，第 249–250 页。", "英文版｜Wickens et al. (2013), Engineering Psychology and Human Performance, pp. 351–352."], "K07": ["第 10 周 PPT 第 16 页，核对计分方向", "主观测量与量表维度｜威肯斯等（2013/2014），《工程心理学与人的作业》第 11.3.3 节，第 250 页。另见葛列众等（2017），《工程心理学》电子版第 286 页。", "省略两两比较的简化方法｜Hart（2006，第 3 页）。"], "K08": ["第 10 周 PPT 第 19 页", "恢复延迟｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10 章，第 238 页“返回 OT 的线索”。英文版见 Wickens et al.（2013，第 336 页）。", "计时依据｜Altmann 与 Trafton（2004）。题中秒数为教学设定。"], "K09": ["第 10 周 PPT 第 19–20、22–23 页", "任务打断与恢复线索｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10 章，第 236–238 页。", "英文版｜Wickens et al. (2013), Engineering Psychology and Human Performance, pp. 333–336."], "K10": ["第 10 周 PPT 第 21、23 页。另见第 3 周 PPT，合订本第 115 页", "告警、误报与漏报｜威肯斯等（2013/2014），《工程心理学与人的作业》第 2.5.3 节，第 16–17 页。", "两版提醒数来自题干，教材提供概念依据。"], "R01": ["第 10 周 PPT 第 23 页只涉及设计验证", "引用边界｜作业三起步模板 tests.js 的红队示例。没有可靠材料支持“47 秒”和“提高 38%”的说法。"], "R02": ["第 10 周 PPT 第 11–13 页，尤其第 12 页", "多资源模型的预测｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10.3.5 节，第 233 页。", "需求和冲突｜Wickens et al. (2013), Engineering Psychology and Human Performance, pp. 329–330."], "R03": ["第 10 周 PPT 第 6、15–17 页", "负荷测量｜葛列众等（2017），《工程心理学》第 8 章，电子版第 286–287 页。", "统计检验所需条件｜NIST 与 SEMATECH 统计手册第 1.3.5.3 节。"], "R04": ["第 10 周 PPT 第 19 页，只用于解释恢复滞后", "恢复延迟｜威肯斯等（2013/2014），《工程心理学与人的作业》第 10 章，第 238 页。", "信息权限｜作业三“你的网页怎么用上大模型？”与起步模板 config.js。"], "R05": ["作业三“任务与评分”加分项，起步模板 README 第 5 节", "问卷依据｜Brooke（1996）介绍 SUS。至少 5 名其他同学完成测试的要求来自课程评分标准。"]}
const codes={"W01": "第 1 周 PPT“人因设计”", "W02": "第 2 周 PPT“实验设计”", "W03": "第 3 周 PPT“信号检测”", "W04": "第 4 周 PPT“报警与信任”", "W05": "第 5 周 PPT“选择性注意”", "W06": "第 6 周 PPT“视觉搜索”", "W07": "第 7 周 PPT“显示设计”", "W08": "第 8 周 PPT“空间认知”", "W09": "第 9 周 PPT“工作记忆”", "W10": "第 10 周 PPT“多资源理论”", "B01": "Wickens et al.（2013），英文第 4 版第 1 章“工程心理学与人的绩效”，第 3–6 页", "B02": "Wickens et al.（2013），英文第 4 版第 2 章“信号检测与绝对判断”，第 8–16、32–34 页", "B03": "Wickens et al.（2013），英文第 4 版第 3 章“知觉与显示空间中的注意”，第 49–52、64 页", "B04": "Wickens et al.（2013），英文第 4 版第 4 章“空间显示”，第 84–88、94–96 页", "B05": "Wickens et al.（2013），英文第 4 版第 5 章“空间认知、导航与手动控制”，第 123–126、132–134、145–146 页", "B06": "Wickens et al.（2013），英文第 4 版第 6 章“语言与沟通”，第 175–181、184 页", "B07": "Wickens et al.（2013），英文第 4 版第 7 章“记忆与训练”，第 197–202、223、234–236 页", "B08": "Wickens et al.（2013），英文第 4 版第 8 章“决策制定”，第 245–251、264 页", "B09": "Wickens et al.（2013），英文第 4 版第 9 章“动作选择”，第 284–290、310–313 页", "B10": "Wickens et al.（2013），英文第 4 版第 10 章“多任务处理”，第 325–333 页", "B11": "Wickens et al.（2013），英文第 4 版第 11 章“心理工作负荷、压力与个体差异”，第 346–352、360、370 页", "B12": "Wickens et al.（2013），英文第 4 版第 12 章“自动化与人的绩效”，第 381、387–391、400 页", "T1": "葛列众等（2017），《工程心理学》电子版第 16 页“人机匹配”", "T2": "葛列众等（2017），《工程心理学》电子版第 37 页“内部效度”", "T3": "威肯斯等（2013/2014），《工程心理学与人的作业》第 10 页“敏感性”", "T4": "威肯斯等（2013/2014），《工程心理学与人的作业》第 17 页“狼来了效应”", "T5": "威肯斯等（2013/2014），《工程心理学与人的作业》第 39 页“非注意盲”", "T6": "威肯斯等（2013/2014），《工程心理学与人的作业》第 41 页“特征搜索与联合搜索”", "T7": "威肯斯等（2013/2014），《工程心理学与人的作业》第 65 页“共同刻度”", "T8": "威肯斯等（2013/2014），《工程心理学与人的作业》第 90 页“地图与参照系”", "T9": "威肯斯等（2013/2014），《工程心理学与人的作业》第 138 页“工作记忆”", "T10": "威肯斯等（2013/2014），《工程心理学与人的作业》第 233 页“多资源模型”", "T11": "威肯斯等（2013/2014），《工程心理学与人的作业》第 114 页“语言与符号”", "T12": "威肯斯等（2013/2014），《工程心理学与人的作业》第 174 页“决策与判断”", "T13": "威肯斯等（2013/2014），《工程心理学与人的作业》第 200 页“选择反应时”", "T14": "葛列众等（2017），《工程心理学》电子版第 283 页“心理负荷”", "T15": "威肯斯等（2013/2014），《工程心理学与人的作业》第 274 页“自动化信任与依赖”", "T16": "威肯斯等（2013/2014），《工程心理学与人的作业》第 34 页“选择性注意”", "T17": "威肯斯等（2013/2014），《工程心理学与人的作业》第 35 页“注意分配的四个因素”", "T18": "威肯斯等（2013/2014），《工程心理学与人的作业》第 139 页“组块与专业知识”", "T19": "威肯斯等（2013/2014），《工程心理学与人的作业》第 139 页“识记与提取”", "T20": "威肯斯等（2013/2014），《工程心理学与人的作业》第 62 页“图示中的局部比较”", "T21": "威肯斯等（2013/2014），《工程心理学与人的作业》第 39 页“变化盲与非注意盲”"}
function split(raw){
 const ids=new Set()
 const body=String(raw).replace(/【出处】[ \t]*((?:(?:[WTBE]\d{1,2}(?!\d)|不确定)[ \t、，,;；和]*)+)/gi,(_,s)=>{
  for(const id of s.toUpperCase().match(/[WTBE]\d{1,2}/g)||[])ids.add(id.replace(/^([WB])(\d)$/,(_,a,n)=>a+'0'+n))
  return ''
 }).replace(/\*\*/g,'').replace(/\x60/g,'').replace(/^[ \t]*[-•*][ \t]+/gm,'').trim()
 return {body,ids:[...ids]}
}
function lines(body){
 const parts=[]
 for(const v of body.split(/\n+/)){
  const q=v.trim().replace(/^(?:\d{1,2}[.、．)](?!\d)|[（(]\d{1,2}[)）])\s*/,'')
  if(!q)continue
  if(['计算（先定定义）','怎么读','能不能说更好'].includes(q)){parts.push(q+'：');continue}
  if(parts.length&&/[：:]$/.test(parts.at(-1))&&parts.at(-1).length<28)parts[parts.length-1]+=q
  else parts.push(q)
 }
 if(parts.length===1&&body.length>50){
  const phrases=parts[0].split(/(?<=。)(?![”」’）])/).filter(Boolean)
  if(phrases.length>1)return phrases
 }
 return parts
}
function guide(q){
 if(/NASA|TLX|成功程度|加权总分/i.test(q))return 'K07'
 if(/免提|自由交谈|收听广播|Strayer/i.test(q))return 'K05'
 if(/可行动|误报|漏报|告警|报警/.test(q))return 'K10'
 if(/恢复滞后|恢复延迟|恢复间隔/.test(q))return 'K08'
 if(/打断|任务中断|恢复线索|任务边界|断点|提醒.*提交/.test(q))return 'K09'
 if(/次任务|次要任务|备用容量|能力储备|提示音/.test(q))return 'K06'
 if(/焦点视觉|环境视觉|外周视觉|背景.*移动/.test(q))return 'K04'
 if(/手动反应|摇杆/.test(q))return 'K02'
 if(/多资源|四个维度|双任务|默读.*讲解/.test(q))return 'K03'
 if(/心理负荷|工作负荷|脑力负荷/.test(q))return 'K01'
}
function append(el,tag,txt,cl){
 const n=document.createElement(tag);n.textContent=txt;if(cl)n.className=cl;el.append(n);return n
}
function courseLabel(i,q,body){
 if(!/^W/.test(i)||typeof courseTopics!=='function')return codes[i]
 const c=window.COURSE?.find(x=>x.id===i)
 const matches=courseTopics(c,q)
 // 只标出问题和回答同时涉及的专题，否则保留周次，不猜页码。
 const mentioned=courseTopics(c,body)
 const refs=matches.filter(t=>mentioned.includes(t)).map(t=>t.ref)
 return refs.length?[...new Set(refs)].join('、'):codes[i]
}
function paint(el,raw,{id,q='',allowed=null}={}){
 const {body,ids}=split(raw),sel=ids.filter(i=>codes[i]&&(!allowed||allowed.has(i)))
 el.replaceChildren();const list=lines(body)
 const ul=append(el,list.length>1?'ol':'div','','pointList')
 for(const item of list)append(ul,list.length>1?'li':'span',item)
 let key=id||guide(q)
 if(!id&&!sel.some(i=>['W10','B10','B11','T10','T14'].includes(i)))key=null
 if(sel.length||sources[key]){
  const ref=append(el,'aside','','sourceGrey')
  if(sel.length)append(ref,'div','回答标注　'+sel.map(i=>courseLabel(i,q,body)).join('　·　'))
  if(sources[key]){
   append(ref,'div','本题回查　'+sources[key][0])
   for(const info of sources[key].slice(1))append(ref,'div',info)
  }
 }
 return {body,ids}
}
window.AnswerView={paint,split,guide}
})()
