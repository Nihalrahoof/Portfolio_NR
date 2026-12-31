import * as T from 'three'
export { paint,white,black,steel,rim,orange,rubber,group,mesh,shell,disk }
const pi = Math.PI
const {sin, cos, abs, pow, sign} = Math
// Soft studio reflections, molded polymer and brushed metal. All shading
// is analytic, with opposed softboxes and a narrow reflected studio horizon.
function paint(color, gloss=.25, part=0){
  return new T.ShaderMaterial({
    uniforms:{base:{value:new T.Color(color).convertLinearToSRGB()},gloss:{value:gloss},kind:{value:part}},
    vertexShader:`
      varying vec3 n,v,p;
      void main(){
        p=position;
        vec4 pos=modelViewMatrix*vec4(position,1.);
        v=-pos.xyz;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 n,v,p;
      uniform vec3 base;
      uniform float gloss;

      uniform int kind;
      float sat(float a){return clamp(a,0.,1.);}
      float panel(vec2 q,vec2 size,float blur){
        vec2 d=abs(q)-size;
        return 1.-smoothstep(-blur,blur,max(d.x,d.y));
      }
      float capsule(vec2 q,float h,float r){q.y-=clamp(q.y,-h,h);return length(q)-r;}
      void main(){
        vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
        float fres=pow(1.-sat(dot(N,V)),3.);
        float key=dot(N,normalize(vec3(-.58,.84,.51)));
        float diffuse=.51+.48*smoothstep(-.92,.89,key)+.014*N.y;
        float rim=smoothstep(.35,1.,dot(N,normalize(vec3(.92,.23,-.75))));
        float top=panel(R.xy-vec2(-.32,.81),vec2(.62,.105),.11)*smoothstep(-.45,.2,R.z);
        float soft=pow(sat(dot(R,normalize(vec3(-.67,.73,.54)))),10.);
        float strip=panel(R.xy-vec2(.91,.28),vec2(.08,.52),.07)*smoothstep(-.25,.4,R.z);
        float fill=pow(sat(dot(R,normalize(vec3(.45,-.7,-.7)))),6.);
        vec3 col=base*diffuse+vec3(.033,.045,.065)*(1.-sat(key+.25));
        col+=.19*rim+.125*fres+.11*fill;
        float horizon=exp(-abs(R.y+.29)*22.);
        float edge=pow(1.-sat(dot(N,V)),5.);
        float metallic=smoothstep(.62,1.18,gloss);
        col*=1.-.17*metallic*smoothstep(-.1,.025,-R.y);
        col+=gloss*(.28*soft+.24*top+.22*strip+.11*horizon)+.03*soft;
        col+=metallic*(vec3(.09,.13,.19)*pow(sat(R.y),3.)+.29*edge);
        col+=vec3(.1,.16,.3)*fres*.33;
        if(kind==4)col=base;
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(53.7,31.43)))*43758.545);
        col-=.74*max(vec3(0.),col-.952);
        gl_FragColor=vec4(col+.014*(grain-.5),1.);
      }`
  })
}
const white=paint(0xf6f5f0),black=paint(0x191a1e,.36),
      steel=paint(0x50525a,1.2),rim=paint(0xadaeb2,.8),
      orange=paint(0xff5704,.56),rubber=paint(0x090a0d,.1)
function add(parent, obj,x=0,y=0,z=0){
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
const group=(parent,...pos)=>add(parent,new T.Group(),...pos)
const mesh=(parent,geo,mat,...pos)=>add(parent,new T.Mesh(geo,mat),...pos)
const spow=(x,e)=>sign(x)*pow(abs(x),e)
// Superellipsoids give the crown and glass continuous curvature. Different
// exponents along depth keep the screen rounded right up to its gasket.
function shell(parent,mat,x,y,z,w,h,d,e=.68,f=e,detail=32,taper=0){
  const pos=[], normals=[],idx=[]
  for(let i=0;i<=detail;i++){
    const u=(i/detail-.5)*(pi-.00001)
    for(let j=0;j<=detail*2;j++){
      const v=j/detail*pi
      const X=spow(cos(u),f)*spow(cos(v),e),Y=spow(cos(u),f)*spow(sin(v),e),Z=spow(sin(u),f)
      pos.push(w*X*(1+taper*Y),h*Y,d*Z*(1+taper*Y))
      const nx=spow(cos(u),2-f)*spow(cos(v),2-e),ny=spow(cos(u),2-f)*spow(sin(v),2-e),nz=spow(sin(u),2-f)
      normals.push(nx/w,(ny-taper*(X*nx+Z*nz))/h,nz/d)
      let a=i*(detail*2+1)+j,b=a+detail*2+1
      if(i<detail&&j<detail*2)idx.push(a,a+1,b,b,a+1,b+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.normalizeNormals()
  return mesh(parent,geo,mat,x,y,z)
}
function disk(parent,mat,x,y,z,r,h,axis='y',bevel=.012){
  const b=Math.min(bevel,h*.48,r*.48)
  const path=[new T.Vector2(0,-h/2)]
  for(const side of [-1,1])for(let i=0;i<=5;i++){
    const a=pi/2*(i/5+(side<0?-1:0))
    path.push(new T.Vector2(r-b+b*cos(a),side*(h/2-b)+b*sin(a)))
  }
  path.push(new T.Vector2(0,h/2))
  const obj=mesh(parent,new T.LatheGeometry(path,r<.065?12:36),mat,x,y,z)
  if(axis==='x')obj.rotation.z=pi/2
  if(axis==='z')obj.rotation.x=pi/2
  return obj
}

