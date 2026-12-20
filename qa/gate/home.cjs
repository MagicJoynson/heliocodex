const {chromium}=require('playwright');const fs=require('fs');
const [base,tag]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const rows=[];
for(const [w,h] of [[1920,1080],[1440,900],[390,844],[320,640]]){
 const mob=w<600;const c=await b.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob});const p=await c.newPage();const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,150))});p.on('pageerror',e=>errs.push(String(e.message).slice(0,150)));
 await p.goto(base+'/');await p.waitForTimeout(2500);
 for(let i=0;i<6;i++){
  if(i>0){ if(mob && await p.$('#zp-next')){await p.click('#zp-next')} else {await p.evaluate(i=>document.querySelector('#zoom-tab-'+i).click(),i)} await p.waitForTimeout(1400);}
  const info=await p.evaluate(()=>{const g=s=>document.querySelector(s);const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),r:Math.round(b.right),b:Math.round(b.bottom)}};
   const vis=e=>e&&e.checkVisibility()&&e.getBoundingClientRect().width>0;
   const tabs=[...document.querySelectorAll('.zoom-steps button')].map(e=>({vis:vis(e),box:r(e),txt:e.textContent.trim()}));
   const steps=g('.zoom-steps'),pager=g('.zoom-pager');
   return {step:g('#zs-n').textContent,name:g('#zs-name').textContent,h:g('#zoom-h').textContent,lede:g('#zs-lede').textContent,credit:g('#zg-credit').textContent,
    stepsVisible:vis(steps),stepsOverflow:steps?steps.scrollWidth>steps.clientWidth+1:null,tabsOutside:tabs.filter(t=>t.vis&&(t.box.r>innerWidth||t.box.x<0)).map(t=>t.txt),
    pagerVisible:vis(pager),prev:vis(g('#zp-prev'))?r(g('#zp-prev')):null,next:vis(g('#zp-next'))?r(g('#zp-next')):null,prevDisabled:g('#zp-prev')?.disabled,nextDisabled:g('#zp-next')?.disabled,
    prevName:g('#zp-prev')?.getAttribute('aria-label'),prevText:g('#zp-prev')?.textContent.trim(),
    hBox:r(g('#zoom-h')),hSize:parseFloat(getComputedStyle(g('#zoom-h')).fontSize),sideways:document.documentElement.scrollWidth>innerWidth+1,
    go:g('#zs-go').getAttribute('href')}});
  rows.push({w,i,...info});
  await p.screenshot({path:`home/${tag}-${w}-${i}.png`});
 }
 // keyboard on desktop
 if(!mob){await p.focus('#zoom-tab-5');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(500);rows.push({w,kbd:await p.evaluate(()=>document.querySelector('#zs-n').textContent)})}
 rows.push({w,errs});
 await c.close()}
fs.writeFileSync(`home/${tag}.json`,JSON.stringify(rows,null,1));await b.close()})()
