'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const {sin,cos,PI,sqrt,max,min,pow,abs}=Math, tau=2*PI
const mix=(a,b,f)=>a+(b-a)*f, clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const ease=t=>t*t*(3-2*t), smooth=(a,b,v)=>ease(clamp((v-a)/(b-a)))
const rnd=(a=0,b=1)=>a+Math.random()*(b-a)
const years=Object.keys(christmasYears).sort((a,b)=>b-a)
const query=new URL(location.href), chosen=query.searchParams.get('year')
const year=years.includes(chosen)?chosen:years[0], album=christmasYears[year]
const photos=album.photos, n=photos.length
$('year').textContent=year;$('wish').textContent=album.greeting
document.title='Merry Christmas · '+year
if(years.length>1){
  $('year').hidden=true;$('years').hidden=false
  for(const key of years)$('years').add(new Option(key,key,false,key===year))
  $('years').onchange=()=>{query.searchParams.set('year',$('years').value);location.href=query.href}
}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const stage=$('stage'),viewer=$('viewer')
const sky=$('sky').getContext('2d'),fx=$('fx').getContext('2d')
const s={time:0,yaw:0,tilt:.068,open:0,ease:0,grow:0}
const fir=createFir($('gl'))
let velocity=0,tiltGoal=.068,spin=0,nextAuto=2,mode=false,active=-1,last=-1,entered=false
let start=0,intro=motion.matches?0:3.65,prior=-1,hover=false
let flakes=[],fireworks=[],lastFrame=-1,fadeTimer,alertTimer,closing=false,focusReturn
const particles=Array.from({length:620},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
const timer=new THREE.Timer();timer.connect(document)
const css=(key,v)=>document.documentElement.style.setProperty(key,v)
function alertUser(message){
  clearTimeout(alertTimer);$('message').textContent=message
  alertTimer=setTimeout(()=>$('message').textContent='',3000)
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight,portrait=w<=h
  const dpr=min(window.devicePixelRatio||1,2,Math.sqrt(3000000/(w*h)))
  const u=portrait?min(h*.075,w*.148):min(h*.1065,w*.084)
  Object.assign(s,{w,h,dpr,portrait,u,orb:min(w*.135,h*(portrait?.094:.111)),x:w*(portrait?.5:.294),y:h*(portrait?.558:.479)})
  css('--h',h+'px');css('--cx',s.x+'px')
  for(const c of [sky,fx]){
    c.canvas.width=Math.round(w*dpr);c.canvas.height=Math.round(h*dpr)
    c.setTransform(dpr,0,0,dpr,0,0)
  }
  flakes=particles.slice(0,Math.round(clamp(w*h/4500,68,430)))
}
resize()
window.addEventListener('resize',resize)
window.visualViewport?.addEventListener('resize',resize)

function project(x,y,z){
  const a=s.yaw,ct=cos(s.tilt),st=sin(s.tilt),tx=x*cos(a)+z*sin(a),tz=z*cos(a)-x*sin(a)
  const depth=tz*ct+y*st,k=20/(20-depth)
  return [s.cx+tx*k*s.unit,s.cy-(y*ct-tz*st)*k*s.unit,k,depth]
}
// One tiny gilded frame at each hanging point. Third value is the roll angle.
const places=[[.48,.65,-7],[.29,-.38,6],[.81,2.70,5],[.58,-2.69,-8],[.72,.94,9],[.88,-1.04,-6],[.39,2.29,7],[.64,-.53,6],[.906,.18,-7]]
const prints=photos.map((p,i)=>{
  let b=document.createElement('button'),img=new Image()
  img.draggable=false;img.src=p.thumb||p.file;img.alt=p.caption||'圣诞照片 '+(i+1);img.style.objectPosition=p.focus||'50% 50%'
  b.hidden=true;b.className='print';b.append(img);$('prints').append(b)
  b.addEventListener('click',e=>{if(e.detail===0)show(i)})
  b.addEventListener('mouseenter',()=>{hover=true})
  b.addEventListener('mouseleave',()=>{hover=false})
  const [fraction,angle,roll]=places[i]||[.23+.72*((i*.618)%1),i*2.39996,(i%3-1)*7]
  const rad=(.13+2.25*pow(fraction,.9))*1.12+.081
  return {el:b,fraction,angle,roll,rad,X:0,Y:0,visible:false,width:0}
})
function drawPhotos(){
  const m=s.ease,time=s.time
  prints.forEach((p,i)=>{
    const {el,angle,rad,fraction,roll}=p
    const a=angle+s.yaw,face=cos(a)
    const visible=(1.0)*smooth(.0,.31,face)
    const top=smooth(-.06,.12,s.grow-(1-fraction))
    const fade=mix(visible,1,smooth(.16,.8,m))*top
    if(fade<.035){el.hidden=true;p.visible=false;return}
    el.hidden=false
    const outer=n<=12?n:Math.ceil(n*.65), inner=i>=outer
    const ring=tau*(inner?(i-outer)/(n-outer):i/outer)+.18
    const spread=n<=12?2.32+.35*sin(i*7.3+time*.63):(inner?1.21:2.60)+.1*sin(i*7.3+time*.63)
    const x=sin(angle)*rad,y=3.13-6.02*fraction+.021*sin(time*1.5+i),z=cos(angle)*rad
    const [ox,oy,k]=project(x,y,z)
    // Frames orbit in front of the globe at different depths, always facing the reader.
    const orbit=ring+spin, zz=1.64*sin(i*4.7+spin+time*.28),q=1+zz*.087
    const angle2=orbit+.59*sin(PI*m)
    const ox2=s.cx+sin(angle2)*spread*s.unit*(s.portrait?1:1.17),oy2=s.cy-cos(angle2)*spread*s.unit*.895
    const px=mix(ox,ox2,m),py=mix(oy,oy2,m)-sin(m*PI)*s.unit*.5
    const size=mix(max(s.portrait?26:28,s.unit*.505)*k*(.79+.21*face),max(28,min(s.unit*.94,s.w*.139)*q*min(1,12/n)**.68),m)
    const w=size*(i===1?1.15:.9),h=size*(i===1?.92:1.11)
    const turn=roll+sin(.96*time+i*3.2)*2+m*7*cos(orbit)+sin(m*PI)*roll*2
    const style=el.style
    if(abs(p.width-w)>.3){style.width=w+'px';style.height=h+'px';p.width=w}
    style.opacity=clamp(fade*.99)
    style.zIndex=Math.round(mix(face*rad,zz,m)*10+50)
    style.transform='translate3d('+(px-w*.5)+'px,'+(py-h*.5)+'px,0) rotate('+turn+'deg) perspective(600px) rotateY('+mix(sin(a)*37,0,m)+'deg)'
    p.X=px;p.Y=py;p.visible=fade>.35
    el.tabIndex=p.visible?0:-1
  })
}
function haze(ctx,x,y,r,c,a,ratio=1){
  if(a<.004||r<.1)return
  ctx.save();ctx.translate(x,y);ctx.scale(1,ratio);ctx.globalAlpha=clamp(a)
  const g=ctx.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,'rgba('+c+',1)');g.addColorStop(.25,'rgba('+c+',.5)');g.addColorStop(.62,'rgba('+c+',.13)');g.addColorStop(1,'rgba('+c+',0)')
  ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
}
function stroke(ctx,x,y,x2,y2,color,width,a){
  ctx.globalAlpha=clamp(a);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()
}
function glint(ctx,x,y,r,a){
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=clamp(a);ctx.fillStyle='#fff5d5'
  ctx.beginPath()
  for(let j=0;j<4;j++){
    ctx.rotate(PI*.5);ctx.moveTo(0,-r);ctx.quadraticCurveTo(.045*r,-.062*r,r*.76,0)
    ctx.lineTo(0,0);ctx.closePath()
  }
  ctx.fill();ctx.restore()
}
function boom(x,y,size,c=[255,208,127]){
  if(motion.matches)return
  const rays=[]
  for(let j=0;j<112;j++){
    let a=Math.random()*tau,r=Math.sqrt(1-pow(rnd(-1,1),2))*rnd(.8,1.05)*size
    rays.push([cos(a)*r,sin(a)*r,rnd(.42,1),rnd(.9,1.18)])
  }
  fireworks.push({x,y,c,start:s.time,rays,size})
  if(fireworks.length>6)fireworks.shift()
}
function drawSky(){
  const {w,h,cx,cy,unit:u,ease:m,time:t}=s
  sky.clearRect(0,0,w,h)
  sky.globalCompositeOperation='lighter'
  let base=cy+3.14*u,alpha=smooth(-.06,.25,s.grow)*(1-m)
  haze(sky,cx,cy+.76*u,3.18*u,'28,172,116',alpha*.28)
  haze(sky,cx,cy,u*4,'57,142,248',m*.44)
  haze(sky,cx,base,u*3.48,'18,207,136',alpha*.57,.16)
  haze(sky,cx,base+u*.06,u*2.2,'137,255,142',alpha*.44,.145)
  haze(sky,cx,base+u*.02,u*2.95,'249,205,94',alpha*.25,.093)
  for(let i=0;i<particles.length&&alpha>.01;i++){
    let [a,b,d,l,f]=particles[i]
    let drift=.06*sin(t*(.52+d)+l*109),x=cx+u*((a-.5)*(5.65-2.25*b)+drift)
    let y=base+u*(pow(b,1.55)*1.56-.24+.083*d),k=.45+.55*sin(t*1.5+l*34)
    stroke(sky,x,y,x+u*(.015+.26*d*d),y,i%5?'#72f2b7':'#fff6a7',.49+1.55*f,alpha*k*(1-b)*.68)
  }
  for(const [a,b,d,l,f] of flakes){
    let X=(a*w+t*(3+8*d)+9*sin(l*123+t*.56))%w,Y=(b*h+t*(5+26*d))%h
    let twinkle=.5+.5*sin(340*f+t*(.7+d))
    sky.globalAlpha=.23+.62*twinkle
    sky.fillStyle=d>.8?'#fff6ca':'#d6efff';sky.beginPath()
    sky.arc(X,Y,.36+pow(l,5)*1.34,0,tau);sky.fill()
    if(f>.92)glint(sky,X,Y,(2+6*twinkle)*l,.88*twinkle)
  }
  fireworks=fireworks.filter(b=>t-b.start<2.45)
  for(let b of fireworks){
    const dt=t-b.start, k=1-Math.exp(-dt*2.12), back=1-Math.exp(-max(dt-.09,0)*2.12)
    const color='rgb('+b.c+')'
    haze(sky,b.x,b.y,b.size*(.28+.8*k),b.c,.55*Math.exp(-dt*3))
    for(let [dx,dy,a,v] of b.rays){
      const y=b.y+dy*k+b.size*dt*dt*.195, x=b.x+dx*k
      const br=a*pow(clamp(1-dt/(2*v)),1.28)
      if(br<.015)continue
      stroke(sky,x,y,b.x+dx*back,b.y+dy*back+b.size*max(0,dt-.09)**2*.195,color,.37+1.2*a,br*.91)
      sky.fillStyle='#fff4d4';sky.globalAlpha=br;sky.fillRect(x-1,y-1,2,2)
      if(a>.85)glint(sky,x,y,br*4,br)
    }
  }
  sky.globalAlpha=1
}
function topper(x,y,r,opacity){
  const t=s.time
  fx.save();fx.translate(x,y);fx.globalCompositeOperation='lighter'
  const flash=.79+.15*sin(t*2.77)
  haze(fx,0,0,r*4.6,'255,151,31',opacity*flash*.58)
  haze(fx,0,0,r*2.2,'255,202,63',opacity*.88)
  haze(fx,0,0,r*5.7,'255,204,94',opacity*.85,.036)
  haze(fx,0,0,r*2.7,'255,213,117',opacity*.72,.109)
  fx.globalCompositeOperation='source-over'
  const tip=j=>{const a=.2*PI*j-PI*.5,d=j%2?.46*r:r;return [d*cos(a),d*sin(a)]}
  fx.globalAlpha=opacity
  fx.rotate(sin(t*.8)*.046)
  for(let j=0;j<10;j++){
    fx.beginPath();fx.moveTo(0,0);fx.lineTo(...tip(j));fx.lineTo(...tip(j+1));fx.closePath()
    fx.fillStyle=['#fffad0','#ffc84a','#fff3af','#e49626','#ffcd4f','#fff7be','#ed9a25','#fff098','#ffc72e','#fff7bc'][j]
    fx.strokeStyle='#ffe698';fx.lineWidth=.75;fx.fill();fx.stroke()
  }
  fx.globalCompositeOperation='lighter'
  haze(fx,0,0,r*.76,'255,232,158',opacity*flash)
  glint(fx,r*.31,-r*.17,r*.42,flash*opacity)
  fx.restore()
}
function drawMagic(){
  const {w,h,cx,cy,time:t,unit:u,grow:g,ease:m}=s
  fx.clearRect(0,0,w,h);fx.globalCompositeOperation='lighter'
  const [x,y]=project(0,3.34,0)
  const lit=smooth(.915,1.03,g)*(1-smooth(.02,.45,m))
  if(lit>.001)topper(x,y,max(12,u*.32)*(1+.28*sin(PI*lit)),lit)
  const pulse=Math.sin(PI*m)**3
  haze(fx,cx,cy,u*4.5,'255,193,63',pulse*.7)
  haze(fx,cx,cy,u*2.9,'255,235,159',pulse*.7)
  haze(fx,cx,cy,u*6.8,'255,199,83',pulse,.028)
  if(g>-.03&&g<1.12){
    for(let j=0;j<2;j++){
      for(let i=0;i<83;i++){
        let t=g-i*.0013,r=.12+2.55*max(0,1-t),a=t*4.2*tau+PI*j+1.7
        const [X,Y]=project(sin(a)*r,6.2*t-3.03,cos(a)*r)
        let c=j?'255,224,159':'255,253,236'
        haze(fx,X,Y,u*(i<2?.63:.076),c,(1-i/83)*.88*(1-smooth(1,1.10,g)))
      }
    }
  }
  haze(fx,x,y,u*2.25,'255,195,86',(1-smooth(.985,1.145,g))*lit)
  fx.globalAlpha=1
}

function scatter(value){
  if(active>=0||closing)return
  if(!entered)finishIntro()
  mode=value
  if(!value)tiltGoal=.068
  velocity=0;hover=false;nextAuto=s.time+.7
  clearTimeout(fadeTimer)
  if(value)$('galaxy').hidden=false
  $('greeting').inert=value
  $('galaxy').inert=!value
  void stage.offsetWidth
  stage.classList.toggle('scattered',value)
  if(!value)fadeTimer=setTimeout(()=>{$('galaxy').hidden=true},800)
  if(value)boom(s.cx,s.cy,s.unit*4.22)
}
$('open').onclick=()=>scatter(true)
$('back').onclick=()=>scatter(false)
$('random').onclick=()=>show(n<2||last===-1?Math.floor(Math.random()*n):(last+1+Math.floor(Math.random()*(n-1)))%n)
function finishIntro(){
  entered=true;intro=0;s.grow=1.2;nextAuto=s.time+1.3;stage.classList.remove('forming');$('greeting').inert=mode
}
function introFrame(){
  if(!intro)return
  let a=(s.time-start)/intro
  const step=(q,fn)=>{if(prior<q&&a>=q)fn()}
  step(0,()=>boom(s.w*.23,s.h*.28,min(s.w,s.h)*.22,[144,214,255]))
  step(.13,()=>boom(s.w*.77,s.h*.29,min(s.w,s.h)*.17))
  step(.32,()=>boom(s.w*.45,s.h*.24,min(s.w,s.h)*.17,[250,169,180]))
  step(.71,()=>boom(s.portrait?s.w*.82:s.w*.46,s.h*.30,min(s.w,s.h)*.165,[179,213,255]))
  step(.77,()=>boom(s.w*.126,s.h*.28,min(s.w,s.h)*.157,[255,200,139]))
  step(.796,()=>{stage.classList.remove('forming');$('greeting').inert=false})
  const t=clamp((a-.125)/.73)
  s.grow=mix(-.13,1.17,t)
  const move=smooth(.55,.937,a)
  s.cx=mix(s.w*.5,s.x,move)
  s.cy=mix(s.h*.51,s.y,move)
  s.unit=mix(min(s.h*.12,s.w*.155),s.u,move)
  prior=a
  if(a>=1)finishIntro()
}
$('replay').onclick=()=>{
  scatter(false);start=s.time;intro=motion.matches?0:7.4
  prior=-1;fireworks=[];entered=false;s.yaw=0;s.tilt=tiltGoal=.068;s.open=0
  if(intro){stage.classList.add('forming');$('greeting').inert=true}
  else{finishIntro();alertUser('已按系统设置减少动态效果')}
}
if(intro){stage.classList.add('forming');$('greeting').inert=true}
else finishIntro()

// Input and gallery
const pointers=new Map()
let down=null,pinch=0,used=false,swipe=null
function distance(){
 const [a,b]=Array.from(pointers.values())
 return Math.hypot(a.x-b.x,a.y-b.y)
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('select,button:not(.print)')||active>=0)return
  const x=e.clientX,y=e.clientY
  if(!entered){finishIntro();return}
  pointers.set(e.pointerId,{x,y,t:e.timeStamp})
  stage.setPointerCapture(e.pointerId)
  velocity=0;hover=false
  if(pointers.size===1){down={x,y,print:e.target.closest('.print'),at:e.timeStamp};used=false}
  else{down=null;pinch=distance()}
})
stage.addEventListener('pointermove',e=>{
 const point=pointers.get(e.pointerId)
 if(!point)return
 const x=e.clientX,y=e.clientY,dx=x-point.x,dy=y-point.y,dt=clamp((e.timeStamp-point.t)/1000,.009,.16)
 Object.assign(point,{x,y,t:e.timeStamp})
 if(pointers.size>1){
   if(used||pinch<3)return
   const d=distance()
   if(!mode&&d>pinch*1.18+7){scatter(true);used=true}
   if(mode&&d<pinch*.84-5){scatter(false);used=true}
   return
 }
 if(!down||(!used&&Math.hypot(x-down.x,y-down.y)<5))return
 used=true
 const amount=dx/max(60,s.unit*1.65)
 s.yaw+=amount
 if(mode)spin+=amount*.53
 velocity=clamp(mix(velocity,amount/dt,.44),-4.6,4.6)
 tiltGoal=clamp(tiltGoal+dy/max(100,s.unit*4),mode?-.7:-.09,mode?.7:.19)
})
function release(e,cancel){
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(pointers.size)return
 nextAuto=s.time+1.6
 if(cancel||used||!down){down=null;return}
 let {x,y,print}=down;down=null
 if(Math.hypot(x-e.clientX,y-e.clientY)>8)return
 let index=prints.findIndex(p=>p.el===print)
 if(index<0){
   let nearest=Infinity
   prints.forEach((p,i)=>{
     if(!p.visible)return
     let d=Math.hypot(x-p.X,y-p.Y)
     if(d<max(23,p.width*.64)&&d<nearest){index=i;nearest=d}
   })
 }
 if(index>=0){show(index);return}
 if(mode&&Math.hypot(x-s.cx,y-s.cy)<s.unit*2.65){$('random').click();return}
 if(!mode&&Math.abs(x-s.cx)<(2.88-clamp((s.cy-y)/s.unit,-3,3)*.37)*s.unit*.72&&Math.abs(y-s.cy)<s.unit*3.8){scatter(true);return}
 boom(x,y,min(s.w,s.h)*.16,[255,219,160])
}
stage.onpointerup=e=>release(e,false)
stage.onpointercancel=e=>release(e,true)
stage.addEventListener('lostpointercapture',e=>release(e,true))
stage.addEventListener('wheel',e=>{
 if(active>=0||!entered||Math.abs(e.deltaY)<6)return
 if(e.ctrlKey){e.preventDefault();scatter(e.deltaY<0)}
 else if(!mode){s.yaw+=e.deltaY*.0025;nextAuto=s.time+1}
},{passive:false})
function fill(i){
 active=last=(i+n)%n
 const p=photos[active]
 // Start with the cached hanging print. A slow download never replaces a newer selection.
 const image=$('large'), small=prints[active].el.querySelector('img')
 const sizeFor=source=>{
   if(!source.naturalHeight)return
   const ratio=source.naturalWidth/source.naturalHeight
   const available='min(76vh, var(--h) - 156px - env(safe-area-inset-top) - env(safe-area-inset-bottom))'
   image.style.width='min(86vw,1150px,calc('+available+' * '+ratio+'))'
 }
 image.style.width=''
 image.alt=p.caption||'圣诞照片'
 if(p.thumb&&small.naturalHeight){
   sizeFor(small)
   image.src=p.thumb
   const original=new Image()
   original.onload=()=>{
     if(photos[active]!==p||closing)return
     sizeFor(original)
     image.src=original.src
   }
   original.src=p.file
 }else image.src=p.file
 $('caption').textContent=p.caption||'圣诞回忆'
 $('count').textContent=[active+1,n].map(k=>String(k).padStart(2,'0')).join('  /  ')
}
function flight(i){
 let p=prints[i]
 return 'translate('+(p.X-s.w*.5)+'px,'+(p.Y-s.h*.5)+'px) rotate('+p.roll+'deg) scale(.105)'
}
function animatePic(frames,ms){
 for(const ani of $('pic').getAnimations())ani.cancel()
 return $('pic').animate(frames,{duration:motion.matches?1:ms,easing:'cubic-bezier(.2,.75,.18,1)'})
}
function show(i){
 if(active>=0||closing||!n)return
 focusReturn=document.activeElement
 hover=false;velocity=0;stage.inert=true;stage.classList.add('viewing')
 fill(i);viewer.hidden=false;void viewer.offsetWidth;viewer.classList.add('in')
 animatePic([{transform:flight(i),opacity:.25},{transform:'none',opacity:1}],610)
 $('close').focus({preventScroll:true})
}
function stepBy(k){
 if(active<0||closing||n<2)return
 fill(active+k)
 animatePic([{transform:'perspective(950px) translateX('+k*82+'px) rotateY('+k*23+'deg) scale(.92)',opacity:.3},{transform:'none',opacity:1}],440)
}
async function dismiss(){
 if(active<0||closing)return
 closing=true
 viewer.classList.remove('in')
 const i=active
 const anim=animatePic([{transform:'none',opacity:1},{transform:prints[i].visible?flight(i):'translateY(5vh) scale(.6)',opacity:.04}],390)
 try{await anim.finished}catch{}
 viewer.hidden=true;stage.inert=false;stage.classList.remove('viewing');active=-1;closing=false
 if(focusReturn&&focusReturn!==document.body)focusReturn.focus({preventScroll:true})
}
$('close').onclick=dismiss;$('prev').onclick=()=>stepBy(-1);$('next').onclick=()=>stepBy(1)
viewer.onpointerdown=e=>{
 if(e.target.closest('button'))return
 swipe=[e.clientX,e.clientY,e.target===viewer];viewer.setPointerCapture(e.pointerId)
}
viewer.onpointerup=e=>{
 if(!swipe)return
 const [x,y,bg]=swipe;swipe=null
 const dx=e.clientX-x,dy=e.clientY-y
 if(abs(dx)>35&&abs(dx)>abs(dy))stepBy(dx<0?1:-1)
 else if(dy>68||(bg&&abs(dx)+abs(dy)<12))dismiss()
}
viewer.onpointercancel=()=>swipe=null
document.addEventListener('keydown',e=>{
 if(active>=0){
   if(e.key==='Escape')dismiss()
   if(e.key==='ArrowRight')stepBy(1)
   if(e.key==='ArrowLeft')stepBy(-1)
   if(e.key==='Tab'){
     e.preventDefault()
     const buttons=[$('close'),$('prev'),$('next')],i=buttons.indexOf(document.activeElement)
     buttons[(i+(e.shiftKey?2:1))%3].focus()
   }
 }else if(e.target.tagName!=='SELECT'){
   if(e.key==='Escape'&&mode)scatter(false)
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     const d=e.key==='ArrowRight'?.23:-.23
     s.yaw+=d;spin+=d*.45;nextAuto=s.time+2
   }
   if(e.key===' '&&!e.target.closest('button')){e.preventDefault();scatter(!mode)}
 }
})
const audio=$('audio')
function soundState(){
 const on=!audio.paused,txt=on?'暂停音乐':'开启音乐'
 $('musicLabel').textContent=txt;$('music').title=txt
 $('music').setAttribute('aria-label',txt);$('music').setAttribute('aria-pressed',String(on))
}
audio.onpause=audio.onplaying=soundState
$('music').onclick=async()=>{
 if(audio.paused){try{await audio.play()}catch{alertUser('音乐暂时无法播放，请重试')}}
 else audio.pause()
}
const full=$('fullscreen'),root=document.documentElement
const enabled=document.fullscreenEnabled||document.webkitFullscreenEnabled
if(!enabled)full.hidden=true
function fullState(){
 const state=!!(document.fullscreenElement||document.webkitFullscreenElement)
 full.querySelector('use').setAttribute('href',state?'#shrink':'#expand')
 full.title=state?'退出全屏':'进入全屏';full.setAttribute('aria-label',full.title)
 resize()
}
document.addEventListener('fullscreenchange',fullState)
document.addEventListener('webkitfullscreenchange',fullState)
full.onclick=async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{alertUser('当前浏览器不支持全屏')}
}
function frame(){
  timer.update()
  const now=timer.getElapsed()
  if(now-lastFrame<(active>=0||closing?1/18:fir.renderer?1/68:1/31))return
  let dt=clamp(lastFrame<0?.016:now-lastFrame,0,.15)
  lastFrame=now
  if(document.hidden)return
  s.time+=dt
  const freeze=motion.matches||active>=0||closing
  if(!freeze&&!pointers.size&&entered){
    s.yaw+=velocity*dt;spin+=velocity*.42*dt
    velocity*=Math.exp(-dt*3.8)
    if(!hover&&s.time>nextAuto){
      s.yaw+=dt*(mode?.14:.079)
      if(mode)spin+=dt*.029
    }
  }
  if(!entered&&motion.matches)finishIntro()
  s.open=motion.matches?+mode:clamp(s.open+(mode?1:-1)*dt/1.28)
  const m=s.ease=ease(s.open)
  s.cx=mix(s.x,s.w*.5,m);s.cy=mix(s.y,s.h*.5,m)
  s.unit=mix(s.u,s.orb,m)
  s.tilt=mix(s.tilt,tiltGoal,1-Math.exp(-dt*8))
  introFrame()
  const time=s.time
  if(motion.matches)s.time=0
  drawSky();fir.draw(s);drawMagic();drawPhotos()
  s.time=time
}
if(fir.renderer)fir.renderer.setAnimationLoop(frame)
else requestAnimationFrame(function tick(){frame();requestAnimationFrame(tick)})
})()
