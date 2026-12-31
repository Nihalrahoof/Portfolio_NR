import * as T from 'three'
import {paint,black,steel,orange,rim,white,rubber,mesh,disk,group} from './studio.js'
import {batch,box,decal} from './parts.js'

// A conceptual camera module for the computer-vision stage of PULSE.
// The focusing barrel slides along the sensor's optical axis.
export function pulse(){
  const root=new T.Group(),pcb=group(root,0,0,-.53)
  const gold=paint(0xffba50,1.3),blue=paint(0x1841c4,.42),trace=paint(0x498bff,.7)
  const {PI,cos,sin}=Math
  box(pcb,blue,0,0,0,3.32,2.65,.127,.067)
  box(pcb,black,0,0,-.17,2.54,1.79,.26,.07)
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const x=s*1.41,y=j*1.08
      disk(pcb,gold,x,y,.07,.15,.022,'z')
      disk(pcb,steel,x,y,.086,.109,.022,'z')
      disk(pcb,rubber,x,y,.103,.082,.017,'z')
    }
    for(let i=-6;i<=6;i++){
      const y=i*.128
      box(pcb,trace,s*1.08,y,.065,.75,.022,.006)
      box(pcb,gold,s*1.548,y,.07,.22,.076,.018)
      box(pcb,rim,s*1.627,y,-.006,.06,.07,.151)
    }
    for(let i=-10;i<=10;i++){
      box(pcb,trace,i*.11,s*.85,.065,.014,.65,.007)
      disk(pcb,gold,i*.11,s*1.17,.069,.023,.012,'z')
    }
    for(let i=0;i<4;i++){
      const y=.35+i*.145
      for(const sign of [-1,1]){
        box(pcb,rim,s*1.15,y*sign,.113,.211,.08,.09,.009)
        box(pcb,i%2?black:gold,s*1.15,y*sign,.129,.131,.087,.085,.006)
      }
    }
    box(pcb,black,s*1.19,0,.145,.314,.45,.152)
    for(let i=-2;i<=2;i++)for(const sign of [-1,1]){
      box(pcb,rim,s*1.19+sign*.18,i*.088,.108,.108,.045,.086)
    }
  }
  box(pcb,black,0,0,.203,1.91,1.872,.286,.104)
  box(pcb,steel,0,0,.367,1.769,1.739,.073,.075)
  for(const x of [-.74,.74])for(const y of [-.73,.73]){
    disk(pcb,rim,x,y,.418,.081,.044,'z')
    box(pcb,rubber,x,y,.441,.114,.023,.007).rotation.z=.7
  }
  decal(pcb,1.58,.21,0,-1.085,.078,[0,0,0],g=>{
    g.fillStyle='#183492';g.fillRect(0,0,1000,135)
    g.fillStyle='white';g.font='bold 108px monospace';g.fillText('PULSE  /  CAM',64,106)
  })
  disk(pcb,black,0,0,.51,.841,.244,'z')
  disk(pcb,orange,0,0,.631,.809,.047,'z')
  disk(pcb,steel,0,0,.722,.668,.176,'z')
  disk(pcb,rubber,0,0,.829,.592,.128,'z')
  box(pcb,white,1.078,-1.088,.113,.202,.096,.084)
  batch(pcb)
  const light=new T.MeshBasicMaterial({color:0x62ffd0})
  box(pcb,light,1.078,-1.088,.16,.133,.081,.027)
  const barrel=group(root)
  disk(barrel,black,0,0,0,.751,.44,'z')
  disk(barrel,steel,0,0,-.145,.782,.059,'z')
  for(let i=0;i<64;i++){
    const a=PI*i/32
    box(barrel,black,.751*cos(a),.751*sin(a),.041,.065,.046,.287,.012).rotation.z=a
  }
  disk(barrel,orange,0,0,.21,.773,.041,'z')
  disk(barrel,rubber,0,0,.249,.744,.071,'z')
  for(let i=0;i<50;i++){
    const a=PI*i/25
    box(barrel,i%5?rim:white,.688*cos(a),.688*sin(a),.286,i%5?.036:.079,.012,.007).rotation.z=a
  }
  for(let i=0;i<4;i++)disk(barrel,i%2?black:steel,0,0,.299+.02*i,.637-i*.03,.032,'z')
  batch(barrel)
  // Concentric coated glass elements with moving specular highlights.
  const time={value:0}
  const lens=new T.ShaderMaterial({uniforms:{time},
    vertexShader:'varying vec2 p; void main(){p=position.xy/.52;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform float time;
      void main(){
        float r=length(p),a=atan(p.y,p.x);
        vec3 blue=vec3(.115,.34,1.),mint=vec3(.08,.92,1.);
        vec3 c=vec3(.016,.026,.071);
        c+=mix(blue,mint,.5+.5*sin(2.*a+time))*(.61+.37*sin(a*3.+time))*
          (exp(-abs(r-.81)*13.)+.8*exp(-abs(r-.54)*18.));
        c+=vec3(.43,.13,.9)*exp(-abs(r-.72)*10.)*max(0.,cos(2.*a-time*.5));
        c+=.18*blue*pow(.5+.5*sin(68.*r),5.);
        c+=vec3(.8,.92,1.)*(1.-smoothstep(.09,.15,length(p-vec2(-.32+.1*sin(time),.4))));
        c+=mint*.7*exp(-length(p-vec2(.29,-.19))*9.);
        gl_FragColor=vec4(c,1.);
      }`})
  mesh(barrel,new T.SphereGeometry(.52,64,32),lens,0,0,.367).scale.z=.24
  return {root,update(t,travel=0){
    time.value=t
    barrel.position.z=.431+.033*sin(t*1.8)+.28*travel
    barrel.rotation.z=.32*sin(t)+travel*1.6
    light.color.set(sin(t*4)>.6?0xffffff:0x36fba8)
  }}
}
