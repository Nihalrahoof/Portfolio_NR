import {Vector3,MathUtils} from 'three'

const {min,max,round,hypot,atan2,PI}=Math
const clamp=n=>min(1,max(0,n))
const pct=n=>round(n*100)+'%'
const siteLabel=n=>'ABC'[n%3]+(1+Math.floor(n/3))
const point=new Vector3()

// The projection is orthographic, in CSS pixels. The active area stays centered
// on the shaft even while the instrument is tilted or the lever is moving.
export function mountControl(stage,layer,change){
  const node=document.createElement('div')
  const tip=document.createElement('span')
  node.className='part-control'
  node.hidden=true
  node.tabIndex=0
  node.setAttribute('role','slider')
  node.setAttribute('aria-valuemin',0)
  node.append(tip)
  layer.append(node)
  let x,y,r,part,root,index,grab,amount,formatted,lastTip,diameter
  function text(){
    if(part.style==='map')return 'Site '+siteLabel(round(amount*8))
    if(part.style==='lever')return amount>.55?'Isolated':'Connected'
    if(part.label==='Road incline')return (amount*13).toFixed(1)+'°'
    if(part.label==='PWM duty')return pct(.06+.88*amount)
    if(part.label==='LiDAR speed')return round((1.25+amount*8.25)*60/(2*PI))+' rpm'
    return pct(amount)
  }
  function reflect(){
    const str=text()
    if(str!==formatted||part.style==='lever'){
      node.setAttribute('aria-valuenow',round(amount*(part.style==='map'?8:100)))
      node.setAttribute('aria-valuetext',str)
      formatted=str
    }
    const active=grab||node.matches(':focus-visible,:hover')||stage.manual!=null
    const next=active?part.label+' · '+str:part.style==='lever'?'Flip switch':part.style==='map'?'Move pin':part.label==='Response gain'?'Turn dial':part.label==='LiDAR speed'?'Spin sensor':part.label==='Lift winch'?'Turn winch':part.label==='Road incline'?'Tilt road':'Adjust PWM'
    if(lastTip!==next){tip.textContent=next;lastTip=next}
  }
  function set(n){
    amount=clamp(n)
    if(part.style==='map')amount=round(amount*8)/8
    stage.manual=amount
    change(stage,amount)
    reflect()
  }
  function release(){
    if(!grab)return
    stage.holding=false
    grab=null
    node.classList.remove('adjusting')
    reflect()
  }
  node.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||grab)return
    e.preventDefault()
    node.setPointerCapture(e.pointerId)
    const dx=e.clientX-x,dy=e.clientY-y
    grab={x:e.clientX,y:e.clientY,cx:x,cy:y,initial:amount,moved:false,
      radial:part.style==='dial'&&hypot(dx,dy)>r*.49,angle:atan2(dy,dx)}
    stage.holding=true
    node.classList.add('adjusting')
    reflect()
  })
  node.addEventListener('pointermove',e=>{
    if(!grab||!node.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(!grab.moved&&hypot(dx,dy)<3)return
    grab.moved=true
    if(part.style==='map'){
      let best=Infinity,target=4
      part.sites.forEach(([a,b],i)=>{
        point.set(a,-.42,b).applyMatrix4(root.matrixWorld)
        const distance=hypot(point.x-e.clientX,innerHeight-point.y-e.clientY)
        if(distance<best){target=i;best=distance}
      })
      set(target/8)
    }else if(part.style==='lever'){
      set(grab.initial-(dy+dx*.52)/max(39,r*2))
    }else if(grab.radial){
      const angle=atan2(e.clientY-grab.cy,e.clientX-grab.cx)
      const delta=MathUtils.euclideanModulo(angle-grab.angle+PI,2*PI)-PI
      grab.angle=angle
      set(amount+delta/4.732)
    }else set(grab.initial+(dx-dy)/max(110,r*3))
  })
  node.addEventListener('pointerup',e=>{
    if(!grab)return
    if(!grab.moved){
      if(part.style==='lever')set(amount>.5?0:1)
      else if(part.style==='map')set(((round(amount*8)+1)%9)/8)
      else set(amount>.96?0:amount+.15)
    }else if(part.style==='lever')set(amount>=.5?1:0)
    release()
  })
  node.addEventListener('lostpointercapture',release)
  node.addEventListener('keydown',e=>{
    const step=part.style==='map'?.125:part.style==='lever'?1:e.shiftKey?.1:.025
    if(e.key==='Home')set(0)
    else if(e.key==='End')set(1)
    else if(['ArrowRight','ArrowUp'].includes(e.key))set(amount+step)
    else if(['ArrowLeft','ArrowDown'].includes(e.key))set(amount-step)
    else if(['Enter',' '].includes(e.key))set(amount>.5?0:1)
    else return
    e.preventDefault()
  })
  for(const event of ['pointerenter','pointerleave','focus','blur'])node.addEventListener(event,()=>part&&reflect())
  stage.hide=()=>{node.hidden=true;release()}
  stage.place=(model,i,initial,w,h,scale)=>{
    if(!model.control)return stage.hide()
    if(part!==model.control||index!==i){
      release()
      index=i;part=model.control;root=model.root
      formatted=null
      node.setAttribute('aria-label',part.label)
      node.setAttribute('aria-valuemax',part.style==='map'?8:100)
      node.dataset.type=part.style
    }
    if(!grab)amount=stage.manual??initial
    part.anchor.getWorldPosition(point)
    x=point.x;y=h-point.y
    r=max(22,scale*part.radius+4)
    if(!grab&&(x<4||x>w-4||y<52||y>h+4))return stage.hide()
    node.hidden=false
    if(diameter!==round(r*2)){diameter=round(r*2);node.style.width=diameter+'px'}
    node.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%)'
    const placeBelow=part.label==='Road incline'&&w>510
    node.classList.toggle('below',placeBelow)
    const edge=min(100,w*.32)
    const shift=part.label==='Lift winch'?min(76,r*2.2):0
    const gap=shift?32:14
    tip.style.setProperty('--gap',gap+'px')
    const offset=max(edge-x,min(w-edge-x,shift))
    tip.style.setProperty('--nudge',offset+'px')
    tip.style.setProperty('--stem',hypot(gap,offset)+'px')
    tip.style.setProperty('--slant',atan2(offset,gap)+'rad')
    reflect()
  }
}
