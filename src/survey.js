import * as T from 'three'
import {mesh,group,orange,white,disk} from './studio.js'
import {board} from './processor.js'
import {batch} from './parts.js'

const {sin,cos,PI,exp}=Math
export function controller(){
  const chip=new T.Group()
  board(chip)
  batch(chip)
  // Outward traces follow the lead pitch of the microcontroller.
  const points=[],pathLength=[]
  for(let i=0;i<4;i++)for(let pin=-8;pin<=8;pin+=2){
    let start=pin*.103,leg=1.56+.11*((pin+10)%3)
    for(const [x,y,d] of [[start,1.43,0],[start,leg,1],[start,leg,1],[start*1.63,leg+.52,2],[start*1.63,leg+.52,2],[start*1.63,3.2-.7*Math.abs(start),4]]){
      const a=i*PI*.5
      points.push(cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,-.154)
      pathLength.push(d+pin)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('phase',new T.Float32BufferAttribute(pathLength,1))
  const time={value:0}
  const material=new T.ShaderMaterial({transparent:true,uniforms:{time},
    vertexShader:'attribute float phase; varying float p;void main(){p=phase;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float time; varying float p;void main(){float k=pow(max(cos(p-time*3.),0.),6.);gl_FragColor=vec4(.99,.21,.012,.18+.82*k);}'})
  chip.add(new T.LineSegments(geo,material))
  return {chip,update(t){time.value=t}}
}
const elevation=(x,z)=>{
  const ridge=(u,v,w)=>exp(-(u*u+v*v)*w)
  return .22*sin(x*4+z*3)+.12*cos(4*z-x)+.043*sin(x*13+z*6)+.029*cos(z*21+x*9)
    +.77*ridge(x+.9,z+.55,2.32)+.69*ridge(x-.7,z-.3,3.4)+.42*ridge(x-.16,z+.97,3.3)
}
export function survey(){
  const land=new T.Group(),size=3.48,n=136
  const geo=new T.PlaneGeometry(size,size,n,n)
  geo.rotateX(-PI/2)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,Math.max(-.24,elevation(pos.getX(i),pos.getZ(i))))
  geo.computeVertexNormals()
  const time={value:0}
  const surface=new T.ShaderMaterial({uniforms:{time},side:T.DoubleSide,
    vertexShader:`varying vec3 loc,N;
    void main(){N=normal;loc=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float time;varying vec3 loc,N;
    void main(){
      float h=loc.y;
      vec3 col=mix(vec3(.04,.38,.58),vec3(.18,.72,.69),smoothstep(-.25,-.075,h));
      col=mix(col,vec3(.47,.73,.33),smoothstep(-.08,.22,h));
      col=mix(col,vec3(1.,.92,.56),smoothstep(.18,.82,h));
      col*=.76+.36*dot(normalize(N),normalize(vec3(-.6,.85,.3)));
      float k=h*15.;
      float line=abs(fract(k)-.5)/max(.001,fwidth(k));
      col+=.235*(1.-smoothstep(.12,1.1,line));
      float wave=length(loc.xz)-mod(.69*time,2.6);
      col+=vec3(.68,.39,.16)*exp(-abs(wave)*35.);
      gl_FragColor=vec4(col,1.);
    }`})
  mesh(land,geo,surface)
  // Skirt the height mesh with vertical contours.
  const edges=[]
  for(let j=0;j<=n;j++)edges.push(j)
  for(let i=1;i<=n;i++)edges.push(i*(n+1)+n)
  for(let j=n-1;j>=0;j--)edges.push(n*(n+1)+j)
  for(let i=n-1;i>=0;i--)edges.push(i*(n+1))
  const skirt=[],idx=[]
  for(const [i,j] of edges.entries()){
    const x=pos.getX(j),z=pos.getZ(j)
    skirt.push(x,pos.getY(j),z,x,-.39,z)
    if(i>0)idx.push(i*2-2,i*2,i*2-1,i*2,i*2+1,i*2-1)
  }
  const walls=new T.BufferGeometry()
  walls.setAttribute('position',new T.Float32BufferAttribute(skirt,3))
  walls.setIndex(idx);walls.computeVertexNormals()
  mesh(land,walls,surface)
  const platform=mesh(land,new T.BoxGeometry(3.51,.078,3.51),white,0,-.424,0)
  const beacons=[]
  for(const [x,z] of [[-.85,-.72],[.57,.28],[-.37,.84]]){
    const marker=group(land,x,Math.max(-.24,elevation(x,z)),z)
    disk(marker,orange,0,.18,0,.014,.36)
    mesh(marker,new T.SphereGeometry(.071,16,12),orange,0,.372,0)
    const hoop=mesh(marker,new T.TorusGeometry(.092,.008,6,44),new T.MeshBasicMaterial({color:0xff5a0d,transparent:true}),0,.372,0)
    hoop.rotation.x=PI/2
    beacons.push(hoop)
  }
  return {land,update(t,spread){
    platform.position.y=-.424-spread*.68
    time.value=t
    beacons.forEach((ring,i)=>{
      const a=(i*.3+t*.655)%1
      ring.scale.setScalar(1+3*a);ring.material.opacity=1-a
    })
  }}
}
