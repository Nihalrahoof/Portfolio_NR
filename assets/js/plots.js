// Lightweight projected point clouds for the sections below the WebGL stage.
;(()=>{
  const {PI,sin,cos}=Math
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const visible=new Set()
  const charts=[]
  let time=0,last=0,frame
  const navy='#14263a',orange='#ff560d'
  function plot(canvas,mode){
    const ctx=canvas.getContext('2d')
    let dx=0,dy=0,x=0,y=0
    canvas.onpointermove=e=>{
      const r=canvas.getBoundingClientRect()
      dx=(e.clientX-r.left)/r.width-.5
      dy=(e.clientY-r.top)/r.height-.5
      schedule()
    }
    canvas.onpointerleave=()=>{dx=dy=0;schedule()}
    function line(points,color,width=1){
      ctx.strokeStyle=color;ctx.lineWidth=width
      ctx.beginPath()
      for(const [u,v] of points)ctx.lineTo(u,v)
      ctx.stroke()
    }
    function dot(u,v,r,color){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(u,v,r,0,PI*2);ctx.fill()
    }
    function draw(t,fixed){
      if(!canvas.clientWidth)return
      x+=(dx-x)*(fixed?1:.12);y+=(dy-y)*(fixed?1:.12)
      const density=Math.min(devicePixelRatio,2)
      const w=Math.round(canvas.clientWidth*density)
      const h=Math.round(canvas.clientHeight*density)
      if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
      ctx.clearRect(0,0,w,h)
      const scale=Math.min(w/465,h/380)
      ctx.setTransform(scale,0,0,scale,w/2,h/2)
      const a=t*.245+x*1.8,b=.32+y*1.6
      function project(u,v,z){
        const xx=u*cos(a)+z*sin(a),zz=z*cos(a)-u*sin(a)
        const depth=zz*cos(b)+v*sin(b)
        const lens=940/(940-depth)
        return [xx*lens,(v*cos(b)-zz*sin(b))*lens,depth]
      }
      if(mode===0){
        // A rolling two-dimensional slice of a moving 3D wave field.
        for(let j=0;j<39;j++){
          const pts=[]
          for(let i=0;i<=94;i++){
            const u=i/47-1,v=j/19-1
            const wave=sin(u*5.2+t*1.31+v*2.4)*cos(3*v-t*.41+u)
            const level=wave*62*Math.exp(-.84*u*u)+v*83
            pts.push([u*187+v*32,level+u*20*x+y*44*v])
          }
          line(pts,j===21?orange:'#183656b5',j===21?3:1.1)
          if(j===21){const [u,v]=pts[47+Math.round(sin(t)*39)];dot(u,v,8,orange);dot(u,v,3,'white')}
        }
      }else if(mode===1){
        // Torus knot, sampled with a ring of particles around the centerline.
        for(let i=0;i<168;i++){
          const phase=2*PI*i/168
          const u=phase*2,v=phase*3+t*.31
          const r=99+39*cos(v),z0=56*sin(v)
          for(let j=0;j<18;j++){
            const k=2*PI*j/18
            const [xx,yy,d]=project((r+17*cos(k))*cos(u),(r+17*cos(k))*sin(u),z0+17*sin(k))
            ctx.globalAlpha=Math.min(1,.66+d*.004)
            dot(xx,yy,1.75+d*.006,sin(phase*5-t*1.6)>.8?orange:navy)
          }
        }
        ctx.globalAlpha=1
      }else{
        const pts=[]
        for(let i=0;i<144;i++){
          const v=1-2*(i+.5)/144,r=Math.sqrt(1-v*v)
          pts.push(project(142*r*cos(i*2.4),142*v,142*r*sin(i*2.4)))
        }
        for(let i=0;i<pts.length;i++){
          for(let j=i+1;j<pts.length;j++){
            const [xx,yy,d]=pts[i],[u,v,z]=pts[j]
            if((xx-u)**2+(yy-v)**2+(d-z)**2<2550)line([pts[i],pts[j]],d<0?'#40577a37':'#26487581')
          }
        }
        pts.forEach(([xx,yy,d],i)=>{
          if(i%11===0){
            dot(xx,yy,9+3*sin(t*2+i),'#ff56112f')
            dot(xx,yy,5,orange)
          }else dot(xx,yy,2.3+d*.007,d<0?'#8094a6':navy)
        })
      }
      ctx.resetTransform()
    }
    return draw
  }
  function schedule(){if(!frame&&visible.size)frame=requestAnimationFrame(render)}
  function render(now){
    frame=0
    const fixed=motion.matches||document.body.classList.contains('paused')
    if(!fixed)time+=Math.min(60,now-last)/1000
    last=now
    if(now-lastDraw>27||fixed){
      for(const draw of visible)draw(time,fixed)
      lastDraw=now
    }
    if(!fixed)schedule()
  }
  let lastDraw=-100
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const fn=charts[entry.target.dataset.chart]
      if(entry.isIntersecting)visible.add(fn)
      else visible.delete(fn)
    }
    lastDraw=-100
    schedule()
  })
  document.querySelectorAll('.plot').forEach((el,i)=>{
    charts.push(plot(el,i+1));el.dataset.chart=i;observer.observe(el)
  })
  addEventListener('resize',schedule)
  motion.addEventListener('change',schedule)
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']})
})()
