import {arch, beam, depth, door, glassBlocks, opening, P, railY, room, wardrobe, width, elbow, transition} from '../domain/model.ts'
import type {Item,Layout,LightId} from '../domain/model.ts'
import {rad} from '../domain/geometry.ts'

export type XYZ=[number,number,number]
export type Part={at:XYZ,size:XYZ,color:string,material:string,rotation:XYZ,shape:'box'|'round'|'ball'|'tube',light?:LightId}
const {warmWhite:white,black,cream,olive,walnut,accentRed:red}=P
const art=[olive,'#cf773e','#334640','#e0b569','#8d4330','#92a4a2']
const repeat=(count:number,fn:(n:number)=>void)=>{for(let i=0;i<count;i++)fn(i)}
function kit(){
  const parts:Part[]=[]
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,material='Mate',
    shape:Part['shape']='box',rotation:XYZ=[0,0,0],light?:LightId){
    parts.push({at:[x,y,z],size:[w,h,d],color,material,shape,rotation,light})
  }
  function tube(x:number,y:number,z:number,w:number,h:number,color:string,light?:LightId){
    box(x,y,z,w,h,w,color,'Mate','tube',[0,0,0],light)
  }
  function frame(x:number,y:number,z:number,w:number,h:number,n:number){
    box(x,y,z,w,h,2,black)
    box(x,y,z+1.1,w*.91,h*.925,.4,cream)
    box(x,y,z+1.4,w*.76,h*.79,.4,art[(n+2)%6])
    box(x,y+h*.1,z+1.7,w*.51,w*.51,.4,art[n%6],'Mate','ball')
    box(x,y-h*.21,z+2,w*.64,h*.12,.45,cream,'Mate','box',[0,0,-.17])
    box(x,y-h*.32,z+2,w*.55,h*.025,.4,black)
  }
  function books(x:number,y:number,z:number,n:number,w:number,h:number){
    repeat(n,k=>box(x+w*((k+.5)/n-.5),y+h*(.36+k%3*.065),z,w/n*.93,h*(.72+k%3*.13),14,art[(k+3)%6]))
  }
  return {parts,box,tube,frame,books}
}

// Local furniture space faces +Z. Each group rotates about the center of its footprint.
export function furniture(i:Item,l:Layout,current:boolean){
  const {box,tube,parts,frame,books}=kit()
  const {w,d,h,color:c,finish:m}=i, s=l.settings
  const side=[-1,1]
  const feet=(height:number)=>side.forEach(a=>side.forEach(b=>box(a*w*.42,height/2,b*d*.37,4,height,4,walnut,'Madera','box',[b*.09,0,-a*.09])))
  const speaker=(x:number,y:number,z:number)=>{
    box(x,y+10,z,13,20,13,black)
    for(const k of [6,15])box(x,y+k,z+6.5,k===6?9:5,k===6?9:5,1,'#77756a','Metal','ball')
  }
  switch(i.kind){
    case 'wardrobe':{
      const sw=w*wardrobe.sideModuleWidths[0]/wardrobe.footprint[2],mid=w-2*sw
      const {cabinet:t,cubbies:b,shelf:y}=s
      box(0,h/2,-d/2+1,w,h,2,'#b59b7a','Madera')
      side.forEach(a=>{
        const x=a*(w-sw)/2
        box(x,h/2,-2,sw,h,d-4,c,m)
        for(const j of side){
          box(x+j*sw/4,(t+52)/2,d/2-2,sw/2-1,t-53,4,c,m,'round')
          box(x+j*6,122,d/2+1,1.5,16,2,'#625c4a','Metal')
        }
        repeat(2,k=>{
          box(x,13+k*26,d/2-2,sw-1,25,4,c,m,'round')
          box(x,15+k*26,d/2+1,18,1.5,2,'#625c4a','Metal')
        })
      })
      for(const [offset,span,count] of [[-w/2,sw,2],[-mid/2,mid,4],[mid/2,sw,2]]){
        repeat(count,k=>{
          const x=offset+(k+.5)*span/count
          box(x,(h+t)/2,d/2-2,span/count-1,h-t-1,4,c,m,'round')
          box(x+(k%2?-1:1)*(span/count/2-5),t+13,d/2+1,1.5,10,2,black,'Metal')
        })
      }
      box(0,y/2,0,mid,y,d,c,m)
      box(0,(h+t)/2,-2,mid,h-t,d-4,c,m)
      box(0,(t+b)/2,0,3,t-b,d,c,m)
      for(const yy of [y,b,t])box(0,yy-1.5,0,mid,3,d,c,m)
      box(0,b-3,22,mid-5,1,2,cream,'Mate','box',[0,0,0],'nicheLED')
      frame(-5,y+31,1,43,51,3);frame(18,y+17,10,30,31,2)
      books(-46,y,14,8,31,29)
      side.forEach(a=>{
        box(a*34,b+8,14,12,16,10,art[a+1],'Mate','round')
        box(a*34,b+19,14,12,12,12,art[a+1],'Mate','ball')
      })
      if(current)books(48,y,17,10,26,18)
      break
    }
    case 'amberLamp':
      tube(0,1,0,w*.65,2,c);tube(0,h*.35,0,w*.14,h*.65,walnut)
      box(0,h*.74,0,w,h*.52,d,c,m,'ball',[0,0,0],'amberLamp')
      break
    case 'bed':
      box(0,h*.28,0,w,h*.56,d,P.lightWood,'Madera','round')
      box(0,h*.66,0,w-1,h*.26,d-1,cream,'Tela','round')
      box(0,h*.793,d*.11,w,h*.31,d*.78,c,m,'round')
      box(0,h*.93,-d*.22,w*.99,h*.14,d*.11,c,m,'round')
      side.forEach(a=>box(a*w*.24,h*.87,-d*.37,w*.45,h*.26,d*.215,cream,'Tela','round',[-.1,a*.045,0]))
      box(-w*.07,h*.96,d*.31,w*.83,h*.08,d*.19,current?'#773643':'#b26541','Tela','round',[0,.025,0])
      repeat(3,n=>box(-w*.07,h*1.005,d*(.36+n*.015),w*.8,.45,1.1,cream,'Tela','box',[0,.025,0]))
      break
    case 'desk':
      box(0,h-2,0,w,4,d,c,m,'round')
      side.forEach(a=>tube(w*.45,(h-4)/2,a*d*.39,5,h-4,c))
      box(-w*.384,(h-4)/2,0,w*.195,h-4,d*.91,c,m)
      repeat(5,n=>box(-w*.384,(h-4)*(.1+n*.2),d*.46,w*.17,1.5,1,'#908f86'))
      box(0,h+13,-d*.29,5,26,5,black)
      box(0,h+34,-d*.25,73,42,4,black,'Mate','round')
      box(0,h+34,-d*.25+2.2,70,39,.5,current?'#495ca1':'#30494c','Mate','box',[0,0,0],'deskBias')
      box(0,h+1,d*.2,67,1,23,'#444640')
      box(-4,h+2,d*.2,43,1.6,14,black)
      repeat(4,n=>box(-4,h+3,d*.2-5+n*3,39,.5,.45,'#a1a297'))
      box(26,h+3,d*.2,6,4,10,cream,'Mate','ball')
      box(w*.41,h+22.5,0,23,45,45,white,m,'round')
      box(w*.41,h+23,22.6,20,40,1,'#55606a')
      repeat(2,n=>box(w*.41,h+14+18*n,23.2,14,14,1,current?'#368cc5':'#b6b9af','Metal','ball'))
      side.forEach(a=>speaker(a*47,h,-10))
      box(60,h+20,-11,2,42,2,black,'Metal','box',[0,0,-.4])
      box(55,h+44,-11,2,29,2,black,'Metal','box',[0,0,1.2])
      box(42,h+40,-11,6,14,7,black,'Mate','round')
      break
    case 'shelves':
      frame(0,42,-7,57,77,1)
      side.forEach(a=>{
        box(a*55,28,0,43,3,d,c,m)
        books(a*56,30,-2,6,26,18)
      })
      break
    case 'chair':
      tube(0,24,0,7,42,c)
      repeat(5,n=>{
        const a=n*2*Math.PI/5
        box(Math.sin(a)*w*.2,7,Math.cos(a)*d*.2,4,4,w*.43,c,m,'round',[0,a,0])
        tube(Math.sin(a)*w*.4,3,Math.cos(a)*d*.4,6,6,black)
      })
      box(0,h*.4,0,w*.88,10,d*.87,c,m,'round')
      box(0,h*.665,-d*.36,w*.78,h*.48,8,c,m,'round',[-.11,0,0])
      box(0,h*.93,-d*.42,w*.52,h*.14,10,c,m,'round')
      side.forEach(a=>{tube(a*w*.45,h*.48,0,3,23,black);box(a*w*.45,h*.58,0,7,4,31,c,m,'round')})
      break
    case 'footballRack':
      side.forEach(a=>side.forEach(b=>box(a*(w/2-2),h/2,b*(d/2-2),3,h,3,black,'Metal')))
      for(const y of [9,h-2])box(0,y,0,w,4,d,c,m)
      box(0,h-12,0,w,3,3,black,'Metal')
      repeat(6,n=>{
        const x=(n-2.5)*w/7,col=[red,cream,'#315348',red,black,red][n]
        box(x,h-22,0,1,20,1,black)
        box(x,h*.5,0,7,h*.53,d*.72,col,'Tela','round',[0,.14,0])
        box(x,h*.7,0,9,17,d*.96,col,'Tela','round',[0,.14,0])
      })
      frame(0,h+39,-d*.4,55,75,4)
      box(0,h+39,-d*.4+3,24,35,1,red)
      box(0,h+51,-d*.4+3,40,12,1,red)
      for(const a of side)frame(a*22,h+8,d*.3,10,15,1)
      box(0,h-5,10,w-5,1,2,cream,'Mate','box',[0,0,0],'rackLED')
      break
    case 'galleryRail':
      box(0,h-1,0,w,2,3,c,'Metal')
      repeat(4,n=>{
        const x=w*(n-1.5)/4,y=52+n%2*16
        side.forEach(a=>box(x+a*14,(y+h)/2,0,.55,h-y,.55,'#8a8985','Metal'))
        frame(x,y,1,n%2?44:54,n%2?58:74,n)
      })
      break
    case 'bookcase':case 'currentShoeRack':case 'displayCabinet':{
      const count=i.kind==='currentShoeRack'?3:5
      box(0,h/2,-d/2+1,w,h,2,c,m)
      side.forEach(a=>box(a*(w/2-1),h/2,0,2,h,d,c,m))
      repeat(count+1,n=>{
        box(0,1+n*(h-2)/count,0,w,2,d,c,m)
        if(n<count)books((n%2-.5)*w*.18,2+n*(h-2)/count,0,n%3+5,w*.67,h/count*.79)
      })
      if(i.kind==='displayCabinet')box(0,h/2,d/2,w,h,1,white,'Vidrio')
      break
    }
    case 'shoeCabinet': case 'credenza':{
      feet(14)
      box(0,(h+13)/2,-2,w,h-13,d-4,c,m)
      const audio=i.kind==='credenza', ww=audio?w*.59:w
      repeat(3,n=>{
        const y=13+(h-13)*(n+.5)/3
        box((w-ww)/2,y,d/2-2,ww-1,(h-13)/3-1,4,c,m,'round')
        box((w-ww)/2,y,d/2+1,14,1.4,2,black)
      })
      if(audio){
        box(-w*.3,(h+13)/2,d/2-1,w*.37,h-19,1,black)
        books(-w*.3,16,d/2-6,12,w*.31,h-18)
        side.forEach(a=>speaker(a*w*.38,h,0))
        box(0,h+4,0,44,8,26,black)
        box(0,h+4,13,40,6,1,'#b5b3ac','Metal')
        box(-5,h+4,14,21,1,1,black)
      }else box(0,h+1,0,w*.45,2,d*.75,black,'Mate','round')
      break
    }
    case 'floorLamp':
      tube(0,2,0,w,4,black);tube(0,h*.45,0,2,h*.9,black)
      tube(0,h-14,0,w,28,c,'floorLamp')
      break
    case 'snakePlant':
      tube(0,h*.16,0,w*.96,h*.32,'#b97654')
      tube(0,h*.32,0,w*.8,1,walnut)
      repeat(15,n=>{
        const a=n*2.4,r=w*(n%3+1)*.086,len=h*(.44+.08*(n%4))
        box(Math.sin(a)*r,h*.31+len/2,Math.cos(a)*r,5,len,2,n%3===1?'#93964f':c,m,'ball',[Math.cos(a)*.22,a,-Math.sin(a)*.22])
      })
      break
    case 'rug':box(0,h/2,0,w,h,d,c,'Tapete');break
    case 'mirror':
      box(0,h/2,0,w,h,d,c,m)
      box(0,h/2,d/2,w-5,h-6,.6,'#aac1c0','Metal')
      break
    case 'romanShade':{
      const drop=l.night?h:h*.37
      box(0,h-drop/2,0,w,drop,d,c,m)
      if(!current)repeat(4,n=>box(0,h-drop*(n+1)/4,d/2,w,2,2,c,m,'round'))
      break
    }
    case 'boxes':
      repeat(3,n=>box(0,h*(n+.5)/3,0,w-n*3,h/3-1,d-n*5,c,m))
      break
    default:
      feet(14)
      box(0,h*.35,0,w,h*.37,d,c,m,'round')
      box(0,h*.67,-d*.37,w,h*.66,d*.26,c,m,'round')
      side.forEach(a=>box(a*w*.43,h*.47,0,w*.14,h*.5,d,c,m,'round'))
  }
  return parts
}
export function position(i:Item,l:Layout):XYZ{
  if(i.kind==='amberLamp'){
    const a=l.items.find(j=>j.kind==='wardrobe')!
    const t=rad(a.angle)
    return [a.x+Math.cos(t)*49+Math.sin(t)*14,l.settings.shelf,a.z-Math.sin(t)*49+Math.cos(t)*14]
  }
  return [i.x,i.kind==='shelves'?140:i.kind==='galleryRail'?railY-i.h:i.kind==='romanShade'?opening.bottomY:0,i.z]
}
export function shell(l:Layout,wall:string){
  const {box,parts,tube}=kit(),s=l.settings,H=room.ceilingHeight,T=room.wallThicknessVisual
  const paint='#e7e4dc',blue='#c5cdd0'
  function gapWall(start:number,span:number,y:number,h:number,total:number){
    const end=start+span
    function piece(a:number,b:number,y1:number,y2:number){
      if(b<=a||y2<=y1)return
      const mid=(a+b)/2,Y=(y1+y2)/2
      if(wall==='C')box(mid,Y,depth+T/2,b-a,y2-y1,T,paint)
      else box(wall==='F'?-T/2:width+T/2,Y,mid,T,y2-y1,b-a,wall==='F'?blue:paint)
    }
    piece(wall==='C'?elbow:0,start,0,H);piece(end,total,0,H)
    piece(start,end,0,y);piece(start,end,y+h,H)
  }
  if(wall==='A')box(width/2,H/2,-T/2,width+T*2,H,T,blue)
  if(wall==='D')box(elbow-T/2,H/2,(depth+transition)/2,T,H,depth-transition,paint)
  if(wall==='E')box(elbow/2,H/2,transition+T/2,elbow,H,T,blue)
  if(wall==='B'){
    const {width:w,height:h,bottomY:y}=glassBlocks
    gapWall(s.blocksZ,w,y,h,depth)
    repeat(8,n=>box(width+4,y+h/2,s.blocksZ+w*(n+.5)/8,9,h-.4,w/8-.5,'#7ea3b8','Vidrio','round'))
  }
  if(wall==='F'){
    const {width:w,height:h}=door
    gapWall(s.doorZ,w,0,h,transition)
    for(const z of [s.doorZ,s.doorZ+w])box(0,h/2,z,T+4,h,5,white)
    box(0,h+2,s.doorZ+w/2,T+4,5,w+5,white)
    const a=rad(s.openingAngle)*(s.reverse?1:-1),dir=s.reverse?1:-1
    const point=(z:number)=>[Math.sin(a)*dir*z,s.doorZ+(s.reverse?0:w)+Math.cos(a)*dir*z]
    const [x,z]=point(w/2)
    box(x,h/2,z,4,h,w,white,'Mate','box',[0,a,0])
    for(const u of [.26,.74])for(const y of [50,148]){
      const [px,pz]=point(w*u)
      box(px,y,pz,5,79,w*.38,'#dedad0','Mate','round',[0,a,0])
    }
    const [kx,kz]=point(w-9)
    box(kx+Math.cos(a)*5,98,kz-Math.sin(a)*5,7,7,7,'#817864','Metal','ball')
  }
  if(wall==='C'){
    const {xStart:x,width:w,bottomY:y,height:h}=opening
    gapWall(x,w,y,h,width)
    box(x+w/2,y+h/2,depth+5,w,h,1,l.night?'#213445':'#a1c5ce','Vidrio')
    for(const X of [x,x+w/2,x+w])box(X,y+h/2,depth+3,4,h,10,white)
    for(const Y of [y,y+h])box(x+w/2,Y,depth+3,w,4,10,white)
    const a=arch.miniSplit
    box(a.centerX,a.bottomY+a.height/2,depth-a.depth/2,a.width,a.height,a.depth,white,'Mate','round')
    box(a.centerX,a.bottomY+5,depth-a.depth,a.width*.89,4,1,'#737572')
  }
  if(wall==='beam')box((beam.xStart+beam.xEnd)/2,H-beam.drop/2,s.beamZ,beam.xEnd-beam.xStart,beam.drop,beam.widthZ,white)
  for(const o of [...arch.outlets,...arch.switches].filter(o=>o.wall===wall)){
    const x=wall==='F'?1:wall==='B'?width-1:elbow+1
    box(x,o.heightY,o.z,2,12,8,'#d6c9ae')
    box(x,o.heightY,o.z,2.2,6,3,o.id==='S1'?white:black)
  }
  if(wall==='ceiling')for(const f of arch.ceilingLights){
    tube(f.x,H-7,f.z,9,14,black)
    if(f.id==='L1')repeat(5,n=>{
      const a=n*Math.PI*.4
      box(f.x+Math.sin(a)*31,H-13,f.z+Math.cos(a)*31,13,2,51,walnut,'Madera','round',[0,a,0])
    })
    tube(f.x,H-18,f.z,f.id==='L1'?25:13,10,white,f.id as LightId)
  }
  return parts
}
