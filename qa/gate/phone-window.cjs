// HR-011: on a phone, at each step of a lesson, how much of the screen is left for text.
// Usage: node phone-window.cjs <base> <WxH> <out.json> lesson-slug...
const {chromium}=require('playwright');const fs=require('fs');
const [base,vp,out,...lessons]=process.argv.slice(2);const [W,H]=vp.split('x').map(Number);
const measure=async ({i,open})=>{
  const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
  const li=document.querySelectorAll('.story-steps > li')[i];
  li.scrollIntoView({block:'center'});await wait(350);
  const hb=document.querySelector('.site-header').getBoundingClientRect().bottom;
  const run=li.closest('.run');const f=run&&run.querySelector('.stage-fig');
  const btn=f&&f.querySelector('.note-btn');
  if(open&&btn&&btn.offsetParent){btn.click();await wait(300);}
  let top=Math.max(0,hb),fh=0,pinned=false;
  if(f){const r=f.getBoundingClientRect();const cs=getComputedStyle(f);
    if(cs.display!=='none'&&r.height>0&&r.bottom>0&&r.top<innerHeight*0.5){pinned=true;top=Math.max(top,r.bottom);fh=r.height;}}
  return {i,pic:li.dataset.pic,pinned,figPct:+(fh/innerHeight*100).toFixed(1),textWindowPct:+((innerHeight-top)/innerHeight*100).toFixed(1),btn:!!(btn&&btn.offsetParent)};
};
(async()=>{const b=await chromium.launch();const res=[];
for(const slug of lessons){
 const c=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true});const p=await c.newPage();
 await p.goto(`${base}/learn/${slug}`);await p.waitForTimeout(2500);
 const n=await p.evaluate(()=>document.querySelectorAll('.story-steps > li').length);
 for(let i=0;i<n;i++){
  const closed=await p.evaluate(measure,{i,open:false});
  res.push({slug,W,H,...closed});
 }
 // second pass with the panel opened
 for(let i=0;i<n;i++){
  const o=await p.evaluate(async (i)=>{const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
    const li=document.querySelectorAll('.story-steps > li')[i];li.scrollIntoView({block:'center'});await wait(350);
    const run=li.closest('.run');const f=run&&run.querySelector('.stage-fig');const btn=f&&f.querySelector('.note-btn');
    if(btn&&btn.offsetParent){btn.click();await wait(300);}
    const hb=document.querySelector('.site-header').getBoundingClientRect().bottom;let top=Math.max(0,hb);
    if(f){const r=f.getBoundingClientRect();if(getComputedStyle(f).display!=='none'&&r.height>0&&r.bottom>0&&r.top<innerHeight*0.5)top=Math.max(top,r.bottom);}
    if(btn&&btn.offsetParent){btn.click();await wait(150);}
    return +((innerHeight-top)/innerHeight*100).toFixed(1)},i);
  res.find(r=>r.slug===slug&&r.i===i).openPct=o;
 }
 await c.close()}
fs.writeFileSync(out,JSON.stringify(res,null,1));
const bad=res.filter(r=>r.textWindowPct<55||(r.openPct!==undefined&&r.openPct<55)||r.figPct>30.5);
console.log(res.length,'steps;',bad.length,'below 55% text window or over 30% figure');bad.slice(0,20).forEach(r=>console.log(JSON.stringify(r)));await b.close()})()
