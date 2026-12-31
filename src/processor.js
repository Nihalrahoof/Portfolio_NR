import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {paint,white,black,orange,rubber,steel,rim,group,mesh,shell,disk} from './studio.js'
const {sin,cos,PI}=Math
const box=(parent,mat,x,y,z,w,h,d,r=.015)=>mesh(parent,new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z)
export function board(base){
  const gold=paint(0xffc569,1.1),ceramic=paint(0x373940),metal=paint(0xd2d1cd,1.1)
  box(base,black,0,0,0,1.98,1.98,.138,.045)
  box(base,ceramic,0,0,.078,1.897,1.897,.041)
  box(base,steel,0,0,.101,1.675,1.675,.03)
  box(base,black,0,0,.128,1.648,1.648,.047)
  disk(base,rubber,-.656,.656,.153,.077,.012,'z')
  disk(base,orange,-.656,.656,.16,.062,.009,'z')
  for(let i=0;i<4;i++){
    const side=group(base)
    side.rotation.z=i*PI*.5
    for(let j=-8;j<=8;j++){
      const x=j*.103
      box(side,metal,x,1.105,-.005,.068,.264,.052)
      box(side,rim,x,1.231,-.076,.068,.057,.18)
      box(side,gold,x,1.334,-.157,.07,.219,.052)
    }
  }
  const c=document.createElement('canvas')
  c.width=c.height=512
  const g=c.getContext('2d')
  g.textAlign='center'
  g.fillStyle='#eee'
  g.font='bold italic 112px Arial'
  g.fillText('STM32',256,255)
  g.font='44px monospace'
  g.fillText('F446RE    ARM',256,320)
  for(let i=0;i<45;i++)g.fillRect(92+i*7.2,372,((i*19)%7)+1,48)
  mesh(base,new T.PlaneGeometry(1.48,1.48),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true}),0,0,.163)
}
