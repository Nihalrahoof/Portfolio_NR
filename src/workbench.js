import {mountControl} from './controls.js'
import {miniature} from './collection.js'
import * as T from 'three'
import {consoleModel} from './console.js'
import {systems,views,charger} from './systems.js'
import {buggy} from './drive.js'

const one=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const {PI,min,max,abs,sin,exp}=Math
const clamp=(n,a=0,b=1)=>min(b,max(a,n))
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
const lerp=(a,b,k)=>a+(b-a)*k
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const device=one('.device'),gallery=one('.object'),track=one('.motion')
const designs=[
  ['pulse','PULSE','Computer vision','We trained YOLOv3 to detect swimmers in distress. The ESP32 sounds an alarm and activates a geared motor that raises a rescue platform.',['YOLOv3','ESP32','Python'],'#cceaff',['Scan pool','Signal ESP32','Raise lift']],
  ['board','Neural-PID','Adaptive control','As the road steepens, a neural network on the STM32F446RE adapts the PID gains. The controller adjusts throttle and braking to hold the target speed.',['STM32','Embedded C','HAL'],'#ffddc0',['Hold speed','Climb slope','Retune PID']],
  ['geo','GroundReality','Geospatial AI','Property teams select a site, compare weekly foot traffic and peak hours from BestTime, then ask Gemini questions about the mapped data.',['GeoPandas','Gemini','Flask'],'#bfead8',['Locate site','Map traffic','Compare sites']],
  ['battery','LBTMS','Battery protection','An ESP32 monitors an EV battery for heat and short circuits. The web dashboard shows faults and supports automatic or manual isolation.',['ESP32','Flask','MySQL'],'#dcd6ff',['Monitor cells','Detect heat','Isolate pack']]
]
const modes=['Level','Hill','Rough']
const jobs=all('.job')
const compact=matchMedia('(max-width:760px)')
let mode=0,project=0,job=0,manualScroll=null
let renderer,canvas,t=0,last=0,frame,px=0,py=0,x=0,y=0,width=0,height=0
let drag,paused=false,scrollPos=scrollY,scrollVelocity=0
const world=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.1,9000)
camera.position.z=4500
const pointer=new T.Vector2(),caster=new T.Raycaster()
const still=()=>reduced.matches||paused
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function terrain(i){
  mode=(i+3)%3
  one('#mode span').textContent='Terrain sim / '+modes[mode]
  schedule()
}
one('#mode').onclick=one('.hint').onclick=()=>terrain(mode+1)
one('.pause').onclick=e=>{
  paused=!paused
  document.body.classList.toggle('paused',paused)
  e.currentTarget.classList.toggle('stopped',paused)
  e.currentTarget.setAttribute('aria-label',paused?'Play animation':'Pause animation')
  schedule()
}
// The document supplies all of the scroll distance. Wheel, touch and
// keyboard input remain native, including when reversing the sequence.
const sequence=one('.sequence'),reel=one('.reel'),meter=one('.meter i')
const specs=one('.specs')
specs.innerHTML=designs.map(([poster,name,category,summary,tags])=>
  `<article class="spec">
    <img src="assets/images/${poster}.webp" alt="">
    <div class="micro">${category}</div><h3 class="project-name">${name}</h3>
    <p>${summary}</p>
    <div class="tags">${tags.map(t=>'<span>'+t+'</span>').join('')}</div>
  </article>`).join('')
const panels=all('.spec')
let travel=0,local=0,phase=-1,lastScroll=scrollY,projectStage
const captions=[
  ['YOLOv3 scans for distress','The buzzer sounds','The motor lifts the platform'],
  ['Level road','Higher load on the incline','Gains adapt to the load'],
  ['Selected property','Foot traffic by location','Peak activity by site'],
  ['Charge path connected','Thermal fault detected','Charge path disconnected']
]
const readout=one('#component')
const steps=one('.stages')
// Normalized explanatory traces, independent of any measured field data.
const traces=[
  ['Lift height',p=>.12+.8*smooth(.51,.925,p)],
  ['Vehicle speed',p=>.69-.52*smooth(.19,.49,p)+.52*smooth(.49,.89,p)+.067*sin(24*p)*smooth(.36,.6,p)*(1-smooth(.62,.96,p))],
  ['Foot traffic',p=>.09+.44*exp(-((p-.3)**2)/.012)+.78*exp(-((p-.73)**2)/.024)],
  ['Current',p=>.79-.72*smooth(.66,.78,p)]
]
const defaultTraffic=traces[2][1]
const trace=one('.trace'),indicator=trace.querySelector('circle')
const point=(fn,p)=>[4+p*132,28-24*fn(p)]
function chart(){
  const [label,fn]=traces[project]
  trace.querySelector('span').textContent=label
  const d='M'+Array.from({length:81},(_,j)=>point(fn,j/80).join(',')).join('L')
  trace.querySelectorAll('.curve,.run').forEach(path=>path.setAttribute('d',d))
}
function traceProgress(p){
  const [x,y]=point(traces[project][1],p)
  indicator.setAttribute('cx',x);indicator.setAttribute('cy',y)
  trace.querySelector('.run').style.clipPath='inset(0 '+(100-x/1.4)+'% 0 0)'
}
function setPhase(p){
  const n=p<.31?0:p<.69?1:2
  if(phase===n)return
  phase=n
  readout.textContent=captions[project][n]
  Array.from(steps.children).forEach((step,i)=>step.classList.toggle('lit',i<=n))
}
function selectProject(n){
  project=n
  chart()
  const [poster,,,,,color,label]=designs[n]
  reel.style.setProperty('--wash',color)
  gallery.querySelector('img').src='assets/images/'+poster+'.webp'
  one('#frame-number').textContent=String(n+1).padStart(2,'0')
  phase=-1
  steps.innerHTML=label.map((text,i)=>`<span><b>0${i+1}</b>${text}</span>`).join('')
  setPhase(0)
  one('#scroll-next').lastChild.textContent=n===designs.length-1?' Scroll for all projects':' Scroll to simulate'
  panels.forEach((panel,i)=>panel.classList.toggle('active',i===n))
}
function syncProjects(){
  const bounds=sequence.getBoundingClientRect()
  const distance=bounds.height-reel.offsetHeight
  const progress=clamp((reel.getBoundingClientRect().top-bounds.top)/Math.max(1,distance))
  const frame=progress*designs.length
  const next=min(designs.length-1,Math.floor(frame))
  if(projectStage&&projectStage.manual!=null&&scrollY!==lastScroll){
    projectStage.manual=null
    if(project===2){traces[2][1]=defaultTraffic;chart()}
    phase=-1
  }
  lastScroll=scrollY
  if(next!==project)selectProject(next)
  local=clamp((frame-project-.05)/.86)
  travel=still()?0:local-.5
  if(projectStage?.manual==null){traceProgress(local);setPhase(local)}
  meter.style.transform='scaleX('+(.035+progress*.965)+')'
}
selectProject(0)
function selectJob(i){
  job=i
  jobs.forEach((b,n)=>{
    b.setAttribute('aria-pressed',i===n)
    b.closest('article').classList.toggle('selected',i===n)
  })
  const swap=i&&!compact.matches
  one('.readout span').textContent=swap?'EV charging · XMC1403 PWM':'Autonomous navigation'
  track.querySelector('img').src='assets/images/'+(swap?'charger':'vehicle')+'.webp'
  schedule()
}
jobs.forEach((b,i)=>b.onclick=()=>{
  manualScroll=scrollY
  selectJob(i)
  if(compact.matches)one(i?'.pocket':'.track').scrollIntoView({block:'center'})
})
function onScroll(){
  syncProjects()
  if(manualScroll!==null&&abs(scrollY-manualScroll)>100)manualScroll=null
  if(manualScroll===null){
    const second=(compact.matches?one('.pocket'):jobs[1].closest('article')).getBoundingClientRect()
    const next=second.top<innerHeight*.59?1:0
    if(next!==job)selectJob(next)
  }
  schedule()
}
compact.addEventListener('change',()=>selectJob(job))
addEventListener('scroll',onScroll,{passive:true})
addEventListener('resize',onScroll)
reduced.addEventListener('change',onScroll)
new ResizeObserver(onScroll).observe(sequence)
document.addEventListener('visibilitychange',schedule)
onScroll()

// A single transparent surface lets the three exhibits move outside their
// original bounds on entry and exit, while scrolling and text stay native.
const exhibits=[
  {host:device,index:()=>0,build:[consoleModel],size:[5.97],aspect:[5.22]},
  {host:gallery,index:()=>project,build:systems,size:views.map(v=>v[0]),aspect:views.map(v=>v[1])},
  {host:track,index:()=>compact.matches?0:job,build:[buggy,charger],size:[5.82,5.85],aspect:[4.79,4.42]},
  {host:one('.onboard'),index:()=>0,build:[charger],size:[5.85],aspect:[4.42]}
]
projectStage=exhibits[1]
const layer=document.createElement('div')
layer.className='control-layer'
document.body.append(layer)
function initialValue(n,i){
  if(n===0)return .56
  if(n===1)return [smooth(.51,.925,local),smooth(.12,.56,local),.5,smooth(.6,.91,local)][i]
  return i===1||n===3?.51+.235*sin(t*1.67):.49
}
function inverseEase(value){
  return .5-sin(Math.asin(1-2*value)/3)
}
function adjust(stage,value){
  if(stage===projectStage){
    const f=inverseEase(value)
    local=[.51+.415*f,.12+.44*f,.84,.6+.31*f][project]
    stage.action=local
    if(project===2){
      const site=Math.round(value*8)
      traces[2][1]=p=>.12+(.28+.14*(site%3))*exp(-((p-.23-site*.017)**2)/.016)+(.72-site*.042)*exp(-((p-.77)**2)/.025)
      chart()
    }
    traceProgress(local)
    setPhase(local)
    readout.textContent=[
      'Platform height · '+Math.round(value*100)+'%',
      'Incline · '+(value*13).toFixed(1)+'°',
      'Comparing site '+'ABC'[Math.round(value*8)%3]+(1+Math.floor(Math.round(value*8)/3)),
      value>=.5?'Charge path disconnected':'Charge path connected'
    ][project]
  }
  schedule()
}
function setup(){
  canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return
  renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  canvas.id='studio';canvas.setAttribute('aria-hidden','true')
  document.body.append(canvas)
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();document.body.classList.remove('gpu')
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    width=0;document.body.classList.add('gpu');schedule()
  })
  document.body.classList.add('gpu')
}
function interact(e,stage){
  if(stage.host!==device||!renderer)return
  const unit=stage.models[0]
  if(!unit)return
  pointer.set(e.clientX/width*2-1,1-e.clientY/height*2)
  caster.setFromCamera(pointer,camera)
  const idx=unit.keys.findIndex(k=>caster.intersectObject(k,true).length)
  if(idx!==-1)terrain(idx)

}
for(const stage of exhibits){
  const el=stage.host
  mountControl(stage,layer,adjust)
  Object.assign(stage,{models:[],yaw:0,tilt:0,rx:0,ry:0,shown:-1,progress:1})

  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={stage,x:e.clientX,y:e.clientY,yaw:stage.yaw,tilt:stage.tilt}
    el.setPointerCapture(e.pointerId)
  })
  el.addEventListener('lostpointercapture',()=>{drag=null})
  el.addEventListener('pointerup',e=>{
    if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
      if(el===device)interact(e,stage)
      if(el===track&&!compact.matches){manualScroll=scrollY;selectJob(1-job)}
    }
    drag=null
  })
  el.addEventListener('keydown',e=>{
    if(el===gallery&&!['ArrowLeft','ArrowRight','Home'].includes(e.key))return
    if(el===device&&['1','2','3'].includes(e.key))terrain(+e.key-1)
    else if(['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      const d=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
      if(el===device)terrain(mode+d)
      else if(e.key.startsWith('Arrow'))stage.yaw+=d*.4
      else if(!compact.matches){manualScroll=scrollY;selectJob(1-job)}
    }else if(e.key==='Home')stage.yaw=stage.tilt=0
    else return
    e.preventDefault();schedule()
  })
}
addEventListener('pointermove',e=>{
  if(drag){
    const {stage}=drag,isHero=stage.host===device
    const r=stage.host.getBoundingClientRect()
    const u=(e.clientX-drag.x)/r.width,v=(e.clientY-drag.y)/r.height
    stage.yaw=isHero?clamp(drag.yaw+u*1.2,-.39,.55):drag.yaw+u*PI*2
    stage.tilt=clamp(drag.tilt+v*1.8,-.53,.55)
    schedule()
  }else if(!still()&&e.pointerType==='mouse'){
    px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1
  }
})
function animate(stage,n,r,dt,k,freeze){
  const {host,models}=stage
  const idx=stage.index()
  if(n===1)stage.action=stage.shown===idx?lerp(stage.action,local,k):local
  if(!models[idx]){
    models[idx]=stage.build[idx]()
    world.add(models[idx].root)
  }
  if(stage.shown<0)stage.shown=idx
  if(stage.shown!==idx){
    stage.manual=null
    stage.out=stage.shown
    stage.shown=idx
    stage.yaw=stage.tilt=0
    stage.progress=0
  }
  stage.progress=freeze?1:min(stage.progress+dt*(n===1?1.96:1.41),1)
  const f=stage.progress
  if(n===1&&drag?.stage!==stage&&!stage.holding&&!freeze){
    const drift=1-exp(-dt*(Math.abs(scrollVelocity)>65?4:.92))
    stage.yaw=lerp(stage.yaw,0,drift)
    stage.tilt=lerp(stage.tilt,0,drift)
  }
  const target=drag?.stage===stage?1:k
  stage.rx=lerp(stage.rx,stage.tilt,target);stage.ry=lerp(stage.ry,stage.yaw,target)
  const cy=r.top+r.height*.5
  const rise=freeze?0:smooth(.61,1.17,cy/height)
  const exit=freeze?0:1-smooth(-.24,.29,cy/height)
  const q=rise-exit
  const bob=freeze?0:sin(t*1.65+n)
  const entry=n===0&&!freeze?1-smooth(0,1.05,t):0
  const vx=stage.ry+x*.105,vy=stage.rx+y*.085
  const dir=n===1?-1:1
  const rotation=clamp(scrollVelocity/7500,-.29,.29)
  host.parentElement.style.setProperty('--shade',1-abs(q))
  for(const [i,unit] of models.entries()){
    if(!unit)continue
    const o=unit.root
    o.visible=i===idx||(i===stage.out&&f<1)
    if(!o.visible)continue
    const shift=i===idx?1-smooth(0,.88,f):-smooth(.01,.79,f)
    const swap=abs(shift)
    const size=min(r.width/stage.size[i],r.height/stage.aspect[i])
    const scale=size*(1-.41*abs(q))*(1-swap*.999)*(1-.35*entry)
    o.scale.setScalar(scale)
    o.position.set(r.left+r.width*(.5-.33*dir*abs(q)+shift*.17)+entry*r.width*.26,
      height-cy+size*(bob*.066-.24*entry+q*.25+.27*swap),-swap*600)
    const sweep=shift*3.3+q*2.16+(n===1?travel*.85:0)
    if(n===0){
      o.rotation.set(-.445+vy+.032*bob+.21*exit,-.315+vx+exit*.59+entry*.94,
        -.405+.044*sin(t*.84)-entry*.58+rotation*.46+exit*.49,'ZXY')
      unit.update(t,mode,k,stage.manual??.56)
    }else if(n===1){
      const [,,pitch,yaw]=views[i]
      o.rotation.set(pitch+.045*bob+vy*.64,yaw+vx*.77+.084*sin(t*.78)+sweep*.65,rotation*.155)
      if(i===3)o.position.y-=size*.245
      unit.update(t,stage.action,i===2?Math.round((stage.manual??.5)*8):stage.manual??undefined)
    }else{
      o.rotation.set(.445+vy+.046*bob,-.715+vx+.236*sin(t*.68)+sweep,.036*bob+rotation*.47)
      unit.update(t,stage.manual??initialValue(n,i))
    }
    if(i===idx){
      if(f>.79&&abs(q)<.29&&entry<.16)stage.place(unit,i,initialValue(n,i),width,height,scale)
      else stage.hide()
    }
  }
}
// Reuse the same WebGL surface for the project index. Keep only models
// currently intersecting the viewport in the render list.
const miniatures=new Map(),nearby=new Set()
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(isIntersecting&&target.isConnected)nearby.add(target)
    else nearby.delete(target)
  }
  schedule()
})
// Let a horizontal gesture scrub the mechanism without changing scroll position.
const results=one('#results')
let scrub=null
results.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.miniature.rendering')
  if(!el||!e.isPrimary||e.button!==0||reduced.matches)return
  const item=miniatures.get(el.dataset.model)
  if(!item)return
  scrub={item,el,x:e.clientX,value:item.p,width:el.clientWidth}
  el.setPointerCapture(e.pointerId)
})
results.addEventListener('pointermove',e=>{
  if(!scrub||!scrub.el.hasPointerCapture(e.pointerId))return
  const {item,x,width,value}=scrub
  item.override=clamp(value+1.8*(e.clientX-x)/width)
  item.overrideY=scrollY
  schedule()
})
results.addEventListener('lostpointercapture',()=>{scrub=null})
function indexModels(){
  scrub=null
  observer.disconnect()
  nearby.clear()
  for(const el of all('.miniature'))observer.observe(el)
  schedule()
}
new MutationObserver(indexModels).observe(one('#results'),{childList:true})
indexModels()
function drawIndex(k,frozen){
  for(const {model} of miniatures.values())model.root.visible=false
  let active=false
  for(const el of nearby){
    const id=el.dataset.model,r=el.getBoundingClientRect()
    if(!r.width||r.bottom<=0||r.top>=height||reduced.matches){
      el.classList.remove('rendering')
      continue
    }
    if(!miniatures.has(id)){
      const entry=miniature(id)
      world.add(entry.model.root)
      miniatures.set(id,{...entry,yaw:0,tilt:0})
    }
    const item=miniatures.get(id)
    const {model,view:[w,h,pitch,yaw]}=item
    const cx=r.left+r.width/2,cy=r.top+r.height/2
    if(abs(scrollY-item.overrideY)>8)item.override=null
    const p=item.override??(frozen?.6:clamp(1-(cy/height-.18)/.66))
    item.p=p
    const u=((px+1)*width/2-cx)/r.width,v=((py+1)*height/2-cy)/r.height
    const over=!frozen&&el.matches(':hover')
    item.yaw=lerp(item.yaw,over?clamp(u*1.35,-.6,.6):0,k)
    item.tilt=lerp(item.tilt,over?clamp(v*.6,-.24,.24):0,k)
    model.root.visible=true
    const size=min(r.width/w,r.height/h)*.93
    model.root.scale.setScalar(size)
    model.root.position.set(cx,height-cy-(id==='lbtms'?.275*size:0),0)
    model.root.rotation.set(pitch+item.tilt,yaw+item.yaw+(p-.5)*.68+(frozen?0:.084*sin(t)),0)
    model.update(t,p,id==='ground'?Math.round(p*8):undefined)
    el.classList.add('rendering')
    active=true
  }
  return active
}
function draw(now){
  frame=0
  if(!renderer||document.hidden||renderer.getContext().isContextLost())return
  if(width!==document.documentElement.clientWidth||height!==innerHeight){
    width=document.documentElement.clientWidth;height=innerHeight
    camera.right=width;camera.top=height;camera.updateProjectionMatrix()
    renderer.setDrawingBufferSize(width,height,min(2,devicePixelRatio,Math.sqrt(2640000/(width*height))))
  }
  const dt=clamp((now-last)/1000,.001,.06)
  last=now
  const freeze=still(),k=freeze?1:1-exp(-dt*10)
  if(!freeze)t+=dt
  x=lerp(x,px,k);y=lerp(y,py,k)
  scrollVelocity=freeze?0:lerp(scrollVelocity,(scrollY-scrollPos)/dt,k);scrollPos=scrollY
  let moving=false
  const bounds=exhibits.map(s=>s.host.getBoundingClientRect())
  exhibits.forEach((stage,n)=>{
    const rect=bounds[n]
    if(!rect.width||rect.bottom<0||rect.top>height){
      stage.hide()
      stage.models.forEach(o=>o.root.visible=false)
      return
    }
    moving=true
    animate(stage,n,rect,dt,k,freeze)
  })
  if(drawIndex(k,freeze))moving=true
  renderer.render(world,camera)
  if(moving&&!freeze)schedule()
}
try{setup()}catch(e){console.warn('Static illustrations enabled',e)}
if(!renderer)gallery.removeAttribute('tabindex')
const watch=new ResizeObserver(schedule)
exhibits.forEach(s=>watch.observe(s.host))
schedule()
