import {CanvasTexture,SRGBColorSpace} from 'three'

// Locally drawn substitutes. The same UV rectangle accepts a private product photo.
export function artwork(index:number,card:boolean,photo:string){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=720
  const g=canvas.getContext('2d')!
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const kit=['#eee9db','#c41b32','#27323c'][index], ink=index===0?'#21242a':'#fffaec'
  const field=['#292c30','#f4efe4','#e8dfcb'][index]
  g.fillStyle=field
  g.fillRect(0,0,512,720)
  function type(text:string,y:number,size:number,color:string){
    g.fillStyle=color
    g.textAlign='center'
    g.font='bold '+size+'px Arial, sans-serif'
    g.fillText(text,256,y)
  }
  g.strokeStyle='#b6995e'
  g.lineWidth=2
  g.strokeRect(13,13,486,694)
  g.save()
  g.translate(256,card?110:72)
  g.scale(card?.77:1,card?.78:1)
  const jersey=new Path2D('M -60 5 Q 0 33 60 5 L 148 35 L 233 157 L 163 216 L 136 179 L 144 499 Q 0 520 -144 499 L -136 179 L -163 216 L -233 157 L -148 35 Z')
  g.fillStyle=kit
  g.shadowColor='#0007'
  g.shadowOffsetY=7
  g.shadowBlur=12
  g.fill(jersey)
  g.shadowColor='transparent'
  g.clip(jersey)
  for(let i=-240;i<240;i+=18){
    g.fillStyle='rgba(0,0,0,.045)'
    g.fillRect(i,0,8,520)
  }
  g.lineWidth=12
  g.strokeStyle=index===0?'#9e1622':'#e6cf98'
  g.stroke(new Path2D('M -63 3 Q 0 77 63 3 M -235 138 L -149 206 M 235 138 L 149 206'))
  for(const side of [-1,1]){
    g.save()
    g.scale(side,1)
    for(let n=0;n<3;n++){
      g.strokeStyle=ink
      g.lineWidth=4
      g.beginPath()
      g.moveTo(76,14+8*n)
      g.lineTo(150,41+8*n)
      g.lineTo(194,104+8*n)
      g.stroke()
    }
    g.restore()
  }
  for(let i=-120;i<140;i+=55){
    const shade=g.createLinearGradient(i,0,i+36,0)
    shade.addColorStop(0,'#0000')
    shade.addColorStop(.5,'#0002')
    shade.addColorStop(1,'#fff1')
    g.fillStyle=shade
    g.fillRect(i,20,36,500)
  }
  g.translate(-256,0)
  type(index===1?'B. FERNANDES':'UNITED',127,30,ink)
  type(['7','8','10'][index],382,index===2?198:289,ink)
  g.restore()
  if(card)type('M A N C H E S T E R   •   U N I T E D',72,21,index===0?'#fff':'#463b31')
  g.save()
  g.translate(244,card?550:465)
  g.rotate(-.17)
  g.strokeStyle=index===2&&!card?'#eee3ca':index===0&&card?'white':'#172448'
  g.lineWidth=card?6:3
  g.stroke(new Path2D('M -75 13 C -32 -60 3 -68 -55 35 Q -27 -80 -69 -7 Q -7 -40 -41 10 C 23 -54 -39 33 14 -5 Q 29 -13 14 6 Q 92 -90 40 -3 L 64 -11 L 54 7 L 96 -12 M -84 29 L 110 5'))
  g.restore()
  g.fillStyle='#201e1b'
  g.fillRect(105,606,302,66)
  g.strokeStyle='#bc9d5d'
  g.strokeRect(108,609,296,60)
  type(index===1?'BRUNO FERNANDES':'MANCHESTER UNITED',638,20,'#efd899')
  type(['07   /   AWAY','08   /   HOME','10   /   THIRD'][index],658,12,'#d4bf93')
  if(photo){
    const img=new Image()
    img.onload=()=>{g.drawImage(img,0,0,512,720);map.needsUpdate=true}
    img.src=photo
  }
  return map
}

export function walnut(fine:boolean){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=256
  const g=canvas.getContext('2d')!
  g.fillStyle='white'
  g.fillRect(0,0,1024,256)
  for(let i=-40;i<540;i++){
    const y=i*.53
    g.beginPath()
    g.moveTo(0,y)
    g.bezierCurveTo(330,y+11*Math.sin(y*.1),620,y-16*Math.cos(y*.135),1024,y+4)
    g.lineWidth=fine?.65:.7+Math.sin(i*4)*.4
    g.strokeStyle='rgba(60,25,6,'+(.24+.21*Math.sin(i*57))+')'
    g.stroke()
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=8
  return map
}
