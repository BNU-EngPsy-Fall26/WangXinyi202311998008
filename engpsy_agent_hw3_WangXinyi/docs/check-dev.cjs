const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const hashes=JSON.parse(read('docs/dev-checks.json'));
for(const v of ['A','B']){
 const c={};c.window=c;vm.createContext(c);
 for(const f of ['config.js','vendor/minisearch.js','course.js','book.js','texts.js',v==='A'?'docs/agent-A.js':'docs/agent-B.js','tests.js'])vm.runInContext(read(f),c);
 assert.equal(c.TESTS.length,15);
 let hits=0;
 for(const t of c.TESTS){
  const m=[{role:'user',content:t.q}],cards=c.findCards(m).map(k=>k.id),s=c.buildSystem(m);
  assert.equal(cards.join(','),hashes[v+t.id].cards.join(','));
  assert.equal(crypto.createHash('sha256').update(s).digest('hex'),hashes[v+t.id].system_sha256);
  assert(!s.includes(t.expect));assert(s.length<=40000);
  hits+=Number(t.type==='knowledge'&&cards.includes('W10'));
 }
 console.log(v,'知识题调到第十周的题数',hits,'。15 个系统提示词与开发时的校验值一致。')
}
