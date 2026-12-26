// Gold leaf on real type. The moving highlights use a mask sampled after the font loads.
function makeGilding(canvas) {
  const ctx=canvas.getContext('2d'), foil=document.createElement('canvas'),ink=foil.getContext('2d',{willReadFrequently:true})
  const title=canvas.parentElement, {PI,cos,sin,pow,min,max}=Math
  let width,height,dpr,marks=[],specks=[],prev=-1,ready=false,vertical
  function resize(portrait){
    vertical=portrait
    if(!ready)return
    const w=title.clientWidth,h=title.clientHeight
    if(!w||!h)return
    width=w*1.28;height=h*1.28;dpr=min(2.5,max(1.65,window.devicePixelRatio||1))
    canvas.width=foil.width=Math.round(width*dpr);canvas.height=foil.height=Math.round(height*dpr)
    ink.setTransform(dpr,0,0,dpr,width*.5*dpr,height*.5*dpr)
    ink.rotate(portrait?-.041:-.061)
    ink.textAlign='left';ink.textBaseline='alphabetic'
    const font=size=>size+'px Vibes, cursive'
    function write(text,x,y,tw,th){
      ink.font=font(220)
      const p=ink.measureText(text)
      const scale=min(tw/(p.actualBoundingBoxLeft+p.actualBoundingBoxRight),th/(p.actualBoundingBoxAscent+p.actualBoundingBoxDescent))
      ink.font=font(220*scale)
      const b=ink.measureText(text)
      const sx=x+(b.actualBoundingBoxLeft-b.actualBoundingBoxRight)/2
      const sy=y+(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2
      const g=ink.createLinearGradient(0,sy-b.actualBoundingBoxAscent,0,sy+b.actualBoundingBoxDescent)
      ;[[0,'#e39231'],[.12,'#ffce68'],[.24,'#fff4c0'],[.42,'#ffdf8f'],[.55,'#fffada'],[.73,'#efad4a'],[.88,'#ffdb79'],[1,'#fff4c2']].forEach(([p,c])=>g.addColorStop(p,c))
      ink.lineWidth=scale*.94;ink.strokeStyle='#ffeeb3';ink.strokeText(text,sx,sy)
      ink.fillStyle=g;ink.fillText(text,sx,sy)
    }
    if(portrait)write('Merry Christmas',0,0,w,h*.99)
    else{
      write('Merry',-w*.045,-h*.211,w*.845,h*.526)
      write('Christmas',w*.018,h*.266,w*.992,h*.52)
    }
    const pixels=ink.getImageData(0,0,foil.width,foil.height).data, candidates=[]
    for(let y=0;y<foil.height;y+=2)for(let x=0;x<foil.width;x+=2){
      if(pixels[(y*foil.width+x)*4+3]>146)candidates.push([x/dpr,y/dpr])
    }
    let seed=927
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    marks=[];specks=[]
    for(let i=0;i<1100&&candidates.length;i++){
      const [x,y]=candidates[Math.floor(random()*candidates.length)]
      if(i<240)specks.push([x,y,random()*72,random()*.85+.3])
      if(marks.length<(portrait?12:19)&&!marks.some(m=>(m[0]-x)**2+(m[1]-y)**2<(w*(portrait?.06:.085))**2))
        marks.push([x,y,random()*15,random()*.78+.52,random()*2+1.84])
    }
    title.classList.add('ready')
    prev=-1
    draw(0)
  }
  function sparkle(x,y,r,a,angle){
    ctx.save()
    ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=a
    const fog=ctx.createRadialGradient(0,0,0,0,0,r*1.86)
    fog.addColorStop(0,'#fffae8');fog.addColorStop(.18,'#ffc247a6');fog.addColorStop(.5,'#ff881a47');fog.addColorStop(1,'#ff841000')
    ctx.fillStyle=fog;ctx.fillRect(-2*r,-2*r,4*r,4*r)
    ctx.scale(r,r*1.34)
    ctx.fillStyle='#fffce8';ctx.beginPath();ctx.moveTo(0,-1)
    for(let k=0;k<4;k++){
      ctx.quadraticCurveTo(.046,-.056,1,0)
      ctx.rotate(PI/2)
    }
    ctx.fill();ctx.restore()
  }
  function draw(time){
    if(!width||Math.abs(time-prev)<1/38)return
    prev=time
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height)
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
    ctx.drawImage(foil,0,0,foil.width/dpr,foil.height/dpr)
    const u=(time/4.65+.06)%1, center=width*(u*1.56-.3)
    const g=ctx.createLinearGradient(center-width*.18,0,center+width*.18,height*.32)
    ;[[0,'#fff2b400'],[.37,'#fff8c88c'],[.47,'#ffffebee'],[.55,'#fffffffc'],[.69,'#ffefba6b'],[1,'#ffe99f00']].forEach(([p,c])=>g.addColorStop(p,c))
    ctx.globalCompositeOperation='source-atop';ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
    ctx.globalCompositeOperation='lighter';ctx.fillStyle='#fffada'
    for(let [x,y,p,s] of specks){
      let a=sin(time*2.55+p)
      if(a<.1)continue
      ctx.globalAlpha=a*a*.6;ctx.fillRect(x-.5,y-.5,s+.25,s+.25)
    }
    for(let [x,y,p,scale,f] of marks){
      const a=max(pow(.5+.5*cos(time*f+p),9),.92*max(0,1-Math.abs(x-center)/(.092*width)))
      if(a<.023)continue
      sparkle(x,y,max(4,width*(vertical?.012:.017))*scale*(.6+.66*a),min(1,a*1.21),.13*sin(.81*time+p))
    }
    ctx.globalAlpha=1
  }
  document.fonts.load('120px Vibes').then(()=>{ready=true;resize(vertical)}).catch(()=>{})
  return {resize,draw}
}
