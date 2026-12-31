// Small illustrations for the index. Interfaces and readings are examples.
import * as T from 'three'
import {paint,white,steel,black,orange,rim,mesh,group,disk} from './studio.js'
import {batch,box,wire,decal} from './parts.js'
import {pulse} from './pulse.js'
import {systems,views} from './systems.js'
const {PI,sin,cos}=Math
const blue=paint(0x2749e7),dark=paint(0x192535),glass=paint(0x16416a),green=paint(0x2cb96a),lime=paint(0x9cdc53)
const gold=paint(0xffbf28),cyan=paint(0x3fcbea),violet=paint(0x7246df)
const ball=(p,m,x,y,z,r)=>mesh(p,new T.SphereGeometry(r,20,14),m,x,y,z)
const ring=(p,m,x,y,z,r,w)=>mesh(p,new T.TorusGeometry(r,w,10,46),m,x,y,z)
function panel(g,id,title,accent){
  const code=id==='agent',ink=code?'#e6f8ff':'#122039',paper=code?'#182438':'#f9fbff'
  function rect(col,x,y,w,h,r=0){
    g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  function label(str,x,y,size,col=ink){
    g.fillStyle=col;g.font='bold '+size+'px Arial';g.fillText(str,x,y)
  }
  rect(paper,0,0,1000,630)
  rect(accent,0,0,22,630)
  label(title,62,82,52)
  for(let i=0;i<3;i++)rect(accent,822+i*46,45,25,25,15)
  rect('#8491a459',53,121,900,4)
  if(code){
    for(let i=0;i<5;i++)label(['files','src/','main.py','agent.py','tests/'][i],60,204+i*68,30)
    for(let i=0;i<10;i++){
      if(i===4||i===5)rect(i===4?'#6b3b51':'#1c644a',289,150+i*43,653,40)
      const x=328+i%4*34
      rect(i%3===0?'#e497ff':accent,x,161+i*43,76,17,5)
      rect('#a3cbea',x+94,161+i*43,96+(i*47)%197,17,5)
    }
  }else if(id==='nobexe'){
    for(let i=0;i<3;i++){
      const x=59+i*303
      label(['Tasks','In progress','Complete'][i],x,199,32)
      for(let j=0;j<3-i%2;j++){
        rect('#e2eaf6',x,225+j*124,266,103,18)
        rect([accent,'#ff8224','#1fa86b'][i],x+15,243+j*124,76,16,7)
        rect('#71849e',x+15,281+j*124,188-j*22,15,6)
      }
    }
  }else if(id==='site_migration'||id==='autoquot'){
    label(id==='autoquot'?'Inventory      Qty      Price':'GraphQL     →     Sheets',63,206,45)
    for(let i=0;i<4;i++){
      rect('#e2eaf6',60,246+i*87,582,72,6)
      rect(accent,84,268+i*87,163+i*12,22,8)
      for(let j=0;j<2;j++)rect('#667891',342+j*150,268+i*87,88,22,8)
    }
    if(id==='autoquot'){
      for(let i=0;i<15;i++)for(let j=0;j<15;j++){
        if((i*71+j*19+i*j*31)%17<8)rect(ink,696+i*17,264+j*17,17,17)
      }
    }else{
      label('~500',685,377,89,accent);label('items / day',702,437,38)
    }
  }else if(id==='mmkakrecha'){
    label('Site attendance',60,218,45)
    for(let i=0;i<4;i++){
      rect(accent,69,276+i*79,54,54,28)
      rect('#64768b',144,291+i*79,180-i*19,20,8)
      label('✓',393,318+i*79,43,accent)
    }
    rect('#bfe9cd',490,166,440,405,31)
    for(let i=0;i<4;i++)rect('white',490,203+i*101,440,15)
    for(let i=0;i<4;i++)rect('white',546+i*118,166,16,405)
    rect('#ff5513',655,287,112,112,60);rect('white',683,314,54,54,32)
  }else if(id==='my_piggybank'){
    label('Savings goal',62,209,40)
    g.lineWidth=53
    for(const col of ['#e8defe',accent]){
      g.strokeStyle=col;g.beginPath();g.arc(242,402,134,-PI/2,col===accent?.915*PI:2*PI);g.stroke()
    }
    label('UPI',182,429,62,accent)
    for(let i=0;i<6;i++)rect(i===5?accent:'#b2a3fa',486+i*76,490-51*i,58,69+51*i,12)
  }else if(id==='incors'){
    rect('#e0e8f6',59,172,872,88,36);label('Search by item or location',92,231,38)
    for(let j=0;j<3;j++){
      const x=60+j*298
      rect('#d2e2f9',x,315,274,243,18)
      rect([accent,'#f66b24','#227663'][j],x+43,369,186,128,9)
      rect('white',x+62,401,55,55,28);rect('white',x+128,412,83,13,4);rect('white',x+128,437,64,13,4)
    }
  }else{
    label(id==='social'?'Student founders':'Portfolio',63,258,70)
    label(id==='social'?'Bootcamps & funding':'Products & construction',65,336,38)
    rect(accent,70,415,238,79,36)
    for(let i=0;i<3;i++){
      const col=[accent,'#ff8a38','#15a878'][i]
      if(id==='social'){
        rect(col,615+i*107,260-i%2*62,113,116,60)
        rect(col,600+i*111,383-i%2*65,144,135,48)
      }else rect(col,585+i*109,297-i*63,103,240+i*63)
    }
  }
}
function workstation(id,title,accent){
  const root=new T.Group(),lid=group(root,0,-.819,-.332)
  box(root,rim,0,-.881,.533,3.56,.166,2,.073)
  box(root,dark,0,-.789,.213,3.168,.042,1.012)
  for(let i=-6;i<=6;i++)for(let j=0;j<4;j++){
    mesh(root,new T.BoxGeometry(.196,.048,.167),steel,i*.227,-.755,-.113+j*.211)
  }
  box(root,steel,0,-.79,1.082,.978,.015,.524)
  batch(root)
  box(lid,black,0,1.114,0,3.556,2.326,.119,.096)
  decal(lid,3.342,2.104,0,1.122,.062,[0,0,0],g=>panel(g,id,title,accent))
  return {root,update(t,p){lid.rotation.x=.373-.831*p+.024*sin(t)}}
}
const screens={
  agent:['AI Agent','#5df2c9'],nobexe:['Nobexe','#2749e3'],mmkakrecha:['Construction','#057d72'],
  autoquot:['AutoQuot','#3257e3'],site_migration:['Catalog sync','#11985e'],social:['SOCIAL','#4750ed'],
  incors:['Lost & found','#284fdf'],my_piggybank:['My Piggybank','#794afa'],luxurlive_squadins:['LUXURLIVE  /  SQUADINS','#c65536']
}
function capsule(){
  const root=new T.Group(),pod=group(root)
  for(const s of [-1,1]){
    box(root,steel,0,-.711,s*.526,4.921,.125,.242)
    box(root,blue,0,-.626,s*.526,4.884,.074,.196)
  }
  for(let i=-5;i<=5;i++)box(root,rim,i*.45,-.825,0,.213,.124,1.562)
  disk(pod,white,0,0,0,.621,2.148,'x')
  for(const s of [-1,1]){
    ball(pod,white,s*1.073,0,0,.625).scale.x=1.486
    disk(pod,orange,s*1.064,0,0,.639,.099,'x')
  }
  for(let i=-3;i<=3;i++)box(pod,glass,i*.264,.085,.601,.196,.319,.065,.032)
  batch(pod)
  return {root,update(t,p){pod.position.set((p-.5)*1.39,.117+sin(t*2)*.056,0)}}
}
function sensor(id){
  const root=new T.Group(),cam=pulse()
  const wild=id==='wads',sleep=id==='sleep_detection'
  const mount=wild?green:sleep?orange:blue
  if(sleep){
    ring(root,dark,0,-.441,.43,1.399,.16)
    for(let i=0;i<3;i++){
      const arm=group(root,0,-.44,.43);arm.rotation.z=i*2*PI/3
      box(arm,steel,0,-.736,0,.251,1.18,.148)
    }
    disk(root,black,0,-.44,.57,.507,.281,'z')
    box(root,black,0,.953,-.069,1.67,1.16,.32,.13)
    cam.root.scale.setScalar(.369);cam.root.position.set(0,.991,.253)
  }else{
    box(root,mount,0,0,0,2.24,2.81,1.003,.164)
    box(root,navyColor,0,0,.503,2.019,2.54,.221,.114)
    cam.root.position.set(0,.455,.869);cam.root.scale.setScalar(.493)
    if(wild){
      for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)disk(root,orange,i*.337,-.738+j*.246,.647,.094,.13,'z')
      box(root,green,0,1.42,.416,2.54,.142,1.83)
    }else{
      ball(root,white,0,-.745,.609,.392)
      for(let i=0;i<3;i++)ring(root,rim,0,-.745,.713+i*.09,.386-i*.048,.013)
    }
  }
  batch(root);root.add(cam.root)
  return {root,update(t,p){cam.update(t,p);cam.root.rotation.y=.096*sin(t)+(p-.5)*.89}}
}
const navyColor=paint(0x19304b)
function filter(){
  const root=new T.Group()
  for(let i=-1;i<=1;i++){
    const x=i*1.12
    disk(root,[cyan,green,violet][i+1],x,0,0,.458,1.951)
    for(const s of [-1,1]){
      disk(root,white,x,s*1.083,0,.52,.314)
      disk(root,dark,x,s*.916,0,.509,.086)
    }
    for(let j=0;j<4;j++)disk(root,white,x,-.666+j*.156,0,.467,.048)
    disk(root,steel,x,1.328,0,.203,.219)
  }
  disk(root,blue,0,1.516,0,.12,3.09,'x')
  batch(root)
  const dot=ball(root,cyan,0,1.515,0,.164)
  return {root,update(t,p){dot.position.x=2.72*p-1.36+.08*sin(t*3)}}
}
function container(id){
  const root=new T.Group(),farm=id==='paras'
  box(root,white,0,-.536,0,3.36,1.337,2.291,.142)
  box(root,farm?green:orange,0,.071,0,3.426,.201,2.346,.097)
  box(root,dark,0,.162,0,3.106,.046,2.068)
  box(root,navyColor,0,-.594,1.14,1.775,.548,.121)
  for(let i=0;i<7;i++)box(root,i<5?cyan:steel,i*.197-.594,-.594,1.212,.124,.306,.048)
  for(let i=-1;i<=1;i++)for(let j of [-1,1]){
    if(farm){
      disk(root,green,i,.554,j*.51,.049,.85)
      for(let k=0;k<4;k++){
        const leaf=ball(root,k%2?green:lime,i+cos(k*1.6)*.231,.65+k*.085,j*.51+sin(k*1.6)*.231,.262)
        leaf.scale.set(1.386,.432,.756)
        leaf.rotation.set(0,-k*1.6,.46)
      }
    }else{
      ball(root,[orange,green,gold][i+1],i,.544,j*.479,.449)
      disk(root,green,i,1,j*.479,.05,.219)
    }
  }
  batch(root)
  const rail=group(root)
  for(const i of [-1,1])disk(rail,steel,i*1.53,.882,0,.052,1.573)
  box(rail,dark,0,1.671,0,3.241,.152,.244)
  box(rail,cyan,0,1.577,0,2.899,.042,.211)
  return {root,update(t,p){rail.position.z=p*1.73-.865}}
}
function cart(){
  const root=new T.Group(),arm=group(root,-1.201,-.27,0)
  for(const x of [-1.12,1.12])for(const z of [-.776,.776]){
    disk(root,black,x,-1.084,z,.329,.233,'z')
    disk(root,rim,x,-1.084,z+Math.sign(z)*.112,.168,.066,'z')
  }
  box(root,blue,0,-.726,0,3.139,.408,1.774)
  box(root,black,-1.186,-.42,0,.647,.328,.962)
  for(const z of [-.748,.748]){
    for(let j=-3;j<4;j++)box(root,rim,.433+j*.296,.064,z,.077,1.31,.077)
    for(let j=-2;j<3;j++)box(root,rim,.432,.047+j*.225,z,1.998,.068,.076)
    box(root,orange,.435,.657,z,2.139,.14,.157)
  }
  for(let j=-1;j<2;j++)ball(root,[green,gold,orange][j+1],.396+j*.552,.043,0,.362)
  box(arm,orange,0,.726,0,.292,1.491,.326)
  disk(arm,steel,0,1.393,0,.242,.441,'z')
  box(arm,orange,.505,1.387,0,.911,.242,.254)
  for(const side of [-1,1])box(arm,dark,1.03+side*.173,1.213,0,.116,.499,.181)
  return {root,update(t,p){arm.rotation.z=.61-p*.94+.091*sin(t)}}
}
export const featured=['pulse','neural','ground','lbtms']
export function miniature(id){
  const i=featured.indexOf(id)
  if(i>=0)return {model:systems[i](),view:views[i]}
  if(screens[id])return {model:workstation(id,...screens[id]),view:[4.61,3.73,.293,-.362]}
  const build={alps:filter,virgin_hyperloop:capsule,autocart:cart,paras:container,food_and_feed:container}[id]||sensor
  return {model:build(id),view:id==='virgin_hyperloop'?[5.68,3.6,.39,-.392]:[4.93,4.432,.345,-.475]}
}
