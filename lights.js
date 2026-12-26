// Christmas Eve. The same focal length and projection are used by the fir and its light trails.
function festiveLights(s, sky, fx, project, motion) {
 const {PI,sin,cos,pow,min,max,abs,exp,sqrt,floor}=Math, tau=2*PI
 const clamp=t=>min(1,max(0,t)),smooth=(a,b,t)=>{let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
 let seed=1389
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const gold='#ffb647',pearl='#fff0ba',red='#ff4651',mint='#6dffce',rose='#ffad8a',cold='#c6ebff'
 const textures=new Map()
 function texture(color){
   if(textures.has(color))return textures.get(color)
   const c=document.createElement('canvas');c.width=c.height=128
   const g=c.getContext('2d'),paint=g.createRadialGradient(64,64,0,64,64,64)
   ;[[0,'ff'],[.115,'c0'],[.27,'70'],[.48,'33'],[.73,'0c'],[1,'00']].forEach(([p,k])=>paint.addColorStop(p,color+k))
   g.fillStyle=paint;g.fillRect(0,0,128,128);textures.set(color,c);return c
 }
 function glow(ctx,x,y,r,color,k,ry=r){
   if(k<.009||r<.1||ry<=0)return
   ctx.globalAlpha=min(1,k);ctx.drawImage(texture(color),x-r,y-ry,r*2,ry*2)
 }
 function star(ctx,x,y,r,k,c=gold){
   if(k<.04)return
   glow(ctx,x,y,r*1.4,c,.72*k)
   glow(ctx,x,y,1.24*r,pearl,k,.083*r)
   glow(ctx,x,y,.067*r,pearl,k,1.45*r)
   glow(ctx,x,y,.36*r,'#ffffff',k)
 }
 function dot(ctx,x,y,r,c,k){
   if(k<.025)return
   ctx.globalAlpha=min(1,k);ctx.fillStyle=c;ctx.fillRect(x-r*.5,y-r*.5,r,r)
 }
 const flecks=Array.from({length:242},()=>[rand(),rand(),rand(),rand(),rand()])
 const ribbon=Array.from({length:1280},()=>[rand(),rand(),rand(),rand()])
 // x, y, blast time, radius in screen units, palette, shell
 const show=[
  [.22,.34,.56,.298,gold,0],[.775,.295,.79,.29,rose,1],[.49,.295,1.12,.379,gold,2],
  [.102,.49,1.49,.201,red,0],[.901,.455,1.55,.214,mint,0],[.34,.32,2.03,.246,cold,1],
  [.676,.39,2.32,.31,gold,2],[.13,.21,2.65,.166,rose,1],[.876,.22,2.82,.181,gold,0],
  [.49,.152,3.36,.17,red,0],[.075,.38,4.27,.215,gold,2],[.90,.31,4.44,.24,rose,1],
  [.702,.19,4.87,.186,gold,0]
 ]
 let bursts=[]
 function bloom(x,y,size,c=gold,kind=0,when=s.time,launch=false){
   if(motion.matches)return
   const rays=[],density=s.w*s.h<540000?.71:1
   const count=Math.round((kind===2?204:154)*density)
   for(let j=0;j<count;j++){
     const ring=kind===1&&j<count*.48
     let a=ring?tau*j/(count*.48):j*2.399963+rand()*.018
     const z=ring?sin(a)*.63:1-2*(j+.5)/count, radius=ring?1.055:sqrt(1-z*z)*(.84+.19*rand())
     const scale=1/(1-.18*z),k=radius*scale
     const mult=!ring&&rand()<.19?.49:1
     const dx=cos(a)*k*mult,dy=sin(a)*k*mult*(ring?.74:1)
     const hue=mult<1?(kind===2?rose:pearl):rand()<.22?pearl:c
     rays.push({dx:dx*size,dy:dy*size,life:(kind===2?1.76:1.37)*(.85+.45*rand()),a:rand(),color:hue,scale,phase:rand()*31})
   }
   bursts.push({x,y,size,c,kind,when,rays,launch})
   if(bursts.length>19)bursts.shift()
 }
 function score(at){
   bursts=[]
   for(let [x,y,t,r,c,k] of show){
     if(s.portrait){y=.095+y*.97;r*=.98}
     bloom(x*s.w,y*s.h,r*min(s.h,s.w*(s.portrait?1.21:1)),c,k,t+at,true)
   }
 }
 function fireworks(){
  const t=s.time, ctx=sky
  bursts=bursts.filter(b=>t-b.when<2.6)
  ctx.lineCap='round'
  for(const b of bursts){
    const dt=t-b.when
    if(dt<0){
      if(dt<-.55||!b.launch)continue
      for(let i=0;i<32;i++){
        const f=clamp(1+dt/.55-i*.012)
        let y=s.h*1.03+(b.y-s.h*1.03)*(1-(1-f)**1.55),x=b.x+(.5*s.w-b.x)*.18*(1-f)+sin(f*6.28)*s.u*.082
        const g=(1-i/32)*f
        glow(ctx,x,y,b.size*.035+3,i<4?pearl:gold,g*.78)
        if(!i)star(ctx,x,y,s.u*.18,g)
        if(i%2===0)dot(ctx,x+cos(i*6.6)*i*.53,y,i*.065+1,pearl,g)
      }
      continue
    }
    const willow=b.kind===2,fast=willow?2.28:2.64,d=1-exp(-fast*dt)
    const gravity=b.size*(willow?.288:.217),lift=gravity*(dt*dt-.22*dt)
    const flash=exp(-dt*6)
    glow(ctx,b.x,b.y,b.size*(.46+d),b.c,.53*exp(-dt*1.86))
    glow(ctx,b.x,b.y,b.size*.5,pearl,flash)
    glow(ctx,b.x,b.y,b.size*1.34,pearl,flash*.7,b.size*.027)
    const trail=min(dt,willow?.465:.322),steps=willow?8:5
    const ts=[]
    for(let j=1;j<=steps;j++){
      const time=dt-trail*j/steps
      ts.push([1-exp(-fast*time),gravity*(time*time-.22*time)])
    }
    for(let i=0;i<b.rays.length;i++){
      const {dx,dy,life,a,color,scale,phase}=b.rays[i]
      if(dt>life)continue
      const x=b.x+d*dx,y=b.y+d*dy+lift
      let fade=(1-smooth(.28,1,dt/life))*(.48+.49*a)*min(1,.58+dt*5)
      if(fade<.018)continue
      const flick=(.6+.4*sin(dt*18+phase))
      ctx.strokeStyle=color
      ctx.globalAlpha=fade*(willow?.72:.58)
      ctx.lineWidth=(.42+1.21*a)*scale
      ctx.beginPath();ctx.moveTo(x,y)
      for(let j=0;j<steps;j++){
        let [k,fall]=ts[j]
        ctx.lineTo(b.x+dx*k,b.y+dy*k+fall)
        if(j===2&&a<.47)break
      }
      ctx.stroke()
      if(a>.42)glow(ctx,x,y,(4+a*6.5)*scale,color,fade*(.46+flick*.68))
      dot(ctx,x,y,(.89+1.68*a)*scale,pearl,fade*(.62+flick))
      if(a>.82)star(ctx,x,y,scale*(3+6*flick),fade*flick,color)
      for(let j=0;j<steps;j+=2){
        const at=max(0,dt-trail*(j+a)/steps),st=1-exp(-at*fast)
        let px=b.x+dx*st+sin(phase+j)*j*.87,py=b.y+dy*st+gravity*at*(at-.22)+j*j*.16
        dot(ctx,px,py,.78+a*.84,j%4?color:pearl,fade*(.45+.48*sin(phase+j+t*19)))
      }
    }
  }
  ctx.globalAlpha=1
 }
 function backdrop(){
   let {w,h,cx:x,cy:y,unit:u,time:t,ease:m,grow}=s
   sky.clearRect(0,0,w,h);sky.globalCompositeOperation='lighter'
   let base=y+3.19*u,alpha=smooth(-.15,.24,grow)*(1-m)
   if(alpha>.001){
     sky.globalCompositeOperation='source-over'
     glow(sky,x,base,3.29*u,'#0b0601',.97*alpha,.63*u)
     glow(sky,x,base,.99*u,'#030300',alpha,.32*u)
     sky.globalCompositeOperation='lighter'
     glow(sky,x,base-.19*u,4.23*u,'#ff9f27',alpha*(.38+.045*sin(3.15*t)),u*.64)
     glow(sky,x,y,u*3.71,'#fe9b2b',alpha*.15,u*4.32)
   }
   for(let i=0;i<flecks.length;i++){
     const [g,d,l,v,f]=flecks[i]
     if(i<118){
       let X=w*g+13*sin(d*40+t*(.22+l*.37)),Y=h*d+17*sin(v*30+t*.59)
       let pulse=pow(.5+.5*sin(t*(1.72+l)+f*72),4)
       glow(sky,X,Y,1.25+v*v*5.6,pearl,pulse*(.19+.46*l))
       if(l>.87)star(sky,X,Y,v*8.5,pulse*.65)
     }
     if(alpha>.01){
       const a=tau*g+t*(.045+l*.115)
       const r=u*(1.16+d*1.79)
       const X=x+cos(a)*r,Y=base+sin(a)*r*.151-(1-f)*u*.13
       const lum=pow(.5+.5*sin(t*2+42*v),3)*alpha
       glow(sky,X,Y,1+l*3.32,l<.15?rose:pearl,lum*.91)
       if(v>.87)star(sky,X,Y,u*.081,lum)
     }
   }
   fireworks()
   if(m>.01)globe(x,y,t,u,m)
   sky.globalAlpha=1
 }
 // Shallow arcs trace the near and far halves of the orbit separately.
 function orbit(ctx,pass,t,u,m){
   let {cx,cy,portrait}=s
   let stretch=min(1,s.w/(u*8.96))
   for(let n=0;n<3;n++){
     const rx=[4.35,3.65,3.35][n]*stretch
     const rz=[3.1,3.7,3.28][n],tilt=[-.265,.375,-.21][n]+.14*sin(t*.43+n*5)
     const col=[gold,pearl,rose][n],ang=t*(.66+n*.134)+n*4.15+s.yaw*.56
     const base=.39+.28*cos(.5*t+n)
     function pos(a,offset=0){
       let z=sin(a)*rz,x=cos(a)*rx,y=z*[.246,.35,.53][n]+offset,q=u*20/(20-z)
       let tx=x*cos(tilt)-y*sin(tilt),ty=y*cos(tilt)+x*sin(tilt)
       return [cx+q*tx,cy-q*ty,z]
     }
     ctx.beginPath()
     for(let i=0;i<=120;i++){
       const [x,y]=pos(PI*(i/120+(pass?0:1)))
       if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
     }
     ctx.lineWidth=n?.68:1.05;ctx.strokeStyle=col;ctx.globalAlpha=(pass?.48:.24)*m*base;ctx.stroke()
     for(let i=0;i<340;i++){
       let [f,b,c,d]=ribbon[n*340+i]
       let a=f*PI+PI*(pass?0:1)
       const [x,y]=pos(a,(b-.5)*(.04+.26*d*d))
       const h=(.5+.5*sin(t*2+f*83))*(.31+.69*c)
       dot(ctx,x,y,.64+d*1.26,i%6?col:pearl,h*m)
       if(i%17===0)glow(ctx,x,y,4+d*7,col,h*.58*m)
     }
     for(let i=0;i<68;i++){
       const f=i/68,[x,y,z]=pos(ang-f*.91)
       if((z>0)!==pass)continue
       const g=(1-f)**2*m
       glow(ctx,x,y,u*(.093+.12*g),col,g*.74)
       if(i%2===0)glow(ctx,x,y,2+2*g,pearl,g)
       if(i===0)star(ctx,x,y,u*.275,m,col)
     }
   }
 }
 function globe(x,y,t,u,m){
   const r=3.077*u
   sky.globalCompositeOperation='source-over'
   const glass=sky.createRadialGradient(x-.11*r,y-.15*r,r*.02,x,y,r)
   ;[[0,'#251514d5'],[.44,'#170f1be6'],[.78,'#2d121ae3'],[.94,'#803821ba'],[.992,'#ffc46666'],[1,'#ff9e2710']].forEach(([a,c])=>glass.addColorStop(a,c))
   sky.globalAlpha=m;sky.fillStyle=glass;sky.beginPath();sky.arc(x,y,r,0,tau);sky.fill()
   sky.globalCompositeOperation='lighter'
   glow(sky,x,y,r*1.54,'#fd812a',m*.24)
   glow(sky,x-.68*r,y-.46*r,.58*r,rose,m*.33)
   glow(sky,x+.69*r,y+.3*r,.62*r,gold,m*.32)
   glow(sky,x+.35*r,y-.6*r,.52*r,'#18b496',m*.47)
   glow(sky,x,y,r*.59,gold,m*(.21+.08*sin(t*1.32)))
   for(let j=0;j<7;j++){
     const start=t*(.092+.017*j)+j*.927
     sky.beginPath();sky.arc(x,y,r*(.968+j*.014),start,start+.27+.65*(j%2))
     sky.strokeStyle=j%2?gold:pearl;sky.lineWidth=j%3===0?1.35:.53;sky.globalAlpha=m*(.46+.24*sin(t+j));sky.stroke()
   }
   orbit(sky,false,t,u,m)
 }
 // Run a traveling highlight along the actual 4.18-turn helix in fir.js.
 function chase(t,u,amount){
   if(amount<.01)return
   for(let j=0;j<4;j++){
     const head=1-((t*.118+.25*j)%1)
     for(let i=0;i<50;i++){
       const f=head+i*.00084
       if(f>1)break
       const a=-f*tau*4.18+1.7,r=(.084+2.30*pow(f,.91))*1.066+.09
       const [x,y,p,d]=project(r*sin(a),3.13-6.02*f+.07*sin(2*a+.3),r*cos(a))
       if(d<0)continue
       const lit=amount*smooth(.03,.63,d/r)*pow(1-i/50,2)*smooth(0,.06,f)
       glow(fx,x,y,p*u*.096,pearl,lit*.44)
       if(i===0)star(fx,x,y,u*.24,lit)
       if(i%3===0)glow(fx,x,y,p*u*.34,gold,lit*.21)
     }
   }
 }
 function magic(){
   const {time:t,grow:g,ease:m,unit:u,cx,cy}=s
   if(m>.02)orbit(fx,true,t,u,m)
   chase(t,u,smooth(.98,1.19,g)*(1-smooth(0,.22,m)))
   if(g<=-.22||g>=1.15)return
   const sweep=smooth(-.22,-.05,g)*(1-smooth(.99,1.15,g))
   // Spiralling trains of embers close in on the treetop. Finer dust arrives a beat later.
   for(let j=0;j<3;j++){
     let color=[gold,pearl,rose][j]
     let px=0,py=0
     for(let i=0;i<98;i++){
       const f=i/98,v=g-.222*f,a=v*tau*3.16+j*tau/3
       const rad=.11+(2.85+f*.76)*max(0,1-v)
       const [x,y,k]=project(sin(a)*rad,6.36*v-3.08,cos(a)*rad)
       const alpha=(1-f)**1.28*sweep*(k<1?.41:1)
       if(i){
        fx.globalAlpha=alpha*.9;fx.lineWidth=.65+2.75*alpha
        fx.strokeStyle=color;fx.beginPath();fx.moveTo(px,py);fx.lineTo(x,y);fx.stroke()
       }
       px=x;py=y
       if(i%2===0)glow(fx,x,y,u*(.142+alpha*.12),color,alpha*.88)
       if(i===0){glow(fx,x,y,u*.72,color,alpha*.7);star(fx,x,y,u*.45,alpha)}
     }
   }
   for(let i=0;i<ribbon.length;i++){
     const [f,k,b,d]=ribbon[i],j=i%3,v=g-.29*f,a=v*tau*3.16+j*tau/3+k*.19
     const r=.11+(2.91+pow(f,1.32)*1.38)*max(0,1-v)+(k-.5)*.48
     const [x,y,p]=project(sin(a)*r,6.36*v-3.14+(b-.5)*(.27+.64*f),cos(a)*r)
     let alpha=sweep*max(0,1-f)*(.4+.55*sin(d*83+t*6))*(p<1?.5:1)
     dot(fx,x,y,.6+d*2.39,d>.53?pearl:gold,alpha)
     if(i%6===1)star(fx,x,y,2+d*8,alpha)
   }
 }
 return {backdrop,magic,bloom,score,clear(){bursts=[]}}
}
