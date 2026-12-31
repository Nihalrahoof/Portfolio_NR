import {bolt,torus,alloy,graphite,brass} from './hardware.js'
import * as T from 'three'
import {paint,white,black,orange,rubber,steel,rim,group,mesh,disk} from './studio.js'
import {batch,box,wire,decal} from './parts.js'

const {sin,cos,PI}=Math
const blue=paint(0x254ded),dark=paint(0x172136),glass=paint(0x1c365a,1.8)
const light=paint(0xfffea0,0,4),red=paint(0xf83809,0,4)
export function buggy(road=false){
  const root=new T.Group(),car=group(root,0,-.14,0),body=group(car)
  const wheels=[]
  box(body,black,0,-.19,0,1.9,.34,3.43,.13)
  box(body,orange,0,.067,0,2.055,.406,3.55,.13)
  box(body,orange,0,.36,1.12,1.936,.313,1.318,.111).rotation.x=.157
  box(body,black,0,.186,1.76,1.914,.448,.122,.054)
  box(body,steel,0,-.141,1.89,2.014,.117,.193,.054)
  for(let i=-3;i<=3;i++)box(body,rubber,i*.133,.182,1.826,.086,.325,.032)
  box(body,glass,0,.681,-.185,1.835,.998,1.888,.135)
  box(body,black,0,1.127,-.205,2.015,.122,2.141,.078)
  box(body,white,0,1.21,-.224,1.98,.092,2.041,.046)
  box(body,black,0,.29,-1.415,1.761,.19,.685)
  for(let i=-5;i<=5;i++)box(body,steel,i*.125,.388,-1.416,.044,.021,.445)
  for(const s of [-1,1]){
    for(const z of [-1,1]){
      const axle=group(car,1.051*s,-.165,1.119*z)
      disk(axle,rubber,0,0,0,.512,.526,'x',.101)
      for(let j=0;j<22;j++){
        const a=j/22*PI*2
        const lug=group(axle,0,.507*cos(a),.507*sin(a))
        lug.rotation.x=a
        box(lug,black,0,0,0,.48,.085,.09,.018).rotation.y=j%2?.23:-.23
      }
      for(const [x,r,m] of [[.258,.377,black],[.283,.317,steel],[.299,.265,rubber],[.32,.149,orange],[.338,.074,steel]]){
        disk(axle,m,s*x,0,0,r,.036,'x')
      }
      for(let j=0;j<6;j++){
        const a=PI*j/3
        box(axle,rim,s*.304,.179*sin(a),.179*cos(a),.036,.043,.185).rotation.x=-a
      }
      batch(axle);wheels.push(axle)
      box(body,orange,s*.913,.775,z*.884-.17,.102,.873,.108)
      box(body,black,s*1.03,.426,z*1.107,.543,.119,1.141,.057)
    }
    box(body,orange,s*.95,.336,-.176,.12,.39,1.722)
    box(body,black,s*.941,.84,-.229,.07,.623,.101)
    box(body,black,s*.977,.543,-.146,.106,.062,1.819)
    box(body,black,s*.983,.388,-.625,.11,.065,.27)
    box(body,black,s*1.095,-.185,0,.256,.096,.893)
    box(body,black,s*.57,1.34,-.211,.1,.18,1.5)
    disk(body,rim,s*.685,.215,1.839,.177,.052,'z')
    disk(body,light,s*.685,.215,1.874,.126,.044,'z')
    box(body,red,s*.644,.121,-1.79,.336,.127,.023)
  }
  // Guard rails, auxiliary lamps, the roof harness and the antenna mounts.
  for(const s of [-1,1]){
    wire(body,steel,.036,[[s*.98,-.11,1.86],[s*.99,.328,1.908],[s*.532,.364,1.931],[s*.407,.047,1.965],[s*.03,.017,1.975]])
    box(body,dark,s*.907,.161,1.831,.063,.115,.036)
    box(body,orange,s*.907,.175,1.854,.044,.08,.017)
    torus(body,black,s*.685,.215,1.878,.142,.014)
    wire(body,black,.026,[[s*.887,.88,.425],[s*1.17,.828,.532],[s*1.23,.873,.48]])
    box(body,dark,s*1.226,.902,.457,.198,.188,.099,.043)
    box(body,rim,s*1.228,.902,.395,.16,.147,.02)
    box(body,black,s*.518,.591,1.256,.452,.031,.287).rotation.x=.15
    for(let i=0;i<5;i++)box(body,steel,s*(.348+i*.083),.619,1.256,.026,.028,.233).rotation.x=.15
    for(let i=0;i<5;i++)bolt(body,s*.992,.395,-.685+i*.334,.021,'x')
    for(const z of [-.963,.477])bolt(body,s*.783,1.266,z,.048)
    disk(body,dark,s*.761,1.333,-.927,.087,.137)
    disk(body,steel,s*.761,1.566,-.927,.018,.383)
    disk(body,black,s*.761,1.762,-.927,.029,.085)
    wire(body,s===1?orange:black,.024,[[s*.204,1.42,-.222],[s*.465,1.43,-.419],[s*.614,1.469,.481],[s*.251,1.416,.63]])
    for(let j=0;j<3;j++){
      box(body,black,s*(.499+j*.195),1.32,.757,.174,.132,.166,.021)
      box(body,light,s*(.499+j*.195),1.32,.848,.119,.073,.018,.007)
    }
  }
  box(body,steel,0,-.07,1.921,.644,.175,.142)
  disk(body,black,0,-.081,2.011,.067,.422,'x')
  for(let i=0;i<9;i++)torus(body,rim,.04*(i-4),-.081,2.011,.069,.009,'x')
  for(let i=-1;i<=1;i++){
    box(body,steel,0,1.397,-.217+i*.533,1.29,.075,.082)
  }
  disk(body,black,0,1.451,-.237,.322,.135)
  const lidar=group(car,0,1.598,-.237)
  disk(lidar,blue,0,0,0,.284,.185)
  disk(lidar,white,0,.118,0,.295,.053)
  disk(lidar,black,0,.15,0,.196,.037)
  for(let i=0;i<16;i++){
    const a=i*PI/8
    box(lidar,i===0?light:glass,.28*sin(a),.015,.28*cos(a),.069,.091,.027,.006).rotation.y=a
  }
  box(lidar,orange,0,.174,.125,.052,.018,.211)
  batch(lidar)
  const control={anchor:group(lidar,0,.152,0),radius:.34,label:'LiDAR speed',style:'dial'}
  const sweep=mesh(lidar,new T.RingGeometry(.33,1.32,48,1,0,.54),new T.MeshBasicMaterial({color:0x237dfa,transparent:true,opacity:.175,side:T.DoubleSide,depthWrite:false}))
  sweep.rotation.x=-PI/2
  box(body,black,0,1.352,.707,.827,.201,.169,.075)
  for(let i=-1;i<=1;i++)disk(body,glass,i*.266,1.352,.801,.067,.046,'z')
  decal(body,.807,.409,0,.526,1.18,[-PI/2+.155,0,0],g=>{
    g.fillStyle='#192034';g.font='900 italic 436px Arial';g.fillText('NR',112,407)
  })
  batch(body)
  const path=group(root,0,-.88,0)
  const pts=[]
  for(let i=-13;i<=13;i++)for(let j=-18;j<=18;j++)pts.push(i*.17,0,j*.17)
  const grid=new T.BufferGeometry()
  grid.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  const dots=new T.Points(grid,new T.PointsMaterial({color:0x3459bd,size:2,sizeAttenuation:false,transparent:true,opacity:.42}))
  path.add(dots)
  path.visible=!road
  const lanes=[]
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const tick=box(path,blue,s*1.56,0,0,.046,.027,.235,.013)
      lanes.push({tick,i})
    }
  }
  const radar=[0,1,2].map(()=>mesh(root,new T.RingGeometry(.962,1,84),new T.MeshBasicMaterial({color:0x245bff,transparent:true,side:T.DoubleSide}),0,1.424,-.237))
  let last=0,angle=0,distance=0
  return {root,control,update(t,rate=.49,speed=1){
    const dt=Math.min(.12,t-last)
    last=t;angle+=dt*(1.25+rate*8.25);distance+=dt*speed*1.53
    lidar.rotation.y=angle
    car.position.y=-.14+(road?0:.022*sin(t*6))
    body.rotation.z=.016*sin(t*4)
    wheels.forEach(o=>o.rotation.x=distance/.55)
    dots.position.z=-(distance%.17)
    lanes.forEach(({tick,i})=>tick.position.z=2.29-((i*.527+distance)%4.743))
    radar.forEach((o,i)=>{
      const a=(angle/(2*PI)+i/3)%1
      o.rotation.x=PI/2;o.material.opacity=.69*(1-a);o.scale.setScalar(.24+a*1.43)
    })
  }}
}
export function battery(protect=false){
  const root=new T.Group(),pack=group(root),cells=[]
  box(pack,black,0,-.83,0,3.05,.24,2.316,.098)
  for(let i=0;i<12;i++){
    const x=(i%4-1.5)*.685,z=(Math.floor(i/4)-1)*.69
    const cell=group(root,x,0,z)
    const casing=disk(cell,i%2?blue:paint(0x4678ff),0,.002,0,.326,1.584,'y',.053)
    disk(cell,rim,0,.802,0,.302,.08)
    disk(cell,black,0,.85,0,.236,.042)
    disk(cell,white,0,.88,0,.183,.04)
    disk(cell,rim,0,.902,0,.109,.043)
    torus(cell,black,0,.72,0,.322,.021,'y')
    torus(cell,rim,0,.651,0,.325,.009,'y')
    if(protect){
      // Stamped nickel tabs and the paired bus links.
      box(pack,alloy,x,.938,z,.291,.028,.198)
      if(i%2===0)box(pack,brass,x+.344,.935,z,.656,.029,.119)
      for(const s of [-1,1])disk(pack,steel,x+s*.077,.956,z,.031,.012)
      for(let j=0;j<4;j++)box(pack,rim,x-.055+j*.036,.501,z+.326,.015,.098,.012)
    }
    cells.push({cell,casing})
  }
  for(const s of [-1,1]){
    box(pack,orange,0,-.35,1.088*s,3,.778,.15,.069)
    box(pack,orange,1.435*s,-.35,0,.148,.786,2.086,.056)
    wire(pack,s===1?orange:black,.066,[[s*1.23,-.178,-.99],[s*1.68,0,-1.272],[s*1.65,.755,-1.419],[s*.88,1.25,-1.641],[s*.27,1.08,-1.76]])
  }
  box(pack,black,0,1.078,-1.741,.67,.264,.336)
  box(pack,black,0,-.316,1.168,1.794,.476,.105,.04)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      box(pack,graphite,1.516*s,-.311,(j-1)*.68,.057,.464,.37,.051)
      for(let k=-1;k<=1;k++)box(pack,steel,1.55*s,-.311+k*.111,(j-1)*.68,.016,.047,.246)
    }
    for(const x of [-1.33,1.33]){
      box(pack,graphite,x,-.356,s*1.163,.13,.676,.049)
      for(let j=0;j<2;j++)bolt(pack,x,-.562+.428*j,s*1.19,.046,'z')
    }
    for(let i=-2;i<=2;i++)box(pack,black,s*1.10,-.294+.079*i,1.169,.164,.039,.024)
  }
  const dots=[]
  for(let i=0;i<8;i++)dots.push(box(root,new T.MeshBasicMaterial(),-.686+i*.197,-.315,1.225,.127,.28,.027))
  batch(pack)
  const fault=new T.MeshBasicMaterial()
  return {root,update(t,p=0){
    const hot=T.MathUtils.smoothstep(p,.22,.49)
    fault.color.set(0x254ded).lerp(new T.Color(0xff3500),hot)
    cells.forEach(({cell,casing},i)=>{
      cell.position.y=protect?0:.235*(.5+.5*sin(t*2+i*.8))
      if(protect&&i===10)casing.material=fault
    })
    dots.forEach((d,i)=>d.material.color.set(p>.76?0x34445c:hot>.47?0xff4300:i<1+(t*2.4)%8?0x69ff96:0x364240))
  }}
}
