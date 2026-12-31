import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.env.SITE_URL || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors = []
const p = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
p.setDefaultTimeout(5000)
p.on('pageerror',err=>errors.push(err.message))
p.on('console',m=>{if(m.type()==='error'||m.text().includes('Static illustrations enabled'))errors.push(m.text())})
p.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
const click = selector=>p.locator(selector).first().click()
const count = async(selector,n)=>assert.equal(await p.locator(selector).count(),n,selector)
const checkWidth = async()=>{
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const info=await p.evaluate(()=>[document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('body *')).filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName+'.'+el.className+':'+Math.round(el.getBoundingClientRect().right))])
  assert.equal(info[0],p.viewportSize().width,JSON.stringify(info.slice(0,18)))
}
const visit = async(path='index.html')=>{await p.goto(base+path);await p.waitForSelector('#articles .row',{state:'attached'})}
try{
  await visit()
  const canvas=p.locator('#studio')
  await canvas.waitFor()
  const device=p.locator('.device')
  await click('#mode')
  assert.match(await p.textContent('#mode'),/Hill/)
  await device.press('3')
  assert.match(await p.textContent('#mode'),/Rough/)
  const model=()=>p.screenshot({clip:{x:680,y:220,width:560,height:320}})
  const initial=await model()
  const area=await device.boundingBox()
  await p.mouse.move(area.x+area.width*.38, area.y+area.height*.5)
  await p.mouse.down()
  await p.mouse.move(area.x+area.width*.7, area.y+area.height*.45,{steps:6})
  await p.mouse.up()
  assert(!initial.equals(await model()),'controller drag')
  await device.press('Home')
  if(base.startsWith('file:')){
    // Chrome can open local PDFs in its viewer instead of creating a download.
    const resume=new URL(await p.getAttribute('.buttons a[download]','href'),base)
    await (await import('node:fs/promises')).access(resume)
  }else{
    const [download]=await Promise.all([p.waitForEvent('download'),click('.buttons a[download]')])
    assert.equal(await download.failure(),null)
    assert.match(download.suggestedFilename(),/Resume2025.pdf$/)
  }
  await click('.buttons .accent')
  await count('.spec',4)
  await count('.sequence button,.sequence a,#results button',0)
  await count('#results article',21)
  await count('#results article .summary h3',21)
  await count('#results article .implementation ul',21)
  await count('#results article .stack .tags',21)
  await count('#results article a[href*="ieeexplore"]',1)
  assert(await p.locator('#archive').isVisible())
  for(const spec of await p.locator('.spec').all()){
    assert(await spec.locator('img').isVisible(),'inline reduced motion illustration')
  }
  await click('#archive [data-filter=hardware]')
  const hardware=await p.locator('#results article').count()
  assert(hardware>0&&hardware<21)
  await p.fill('#search','Neural-PID')
  await count('#results article',1)
  await click('#archive [data-filter=software]')
  await count('#results article',0)
  await p.fill('#search','')
  await count('#results article',21-hardware)
  await click('#archive [data-filter=all]')
  await count('#results article',21)
  await click('nav a[href="#experience"]')
  await p.locator('.job').last().click()
  assert.match(await p.textContent('.readout'),/EV charging/)
  await p.locator('.job').first().click()
  assert.match(await p.textContent('.readout'),/navigation/)
  await click('nav a[href="#about"]')
  const badge=p.locator('.badge')
  await badge.click()
  assert.equal(await badge.getAttribute('aria-pressed'),'true')
  await badge.press('Enter')
  assert.equal(await badge.getAttribute('aria-pressed'),'false')
  await count('#about details[open]',2)
  await click('#about summary')
  await count('#about details[open]',1)
  await click('.extras button')
  await click('a[href="#blog"]')
  await count('#articles button',8)
  await click('#blog [data-filter=personal]')
  await count('#articles button',2)
  await click('#articles button')
  assert.match(await p.textContent('dialog'),/bio-mathematics/)
  await p.keyboard.press('Escape')
  await count('#offerings details',6)
  await click('#services [data-filter=embedded]')
  await count('#offerings details',1)
  await click('#offerings summary')
  assert.match(await p.getAttribute('#offerings a','href'),/wa.me\/918078188354/)
  assert.equal(await p.locator('form').evaluate(f=>f.checkValidity()),false)
  await click('.bar a[href="#home"]')
  for(const [width,height] of [[320,568],[844,390],[568,320],[375,667],[390,844],[430,932],[600,820],[721,820],[768,1024],[900,640],[1024,768],[1280,720],[1440,900],[1920,1080]]){
    await p.setViewportSize({width,height})
    await checkWidth()
    const rect=await canvas.boundingBox()
    assert(rect.width>200&&rect.height>200,'visible canvas')
    const name=await p.locator('h1').boundingBox()
    assert(name.width+name.x<=width+1&&name.x>=-1,JSON.stringify({width,name}))
  }
  await p.setViewportSize({width:375,height:810})
  await click('.menu')
  await click('#more [href="#leadership"]')
  assert.equal(await p.getAttribute('.menu','aria-expanded'),'false')
  await count('#leadership details[open]',1)
  await count('#experience details[open]',1)
  await click('#leadership summary')
  await checkWidth()
  await click('.menu')
  await click('nav a[href="#projects"]')
  await checkWidth()
  await count('#results article',21)
  for(const page of ['about','projects','experience','leadership','services','photos','blog','contact','skills']){
    await visit(page+'.html')
    assert(p.url().endsWith('#'+(page==='projects'?'archive':page)))
    if(page==='projects')await count('#results article',21)
    if(page==='photos')await count('dialog[open] h3',8)
    await checkWidth()
  }
  await p.emulateMedia({reducedMotion:'no-preference'})
  await visit()
  await click('.pause')
  assert.equal(await p.getAttribute('.pause','aria-label'),'Play animation')
  await click('.pause')
  await click('.buttons .accent')
  const titles=['PULSE','Neural-PID','GroundReality','LBTMS']
  async function scrollFrame(i,position=(i+.48)/4){
    await p.evaluate(position=>{
      const seq=document.querySelector('.sequence')
      const reel=seq.firstElementChild
      const top=seq.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(reel).top)
      scrollTo({top:top+(seq.offsetHeight-reel.offsetHeight)*position,behavior:'instant'})
    },position)
    await p.waitForFunction(name=>document.querySelector('.spec.active h3').textContent===name,titles[i],{timeout:3000})
    const bounds=await p.evaluate(()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect()
      return {top:box('.reel').top,bar:box('header').bottom,
        bottom:box('.reel-foot').bottom,text:box('.stages').bottom,
        foot:box('.reel-foot').top,graphic:box('.object').height}
    })
    assert(Math.abs(bounds.top-bounds.bar)<2&&bounds.bottom<=p.viewportSize().height+1&&
      bounds.text<=bounds.foot+1&&bounds.graphic>100,JSON.stringify([p.viewportSize(),bounds]))
  }
  for(const [width,height] of [[375,810],[1366,768],[320,600],[375,667],[760,711],[768,1024],[1024,640],[1920,1080]]){
    await p.setViewportSize({width,height})
    for(const i of [0,1,2,3,2,1,0])await scrollFrame(i)
    await checkWidth()
  }
  await p.setViewportSize({width:1280,height:800})
  async function checkModel(el){
    const {x,y,width,height}=await el.boundingBox()
    const shot=await p.screenshot({clip:{x,y,width,height}})
    const coverage=await p.evaluate(async src=>{
      const img=new Image()
      img.src=src
      await img.decode()
      const ctx=document.createElement('canvas').getContext('2d')
      ctx.drawImage(img,0,0,100,100)
      const data=ctx.getImageData(0,0,100,100).data
      let hits=0
      for(let i=0;i<data.length;i+=4)if(Math.min(data[i],data[i+1],data[i+2])<136)hits++
      return hits
    },'data:image/png;base64,'+shot.toString('base64'))
    assert(coverage>260,'Empty or offscreen 3D model '+(await el.getAttribute('data-model'))+' '+coverage)
  }
  for(let i=0;i<4;i++){
    for(const [phase,pos] of [.12,.5,.93].entries()){
      await scrollFrame(i,(i+pos)/4)
      await p.waitForFunction(n=>document.querySelectorAll('.stages .lit').length===n,phase+1)
    }
    await p.waitForTimeout(950)
    await checkModel(p.locator('.object'))
  }
  const field=await p.locator('.object').boundingBox()
  await p.mouse.move(field.x+field.width/2,field.y+field.height/2)
  await p.mouse.down()
  await p.mouse.move(field.x+field.width*.7,field.y+field.height*.4,{steps:5})
  await p.mouse.up()
  assert.equal(await p.textContent('.spec.active h3'),'LBTMS')
  await p.evaluate(()=>document.querySelector('#archive').scrollIntoView({behavior:'instant'}))
  await p.waitForFunction(()=>document.querySelector('#archive').getBoundingClientRect().top<innerHeight*.2)
  await count('#results article',21)
  await checkWidth()
  await count('.miniature',21)
  for(const el of await p.locator('.miniature').all()){
    await el.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
    await p.waitForFunction(el=>el.classList.contains('rendering'),await el.elementHandle())
    await checkModel(el)
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:original.call(this,name,...args)}
  })
  await visit()
  await count('#studio',0)
  assert(await p.locator('.device img').isVisible())
  assert(!await p.locator('.pause').isVisible())
  assert(await p.locator('.device img').evaluate(img=>img.complete&&img.naturalWidth>500))
  await click('.buttons .accent')
  await count('.spec img',4)
  assert(await p.locator('.spec img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>300)))
  await p.emulateMedia({reducedMotion:'no-preference'})
  await scrollFrame(3)
  assert(await p.locator('.object img').isVisible())
  assert.match(await p.getAttribute('.object img','src'),/battery/)
  await scrollFrame(0)
  assert.match(await p.getAttribute('.object img','src'),/pulse/)
  assert.deepEqual(errors,[])
  console.log('Passed forward and reverse scroll, responsive layouts, 9 legacy routes, 21 projects, filters, articles, services, navigation, résumé, 3D controls and static fallback.')
}finally{await browser.close()}
