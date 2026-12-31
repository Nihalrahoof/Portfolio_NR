const {chromium}=require('playwright')
const esbuild=require('esbuild')
const fs=require('node:fs')
;(async()=>{
 const {outputFiles}=await esbuild.build({stdin:{resolveDir:process.cwd(),contents:`
   import * as T from 'three'
   import {consoleModel} from './src/console.js'
   import {buggy} from './src/drive.js'
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
   for(const [name,build,w,h] of [['console',consoleModel,7.25,5.55],['vehicle',buggy,6,4.6]]){
     const model=build()
     const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,100)
     camera.position.z=21
     const scene=new T.Scene()
     const o=model.root
     scene.add(o)
     if(name==='console'){
       o.rotation.set(-.445,-.315,-.405,'ZXY')
       o.position.x=-.65
       model.update(.35,0,1)
     }else{
       o.rotation.set(.44,-.69,0)
       model.update(.6)
     }
     renderer.setSize(w*208,h*208)
     renderer.render(scene,camera)
     window[name+'Poster']=renderer.domElement.toDataURL('image/webp',.95)
   }
 `},bundle:true,write:false})
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
   const p=await browser.newPage()
   p.on('pageerror',console.error)
   await p.addScriptTag({content:outputFiles[0].text})
   for(const name of ['console','vehicle']){
     const result=await p.evaluate(n=>window[n+'Poster'],name)
     fs.writeFileSync('assets/images/'+name+'.webp',Buffer.from(result.split(',')[1],'base64'))
   }
 }finally{await browser.close()}
})()
