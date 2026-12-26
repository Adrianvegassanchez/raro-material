const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const origin='http://127.0.0.1:4173';
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage();
  const errors=new Set(), links=new Set();
  page.on('pageerror',e=>errors.add(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.add(m.text().slice(0,170))});
  page.on('request',r=>{if(!r.url().startsWith(origin))errors.add(r.url())});
  for(const file of fs.readdirSync('dist').filter(x=>x.endsWith('.html'))){
   const route=file==='index.html'?'/':'/'+file.slice(0,-5);
   await page.goto(origin+route);
   for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.evaluate(()=>document.fonts.ready);
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.add(route+' overflow '+width);
   }
   for(const link of await page.locator('a[href]').evaluateAll(ls=>ls.map(a=>a.href)))links.add(link);
   assert.equal(await page.locator('.rights a').count(),7);
   await page.locator('.rights a').first().focus();
   await page.keyboard.press('Tab');
   assert(await page.locator('.rights a').nth(1).evaluate(a=>a===document.activeElement));
   assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
   await page.evaluate(require('axe-core').source);
   const failures=await page.evaluate(async()=> (await axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)]));
   if(failures.length)errors.add(route+JSON.stringify(failures));
   assert.equal(await page.locator('a[download], a[href$=".zip"], a[href$=".pdf"]').count(),0);
   await page.evaluate(async()=>{
    for(const img of document.images){
     if(!img.currentSrc && !img.src)continue;
     img.loading='eager';
     try{await img.decode()}catch{throw Error('Imagen ilegible '+img.currentSrc)}
    }
   });
   if(route==='/identidad'){
    const boxes=await page.locator('.samples figure').evaluateAll(nodes=>nodes.map(n=>n.offsetTop));
    assert.equal(new Set(boxes).size,1);
    const icon=await page.locator('.samples figure:last-child img').boundingBox();
    assert(Math.abs(icon.width-icon.height)<1);
   }
  }
  for(const link of links){
   const u=new URL(link);
   if(u.origin!==origin){console.log('external',link);continue}
   if(u.hash.startsWith('#nota-')){
    await page.goto(link);
    await page.waitForSelector('dialog[open]',{timeout:3000});
    const title=await page.locator('[data-note="'+u.hash.slice(6)+'"] strong').innerText();
    assert((await page.locator('dialog').textContent()).includes(title));
    await page.keyboard.press('Escape');
    continue;
   }
   const r=await page.request.get(link);
   if(!r.ok()||u.hash&&!(await r.text()).includes('id="'+u.hash.slice(1)+'"'))errors.add(link);
  }
  for(const path of ['/docs/','/kit/','/.git/config','/responsable.json','/scripts/legal.py','/legal.js.map','/inventario.csv'])assert.equal((await page.request.get(origin+path)).status(),404);
  assert.equal((await page.context().cookies()).length,0);
  console.log(links.size,'links',errors);
  if(errors.size)process.exitCode=1;
 }finally{await browser.close()}
})()
