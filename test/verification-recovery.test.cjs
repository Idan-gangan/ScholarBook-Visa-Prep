const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function setup(responses,hash='#token=abc'){
 const elements=Object.fromEntries(['confirm','status','resend'].map(k=>[k,{}])),calls=[],timers=[];
 const context={URLSearchParams,location:{hash,pathname:'/verify-email.html',replace:p=>calls.push(p)},history:{replaceState(){}},document:{getElementById:k=>elements[k]},setTimeout:fn=>timers.push(fn),fetch:async(url,options)=>{calls.push({url,options});const [status,data]=responses.shift();return {status,ok:status<400,json:async()=>data};}};
 vm.runInNewContext(fs.readFileSync('public/verify-email.js','utf8'),context);return {elements,calls,timers};
}
test('expired link offers recovery; verified signed-in account can continue',async()=>{
 const f=setup([[400,{error:'expired'}],[200,{emailVerified:true}]]);await f.elements.confirm.onclick();assert.match(f.elements.status.textContent,/already verified/);assert.equal(f.elements.resend.hidden,true);
 const g=setup([[400,{}],[401,{}]]);await g.elements.confirm.onclick();assert.match(g.elements.status.textContent,/fresh link/);
});
test('resend requires sign-in and never sends an anonymous request',async()=>{
 const f=setup([[401,{}]],'');await f.elements.resend.onclick();assert.equal(f.calls.length,1);assert.match(f.elements.status.textContent,/Sign in/);assert.equal(f.elements.confirm.disabled,true);
});
test('signed-in resend uses existing endpoint and waits before enabling another request',async()=>{
 const f=setup([[200,{emailVerified:false}],[200,{ok:true}]]);await f.elements.resend.onclick();assert.equal(f.calls[1].url,'/api/resend-verification');assert.equal(f.elements.resend.disabled,true);assert.match(f.elements.status.textContent,/newest email/);f.timers[0]();assert.equal(f.elements.resend.disabled,false);
});
test('delivery and rate limit errors remain visible and retryable',async()=>{
 for(const code of [429,503]){const f=setup([[200,{}],[code,{error:'Please try later'}]]);await f.elements.resend.onclick();assert.equal(f.elements.status.textContent,'Please try later');assert.equal(f.elements.resend.disabled,false);}
});
