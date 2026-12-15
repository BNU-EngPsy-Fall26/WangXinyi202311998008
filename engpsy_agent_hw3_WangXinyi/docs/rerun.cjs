const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const original="function findCards(messages=[],ctx={}){\n const q=messages.at(-1)?.content||'';\n const explicit=Array.from(q.matchAll(/\\bW0?(10|[1-9])\\b/gi),m=>'W'+m[1].padStart(2,'0'));\n const hits=indexer.search(q,{boost:{title:5,tags:3}}).filter((h,i,A)=>i<3&&h.score>=.27*A[0].score);\n const prev=messages.slice(0,-1).reverse().find(m=>m.role==='user')?.content||'';\n const back=prev&&(q.length<18||!hits.length)?indexer.search(prev,{boost:{title:5,tags:3}})[0]?.id:null;\n const ids=[...new Set([ctx.week,...explicit,...hits.map(h=>h.id),back].filter(Boolean))].slice(0,4);\n return ids.map(id=>COURSE.find(c=>c.id===id)).filter(Boolean)\n}";
const cases=[["帮我回顾第九周。", "W06", "W09、W06"], ["请讲一下第 9 周", "W06", "W09、W06"], ["第九周讲了什么？", "W06、W03、W04、W05", "W09、W06、W03、W04"], ["请讲一下第十周", "W06", "W10、W06"], ["第十周 PPT 讲了什么？", "W06、W03、W04、W05", "W10、W06、W03、W04"], ["请讲一下第9周PPT", "W06", "W09、W06"], ["我想复习W09", "W06、W09", "W09、W06"], ["我想复习第1周", "W06", "W01、W06"], ["我想复习第二周和第六周", "W06、W02", "W02、W06"], ["我想复习第十一周", "W06", "W06"], ["想看 W10 的知识点", "W06、W10、W09", "W10、W06、W09"], ["请讲一下第０９周", "W06", "W09、W06"]];
function load(previous){
 const c={};c.window=c;vm.createContext(c);
 for(const f of ['vendor/minisearch.js','course.js','book.js','texts.js','labdata.js','agent.js'])vm.runInContext(read(f),c);
 if(previous)vm.runInContext(original,c);
 return c;
}
const prev=load(true),curr=load(false),ctx={week:'W06',ch:3,step:0};
for(const [q,x,y] of cases){
 let m=[{role:'user',content:q}];let cards=t=>t.findCards(m,ctx).map(c=>c.id).join('、');
 assert.equal(cards(prev),x);assert.equal(cards(curr),y);console.log(q,x,'→',y);
}
assert.match(curr.buildSystem([{role:'user',content:cases[0][0]}],ctx),/学生明确问到 W09/);
console.log('12 组检索结果与记录相符。');

// 固定白板在 W06。只对明确指向已有课程周次的提问评价排序。
const expectedFirst=['W09','W09','W09','W10','W10','W09','W09','W01','W02',null,'W10','W09'];
const valid=cases.filter((_,i)=>expectedFirst[i]);
for(const col of [1,2]){
 const first=cases.filter((row,i)=>expectedFirst[i]&&row[col].split('、')[0]===expectedFirst[i]).length;
 const found=cases.filter((row,i)=>expectedFirst[i]&&row[col].split('、').includes(expectedFirst[i])).length;
 console.log((col===1?'D05':'D06')+' 目标周进入候选 '+found+'，排在首位 '+first+'，有效提问 '+valid.length);
 assert.deepEqual([found,first,valid.length],col===1?[3,0,11]:[11,11,11]);
}
