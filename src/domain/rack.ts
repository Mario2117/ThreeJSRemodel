import type {Item} from './model.ts'
import measurements from './measurements.json' with {type:'json'}

export const spanB=measurements.rackSpanB
export const variants=[160,170,175,180]
export const standard={w:175,d:45,h:120}
export const grainTypes=['Nogal','Veta fina','Liso']
export const finishesMetal=['Mate','Satinado','Pulido']
export const views={iso:'Isométrica',front:'Frontal',side:'Lateral',top:'Superior',free:'Libre'}
export type RackView=keyof typeof views
export const labels=['Izquierda','Bruno Fernandes · 8','Derecha']
export const precise=(n:number)=>Number(n.toFixed(2))
export const cloth={depth:54,drop:84,thickness:4.8,hanger:43}
export const originalFrames=[[63.5,43.18],[78.74,58.42],[63.5,43.18]]
export function rackDefaults(){
  return {
    wood:2.5,profile:2.5,diameter:3.2,rail:110,bottom:15,offset:27.5,
    steel:'#252427',rod:'#565452',hanger:'#623920',grain:grainTypes[0],metal:finishesMetal[0],
    count:25,spacing:0,collection:true,shirts:true,hangers:true,frames:true,cards:true,
    displays:originalFrames.map(([h,w])=>({
      h,w,x:0,z:15,tilt:5,image:'',
      card:{w:7.6,h:11,x:0,z:36,tilt:12,image:''}
    }))
  }
}
export type Rack=ReturnType<typeof rackDefaults>
export type Display=Rack['displays'][number]
export type Piece=Display['card']
const range=(v:unknown,min:number,max:number)=>typeof v==='number'&&v>=min&&v<=max
const validPiece=(p:Piece,min:number)=>range(p.h,min,200)&&range(p.w,min,200)&&range(p.x,-800,800)
  &&range(p.z,0,800)&&range(p.tilt,0,30)&&typeof p.image==='string'&&(!p.image||
  p.image.length<=400100&&/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(p.image))
export function validRack(r:Rack){
  return [r.wood,r.profile,r.diameter].every(v=>range(v,.5,15))&&[r.rail,r.bottom,r.offset].every(v=>range(v,0,800))
    &&[r.rod,r.steel,r.hanger].every(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))
    &&grainTypes.includes(r.grain)&&finishesMetal.includes(r.metal)&&Number.isInteger(r.count)
    &&range(r.count,0,50)&&range(r.spacing,0,50)&&[r.collection,r.shirts,r.hangers,r.frames,r.cards].every(v=>typeof v==='boolean')
    &&Array.isArray(r.displays)&&r.displays.length===3&&r.displays.every(f=>validPiece(f,10)&&validPiece(f.card,3))
}

// Local +Z faces the aisle. Display depths are measured from the rear edge.
export function rackMetrics(i:Item){
  const r=i.rack!,{w,d,h}=i
  const usable=Math.max(0,w-2*r.profile-3)
  const pitch=r.spacing||usable/Math.max(1,r.count)
  const shirts=r.collection&&r.shirts&&r.count>0,hangers=r.collection&&r.hangers&&r.count>0
  const railZ=r.offset-d/2, half=(shirts?cloth.depth:hangers?cloth.hanger:r.diameter)/2
  const extent=(shirts||hangers)?((r.count-1)*pitch+(shirts?cloth.thickness:2))/2:0
  const sum=r.displays.reduce((v,f)=>v+f.w,0)
  const space=Math.max(0,Math.round((w-sum)*25)/100)
  const center=r.displays[1].w/2
  const pieces=r.displays.flatMap((f,n)=>{
    const anchor=(n-1)*(center+space+f.w/2)
    return [f,f.card].map((p,k)=>{
      const card=!!k, t=card?.6:3, a=p.tilt*Math.PI/180
      const x=anchor+p.x,z=p.z-d/2
      const lift=card?.5:0, height=p.h*Math.cos(a)+t*Math.sin(a)+lift
      const back=z-Math.max(card?3:12,p.h*Math.sin(a)+t/2*Math.cos(a))
      const front=z+Math.max(card?3:2.4,t/2)
      const width=Math.max(p.w,card?6:0)
      return {n,card,p,x,z,t,a,lift,back,front,left:x-width/2,right:x+width/2,height,visible:r.collection&&(card?r.cards:r.frames)}
    })
  })
  const shown=pieces.filter(p=>p.visible)
  const left=Math.min(-w/2,-extent,...shown.map(p=>p.left)),right=Math.max(w/2,extent,...shown.map(p=>p.right))
  const back=Math.min(-d/2,railZ-half,...shown.map(p=>p.back)),front=Math.max(d/2,railZ+half,...shown.map(p=>p.front))
  const top=Math.max(h+Math.max(0,...shown.map(p=>p.height)),r.rail+r.diameter/2+(hangers?.6:0),r.bottom)
  const warnings:string[]=[]
  if(w>spanB)warnings.push('Largo superior al tramo de '+spanB+' cm.')
  if(r.collection&&r.frames&&r.displays.some(f=>f.h<=f.w))warnings.push('Revisar orientación vertical de los marcos.')
  if((shirts||hangers)&&front-d/2>10)warnings.push('Saliente de más de 10 cm hacia el paso. Revisar el fondo del riel.')
  if(usable<=0||d<2*r.profile+2||r.bottom<r.wood+r.profile+1||r.bottom>=r.rail-r.diameter/2||
    r.rail+r.diameter/2+(hangers?.6:0)>h-r.wood-r.profile||r.offset<r.diameter/2||r.offset+r.diameter/2>d)
    warnings.push('Revisar el espacio para perfiles, repisas y riel.')
  if(shirts&&r.rail-cloth.drop<r.bottom)warnings.push('La tela invade la repisa inferior.')
  if((shirts||hangers)&&r.count>1&&(pitch<5.5||r.count>30))warnings.push('Densidad excesiva · separar las prendas o reducir la cantidad.')
  if(extent>usable/2+.001)warnings.push('La distribución rebasa el riel útil.')
  if(railZ-half<-d/2)warnings.push('La colección rebasa la trasera del mueble.')
  if(shown.some(p=>p.left<-w/2||p.right>w/2||p.back<-d/2||p.front>d/2))warnings.push('Marco, carta o soporte fuera de la cubierta.')
  if(shown.some((p,k)=>shown.slice(k+1).some(q=>q.left<p.right&&q.right>p.left&&q.back<p.front&&q.front>p.back)))
    warnings.push('Se superponen marcos, cartas o sus soportes.')
  if(r.collection&&r.frames&&r.cards&&pieces.some((p,k)=>p.card&&p.back<pieces[k-1].front))warnings.push('Coloca las cartas delante de sus marcos.')
  return {usable,pitch,shirts,hangers,railZ,pieces,left,right,back,front,top,warnings,sum,space,
    dx:(left+right)/2,dz:(back+front)/2,width:right-left,depth:front-back}
}
