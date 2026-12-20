// CLS on load at 390x844 WITHOUT mobile emulation (narrow desktop window). Usage: node cls-narrow.cjs <base> <out.json>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const tpl=JSON.parse(fs.readFileSync(path.join(__dirname,'templates.json')));const [base,out]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const res={};for(const [n,u] of tpl){if(n==='explore-3d')continue;const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
await p.addInitScript(()=>{window.__c=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__c+=e.value}).observe({type:'layout-shift',buffered:true})});
try{await p.goto(base+u,{waitUntil:'load'});await p.waitForTimeout(2500);res[n]=+(await p.evaluate(()=>window.__c)).toFixed(3)}catch(e){res[n]='error'}await c.close()}
fs.writeFileSync(out,JSON.stringify(res,null,1));console.log(Object.entries(res).filter(([k,v])=>v>0.05).map(([k,v])=>k+' '+v).join('\n'));await b.close()})()
