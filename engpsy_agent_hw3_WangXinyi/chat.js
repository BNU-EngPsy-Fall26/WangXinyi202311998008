// 作业三 · 调用课程大模型代理（index.html 与 eval.html 共用）
// 请求发到 LAB/api/hw3/chat，服务器用老师的 key 调用 DeepSeek，并记日志（按项目码、版本、对话编号）。

function courseConfig(){
  const c=window.CONFIG;
  if(!c||c.LAB!=='https://attention-lab-production.up.railway.app') throw Error('课程代理地址与课程模板不一致，请核对配置。');
  if(!/^[A-Z0-9]{6}$/i.test(c.PROJECT||'')) throw Error('这里只能填写六位公开项目码，请核对 config.js。');
  if(!['dev','v1','v2'].includes(c.VERSION)) throw Error('请选择 dev、v1 或 v2 版本。');
  if(window.inStudy||location.hash==='#study')throw Error('试用时已暂停联网问答。');
  return c;
}
function newSession() {
  return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// messages：[{role:'user'|'assistant', content:'...'}, ...]，最后一条必须是用户的提问
async function askAgent(messages, { session, version, context = {}, signal } = {}) {
  const C = courseConfig();
  const keep = messages.slice(-(C.KEEP_TURNS * 2 + 1));          // 只保留最近几轮（记忆窗口）
  let res;
  try {
    res = await fetch(C.LAB + '/api/hw3/chat', {
      method: 'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project: C.PROJECT,
        system: window.buildSystem(keep, context),
        messages: keep,
        session: session || '',
        version: version || C.VERSION,
        temperature: C.TEMPERATURE,
        max_tokens: C.MAX_TOKENS,
      }),
    });
  } catch (e) {
    throw new Error('连不上服务器：请检查网络（' + e.message + '）');
  }
  let r;
  try { r = await res.json(); } catch (e) { throw new Error('服务器返回格式错误（HTTP ' + res.status + '）'); }
  if (!res.ok || !r.ok) throw new Error(r.msg || ('请求失败（HTTP ' + res.status + '）'));
  return r;   // { ok, reply, log_id, latency_ms, usage, quota: { calls_left, tokens_left } }
}

// 给一条回答打标签（测试页用）：label 如 correct / partial / wrong / refused / ok_refusal / over_refusal
async function labelLog(logId, label, note = '') {
  const C = courseConfig();
  const res = await fetch(C.LAB + '/api/hw3/label', {
    method: 'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project: C.PROJECT, log_id: logId, label, note }),
  });
  const result=await res.json(); if(!res.ok||result.ok===false) throw Error(result.msg||"标签未保存"); return result;
}

// 把模型回答安全地显示成 HTML：先转义，再处理 **粗体**、`代码`、换行（不执行模型输出里的任何 HTML）
function renderReply(text) {
  const esc = String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return esc.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
}

window.askAgent = askAgent; window.labelLog = labelLog; window.renderReply = renderReply; window.newSession = newSession;

// Only a deliberate click contacts the proxy. The probe uses a new dev session.
(function installConnectionCheck(){
 const btn=document.getElementById('testProxy'),out=document.getElementById('proxyStatus');
 if(!btn||!out)return;
 if(window.inStudy){btn.disabled=true;return}
 btn.onclick=async()=>{
  if(btn.disabled)return;
  btn.disabled=true;out.textContent='正在等待课程代理回复…';
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),60000);
  try{
   const r=await askAgent([{role:'user',content:'W09 请用一句话解释工作记忆，控制在四十字以内。'}],
     {session:'check-'+newSession(),version:'dev',context:{week:'W09',ch:7,step:0,level:'major'},signal:ctrl.signal});
   if(typeof r.reply!=='string'||!r.reply.trim())throw Error('课程服务没有返回回答正文，请稍后再试。');
   out.textContent='已收到课程代理回复。'+AnswerView.split(r.reply).body.slice(0,160)
    +(Number.isFinite(r.quota?.calls_left)?'　今日剩余 '+r.quota.calls_left+' 次。':'');
  }catch(e){
   out.textContent=ctrl.signal.aborted?'等待超过一分钟。请先核对课程后台的调用记录。':'检查未通过。'+e.message;
  }finally{clearTimeout(timer);btn.disabled=false}
 };
})();
