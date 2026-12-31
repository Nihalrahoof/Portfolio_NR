import * as T from 'three'
import {box, batch, decal} from './parts.js'
import {paint,white,black,orange,rubber,steel,rim,group,mesh,disk} from './studio.js'
import {torus,alloy,brass} from './hardware.js'
import {board} from './processor.js'

const {PI,sin,cos}=Math
const face=paint(0xf7f6ee,.28),blue=paint(0x1743eb,.38),edge=paint(0x092780,.34)
const metal=paint(0xe0e4ea,.9),gold=paint(0xe7b56d,1),navy=paint(0x101b39),silk=paint(0x274ccc)
const circle=(p,m,x,y,z,r,h,b)=>disk(p,m,x,y,z,r,h,'z',b)
function label(p,x,y,z,w,text,color='#1a2031',angle=0){
  decal(p,w,w*.235,x,y,z,[0,0,angle],g=>{
    g.font='bold 210px monospace';g.fillStyle=color;g.textAlign='center'
    g.fillText(text,500,190,990)
  })
}
function screw(p,x,y,z){
  circle(p,navy,x,y,z,.077,.025)
  circle(p,metal,x,y,z+.014,.062,.033)
  for(let i=0;i<2;i++)box(p,steel,x,y,z+.033,.079,.013,.008,.003).rotation.z=.43+i*PI/2
}
function shadow(p,x,y,z,w,h,strength=.44){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{ink:{value:strength}},
    vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float ink;varying vec2 q;void main(){gl_FragColor=vec4(.012,.019,.065,ink*(1.-smoothstep(.55,1.,length(q))));}'})
  return mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z)
}
function oscilloscope(p){
  const canvas=document.createElement('canvas')
  canvas.width=828;canvas.height=312
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh(p,new T.PlaneGeometry(2.54,.96),new T.MeshBasicMaterial({map}),- .612,.628,.502)
  let last=-1,previous,setting
  return (time,mode,gain)=>{
    if(Math.abs(time-last)<.042&&mode===previous&&gain===setting)return
    last=time;previous=mode;setting=gain
    const g=ctx.createLinearGradient(0,0,0,312)
    g.addColorStop(0,'#142138');g.addColorStop(1,'#050b18')
    ctx.fillStyle=g;ctx.fillRect(0,0,828,312)
    ctx.strokeStyle='#253449';ctx.lineWidth=1
    ctx.beginPath()
    for(let x=0;x<=828;x+=34.5){ctx.moveTo(x,65);ctx.lineTo(x,311)}
    for(let y=67;y<312;y+=34){ctx.moveTo(0,y);ctx.lineTo(828,y)}
    ctx.stroke()
    ctx.fillStyle='#fff';ctx.font='bold 36px monospace'
    ctx.fillText('NEURAL PID',13,41)
    ctx.fillStyle='#5cf4ff';ctx.font='bold 34px monospace'
    ctx.fillText('GAIN '+Math.round(gain*100)+'%',287,41)
    ctx.fillStyle='#57ffa8';ctx.beginPath();ctx.arc(554,30,9,0,2*PI);ctx.fill()
    ctx.fillStyle='#aed6ff';ctx.font='bold 29px monospace'
    ctx.fillText(['LEVEL','INCLINE','ROUGH'][mode],585,40)
    for(let i=0;i<5;i++)ctx.fillRect(750+13*i,38-5*i,8,6+5*i)
    for(let signal=0;signal<2;signal++){
      ctx.beginPath()
      const line=signal?'#5cf4ff':'#ff782c'
      ctx.strokeStyle=line;ctx.lineWidth=signal?6:4;ctx.shadowBlur=signal?12:4;ctx.shadowColor=line
      for(let x=0;x<=828;x+=2){
        const t=x/104+time*1.65
        const target=k=>Math.tanh(3.2*Math.sin(k*1.48))
        const response=(.48+gain)*target(t-.67+.62*gain)+.25*Math.cos(t*2.96-.4)+gain*.23*sin(t*6.1)
        const noise=mode===2?.225*sin(t*17)+.12*cos(t*11):mode===1?.33*cos(t*1.415):0
        ctx.lineTo(x,183-(signal?response+noise:target(t))*59)
      }
      ctx.stroke();ctx.shadowBlur=0
    }
    map.needsUpdate=true
  }
}
function patchCable(p){
  disk(p,black,.88,1.722,-.015,.202,.21)
  disk(p,steel,.88,1.87,-.015,.17,.19)
  disk(p,orange,.88,2.058,-.015,.154,.267)
  for(let i=0;i<5;i++)disk(p,orange,.88,2.2+.047*i,-.015,.144-.006*i,.027)
  const path=new T.CatmullRomCurve3([
    [.88,2.12,-.015],[.88,2.56,-.015],[1.21,3.08,-.08],[2.08,3.04,-.06],
    [3.39,1.77,-.41],[4.41,1.47,-.56],[4.94,2.06,-.46],[4.43,2.65,-.27],
    [3.86,2.32,.05],[4.33,1.39,.25],[5.76,.85,.43],[8.5,1.45,.5]
  ].map(a=>new T.Vector3(...a)))
  const geo=new T.TubeGeometry(path,180,.108,20)
  const mat=paint(0xff5d0a,.4)
  mat.vertexShader='varying vec2 strand;'+mat.vertexShader.replace('p=position;', 'strand=uv;p=position;')
  mat.fragmentShader='varying vec2 strand;'+mat.fragmentShader.replace('float grain=',`
    float weave=sin(6.28318*(strand.x*238.+strand.y*12.))*cos(6.28318*(strand.x*238.-strand.y*12.));
    col*=.965+.1*weave;
    float grain=`)
  mesh(p,geo,mat)
}
// A conceptual bench controller. The dial and three keys select illustrative
// response curves. No data is collected from physical equipment.
export function consoleModel(){
  const root=new T.Group(),base=group(root),keys=[],lights=[]
  box(base,edge,0,0,-.28,4.55,3.405,.36,.176)
  box(base,blue,0,0,-.118,4.605,3.464,.42,.17)
  box(base,navy,0,0,.079,4.563,3.415,.123,.06)
  box(base,face,0,0,.224,4.59,3.449,.319,.157)
  for(const s of [-1,1]){
    for(const y of [-1,1])screw(base,2.034*s,1.471*y,.384)
    for(let j=0;j<13;j++)box(base,edge,s*2.30,.155+j*.088,-.123,.014,.048,.23,.007)
  }
  patchCable(group(root))
  for(let j=0;j<15;j++)box(base,navy,-1.763+j*.085,-1.729,-.11,.044,.013,.198,.006)
  box(base,navy,.67,-1.731,-.095,.55,.029,.199,.014)
  box(base,metal,.67,-1.756,-.095,.312,.041,.124,.02)
  box(base,rubber,.67,-1.78,-.095,.263,.009,.088,.004)
  for(let j=0;j<5;j++)box(base,orange,1.316+.112*j,-1.734,-.092,.063,.014,.143,.004).rotation.z=0
  box(base,steel,-.612,.633,.403,2.89,1.366,.078,.038)
  box(base,black,-.612,.633,.438,2.859,1.323,.12,.059)
  box(base,rubber,-.612,.633,.483,2.689,1.152,.036,.017)
  const draw=oscilloscope(base)
  decal(base,1.04,.182,-1.304,1.46,.388,[0,0,0],g=>{
    g.fillStyle='#15203d';g.font='italic 900 175px Arial';g.fillText('NR',1,151)
    g.fillStyle='#ff5704';g.fillRect(268,111,40,40)
    g.fillStyle='#15203d';g.font='bold 98px monospace';g.fillText('CTRL — 01',420,123)
  })
  for(let i=0;i<4;i++)box(base,blue,.35+.101*i,1.453,.387,.067,.146,.008,.003).rotation.z=-.37
  // Recessed board window, traces, silver passives and exposed processor.
  box(base,black,-1.223,-.827,.397,1.65,1.25,.082,.041)
  box(base,silk,-1.223,-.827,.429,1.556,1.158,.039,.018)
  const cpu=group(base,-1.261,-.828,.488)
  cpu.scale.setScalar(.332)
  cpu.rotation.z=-.14
  board(cpu)
  for(let i=0;i<9;i++){
    box(base,gold,-1.897,-1.298+.117*i,.456,.094,.062,.028,.012)
    box(base,metal,-.62,-1.28+.109*i,.46,.104,.06,.049,.014)
    box(base,blue,-1.2,-1.252+.104*i,.452,1.245,.029,.006,.002)
  }
  for(const x of [-.15,.086,.32,.554,.788])circle(base,steel,x,-.28,.39,.057,.024)
  for(let i=0;i<5;i++){
    const tint=new T.MeshBasicMaterial({color:0x32ff91})
    lights.push(circle(root,tint,-.15+.235*i,-.28,.41,.041,.024))
  }
  label(base,1.507,1.51,.394,.624,'RESPONSE')
  shadow(base,1.46,.48,.391,1.58,1.56)
  circle(base,black,1.476,.661,.405,.563,.043)
  for(let i=-14;i<=14;i++){
    const a=i*.169
    box(base,navy,1.476+.638*sin(a),.661+.638*cos(a),.395,i%2?.013:.021,i%2?.064:.106,.012,.004).rotation.z=-a
  }
  const dial=group(root,1.476,.661,.46)
  circle(dial,edge,0,0,.099,.49,.241,.04)
  circle(dial,blue,0,0,.199,.484,.346,.046)
  for(let j=0;j<52;j++){
    const a=2*PI*j/52
    box(dial,blue,.482*cos(a),.482*sin(a),.196,.028,.026,.281,.01).rotation.z=a
  }
  circle(dial,blue,0,0,.368,.435,.022)
  box(dial,white,0,.32,.382,.041,.218,.016,.008)
  torus(dial,alloy,0,0,.366,.443,.012)
  torus(dial,edge,0,0,.376,.354,.005)
  torus(dial,edge,0,0,.376,.341,.004)
  circle(dial,edge,0,0,.378,.116,.018)
  circle(dial,metal,0,0,.392,.094,.015)
  for(let i=0;i<6;i++)circle(dial,navy,.067*cos(i*PI/3),.067*sin(i*PI/3),.401,.009,.005)
  torus(dial,brass,0,0,.403,.045,.005)
  batch(dial)
  const control={anchor:group(dial,0,0,.389),radius:.51,label:'Response gain',style:'dial'}
  label(base,1.51,-.28,.39,.756,'TERRAIN')
  const symbols=['—','↗','≈']
  for(let i=0;i<3;i++){
    const x=.114+.755*i
    shadow(base,x,-.991,.389,1.03,1.195)
    box(base,rubber,x,-.927,.42,.723,.874,.069,.034)
    const key=group(root,x,-.926,.455)
    box(key,i===2?orange:rim,0,0,.085,.661,.804,.233,.083)
    box(key,i===2?orange:white,0,.014,.178,.633,.758,.163,.08)
    decal(key,.51,.537,0,.028,.264,[0,0,0],g=>{
      g.fillStyle=i===2?'white':'#1e2845'
      g.textAlign='center';g.font='bold 590px Arial'
      g.fillText(symbols[i],500,578)
      g.font='bold 180px monospace';g.fillText(['LEVEL','HILL','ROUGH'][i],500,981)
    })
    keys.push(key)
  }
  batch(base)
  return {root,dial,control,keys,update(t,mode,k,gain=.56){
    dial.rotation.z=(.5-gain)*4.732
    keys.forEach((key,i)=>key.position.z+=((mode===i?.322:.454)-key.position.z)*k)
    lights.forEach((o,i)=>o.material.color.set(i<Math.round(5*gain)?0x19fa91:0x18262c))
    draw(t,mode,gain)
  }}
}
