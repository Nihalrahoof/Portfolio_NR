// Shared machined parts. Batch the rigid surfaces once and animate only the shaft.
import * as T from 'three'
import {paint,black,rim,steel,orange,white,mesh,group,disk} from './studio.js'
import {batch,box} from './parts.js'
const {PI,cos,sin}=Math
export const brass=paint(0xe9ae52,1.15),alloy=paint(0xc6cbd4,1.22)
export const graphite=paint(0x202737,.65),insulator=paint(0x101725,.23)
export const traceGold=paint(0xbc8945,.72)
export function torus(p,m,x,y,z,r,d,axis='z'){
  const o=mesh(p,new T.TorusGeometry(r,d,7,56),m,x,y,z)
  if(axis==='y')o.rotation.x=PI/2
  if(axis==='x')o.rotation.y=PI/2
  return o
}
export function bolt(p,x,y,z,r=.045,axis='y'){
  disk(p,steel,x,y,z,r,.018,axis)
  const socket=mesh(p,new T.CylinderGeometry(r*.58,r*.58,.023,6),black,x,y,z)
  if(axis==='z')socket.rotation.x=PI/2
  if(axis==='x')socket.rotation.z=PI/2
}
export function knob(p,x,y,z,r,axis='z',material=orange){
  const frame=group(p,x,y,z)
  frame.scale.setScalar(r)
  if(axis==='y')frame.rotation.x=-PI/2
  if(axis==='x')frame.rotation.y=PI/2
  const plate=group(frame)
  disk(plate,black,0,0,0,1.215,.17,'z')
  disk(plate,alloy,0,0,.09,1.16,.06,'z')
  disk(plate,insulator,0,0,.129,1.099,.048,'z')
  for(let j=-10;j<=10;j++){
    const a=j*.233
    mesh(plate,new T.BoxGeometry(.035,j%2?.112:.207,.019),j===10?orange:white,1.071*sin(a),1.071*cos(a),.16).rotation.z=-a
  }
  batch(plate)
  const shaft=group(frame)
  disk(shaft,graphite,0,0,.39,.872,.49,'z',.05)
  for(let j=0;j<34;j++){
    const a=j*2*PI/34
    mesh(shaft,new T.BoxGeometry(.078,.097,.379),j%2?steel:rim,.863*sin(a),.863*cos(a),.387).rotation.z=-a
  }
  disk(shaft,material,0,0,.612,.906,.134,'z',.044)
  disk(shaft,material,0,0,.701,.784,.085,'z')
  torus(shaft,brass,0,0,.732,.739,.024)
  box(shaft,white,0,.52,.751,.109,.516,.029)
  disk(shaft,black,0,0,.75,.244,.028,'z')
  disk(shaft,alloy,0,0,.772,.17,.042,'z')
  batch(shaft)
  return {anchor:group(frame,0,0,.718),set(value){shaft.rotation.z=(.5-value)*4.66}}
}
export function boardDetail(p,width,depth,y){
  // Solder pads, trace fan-out, tiny passives and plated vias on the board perimeter.
  const copper=group(p,0,y,0)
  for(const s of [-1,1]){
    for(let j=0;j<14;j++){
      const x=(j-6.5)*width/16,z=s*(depth*.455)
      const l=.064+.025*((j*7)%5)
      mesh(copper,new T.BoxGeometry(.013,.006,l),traceGold,x,.002,z-s*l*.5)
      disk(copper,brass,x,.008,z,.026,.011)
      disk(copper,black,x,.014,z,.012,.006)
      if(j%3!==1){
        mesh(copper,new T.BoxGeometry(.09,.033,.045),alloy,x,.023,z-s*(l+.02))
        mesh(copper,new T.BoxGeometry(.048,.043,.048),j%2?black:brass,x,.026,z-s*(l+.02))
      }
    }
    for(let i=-3;i<=3;i++){
      const x=s*width*.465,z=i*depth/10
      mesh(copper,new T.BoxGeometry(.15,.028,.061),alloy,x,.019,z)
      mesh(copper,new T.BoxGeometry(.09,.049,.063),graphite,x,.029,z)
    }
  }
}

// Analytic contact shadow on a horizontal mounting surface.
export function contact(parent,x,y,z,w,d,strength=.46){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{strength:{value:strength}},
    vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float strength;void main(){vec2 a=q*q;gl_FragColor=vec4(.028,.036,.072,strength*(1.-smoothstep(.03,1.,dot(a,a))));}'})
  mesh(parent,new T.PlaneGeometry(w,d),mat,x,y,z).rotation.x=-PI/2
}
