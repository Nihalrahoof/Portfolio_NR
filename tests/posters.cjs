const {chromium}=require('playwright')
const esbuild=require('esbuild')
;(async()=>{
 const {outputFiles}=await esbuild.build({entryPoints:['src/posters.js'],bundle:true,write:false})
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage()
 p.on('pageerror',console.error)
 await p.addScriptTag({content:outputFiles[0].text})
 for(const name of ['pulse','geo','board','battery','charger']){
 const result=await p.evaluate(n=>window[n+'Poster'],name)
 require('fs').writeFileSync('assets/images/'+name+'.webp',Buffer.from(result.split(',')[1],'base64'))
 }
 const fs=require('fs')
 const projects=JSON.parse(fs.readFileSync('assets/js/projects-data.js','utf8').replace(/^const PROJECTS = /,'').trim())
 for(const {id} of projects){
   if(['pulse','neural','ground','lbtms'].includes(id))continue
   const src=await p.evaluate(id=>window.renderMiniature(id),id)
   fs.writeFileSync('assets/images/'+id+'.webp',Buffer.from(src.split(',')[1],'base64'))
 }
 }finally{await b.close()}
})()
