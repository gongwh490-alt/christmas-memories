// This scene uses a unit of one metre, y up, the camera 20 metres away.
// Needle tips, lights and the gallery share the same rotation and perspective.
function createFir(canvas) {
  const {sin,cos,PI,pow,sqrt}=Math, TAU=2*PI
  let seed=245512
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const between=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
  const rect=(r,t,y)=>[r*sin(t),y,r*cos(t)]
  const mobile=matchMedia('(pointer:coarse)').matches
  const sea=()=>({p:[],c:[],meta:[],target:[]})
  const blades=sea(), leaves=sea(), lights=sea(), bulbs=sea()
  function emit(batch,xyz,color,size,kind,shine,phase=rand()){
    const a=rand()*TAU, v=rand()*2-1, u=sqrt(1-v*v),r=3.01*pow(rand(),.35)*(phase<.074&&kind!==5?1.46:1)
    batch.target.push(r*u*sin(a),r*v,r*u*cos(a))
    batch.p.push(...xyz)
    batch.c.push(...color)
    batch.meta.push(size,kind,shine,phase)
  }
  const tint=(c,v)=>[c[0]*v,c[1]*v,c[2]*v]
  const greens=[[.14,.77,.37],[.13,.94,.59],[.34,.92,.32],[.62,1,.44],[.05,.62,.37],[.18,.9,.45],[.65,.97,.39]]
  const fire=[[1,.57,.16],[1,.87,.46],[1,.98,.79],[1,.7,.22],[1,.87,.44]]
  const radius=f=>.084+2.30*pow(f,.91)
  const elev=f=>3.13-f*6.02

  // Whorls of main branches, secondary shoots, and individual fine needles.
  const tiers=19
  for(let k=0;k<tiers;k++){
    const f=(k+.76)/tiers, max=radius(f), h=elev(f), branches=Math.round(7+f*18)
    for(let b=0;b<branches;b++){
      let angle=b*TAU/branches+k*2.4+rand()*.18, len=max*between(.84,1.08)
      const off=between(-.08,.12), tw=between(-.23,.23), dy=between(.24,.6)*(.52+f*.72)
      const lift=between(.06,.29), light=between(.5,1.18)
      const branch=(d,side,soar)=>{
        const r=(.16+.84*d)*len, a=angle+d*tw
        return [r*sin(a)+side*cos(a), h+off+dy*(1-d)-.15*sin(d*PI)+lift*pow(d,5)+soar,r*cos(a)-side*sin(a)]
      }
      const count=Math.round((mobile?7:10)+len*(mobile?5.7:7.8))
      for(let l=0;l<count;l++){
        const d=.1+.9*(l/count),side=l%2?1:-1
        const span=between(.11,.29)*(.4+.6*sqrt(f))*(1-.42*d)
        const height=between(.01,.27)*(.55+.45*f)
        const shoot=between(.10,.27), tone=pick(greens)
        const n=mobile?8:12
        for(let i=0;i<n;i++){
          let u=rand(),w=span*u*side, s=d+u*shoot/(len+.4)
          const start=branch(s,w,height*u-.04*sin(u*PI))
          const a=angle+side*.72+between(-1.1,1.1), r=between(.036,.132)*(1-u*.18)
          const end=[start[0]+r*sin(a),start[1]+between(-.057,.136)+.03*(1-f),start[2]+r*cos(a)]
          let value=(.32+.62*d+.17*u)*light*between(.45,1.16)
          let c=tint(tone,value),p=rand()
          if(i%2===0){
            emit(blades,start,tint(c,.48),1,-1,1,p)
            emit(blades,end,c,1,-1,1,p)
          }
          emit(leaves,end,c,between(.017,.053),0,between(.55,1),p)
          if(rand()<.12)emit(lights,end,pick(greens),between(.034,.108),1,between(.46,.96))
          if(rand()<.018)emit(lights,end,pick(fire),between(.038,.122),1,between(.7,1.3))
        }
      }
    }
  }
  // A darker interior occludes the back, preserving the silhouette through turns.
  for(let i=0;i<(mobile?8000:13000);i++){
    const f=pow(rand(),.61)
    emit(leaves,rect(radius(f)*between(.15,.87),rand()*TAU,elev(f)),tint(pick(greens),between(.23,.59)),between(.043,.104),0,.85)
  }
  // The garland is a helix of bright beads plus two loosely braided filaments.
  for(let i=0;i<6900;i++){
    const t=pow(rand(),.8),a=-t*TAU*4.18+1.7, band=i%5
    const haze=band<2?pow(rand(),2)*.18:.02, wave=band===2?.038:band===3?-.038:0
    let r=radius(t)*1.066+.09+between(-haze,haze)+wave*cos(95*t)
    const point=rect(r,a,elev(t)+wave*sin(95*t)+between(-haze,haze)+.07*sin(2*a+.3))
    const col=pick(fire)
    emit(lights,point,col,between(.021,.086)*(band<2?.82:1),2,between(.6,1.26))
    if(i%25===0)emit(lights,point,[1,.59,.12],between(.27,.57),4,.35)
    if(i%55===0)emit(lights,point,[1,.91,.55],between(.22,.49),3,1.42)
  }
  // Gold filigree, glass berries, and warm bulbs at the branch tips.
  for(let i=0;i<990;i++){
    const f=pow(rand(),.71), a=rand()*TAU, r=radius(f)*between(.8,1.12)
    const pos=rect(r,a,elev(f)+between(-.06,.2)), scale=between(.52,1.38)*(.65+.35*f)
    const gold=pick(fire),kind=rand()
    if(i<168){
      const col=kind<.42?[.94,.044,.068]:kind<.54?[.02,.77,.52]:[1,.68,.12]
      emit(bulbs,rect(radius(f)*1.07,a,pos[1]),col,scale*between(.105,.211),5,1)
    }else{
      let col=kind<.08?[1,.14,.08]:gold
      emit(lights,pos,col,scale*.163,1,1.2)
      emit(lights,pos,col,scale*.505,4,.48)
      if(i%6===0)emit(lights,pos,gold,scale*.49,3,1.4)
    }
  }
  for(let i=0;i<1000;i++){
    let f=rand(), a=rand()*TAU
    emit(lights,rect(radius(f)+.12+pow(rand(),2)*.54,a,elev(f)+between(-.18,.35)),rand()<.5?pick(fire):pick(greens),between(.013,.079),6,between(.56,1))
  }

  let renderer
  try{
    const context=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'})
    if(context)renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:false,premultipliedAlpha:true})
  }catch(err){console.warn('Canvas mode',err)}
  if(!renderer)return canvasFir(canvas,[leaves,lights,bulbs])
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(30,1,.1,90)
  camera.position.z=20
  const group=new THREE.Group()
  scene.add(group)
  const uni={uTime:{value:0},uPx:{value:100},uOpen:{value:0},uGrow:{value:0},uEase:{value:0}}
  const vertexShader=`
    attribute vec4 aStyle;
    attribute vec3 aTint, aTarget;
    varying vec3 vTint;
    varying vec4 vInfo;
    uniform float uTime, uPx, uOpen, uGrow, uEase;
    void main(){
      float kind=aStyle.y, id=aStyle.w;
      vec3 p=position;
      float level=clamp((position.y+3.06)/6.36,0.,1.);
      float appear=smoothstep(-.085,.08,uGrow-level-.045*id);
      float front=smoothstep(-.03,.13,uGrow-level);
      p.y-=(1.-front)*.28;
      float scatter=smoothstep(0.,1.,clamp((uOpen-.14*id)*1.17,0.,1.));
      float wave=sin(scatter*3.14159);
      float spiral=(1.-front)*.66+wave*(.48+id*.83);
      mat2 turn=mat2(cos(spiral),sin(spiral),-sin(spiral),cos(spiral));
      float flick=sin(id*307.05+uTime*(1.45+id*2.51));
      p.xz*=.82+.18*front;
      if(kind==6.)p.y+=flick*.069;
      p=mix(p,aTarget*(1.+.032*flick),scatter);
      p.xz=turn*p.xz*(1.+.36*wave);
      p.y+=wave*(id-.5)*1.92;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float surface=mv.z+20.;
      float face=mix(smoothstep(-.48,.52,surface),.42+.56*smoothstep(-2.7,2.2,surface),scatter);
      float lum=(.85+.15*flick);
      float strength=aStyle.z;
      float size=aStyle.x;
      vec3 tint=aTint;
      float change=step(.5,kind);
      float visibility=mix(.42+.58*face,.04+.96*face,change);
      float burn=pow(max(0.,flick),7.);
      if(kind<.5){
        strength*=1.-smoothstep(.03,.45,scatter);
      }else{
        float flare=step(.85,id)*burn;
        tint=mix(tint,mix(vec3(1.,.46,.09),vec3(1.,.93,.72),id),scatter*(kind==5.?0.:.92));
        strength*=(.71+burn*.93+.21*flick+wave*.73);
        if(kind==2.)strength*=.8;
        if(kind==4.)strength*=.61;
        if(kind!=5.){
          size*=mix(kind==2.?1.:(kind==4.?.98:.95),kind==4.?.95:(.56+pow(id,7.)*1.88),scatter);
          strength*=mix(kind==2.?.95:.84,.23+.54*id,scatter);
        }else size*=1.+scatter*.56;
        size*=1.+flare*.45;
      }
      vTint=tint;
      vInfo=vec4(kind,appear*visibility*strength,lum,face);
      float pix=size*uPx*20./-mv.z;
      gl_PointSize=max(1.,pix);
      if(vInfo.y<.006)gl_Position=vec4(3.,3.,3.,1.);
    }`
  const fragmentShader=`
    varying vec3 vTint;
    varying vec4 vInfo;
    void main(){
      float kind=vInfo.x, brightness=vInfo.y;
      if(kind<-.5){gl_FragColor=vec4(vTint,brightness*.79);return;}
      vec2 q=gl_PointCoord*2.-1.;
      float d=dot(q,q);
      if(d>1.)discard;
      vec3 col=vTint;
      float alpha=1.;
      if(kind<.5)alpha=1.-smoothstep(.19,1.,d);
      else if(kind==4.)alpha=pow(1.-sqrt(d),3.2);
      else if(kind==3.){
        vec2 p=abs(q);
        alpha=pow(1.-sqrt(d),2.)*(.14+1.34*exp(-min(p.x,p.y)*32.))+exp(-35.*d);
        col+=.56*exp(-20.*d);
      }else if(kind==5.){
        vec3 n=vec3(q.x,-q.y,sqrt(1.-d));
        float shade=.32+max(0.,dot(n,normalize(vec3(-.42,.72,.5))))*.76;
        float spec=pow(max(0.,dot(n,normalize(vec3(-.38,.48,.8)))),37.);
        col=col*shade+vec3(1.,.91,.68)*(spec+pow(d,5.)*.6)+col*.34*pow(max(0.,-n.y),4.);
        alpha=1.-smoothstep(.82,1.,d);
      }else{
        alpha=exp(-5.5*d)*.62+1.-smoothstep(.022,.145,d);
        col+=vec3(.42,.33,.20)*(1.-smoothstep(0.,.16,d));
      }
      gl_FragColor=vec4(col,min(1.,alpha*brightness));
    }`
  function add(data,additive=false,lines=false){
    const geo=new THREE.BufferGeometry()
    for(let [name,arr,stride] of [['position',data.p,3],['aStyle',data.meta,4],['aTint',data.c,3],['aTarget',data.target,3]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,stride))
    const mat=new THREE.ShaderMaterial({uniforms:uni,vertexShader,fragmentShader,transparent:true,depthWrite:false,depthTest:false,
      blending:additive?THREE.AdditiveBlending:THREE.NormalBlending})
    const cloud=lines?new THREE.LineSegments(geo,mat):new THREE.Points(geo,mat)
    cloud.frustumCulled=false
    cloud.renderOrder=group.children.length+1
    group.add(cloud)
    return cloud
  }
  const green=add(leaves), needles=add(blades,false,true)
  add(bulbs)
  add(lights,true)
  renderer.setClearColor(0,0)
  let prev={}
  return {renderer,draw(s){
    if(s.w!==prev.w||s.h!==prev.h||s.dpr!==prev.dpr){
      renderer.setPixelRatio(s.dpr)
      renderer.setSize(s.w,s.h,false)
      prev={w:s.w,h:s.h,dpr:s.dpr}
    }
    camera.fov=360/PI*Math.atan(s.h/(40*s.unit))
    camera.setViewOffset(s.w,s.h,s.w*.5-s.cx,s.h*.5-s.cy,s.w,s.h)
    group.rotation.set(s.tilt,s.yaw,0,'XYZ')
    uni.uTime.value=s.time
    uni.uPx.value=s.dpr*s.unit
    uni.uOpen.value=s.open
    uni.uGrow.value=s.grow
    green.visible=needles.visible=s.open<.61
    renderer.render(scene,camera)
  }}
}

// Same point data, projected in software for older browsers without WebGL 2.
function canvasFir(canvas,layers){
  const ctx=canvas.getContext('2d')
  const sprites=layers.map((a,k)=>Array.from({length:a.p.length/3},(_,i)=>{
    let c=a.c.slice(i*3,i*3+3).map(v=>Math.min(255,v*255)|0)
    return 'rgb('+c.join(',')+')'
  }))
  return {draw(s){
    if(!ctx)return
    if(canvas.width!==Math.round(s.w*s.dpr)||canvas.height!==Math.round(s.h*s.dpr)){
      canvas.width=s.w*s.dpr;canvas.height=s.h*s.dpr;ctx.setTransform(s.dpr,0,0,s.dpr,0,0)
    }
    ctx.clearRect(0,0,s.w,s.h)
    const ca=Math.cos(s.yaw),sa=Math.sin(s.yaw),ct=Math.cos(s.tilt),st=Math.sin(s.tilt), m=s.ease
    layers.forEach((a,k)=>{
      if(!k&&m>.57)return
      for(let i=0;i<a.p.length/3;i+=k===0?3:k===1?2:1){
        const p=i*3,j=i*4,kind=a.meta[j+1]
        if(kind===4||(a.p[p+1]+3.06)/6.36>s.grow)continue
        const v=(t)=>a.p[p+t]*(1-m)+a.target[p+t]*m
        const x=v(0)*ca+v(2)*sa,z=v(2)*ca-v(0)*sa
        if(z<-.12&&m<.1)continue
        let q=s.unit*20/(20-z),r=Math.max(.6,a.meta[j]*q*(k===0?.89:kind===5?.5:.29))
        if(k===1)r*=.8+.34*Math.sin(s.time*2+i)+m*.55
        ctx.globalAlpha=k?.95:.91*(1-m)
        ctx.fillStyle=k&&m>.5&&i%5?'#ffe5a3':sprites[k][i]
        let X=s.cx+x*q,Y=s.cy-(v(1)*ct-z*st)*q
        if(k===0)ctx.fillRect(X-r,Y-r,r*2,r*2)
        else{ctx.beginPath();ctx.arc(X,Y,r,0,Math.PI*2);ctx.fill()}
      }
    })
  }}
}
