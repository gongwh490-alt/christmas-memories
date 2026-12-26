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
    const a=rand()*TAU, v=rand()*2-1, u=sqrt(1-v*v),r=3.015*pow(rand(),rand()<.44?.065:.36)*(phase<.048&&kind!==5?1.31:1)
    batch.target.push(r*u*sin(a),r*v,r*u*cos(a))
    batch.p.push(...xyz)
    batch.c.push(...color)
    batch.meta.push(size,kind,shine,phase)
  }
  const tint=(c,v)=>[c[0]*v,c[1]*v,c[2]*v]
  const greens=[[.055,.56,.30],[.052,.71,.45],[.18,.65,.24],[.49,.81,.32],[.039,.47,.29],[.095,.64,.33],[.52,.74,.31]]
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
          if(rand()<.088)emit(lights,end,pick(greens),between(.034,.108),1,between(.46,.96))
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
  for(let i=0;i<5700;i++){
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
      const col=kind<.55?[.97,.036,.068]:kind<.68?[.03,.67,.44]:[1,.61,.12]
      emit(bulbs,rect(radius(f)*1.07,a,pos[1]),col,scale*between(.119,.234),5,1)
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

  // The extra particles live on the surface of the globe, in 3D spiral bands.
  const orbits=sea()
  for(let i=0;i<(mobile?4200:7400);i++){
    const f=rand(),theta=f*TAU*2.42+TAU/3*(i%3),phi=PI*(f-.5)
    const a=theta+between(-.18,.18)*(i%4===0?.125:1)
    const rad=between(2.968,3.049), y=rad*sin(phi)
    orbits.p.push(0,0,0)
    orbits.target.push(...rect(rad*cos(phi),a,y))
    const color=i%9<2?[.21,.97,.69]:i%9<4?[1,.22,.18]:pick(fire)
    orbits.c.push(...color)
    orbits.meta.push(between(.018,.078),7,between(.4,1),rand())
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
      float delay=uGrow-level-.043*id;
      float front=smoothstep(-.063,.113,delay);
      float appear=smoothstep(-.109,.046,delay);
      float scatter=smoothstep(0.,1.,clamp((uOpen-.14*id)*1.17,0.,1.));
      float wave=sin(scatter*3.14159);
      float flick=sin(id*307.05+uTime*(1.45+id*2.51));
      float arrive=1.-front;
      float mist=0.;
      if(kind<.5){
        p.y-=arrive*.39;
        p.xz*=1.+arrive*arrive*.58;
      }else if(kind!=5.&&kind!=7.&&arrive>.0){
        // Points drift in from different depths and curl tangentially into their branches.
        float seed=fract(id*734.754);
        float lengthIn=.14+.47*seed;
        float run=smoothstep(-lengthIn,.115,delay);
        float away=1.-run;
        mist=smoothstep(-lengthIn-.082,-lengthIn+.084,delay)*(1.-front);
        float r=(.68+seed*6.08)*away*away;
        float angle=id*410.63+run*5.25+uTime*.88;
        p+=vec3(sin(angle)*r,away*(4.9*cos(id*217.)-.83),cos(angle)*r);
        appear=max(appear,mist);
      }else if(kind==5.)appear=front;
      if(kind==6.)p.y+=flick*.081;
      float spiral=arrive*(.57+id*.71)+wave*(.66+id*.95);
      vec3 target=aTarget;
      if(kind==7.){
        spiral+=.16*sin(target.y*1.6+uTime*.82)+uTime*.144;
        appear=smoothstep(.39,.9,scatter);
      }
      mat2 turn=mat2(cos(spiral),sin(spiral),-sin(spiral),cos(spiral));
      p=mix(p,target*(1.+(kind==7.?.009:.026)*flick),scatter);
      p.xz=turn*p.xz*(1.+.42*wave);
      p.y+=wave*(id-.5)*2.32;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float surface=mv.z+20.;
      float face=mix(smoothstep(-.48,.52,surface),.42+.56*smoothstep(-2.7,2.2,surface),scatter);
      float lum=(.85+.15*flick);
      float strength=aStyle.z;
      float size=aStyle.x;
      vec3 tint=aTint;
      float change=step(.5,kind);
      float visibility=mix(.47+.53*face,.035+.965*face,change);
      float burn=pow(max(0.,flick),7.);
      if(kind<.5){
        strength*=1.-smoothstep(.03,.45,scatter);
      }else{
        float flare=step(.85,id)*burn;
        if(kind!=5.&&kind!=7.){
           vec3 sunset=mix(vec3(1.,.34,.046),vec3(1.,.92,.68),id);
           if(id<.14)sunset=vec3(.09,.84,.66);
           tint=mix(tint,sunset,scatter*.97);
           tint=mix(tint,mix(vec3(1.,.39,.09),vec3(1.,.99,.81),id),mist);
           strength*=1.+mist*.73;
           size*=1.+mist*.61;
        }
        strength*=(.71+burn*.93+.21*flick+wave*.73);
        if(kind==2.)strength*=.69;
        if(kind==7.){
          float bead=.5+.5*sin(12.*aTarget.y+uTime*2.28);
          strength*=.46+1.26*pow(bead,6.);
        }
        if(kind==4.)strength*=.61;
        if(kind!=5.){
          size*=mix(kind==2.?1.:(kind==4.?.98:.95),kind==4.?.95:(.52+pow(id,7.)*1.63),scatter);
          strength*=mix(kind==2.?.95:.84,.18+.51*id,scatter);
        }else size*=1.+scatter*.21;
        size*=1.+flare*.39;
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
  const tracery=add(orbits,true)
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
    tracery.visible=s.open>.3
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
        let q=s.unit*20/(20-z*ct-v(1)*st),r=Math.max(.6,a.meta[j]*q*(k===0?.89:kind===5?.5:.29))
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
