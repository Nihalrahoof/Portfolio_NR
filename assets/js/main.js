const $ = s=>document.querySelector(s)
const $$ = s=>[...document.querySelectorAll(s)]
const india=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
function tick(){ $('#time').textContent=india.format(new Date())+' IST' }
tick()
setInterval(tick,10000)

const more=$('.extras button'),menu=$('.menu')
function expand(button,value){button.setAttribute('aria-expanded',String(value))}
function toggle(button){expand(button,button.getAttribute('aria-expanded')!=='true')}
function closeNav(){
  expand(more,false)
  expand(menu,false)
}
menu.onclick=()=>toggle(menu)
more.onclick=()=>toggle(more)
document.addEventListener('click',e=>{
  if(!e.target.closest('.extras')||e.target.closest('a'))expand(more,false)
  if(!e.target.closest('header')||e.target.closest('a'))expand(menu,false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(menu.getAttribute('aria-expanded')==='true')menu.focus()
    else if(more.getAttribute('aria-expanded')==='true')more.focus()
    closeNav()
  }
})
$('header').addEventListener('focusout',e=>{
  if(e.relatedTarget&&!$('header').contains(e.relatedTarget))closeNav()
})
const sections=$$('main>section'),navLinks=$$('nav a')
let current
function updateHeader(){
  $('header').classList.toggle('scrolled',scrollY>30)
  const active=sections.findLast(sec=>sec.getBoundingClientRect().top<innerHeight*.35)||sections[0]
  if(active===current)return
  current=active
  navLinks.forEach(a=>a.hash==='#'+active.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',updateHeader,{passive:true})
addEventListener('resize',updateHeader)
updateHeader()

const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>'
const chips=tags=>'<div class="tags">'+tags.map(t=>'<span>'+t+'</span>').join('')+'</div>'
const list=items=>'<ul>'+items.map(t=>'<li>'+t+'</li>').join('')+'</ul>'
const dialog=$('dialog')
function showDetail(category,title,html){
  $('#detail').innerHTML=`<p class="micro">${category}</p><h2 id="detail-title">${title}</h2>${html}`
  dialog.showModal()
  dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
}
function filterSetup(container,render){
  const controls=$$(container+' .filters button')
  controls.forEach(btn=>btn.onclick=()=>{
    controls.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
    render(btn.dataset.filter)
  })
  render('all')
}
const search=$('#search')
function entry(p){
  const number=String(PROJECTS.indexOf(p)+1).padStart(2,'0')
  const image=({ground:'geo',lbtms:'battery',neural:'board'})[p.id]||p.id
  return `<article id="project-${p.id}">
    <div class="miniature" data-model="${p.id}" aria-hidden="true">
      <img loading="lazy" src="assets/images/${image}.webp" alt="">
    </div>
    <div class="summary">
      <div class="micro">${number} / ${p.category}</div>
      <h3>${p.title}</h3>
      <p>${p.short}</p>
      <div class="implementation">
        ${list(p.features)}
        ${p.notes?'<p>'+p.notes+'</p>':''}
      </div>
    </div>
    <div class="stack">
      <h4 class="micro">Technology</h4>${chips(p.tech)}
      ${p.recognition?.length?'<h4 class="micro">Recognition</h4>'+list(p.recognition):''}
      ${p.link?'<a class="inline" href="'+p.link+'" rel="noopener" target="_blank">Read on IEEE Xplore '+arrow+'</a>':''}
    </div>
  </article>`
}
let category='all'
function results(){
  const q=search.value.trim().toLowerCase()
  const visible=PROJECTS.filter(p=>(category==='all'||p.category===category)&&Object.values(p).join(' ').toLowerCase().includes(q))
  $('#total').textContent=visible.length+' project'+(visible.length===1?'':'s')
  $('#results').innerHTML=visible.length?visible.map(entry).join(''):'<p>No matches. Try another keyword or category.</p>'
}
search.oninput=results
filterSetup('#archive',type=>{category=type;results()})

filterSetup('#blog',type=>{
  $('#articles').innerHTML=POSTS.map((post,i)=>type==='all'||type===post.category?
    `<button class="row" data-post="${i}"><span class="micro">${post.date}</span><span>${post.title}</span>${arrow}</button>`:'').join('')
})
$('#articles').onclick=e=>{
  const btn=e.target.closest('[data-post]')
  if(!btn)return
  const post=POSTS[btn.dataset.post]
  showDetail(post.date,post.title,`<p class="big">${post.intro}</p>${post.paragraphs.map(p=>'<p>'+p+'</p>').join('')}${chips(post.tags)}`)
}
filterSetup('#services',type=>{
  $('#offerings').innerHTML=SERVICES.filter(s=>type==='all'||type===s.category).map(s=>`
    <details><summary>${s.title}</summary>
    <p>${s.description}</p>${list(s.items)}${chips(s.tags)}
    <a class="inline" target="_blank" rel="noopener" href="https://wa.me/918078188354?text=${encodeURIComponent('Hi Nihal, can we discuss your '+s.title+' services?')}">Chat on WhatsApp ${arrow}</a>
    </details>`).join('')
})
// The legacy gallery supplied captions and tags only.
function legacy(){
  if(location.hash==='#photos'){
    showDetail('Photography','Photo notes',PHOTO_NOTES.map(p=>'<h3>'+p.title+'</h3><p>'+p.caption+'</p>'+chips(p.tags)).join(''))
  }
}
legacy()
addEventListener('hashchange',legacy)
dialog.addEventListener('close',()=>{if(location.hash==='#photos')history.replaceState(null,'',location.pathname)})

let feedback
$$('[data-copy]').forEach(button=>button.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(button.dataset.copy)
    $('#copied').textContent=button.getAttribute('aria-label').slice(5)+' copied'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(button.previousElementSibling)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    $('#copied').textContent='Text selected. Use your device’s Copy command.'
  }
  clearTimeout(feedback)
  feedback=setTimeout(()=>$('#copied').textContent='',3200)
})
$('#message').onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(e.target)
  const subject='Portfolio inquiry from '+data.get('sender')
  const message=data.get('body')+'\n\n'+data.get('sender')+'\n'+data.get('email')
  location.href='mailto:Nihalrahoof123@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message)
}


// Drive the pass with a damped spring at the clip. The strap follows a
// spline between the fixed upper anchor and the moving joint.
;(()=>{
  const zone=$('.badge-zone'),pass=$('.pendant'),badge=$('.badge')
  const paths=$$('.cord path'),motion=matchMedia('(prefers-reduced-motion:reduce)')
  let frame,last=0,active=false,grab,x=0,y=0,vx=0,vy=0,time=0,scroll=scrollY,moved=false
  function queue(){if(active&&!frame)frame=requestAnimationFrame(step)}
  function step(now){
    frame=0
    if(!active||document.hidden)return
    const dt=Math.min(.04,(now-last)*.001)
    last=now
    const fixed=motion.matches||document.body.classList.contains('paused')
    const w=zone.clientWidth,h=zone.clientHeight,span=pass.offsetWidth
    if(!fixed)time+=dt
    if(!grab){
      const goal=fixed?0:Math.sin(time*1.38)*9
      vx+=((goal-x)*69-vx*7)*dt
      vy+=(-y*94-vy*9)*dt
      vx+=Math.max(-22,Math.min(22,scrollY-scroll))*.48
      x+=vx*dt;y+=vy*dt
      if(fixed)x=y=vx=vy=0
    }
    scroll=scrollY
    const angle=-5+x*.175+vx*.013
    pass.style.transform='translate3d('+x+'px,'+y+'px,0) rotateZ('+angle+'deg) rotateX('+(grab?-7:2)+'deg) rotateY('+(-x*.155)+'deg)'
    pass.style.setProperty('--shine',(-21+x*.37+Math.sin(time)*13)+'%')
    const endX=w*.5+x,endY=h*.45+pass.offsetTop+y-span*.06
    const start=w*.38
    const curve='M '+start+' -80 C '+start+' '+(endY*.4)+', '+(endX-vx*.066)+' '+(endY*.53)+', '+endX+' '+endY
    for(const p of paths)p.setAttribute('d',curve)
    if(!fixed)queue()
  }
  badge.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    moved=false
    grab={x:e.clientX-x,y:e.clientY-y,originX:e.clientX,originY:e.clientY}
    badge.setPointerCapture(e.pointerId)
  }
  badge.onpointermove=e=>{
    if(!grab)return
    if(Math.hypot(e.clientX-grab.originX,e.clientY-grab.originY)>5)moved=true
    const limit=zone.clientWidth*.235
    const next=Math.max(-limit,Math.min(limit,e.clientX-grab.x))
    const up=Math.max(-42,Math.min(64,e.clientY-grab.y))
    vx=Math.max(-460,Math.min(460,(next-x)*23));vy=(up-y)*13
    x=next;y=up;queue()
  }
  badge.onlostpointercapture=()=>{grab=null;queue()}
  badge.onclick=e=>{
    if(!moved||e.detail===0)badge.setAttribute('aria-pressed',badge.getAttribute('aria-pressed')!=='true')
    moved=false
  }
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting
    if(active&&!motion.matches){vx=285;vy=195;scroll=scrollY}
    queue()
  }).observe(zone)
  new ResizeObserver(queue).observe(zone)
  motion.addEventListener('change',queue)
  document.addEventListener('visibilitychange',queue)
  new MutationObserver(queue).observe(document.body,{attributes:true,attributeFilter:['class']})
})()

// Draw a live signal only while the boundary between sections is visible.
;(()=>{
  const mq=matchMedia('(prefers-reduced-motion:reduce)')
  const seams=['#projects','#experience','#about','#skills'].map((id,i)=>{
    const el=document.createElement('canvas')
    el.className='seam';el.setAttribute('aria-hidden','true')
    document.body.append(el)
    return {el,anchor:$(id),ctx:el.getContext('2d'),i}
  })
  let frame,previous=0,t=0
  const request=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  function draw(now){
    frame=0
    let again=false
    const off=mq.matches||document.body.classList.contains('paused')
    if(!off)t+=Math.min(.05,(now-previous)*.001)
    previous=now
    const w=document.documentElement.clientWidth
    const h=seams[0].el.offsetHeight
    const dpr=Math.min(devicePixelRatio,2)
    const boxes=seams.map(s=>s.anchor.getBoundingClientRect())
    for(const {el,anchor,ctx,i} of seams){
      const top=boxes[i].top
      if(top<-h||top>innerHeight+h){
        el.style.visibility='hidden';continue
      }
      again=true
      const opacity=Math.min(1,Math.max(0,1-Math.abs(top/innerHeight-.53)*2.1))
      el.style.top=anchor.offsetTop+'px'
      el.style.opacity=opacity
      el.style.visibility='visible'
      if(!opacity)continue
      if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){
        el.width=w*dpr;el.height=h*dpr
      }
      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.clearRect(0,0,w,h)
      const phase=.009*top+i*1.62+t*.88
      for(let j=-6;j<=6;j++){
        ctx.beginPath()
        const amp=h*(.17+.012*j)
        const step=Math.max(3,w/340)
        for(let x=0;x<w+step;x+=step){
          const u=x/w
          const s=Math.sin(12*u+phase+j*.094)*Math.cos(4*u-phase*.62)
          const y=h*.5+h*.016*j+(s+.39*Math.sin(u*17-phase*.8+j*.15))*amp
          ctx.lineTo(x,y)
        }
        ctx.lineWidth=j===0?1.75:.86
        ctx.strokeStyle=j===0?'#ff6022ba':'#143ed537'
        ctx.stroke()
      }
    }
    if(again&&!off)request()
  }
  const observer=new ResizeObserver(request)
  observer.observe(document.body)
  addEventListener('scroll',request,{passive:true})
  addEventListener('resize',request)
  mq.addEventListener('change',request)
  new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']})
  request()
})()
