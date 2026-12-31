import * as T from 'three'
import {systems,views,charger} from './systems.js'
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
function render(name,model,w,h,x,y,p=0){
  const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,100)
  camera.position.z=21
  const scene=new T.Scene()
  scene.add(model.root)
  model.root.rotation.set(x,y,0)
  if(name==='battery')model.root.position.y=-.32
  model.update(1.4,p)
  renderer.setSize(w*180,h*180)
  renderer.render(scene,camera)
  window[name+'Poster']=renderer.domElement.toDataURL('image/webp',.94)
}
const names=['pulse','board','geo','battery']
systems.forEach((build,i)=>render(names[i],build(),...views[i],[.89,.71,.79,.94][i]))
render('charger',charger(),5.8,4.45,.46,-.64)
import {miniature} from './collection.js'
window.renderMiniature=id=>{
  const {model,view}=miniature(id)
  render(id,model,...view,.65)
  return window[id+'Poster']
}
