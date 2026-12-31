import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.SITE_URL||'http://127.0.0.1:4173/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function test(width,height,phone){
  const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone})
  p.setDefaultTimeout(5500)
  const cdp=await p.context().newCDPSession(p)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(base+'index.html')
  const part=label=>p.locator('.part-control[aria-label="'+label+'"]:visible').first()
  async function motion(type,x,y){
    if(phone){
      const op={start:'touchStart',move:'touchMove',end:'touchEnd'}[type]
      await cdp.send('Input.dispatchTouchEvent',{type:op,touchPoints:type==='end'?[]:[{x,y}]})
    }else if(type==='start'){await p.mouse.move(x,y);await p.mouse.down()}
    else if(type==='end')await p.mouse.up()
    else await p.mouse.move(x,y)
  }
  async function drag(label,dx,dy,turn=false){
    const el=part(label)
    await el.waitFor()
    await p.waitForTimeout(320)
    const box=await el.boundingBox()
    const x=box.x+box.width/2,y=box.y+box.height/2
    assert(box.width>=43&&x>0&&x<width&&y>55&&y<height,label+' control offscreen '+JSON.stringify(box))
    const start=await el.getAttribute('aria-valuenow')
    const before=await p.evaluate(()=>scrollY)
    const r=turn?box.width*.384:0
    await motion('start',x,y-r)
    for(let i=1;i<=7;i++){
      const f=i/7
      await motion('move',x+dx*f+r*Math.sin(f*1.48),y+dy*f-r*Math.cos(f*1.48))
    }
    await motion('end')
    await p.waitForTimeout(190)
    const value=await el.getAttribute('aria-valuenow')
    assert.notEqual(value,start,label+' did not respond at '+width+'px')
    assert.equal(await p.evaluate(()=>scrollY),before,label+' drag scrolled page')
    return Number(value)
  }
  assert(await drag('Response gain',0,0,true)>68)
  assert.match(await p.textContent('#mode'),/Level/)
  await part('Response gain').press('Home')
  assert.equal(await part('Response gain').getAttribute('aria-valuenow'),'0')
  await part('Response gain').press('ArrowRight')
  assert.equal(await part('Response gain').getAttribute('aria-valuenow'),'3')
  async function show(i){
    await p.evaluate(i=>{
      const s=document.querySelector('.sequence'),r=s.firstElementChild
      scrollTo({top:s.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(r).top)+(s.offsetHeight-r.offsetHeight)*(i+.17)/4,behavior:'instant'})
    },i)
  }
  await show(0)
  assert(await drag('Lift winch',80,-24)>30)
  assert.match(await p.textContent('#component'),/Platform/)
  await show(1)
  assert(await drag('Road incline',0,0,true)>10)
  assert.match(await p.textContent('#component'),/Incline/)
  await show(2)
  await drag('Site marker',-width*.183,55)
  assert.match(await p.textContent('#component'),/Comparing site/)
  await show(3)
  assert.equal(await drag('Disconnect',-14,-102),100)
  assert.match(await p.textContent('#component'),/disconnected/)
  const lever=part('Disconnect')
  const handle=await lever.boundingBox()
  const x=handle.x+handle.width/2,y=handle.y+handle.height/2
  await motion('start',x,y);await motion('end')
  await p.waitForTimeout(240)
  assert.equal(await lever.getAttribute('aria-valuenow'),'0')
  await p.evaluate(()=>window.scrollBy({top:185,behavior:'instant'}))
  await p.waitForTimeout(440)
  assert.doesNotMatch(await p.textContent('#component'),/Charge path disconnected/)
  await p.evaluate(()=>document.querySelector('#experience').scrollIntoView({behavior:'instant'}))
  await drag('LiDAR speed',60,-12)
  if(phone)await p.evaluate(()=>document.querySelector('.pocket').scrollIntoView({block:'center',behavior:'instant'}))
  else await p.locator('.job').last().click()
  await drag('PWM duty',75,-19)
  const cart=p.locator('[data-model=autocart]')
  await cart.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}))
  await p.waitForFunction(()=>document.querySelector('[data-model=autocart]').classList.contains('rendering'))
  const area=await cart.boundingBox()
  const a=area.x+area.width/2,b=area.y+area.height/2
  const pos=await p.evaluate(()=>scrollY)
  await motion('start',a,b)
  for(let i=1;i<=6;i++)await motion('move',a+i*19,b)
  await motion('end')
  assert.equal(await p.evaluate(()=>scrollY),pos)
  await p.close()
  console.log(width+'px '+(phone?'touch':'mouse')+' controls passed.')
}
try{
  await test(1366,768,false)
  await test(390,844,true)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
