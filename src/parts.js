import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,white,black,orange,rubber,steel,rim,group,mesh,disk} from './studio.js'

const {sin,cos,PI}=Math
export const box=(p,m,x,y,z,w,h,d,r=.025)=>mesh(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
export function decal(p,w,h,x,y,z,rot,draw){
  const c=document.createElement('canvas')
  c.width=1024;c.height=Math.round(1024*h/w)
  const g=c.getContext('2d')
  g.scale(c.width/1000,c.height/(1000*h/w))
  draw(g)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const obj=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
  obj.rotation.set(...rot)
}
export function wire(parent,material,r,points){
  mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),18,r,7),material)
}
// Bake stationary parts once. Keep every moving hinge, gimbal and propeller independent.
export function batch(root){
  const bins=new Map()
  root.updateWorldMatrix(true,true)
  const inv=root.matrixWorld.clone().invert()
  root.traverse(child=>{
    if(!child.isMesh||child.material.transparent)return
    if(!bins.has(child.material))bins.set(child.material,[])
    bins.get(child.material).push(child)
  })
  for(const [mat,items] of bins){
    if(items.length<2)continue
    const geometries=items.map(item=>{
      const geo=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone()
      geo.deleteAttribute('uv')
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,item.matrixWorld))
      item.removeFromParent()
      return geo
    })
    mesh(root,mergeGeometries(geometries),mat)
  }
}
