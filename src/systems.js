import {contact,bolt,torus,alloy,graphite,insulator,knob,boardDetail,brass} from './hardware.js'
import * as T from 'three'
import {paint,white,black,steel,rim,orange,rubber,mesh,group,disk} from './studio.js'
import {box,wire,decal,batch} from './parts.js'
import {pulse} from './pulse.js'
import {buggy,battery} from './drive.js'

const {PI,sin,cos}=Math
const ease=(a,b,p)=>T.MathUtils.smoothstep(p,a,b)
const blue=paint(0x234edd),navy=paint(0x132746),aqua=paint(0x02d2f2),yellow=paint(0xffbc21)
const silver=paint(0xd4d9e0,.8),mint=paint(0x14ae82),leaf=paint(0x76c94d)
const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:opacity===1})
const solid=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
const ball=(p,m,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,16,12),m,x,y,z)
function badge(p,label,x,y,z,w){
  decal(p,w,w*.17,x,y,z,[0,0,0],g=>{
    g.fillStyle='#ffffff';g.font='bold 121px monospace';g.textAlign='center';g.fillText(label,500,129)
  })
}
function beacon(p,x,y,z,color){
  const waves=[0,1].map(()=>mesh(p,new T.RingGeometry(.94,1,48),basic(color,.5),x,y,z))
  return (t,k)=>{
    waves.forEach((w,i)=>{
      const a=(t*.82+i*.5)%1
      w.rotation.x=-PI/2;w.scale.setScalar(.16+a*.59)
      w.material.opacity=(1-a)*k
    })
  }
}

// Cutaway demonstration of the detection and motor response.
export function rescue(){
  const root=new T.Group(),base=group(root),pedestal=group(base,-1.68,0,-.94)
  box(base,navy,0,-1.11,0,4.42,.25,3.19,.12)
  box(base,blue,0,-.96,0,4.45,.12,3.22,.05)
  box(base,white,0,-.85,0,4.37,.135,3.16)
  box(base,white,0,-.24,-1.49,4.41,1.22,.16)
  box(base,white,-2.1,-.24,0,.18,1.22,3.02)
  for(let i=-8;i<=8;i++){
    solid(base,aqua,i*.24,-.237,-1.401,.013,1.15,.012)
    solid(base,aqua,i*.24,-.777,0,.013,.01,2.98)
  }
  for(let i=-5;i<=5;i++){
    solid(base,aqua,0,-.777,i*.24,4.21,.012,.014)
    solid(base,aqua,-2.005,-.237,i*.24,.012,1.15,.014)
    if(i>=0&&i<=4)solid(base,aqua,0,i*.24-.64,-1.396,4.22,.012,.012)
  }
  box(base,blue,0,.36,-1.48,4.47,.117,.26)
  box(base,blue,-2.11,.36,0,.232,.117,3.15)
  for(const side of [-1,1]){
    for(const front of [-1,1])box(base,silver,2.121*side,-.247,1.49*front,.125,1.28,.126)
    disk(base,steel,1.83*side,-.13,.43,.05,1.38)
    disk(base,orange,1.83*side,.55,.43,.083,.057)
  }
  box(base,black,0,-1.064,1.61,1.45,.26,.055)
  badge(base,'PULSE',0,-1.065,1.64,1.28)
  // Sealed drive unit, alarm and geared shaft.
  box(base,navy,1.62,.63,-1.23,.91,.68,.71,.085)
  box(base,white,1.62,.83,-1.23,.93,.245,.735)
  disk(base,steel,1.62,.99,-1.23,.192,.064)
  disk(base,black,1.57,.558,-.855,.216,.075,'z')
  const winch=knob(root,1.61,.611,-.766,.341)
  const control={anchor:winch.anchor,radius:.392,label:'Lift winch',style:'dial'}
  wire(base,black,.035,[[-1.65,1.47,-.95],[-1.85,1.1,-1.18],[-1.92,.57,-1.44],[-1.22,.496,-1.49],[.624,.48,-1.488],[1.499,.517,-1.452]])
  for(const x of [-1.83,1.83]){
    disk(base,steel,x,.521,.43,.135,.192,'x')
    for(const i of [-1,1])disk(base,black,x+.094*i,.521,.43,.159,.026,'x')
    disk(base,brass,x,.521,.43,.059,.282,'x')
    box(base,graphite,x,-.714,.43,.347,.106,.331)
    for(let j=0;j<9;j++)disk(base,alloy,x,-.617+j*.122,.43,.061,.018)
    for(const z of [-1.466,1.506]){
      const xp=Math.sign(x)*2.115
      box(base,steel,xp,.314,z,.153,.125,.16)
      bolt(base,xp,.387,z,.052)
      for(let j=0;j<3;j++)bolt(base,xp,-.743+j*.39,z+.077,.033,'z')
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<6;j++)box(base,alloy,side*(.951+j*.173),-1.092,1.601,.053,.144,.023).rotation.z=-.274
    for(let j=0;j<11;j++)box(base,white,side*(.083+j*.097),.422,-1.464,.042,.016,.148)
  }
  const leads=[-1,1].map(s=>disk(root,black,s*1.78,0,.34,.017,1))
  for(let i=0;i<6;i++)box(base,black,2.076,.659,-1.472+i*.092,.029,.267,.043)
  for(let i=0;i<4;i++)bolt(base,1.344+.551*(i%2),.959,-1.444+.419*Math.floor(i/2),.04)
  // Depth graduations on the front corner of the cutaway.
  for(let j=0;j<11;j++)solid(base,navy,-2.103,-.73+j*.09,1.562,.041+(j%5===0?.068:0),.015,.009)
  wire(base,orange,.032,[[1.61,.56,-.73],[1.91,.52,-.48],[1.88,.52,.27],[1.83,.5,.43]])
  for(let j=0;j<5;j++)box(base,black,1.39+j*.11,.836,-.855,.065,.082,.02)
  disk(pedestal,navy,0,.305,0,.235,.167)
  disk(pedestal,rim,0,.834,0,.07,1.07)
  box(pedestal,black,0,1.395,0,.319,.256,.373)
  // Rescue mannequin in a dark suit on the moving perforated platform.
  const lift=group(root,.0,0,.43)
  for(let i=-8;i<=8;i++)box(lift,yellow,i*.185,0,0,.122,.064,.997)
  for(const s of [-1,1]){
    box(lift,orange,0,.009,.51*s,3.42,.12,.118)
    box(lift,orange,s*1.683,.009,0,.12,.12,1.113)
    box(lift,orange,s*1.79,.006,0,.24,.158,.249)
    box(lift,navy,-.75,.159,s*.129,1.29,.193,.183,.084).rotation.y=.078*s
    box(lift,navy,.391,.193,s*.296,.934,.161,.151,.07).rotation.y=.135*s
    box(lift,black,-1.398,.217,s*.17,.175,.28,.139,.061)
  }
  box(lift,navy,.295,.196,0,.977,.301,.463,.146)
  box(lift,aqua,.382,.206,0,.146,.314,.483,.09)
  ball(lift,orange,1.031,.209,0,.201)
  box(lift,black,1.028,.356,0,.132,.089,.318)
  batch(base);batch(lift)
  contact(root,0,-.766,.43,3.84,1.69,.43)
  for(const s of [-1,1])contact(root,1.818*s,-.759,.43,.697,.73,.47)
  const cam=pulse()
  cam.root.scale.setScalar(.377);root.add(cam.root)
  cam.root.position.set(-1.54,1.484,-.758)
  const alarm=ball(root,new T.MeshBasicMaterial(),1.62,1.047,-1.23,.147)
  const sound=beacon(root,1.62,1.18,-1.23,0xff4200)
  // Clear sides preserve a view of the submerged lift.
  const water=basic(0x079dff,.32)
  solid(root,water,0,-.25,1.506,4.25,1.067,.017)
  solid(root,water,2.135,-.25,0,.019,1.067,3.054)
  const time={value:0}
  const surface=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time},
    vertexShader:`varying vec2 v;uniform float time;void main(){v=uv;vec3 p=position;
      p.z+=.021*sin(p.x*7.+time*3.)+.016*cos(p.y*8.+time*2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time;void main(){
      vec2 u=v*vec2(63.,46.);float a=sin(u.x+cos(.6*u.y+time))+cos(u.y+sin(.48*u.x+time));
      float c=pow(1.-abs(a)*.5,11.);
      float ripple=length((v-vec2(.62,.35))*vec2(1.45,1.));
      float wake=pow(.5+.5*sin(93.*ripple-3.4*time+.74*a),13.)*exp(-ripple*4.);
      float shine=pow(max(0.,1.-abs(v.x-.69*v.y-.1+.03*a)),14.);
      gl_FragColor=vec4(vec3(.012,.659,.96)+c*.48+wake*.9+shine*.29,.31+c*.29+wake*.45);}`})
  mesh(root,new T.PlaneGeometry(4.17,2.94,54,36),surface,.045,.283,.049).rotation.x=-PI/2
  const scan=group(root)
  const beam=mesh(scan,new T.ConeGeometry(.572,1,4,1,true),basic(0x01d4ff,.179))
  const target=new T.Vector3(),pos=new T.Vector3(-1.33,1.374,-.527)
  const focus=group(root)
  for(const a of [-1,1])for(const b of [-1,1]){
    box(focus,orange,a*.39,0,b*.41,.253,.042,.043)
    box(focus,orange,a*.493,0,b*.32,.046,.042,.202)
  }
  const yAxis=new T.Vector3(0,1,0)
  return {root,control,update(t,p){
    time.value=t
    const detected=ease(.13,.37,p),rise=ease(.51,.925,p)
    lift.position.y=-.57+.925*rise
    winch.set(rise)
    leads.forEach(o=>{o.position.y=(.49+lift.position.y)/2;o.scale.y=.49-lift.position.y})
    const tx=.735+(1-detected)*(.76*sin(t*1.58)-.86)
    target.set(tx,Math.max(.36,lift.position.y+.432),.43)
    focus.position.copy(target)
    beam.position.lerpVectors(pos,target,.5)
    beam.scale.y=pos.distanceTo(target)
    beam.quaternion.setFromUnitVectors(yAxis,pos.clone().sub(target).normalize())
    beam.material.opacity=.195-.127*detected
    cam.root.rotation.set(.417,.74+tx*.155,0)
    cam.update(t,detected*.44)
    alarm.material.color.set(detected>.4?(sin(t*8)>0?0xff3700:0xffad23):0x2efeb0)
    sound(t,detected)
  }}
}

// Incline, suspension and wheel movement share the same road frame.
export function terrainDrive(){
  const vehicle=buggy(true),root=new T.Group(),grade=group(root),deck=group(grade,0,-.681,0)
  const sand=paint(0xe8b987),road=paint(0x41495c),clay=paint(0xbd6941)
  grade.add(vehicle.root)
  vehicle.root.scale.setScalar(.79)
  box(deck,clay,0,-.33,0,3.54,.45,5.16,.11)
  box(deck,sand,0,-.141,0,3.569,.215,5.173,.09)
  box(deck,road,0,-.031,0,2.914,.08,5.171)
  for(const s of [-1,1]){
    box(deck,white,s*1.376,.014,0,.042,.012,5.08)
    for(let i=0;i<11;i++){
      const rock=mesh(deck,new T.DodecahedronGeometry(.064+.054*sin(i*6.78)),i%2?clay:sand,s*1.61,.007,-2.3+i*.44)
      rock.rotation.z=i
    }
    for(let i=0;i<3;i++){
      const z=i*1.98-2.11
      box(deck,white,s*1.601,.198,z,.116,.489,.1)
      box(deck,black,s*1.601,.329,z,.128,.133,.103)
      box(deck,orange,s*1.601,.328,z+.055,.066,.079,.015)
    }
  }
  // A hinged dynamometer deck with telescoping supports and a side-mounted adjuster.
  const stand=group(root,0,-1.474,0)
  box(stand,graphite,0,0,0,3.76,.186,5.33,.094)
  for(let s of [-1,1]){
    box(stand,steel,s*1.754,.234,0,.201,.491,1.261)
    disk(stand,insulator,s*1.843,.429,0,.41,.207,'x')
    for(const z of [-1.937,1.937]){
      disk(stand,black,1.484*s,-.123,z,.212,.132)
      disk(stand,steel,1.484*s,.15,z,.136,.277)
    }
    for(let j=-2;j<=2;j++){
      box(stand,alloy,1.835*s,.054,j*.93,.068,.052,.441)
      bolt(stand,s*1.632,.109,j*.944,.056)
    }
    for(let j=0;j<6;j++){
      solid(deck,graphite,s*(.804+j*.142),-.31,2.584,.075,.156,.016).rotation.z=-.23
    }
  }
  const struts=[]
  for(const s of [-1,1])for(const z of [-1.937,1.937]){
    struts.push(disk(root,alloy,s*1.484,0,z,.08,1))
  }
  batch(stand)
  const adjust=knob(root,1.967,-1.037,0,.497,'x')
  const control={anchor:adjust.anchor,radius:.561,label:'Road incline',style:'dial'}
  badge(deck,'NEURAL PID' ,0,-.337,2.587,1.49)
  batch(deck)
  contact(deck,0,.041,0,2.54,3.61,.55)
  for(const x of [-.83,.83])for(const z of [-.88,.88])contact(deck,x,.048,z,.67,.91,.85)
  const ticks=Array.from({length:9},()=>box(deck,yellow,0,.021,0,.061,.022,.289))
  let distance=0,last=0
  return {root,control,update(t,p,manual){
    const load=manual??ease(.12,.56,p),tuned=ease(.5,.91,p)
    grade.rotation.x=-load*.226
    grade.position.y=.193
    adjust.set(load)
    struts.forEach(o=>{
      const top=-.877+load*.224*o.position.z
      o.position.y=(top-1.366)*.5;o.scale.y=top+1.366
    })
    const speed=1-.46*load*(1-tuned)
    distance+=Math.min(.1,t-last)*2.18*speed;last=t
    vehicle.update(t,.55,speed)
    vehicle.root.position.y=.018+sin(t*8)*load*(1-tuned)*.049
    vehicle.root.rotation.x=.066*sin(t*5.7)*load*(1-tuned)
    for(let i=0;i<ticks.length;i++)ticks[i].position.z=2.39-(i*.533+distance)%4.79
  }}
}

// A schematic neighborhood with a selected property and a footfall layer.
export function city(){
  const root=new T.Group(),base=group(root,0,-.57,0)
  const glass=paint(0x6aa4be),facade=paint(0xe7f4ef),slate=paint(0x4f697d),lawn=paint(0x78caae)
  box(base,navy,0,-.23,0,4.12,.279,4.12,.108)
  box(base,mint,0,-.095,0,4.144,.093,4.144)
  box(base,slate,0,-.048,0,4.12,.095,4.12)
  const sites=[],heights=[]
  for(let x=-1;x<2;x++)for(let z=-1;z<2;z++){
    const a=x*1.45,b=z*1.45
    box(base,white,a,.035,b,1.204,.086,1.2,.039)
    box(base,lawn,a,.081,b,1.093,.037,1.092)
    let tallest=0
    for(let j=0;j<2;j++){
      const w=.345,d=.596,h=.22+.134*((j*5+x*4-z*3+18)%6)+(z<0?.43:0)
      if(x===0&&z===0)continue
      const bx=a+j*.473-.229,bz=b-.118
      solid(base,j?glass:facade,bx,h/2+.101,bz,w,h,d)
      for(let l=.23;l<h+.077;l+=.166)solid(base,j?white:glass,bx,l,bz,w+.012,.065,d+.016)
      solid(base,white,bx,h+.112,bz,w+.019,.067,d+.02)
      solid(base,silver,bx,h+.177,bz,.17,.066,.17)
      for(const side of [-1,1]){
        for(let k=-1;k<=1;k++)solid(base,j?steel:white,bx+side*.18,h/2+.096,bz+k*.145,.017,h,.016)
        solid(base,navy,bx+side*.091,h/2+.095,bz+.304,.014,h,.014)
      }
      for(let k=-1;k<=1;k++)solid(base,steel,bx+k*.048,h+.213,bz,.022,.011,.109)
      tallest=Math.max(tallest,h+.134)
    }
    for(const k of [-1,1]){
      disk(base,steel,a+.395*k,.167,b+.391,.029,.146)
      ball(base,k>0?leaf:mint,a+.395*k,.301,b+.391,.114).scale.y=1.36
    }
    sites.push([a,b]);heights.push(tallest)
  }
  for(const d of [-.728,.728])for(let i=-8;i<=8;i++){
    solid(base,white,d,.006,i*.237,.017,.011,.128)
    solid(base,white,i*.237,.006,d,.128,.012,.017)
  }
  for(const s of [-1,1])for(const q of [-1,1]){
    for(let j=-2;j<=2;j++){
      solid(base,white,.726*s+.044*j,.013,.928*q,.021,.011,.104)
      solid(base,white,.953*s,.013,.726*q+.044*j,.107,.011,.023)
    }
    for(let j=-1;j<=1;j++){
      solid(base,graphite,2.061*s,-.241,j*1.65,.063,.16,.355)
      solid(base,graphite,j*1.65,-.243,2.062*s,.355,.16,.067)
    }
  }
  const cars=Array.from({length:6},(_,j)=>{
    const car=group(root)
    box(car,[white,orange,navy][j%3],0,0,0,.091,.071,.171)
    box(car,glass,0,.043,.005,.079,.034,.086)
    box(car,white,0,.009,.084,.08,.02,.011)
    return car
  })
  box(base,blue,0,.117,0,.873,.063,.841)
  box(base,white,0,.25,0,.54,.26,.55)
  box(base,orange,0,.39,0,.628,.069,.615)
  badge(base,'GROUNDREALITY',0,-.22,2.065,1.48)
  batch(base)
  for(const [x,z] of sites)contact(root,x,-.463,z-.066,1.18,1.01,.42)
  const marker=group(root)
  const outline=new T.Shape()
  outline.moveTo(0,0);outline.bezierCurveTo(-.23,.301,-.393,.516,-.393,.747)
  outline.absarc(0,.747,.393,PI,0,true)
  outline.bezierCurveTo(.393,.516,.23,.301,0,0)
  const hole=new T.Path();hole.absarc(0,.747,.16,0,PI*2,false);outline.holes.push(hole)
  mesh(marker,new T.ExtrudeGeometry(outline,{depth:.117,bevelThickness:.023,bevelSize:.021,bevelSegments:3}),orange,0,0,-.065)
  const pinBase=group(root)
  const ping=beacon(pinBase,0,-.409,0,0x2346ff)
  const guide=mesh(pinBase,new T.BoxGeometry(.026,1,.026),basic(0xed4904,.78))
  const control={anchor:group(marker,0,.74,0),radius:.428,label:'Site marker',style:'map',sites}
  const bars=sites.map(([x,z],i)=>box(root,i===3||i===7?orange:blue,x+.02,0,z+.381,.152,1,.155))
  const flow=Array.from({length:31},(_,i)=>ball(root,i%4?basic(0x5effef):yellow,0,-.51,0,.051))
  return {root,control,update(t,p,selection=4){
    const [a,b]=sites[selection]
    marker.rotation.y=-root.rotation.y
    marker.position.set(a,heights[selection]-.12+.061*sin(t*2.53),b)
    pinBase.position.set(a,0,b)
    guide.position.y=(marker.position.y-.197)*.5
    guide.scale.y=marker.position.y+.197
    cars.forEach((obj,i)=>{
      const z=((i*1.535+t*.629)%4)-2
      obj.rotation.y=i%2?PI/2:0
      obj.position.set(i%2?z:i%3?.681:-.784,-.528,i%2?(i%3?.78:-.682):z)
    })
    ping(t,.95)
    const density=ease(.2,.66,p)
    bars.forEach((b,i)=>{
      b.scale.y=.016+density*(.218+.537*(1+sin(i*3.45+t*.17+p*5)))
      b.material=i===selection?orange:blue
      b.visible=i!==4&&density>.03
      b.position.y=-.48+b.scale.y*.5
    })
    flow.forEach((f,i)=>{
      const d=(i*.51+t*.64+p*2)%4-.2-1.8
      f.position.x=i%2?d:(i%4?-.73:.73)
      f.position.z=i%2?(i%3?-.73:.73):d
      f.visible=i<7+24*density
    })
  }}
}

// Move the contact bridge away from its terminals as the pack is isolated.
export function protection(){
  const module=battery(true),{root}=module
  const controller=group(root,0,0,0)
  box(controller,navy,0,.013,0,3.065,.112,1.996,.052)
  box(controller,mint,0,.076,0,3.016,.051,1.961)
  for(let i=0;i<10;i++){
    for(const s of [-1,1])solid(controller,yellow,-.676+i*.084,.119,.389*s,.042,.021,.178)
    solid(controller,aqua,-1.42+i*.064,.106,-.291,.019,.008,.81)
  }
  box(controller,black,-.29,.155,0,.895,.117,.642)
  decal(controller,.75,.232,-.29,.216,0,[-PI/2,0,0],g=>{
    g.fillStyle='#fff';g.font='bold 281px monospace';g.fillText('ESP32',50,258)
  })
  for(const s of [-1,1])for(const j of [-1,1]){
    disk(controller,silver,1.383*s,.126,j*.842,.071,.066)
  }
  for(let j=0;j<6;j++){
    box(controller,white,-1.11+j*.287,.149,.699,.216,.084,.186)
    box(controller,steel,-1.11+j*.287,.195,.699,.103,.022,.158)
  }
  for(let i=0;i<3;i++){
    disk(controller,navy,.488+i*.309,.229,-.552,.131,.257)
    disk(controller,silver,.488+i*.309,.359,-.552,.106,.027)
  }
  box(controller,white,.869,.13,.293,1,.082,.664)
  for(const x of [.562,1.158])disk(controller,steel,x,.212,.307,.118,.118)
  boardDetail(controller,3.03,1.958,.104)
  for(const x of [-1,1])for(const z of [-1,1]){
    disk(controller,brass,x*1.386,-.182,z*.85,.054,.299)
    bolt(controller,x*1.386,.167,z*.85,.06)
  }
  for(let j=0;j<6;j++){
    const k=j*.084
    solid(controller,brass,-.985-k,.114,-.176,.016,.009,.45+k)
    solid(controller,brass,-.834-k/2,.114,.051+k/2,.323+k,.011,.016)
  }
  decal(controller,.823,.151,-.218,.116,-.687,[-PI/2,0,0],g=>{
    g.fillStyle='white';g.font='bold 128px monospace';g.fillText('LBTMS / BMS',15,143)
  })
  batch(controller)
  contact(controller,-.29,.108,0,1.21,.89,.53)
  const pivot=group(controller,.562,.287,.307)
  box(pivot,orange,.319,0,0,.814,.09,.197)
  disk(pivot,black,0,.049,0,.058,.036)
  box(pivot,black,.59,.101,0,.148,.181,.16)
  disk(pivot,orange,.59,.232,0,.098,.527,'z')
  for(const z of [-1,1])disk(pivot,graphite,.59,.232,.265*z,.076,.043,'z')
  const control={anchor:group(pivot,.59,.23,0),radius:.284,label:'Disconnect',style:'lever'}
  const alarm=beacon(root,.343,.982,.694,0xff3400)
  return {root,control,update(t,p,manual){
    const trip=manual??ease(.6,.91,p)
    module.update(t,p)
    controller.position.y=1.038+ease(.02,.43,p)*.64
    pivot.rotation.z=trip*1.05
    alarm(t,ease(.19,.45,p)*(1-trip))
  }}
}

export function charger(){
  const root=new T.Group(),housing=group(root)
  box(housing,steel,0,-.553,0,3.464,.65,2.463,.13)
  box(housing,silver,0,-.282,0,3.513,.156,2.502)
  box(housing,blue,0,-.176,0,3.318,.146,2.344)
  for(let i=-7;i<=7;i++)box(housing,rim,i*.205,-.601,1.258,.096,.488,.163)
  box(housing,black,0,-.553,1.354,1.859,.373,.086)
  badge(housing,'OBC / PWM',0,-.55,1.402,1.674)
  for(let i=-2;i<=2;i++){
    disk(housing,navy,i*.53,.21,-.69,.227,.62)
    disk(housing,silver,i*.53,.526,-.69,.202,.043)
    box(housing,black,i*.53,.55,-.69,.26,.009,.018)
  }
  const coil=group(housing,-.798,.273,.389)
  mesh(coil,new T.TorusGeometry(.452,.172,12,48),navy).rotation.x=PI/2
  for(let i=0;i<26;i++){
    const a=i*PI/13
    mesh(coil,new T.TorusGeometry(.19,.041,8,24),orange,.45*cos(a),0,.45*sin(a)).rotation.y=-a
  }
  box(housing,black,.697,.048,.418,.918,.284,.819)
  decal(housing,.853,.196,.697,.197,.418,[-PI/2,0,0],g=>{
    g.fillStyle='#fff';g.font='bold 194px monospace';g.fillText('XMC 1403',25,183)
  })
  for(let j=0;j<10;j++)for(let s of [-1,1])box(housing,silver,.297+j*.088,.045,.418+s*.49,.047,.109,.201)
  for(const s of [-1,1]){
    disk(housing,black,s*1.786,-.538,0,.291,.26,'x')
    wire(housing,s>0?orange:navy,.114,[[s*1.77,-.54,0],[s*2.192,-.48,0],[s*2.262,.207,-.56],[s*1.761,.78,-1.17],[s*.793,.978,-1.5]])
  }
  boardDetail(housing,3.255,2.257,-.102)
  for(const x of [-1,1])for(const z of [-1,1])bolt(housing,x*1.65,-.194,z*1.154,.069)
  const dial=knob(root,1.381,.261,.422,.289,'y')
  disk(housing,steel,1.381,.065,.422,.245,.369)
  const control={anchor:dial.anchor,radius:.37,label:'PWM duty',style:'dial'}
  batch(housing)
  contact(root,-.782,-.091,.389,1.613,1.28,.68)
  const graph=group(root,0,1.031,-.515)
  box(graph,black,0,0,0,2.421,.619,.118,.057)
  const wave=[]
  for(let j=0;j<5;j++){
    const part=group(graph,-1.081+j*.43,0,.078)
    wave.push([box(part,aqua,0,.143,0,.43,.027,.026),box(part,aqua,0,0,0,.021,.316,.026),box(part,aqua,0,-.143,0,.43,.027,.026)])
    box(part,aqua,0,0,0,.021,.316,.026)
  }
  return {root,control,update(t,value=.51+.235*sin(t*1.67)){
    dial.set(value)
    const k=.06+.88*value
    for(const [top,edge,bottom] of wave){
      top.position.x=.215*k;top.scale.x=k;edge.position.x=.43*k
      bottom.position.x=.215+.215*k;bottom.scale.x=1-k
    }
  }}
}

export const systems=[rescue,terrainDrive,city,protection]
// [horizontal span, vertical span, pitch, yaw] shared with static rendering.
export const views=[[6.08,5.53,.47,-.505],[7.15,5.87,.463,-.941],[6.31,5.18,.552,-.626],[5.15,4.65,.489,-.599]]
