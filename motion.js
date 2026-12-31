function dawnMotion(){
  const hero=document.querySelector('.home'),scene=hero.querySelector('.scene'),button=hero.querySelector('.motion')
  const canvas=scene.querySelector('canvas'),ctx=canvas.getContext('2d')
  if(!ctx)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let enabled=!reduced.matches,visible=true,time=0,last=0,frame=0
  const {sin,cos,PI}=Math
  // Positions use the skyline photograph's aspect ratio, including the canal banks.
  ctx.scale(canvas.width/650,canvas.height/283)
  const water=new Path2D('M128 285L120 251L105 220L108 194L160 194L177 214L222 233L289 247L345 245L483 213L592 197L623 205L623 221L587 241L562 269L560 285Z')
  function draw(t){
    ctx.clearRect(0,0,650,283)
    ctx.save()
    ctx.clip(water)
    for(let i=0;i<1050;i++){
      const y=194+(i*47.71)%91,x=(i%3===0?592:480)+sin(i*71.9)*(10+(y-194)*.38)*cos(i*19)+2*sin(t*1.4+i)
      const wave=sin(i*13+t*2.6+sin(i)*sin(t*1.3))
      ctx.fillStyle=i%5?'#fff4b6':'#a26322'
      ctx.globalAlpha=(.02+.29*Math.pow((1+wave)/2,5))*(i%3?.52:1)
      ctx.fillRect(x,y+.42*sin(t*1.9+i*2),1.2+2.7*(1+sin(i*37)),.28+.19*sin(i))
    }
    // A launch follows the curve of the canal. Its wake widens behind it.
    const u=(t%55)/55,x=605-490*u,y=217+46*u+24*sin(u*PI)
    ctx.translate(x,y);ctx.rotate(-Math.atan2(46+24*PI*cos(u*PI),490))
    ctx.scale(.66+.68*u,.66+.68*u)
    ctx.globalAlpha=Math.min(1,u*30,(1-u)*20)
    for(const dir of [-1,1]){
      ctx.beginPath();ctx.moveTo(1,0);ctx.quadraticCurveTo(15,dir*3,42,dir*5)
      const fade=ctx.createLinearGradient(1,0,42,0)
      fade.addColorStop(0,'#fff4daba');fade.addColorStop(1,'#fff4da00')
      ctx.strokeStyle=fade;ctx.lineWidth=.7;ctx.stroke()
    }
    ctx.fillStyle='#19332e';ctx.fillRect(-4,.2,8,1.1)
    ctx.fillStyle='#fff4da';ctx.fill(new Path2D('M-6 -1L-2 -1L-1 -2.5H2L3 -1H5V.2H-4Z'))
    ctx.restore()
    // Distant birds glide between short wing beats.
    for(let i=0;i<5;i++){
      const u=(t+5)%42/42,x=690-u*505+i*9,y=61-u*45+sin(t*.52+i*.4)*3+[0,-4,5,-8,8][i]
      if(x>660||x<185)continue
      const wing=1.2+1.75*sin(t*10+i)*Math.pow(.5+.5*cos(t*1.75+i),3)
      ctx.save();ctx.translate(x,y);ctx.scale(.8+.14*cos(i),.85)
      ctx.globalAlpha=.68*Math.min(1,(x-185)/45);ctx.strokeStyle='#343731';ctx.lineWidth=.6
      ctx.beginPath();ctx.moveTo(-4,-wing);ctx.quadraticCurveTo(-1.5,-1.6,0,0);ctx.quadraticCurveTo(1.5,-1.6,4,-wing);ctx.stroke();ctx.restore()
    }
  }
  function resize(){
    const w=hero.clientWidth,h=hero.clientHeight,width=Math.max(w,h*1900/828)
    scene.style.width=width+'px';scene.style.height=width*828/1900+'px'
    scene.style.left=(w-width)*(w<700?.83:.94)+'px'
    scene.style.top=(h-width*828/1900)*.42+'px'
  }
  function tick(now){
    if(!last||now-last>=32){
      if(last)time+=Math.min(.1,(now-last)/1000)
      last=now;draw(time)
      const phase=(1-cos(time*PI/17))*.5
      scene.style.transform='scale('+(1+.068*phase)+')'
      scene.querySelector('.sunlight').style.opacity=.22+.48*phase+.08*sin(time*.8)
    }
    frame=requestAnimationFrame(tick)
  }
  function update(){
    cancelAnimationFrame(frame);last=0
    button.setAttribute('aria-label',enabled?'Pause banner animation':'Play banner animation')
    button.title=button.getAttribute('aria-label')
    button.querySelector('path').setAttribute('d',enabled?'M6 4H10V20H6ZM14 4H18V20H14Z':'M6 3L21 12L6 21Z')
    if(enabled&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  resize();new ResizeObserver(resize).observe(hero)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(hero)
  document.addEventListener('visibilitychange',update)
  reduced.addEventListener('change',()=>{enabled=!reduced.matches;update()})
  button.onclick=()=>{enabled=!enabled;update()}
  button.hidden=false;update()
}
