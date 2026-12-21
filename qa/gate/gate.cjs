const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const base=process.argv[2];
for(const [w,h] of [[1440,900],[390,844]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();const req=[];p.on('request',r=>req.push(r.url()));
await p.goto(base+'/learn/the-active-sun/how-it-works');await p.waitForTimeout(3000);
const yt=req.filter(u=>/youtube|google|ytimg/.test(u));console.log(w,'requests to YouTube/Google before play:',yt.length,yt.slice(0,3));
const has=await p.evaluate(()=>!!document.querySelector('[data-yt]'));console.log('has video figure',has);await c.close()}await b.close()})()
