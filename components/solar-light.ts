type Point = [number, number]
const clamp = (v:number) => Math.min(1,Math.max(0,v))
function ease(v:number) {
  const x=clamp(v)
  return x*x*(3-2*x)
}
const wires: Point[][] = [
  [[510,186],[313,232],[307,260],[307,337],[399,317],[399,406],[321,429]],
  [[214,120],[313,232],[307,260],[307,337],[212,322],[212,393],[171,407]],
  [[511,187],[313,232],[307,260],[502,213],[502,278],[442,292]]
]
const panes = [
  "M307 346L397 325V404L307 430Z M402 324L462 308V389L402 403Z",
  "M329 270L378 258V306L329 319Z M383 258L400 253V302L383 306Z M442 242L480 232V284L442 293Z M484 231L499 227V279L484 283Z",
  "M120 210L164 164V279L120 271Z M170 158L176 154L219 196V294L170 281Z M93 306L145 315V330L93 322Z"
]

// Coordinates match the 600-unit house artwork. Positive height moves a cell
// along the roof normal, with perspective expansion toward the viewer.
function project(u:number,v:number,height:number):Point {
  const scale=720/(720-height*.45)
  const x=200+222*u+114*v-4*u*v
  const y=117-35*u+128*v-15*u*v
  return [360+(x-360+height*.16)*scale,160+(y-160-height*.88)*scale]
}

export function renderSolar(c:CanvasRenderingContext2D,house:CanvasImageSource,t:number) {
  c.save()
  c.clearRect(0,0,800,800)
  c.translate(100,144)
  function path(points:Point[],close=true) {
    c.beginPath()
    for (const [x,y] of points) c.lineTo(x,y)
    if(close)c.closePath()
  }
  function glow(x:number,y:number,r:number,color:string) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00")
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  const night=ease((t-4.6)/2.2)*(1-ease((t-10)/2))
  const daylight=1-night
  const sx=180+370*ease(t/6)
  const sy=90-150*Math.sin(Math.PI*clamp(t/6))
  c.globalAlpha=daylight*(1-ease((t-5)/1.2))*ease(t/.8)
  glow(sx,sy,265,"#ffa427b0")
  glow(sx,sy,102,"#ffb114ff")
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12+t*.17
    const r=54+9*Math.sin(i*5+t*3)
    path([[sx+41*Math.cos(a),sy+41*Math.sin(a)],[sx+r*Math.cos(a),sy+r*Math.sin(a)]],false)
    c.strokeStyle="#ffe590";c.lineWidth=2;c.stroke()
  }
  c.fillStyle="#fff9cd";c.beginPath();c.arc(sx,sy,34,0,Math.PI*2);c.fill()
  c.globalAlpha=night*ease((t-6)/.7)
  glow(450,-38,132,"#76c9ffaa")
  c.fillStyle="#edfaff";c.beginPath();c.arc(450,-38,26,.1,4.45);c.quadraticCurveTo(427,-28,476,-35);c.fill()
  for(let i=1;i<=94;i++){
    c.globalAlpha=(.2+night*.7)*(.65+.35*Math.sin(t*3+i))
    c.fillStyle="#d9ffff"
    c.beginPath();c.arc((i*271)%778-90,(i*i*73)%690-139,1+i%3*.55,0,Math.PI*2);c.fill()
  }
  c.globalAlpha=1
  glow(300,536,300,"#00f7b733")
  c.save()
  c.beginPath()
  c.moveTo(0,0);c.lineTo(600,0);c.lineTo(600,415);c.lineTo(595,450)
  c.quadraticCurveTo(595,458,567,469)
  c.lineTo(336,569);c.quadraticCurveTo(300,587,264,569)
  c.lineTo(32,471);c.quadraticCurveTo(6,462,6,450)
  c.lineTo(0,415);c.closePath();c.clip()
  c.filter="brightness("+(1-night*.64)+") saturate("+(1-night*.35)+")"
  c.drawImage(house,0,0,600,600)
  c.restore()
  const charge=ease((t-.45)/.75)*(1-ease((t-5.1)/1.5))
  if(charge>0){
    c.globalAlpha=charge*.72
    const rays=c.createLinearGradient(sx,sy,360,185)
    rays.addColorStop(0,"#fff8aeef");rays.addColorStop(1,"#ffd03708")
    c.fillStyle=rays
    path([[sx-18,sy],[sx+18,sy],[532,195],[314,245],[200,117]]);c.fill()
    for(let i=0;i<62;i++){
      const [x,y]=project((i*37%61)/61,(i*13%41)/41,0)
      const d=(t*.95+i*.317)%1
      const at=(k:number):Point=>[sx+(x-sx)*k,sy+(y-sy)*k]
      path([at(d),at(Math.min(1,d+.06))],false)
      c.lineWidth=1+i%3;c.strokeStyle="#fff7ab";c.stroke()
    }
  }
  const energy=ease(t/.65)*(1-ease((t-10.6)/1.4))
  c.globalAlpha=energy
  path([[200,117],[422,82],[532,195],[314,245]])
  c.fillStyle="#042340";c.fill()
  for(let j=0;j<4;j++) for(let i=0;i<8;i++){
    const offset=i*.095+j*.18
    const h=(65+9*Math.sin(i+j+t*3))*ease((t-offset)/.8)*(1-ease((t-2.3-offset)/.78))
    const p=(a:number,b:number)=>project((i+a)/8,(j+b)/4,h)
    const [a,b,d,e]=[p(.035,.04),p(.965,.04),p(.965,.96),p(.035,.96)]
    const under=([x,y]:Point):Point=>[x,y+2+h*.065]
    path([e,d,b,under(b),under(d),under(e)])
    c.fillStyle="#127aa9";c.fill()
    path([a,b,d,e])
    const pulse=.5+.5*Math.cos(t*4-i*.7-j*.55)
    const g=c.createLinearGradient(...a,...d)
    g.addColorStop(0,"#0b2b70");g.addColorStop(1,"rgb(0,"+(100+140*pulse)+",255)")
    c.fillStyle=g;c.fill();c.strokeStyle="#96faff";c.lineWidth=1.3;c.stroke()
    c.strokeStyle="#d1ffff70";c.lineWidth=.65
    for(const k of [.25,.5,.75]){
      path([p(k,.04),p(k,.96)],false);c.stroke()
      path([p(.035,k),p(.965,k)],false);c.stroke()
    }
    if(h>10) glow(...a,16,"#40fbff88")
  }
  c.globalAlpha=ease((t-4)/.5)*(1-ease((t-9)/1.2))
  for(const line of wires){
    path(line,false)
    c.lineJoin="round";c.lineCap="round"
    c.strokeStyle="#00efff59";c.lineWidth=7;c.stroke()
    c.setLineDash([40,125]);c.lineDashOffset=-(t-4)*245
    c.shadowBlur=13;c.shadowColor="#00ffff";c.strokeStyle="#8dffff";c.lineWidth=6;c.stroke()
    c.strokeStyle="white";c.lineWidth=2;c.stroke()
    c.shadowBlur=0;c.setLineDash([])
  }
  panes.forEach((shape,i)=>{
    c.globalAlpha=ease((t-5.6-i*.36)/.45)*(1-ease((t-10.5)/1.45))
    c.shadowColor="#ffb02e";c.shadowBlur=25
    c.globalCompositeOperation="screen";c.fillStyle="#ffb437ab";c.fill(new Path2D(shape))
  })
  c.shadowBlur=0
  for(const [x,y] of [[181,419],[243,451],[419,353],[187,251],[361,387]]) {
    glow(x,y,54,"#ffad31e0");glow(x,y,13,"#fffbe2ff")
  }
  c.restore()
}
