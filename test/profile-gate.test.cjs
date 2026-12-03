const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8');
const code=html.slice(html.indexOf('function needsProfileSetup(){'),html.indexOf('function show(id,el){'));
function setup(role='athlete',complete=false){
 const notice={};const nav=['dashboard','learning','interview','reports','profile','account'].map(screen=>({dataset:{screen}}));const links=[{}];
 const ctx={me:{id:'u',role},athletes:complete?[{userId:'u',ready:true}]:[],window:{VisaAtlasProfile:{missing:p=>p.ready?[]:['School']}},$:()=>notice,document:{querySelectorAll:q=>q==='#nav [data-screen]'?nav:links}};
 vm.createContext(ctx);vm.runInContext(code,ctx);return {ctx,nav,links,notice};
}
test('incomplete students have profile and security navigation; saving completion unlocks the app',()=>{
 const {ctx,nav,links,notice}=setup();assert.equal(ctx.needsProfileSetup(),true);ctx.updateProfileGate();assert.equal(notice.hidden,false);assert.equal(nav[2].hidden,true);assert.equal(nav[5].hidden,false);assert.equal(links[0].hidden,true);
 ctx.athletes=[{userId:'u',ready:true}];ctx.updateProfileGate();assert.equal(ctx.needsProfileSetup(),false);assert.equal(nav[0].hidden,false);assert.equal(links[0].hidden,false);
});
test('complete students and staff bypass setup',()=>{for(const [role,complete] of [['athlete',true],['owner',false],['coach',false]])assert.equal(setup(role,complete).ctx.needsProfileSetup(),false)});
test('inline scripts parse',()=>{for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(m[0].includes('application/ld+json'))JSON.parse(m[1]);else new vm.Script(m[1]);}});
