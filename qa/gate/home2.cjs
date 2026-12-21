const {chromium}=require('playwright');const fs=require('fs');const base=process.argv[2],tag=process.argv[3];
(async()=>{const b=await chromium.launch();const rows=[];
for(const [w,h] of [[320,640],[360,740],[390,844],[430,932]]) for(const mob of [true,false]){
 const c=await b.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob});const p=await c.newPage();
 await p.addInitScript(()=>{window.__c=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__c+=e.value}).observe({type:'layout-shift',buffered:true})});
 await p.goto(base+'/');await p.waitForTimeout(2500);const cls=await p.evaluate(()=>window.__c);
 for(let i=0;i<6;i++){ if(i>0){await p.click('#zp-next');await p.waitForTimeout(1300)}
  const r=await p.evaluate(()=>{const g=s=>document.querySelector(s);const R=e=>e.getBoundingClientRect();const d=g('.zp[data-state=now] .zd, .zp[data-state=now] svg, .zp[data-state=now] img');const st=R(g('.zoom-step'));const dr=d?R(d):null;
   return {overlap:dr?(dr.bottom>st.top+1&&dr.top<st.bottom):null,discB:dr&&Math.round(dr.bottom),discH:dr&&Math.round(dr.height),stepTop:Math.round(st.top),nextB:Math.round(R(g('#zp-next')).bottom),vh:innerHeight,side:document.documentElement.scrollWidth>innerWidth+1,h:g('#zoom-h').textContent.slice(0,30)}});
  rows.push({w,h,mob,i,...r});
  if(i===0||i===3||i===5) await p.screenshot({path:`home/${tag}-${w}x${h}-${mob?'m':'d'}-${i}.png`});}
 rows.push({w,h,mob,cls:+cls.toFixed(3),clsEnd:+(await p.evaluate(()=>window.__c)).toFixed(3)});
 await c.close()}
fs.writeFileSync(`home/${tag}.json`,JSON.stringify(rows,null,1));
for(const r of rows){ if(r.cls!==undefined) console.log(r.w,r.mob?'phone':'narrow','CLS',r.cls,r.clsEnd); else if(r.overlap||r.nextB>r.vh||r.side) console.log('ISSUE',r.w,r.mob?'phone':'narrow','step',r.i+1,'overlap',r.overlap,'nextBottom',r.nextB,'of',r.vh,'side',r.side)}
await b.close()})()
