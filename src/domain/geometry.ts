import {arch, beam, depth, door, elbow, glassBlocks, mounted, opening, room, solid, transition, width} from './model.ts'
import type {Item, Layout, Settings} from './model.ts'

export type Point=[number,number]
type Box=Pick<Item,'x'|'z'|'w'|'d'|'angle'>
export const rad=(a:number)=>a*Math.PI/180
export const cm=(v:number)=>Number(v.toFixed(1))
export function local(i:Box,u:number,v:number):Point{
  const c=Math.cos(rad(i.angle)),s=Math.sin(rad(i.angle))
  return [i.x+u*c+v*s,i.z-u*s+v*c]
}
export function corners(i:Box):Point[]{
  const {w,d}=i
  return [local(i,-w/2,-d/2),local(i,w/2,-d/2),local(i,w/2,d/2),local(i,-w/2,d/2)]
}
const rect=(x:number,z:number,w:number,d:number)=>corners({x:x+w/2,z:z+d/2,w,d,angle:0})
const edges=(a:Point[])=>a.map((p,k)=>[p,a[(k+1)%a.length]])
const epsilon=1e-6
// Separating axis theorem for convex footprints. A shared edge is allowed.
export function overlap(a:Point[],b:Point[]){
  return [...edges(a),...edges(b)].every(([[x,z],[u,v]])=>{
    const project=([px,pz]:Point)=>px*(v-z)-pz*(u-x)
    const A=a.map(project),B=b.map(project)
    return Math.min(Math.max(...A),Math.max(...B))-Math.max(Math.min(...A),Math.min(...B))>epsilon
  })
}
const notch=rect(0,transition,elbow,depth-transition)
export const inRoom=(x:number,z:number)=>x>=-epsilon&&x<=width+epsilon&&z>=-epsilon&&z<=depth+epsilon
  &&(x>=elbow-epsilon||z<=transition+epsilon)
export const inside=(i:Box)=>corners(i).every(([x,z])=>inRoom(x,z))&&!overlap(corners(i),notch)
export function distance([x,z]:Point,[u,v]:Point){return Math.hypot(x-u,z-v)}
function pointEdge([x,z]:Point,[[a,b],[c,d]]:Point[]){
  const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  return distance([x,z],[a+u*t,b+v*t])
}
export function gap(i:Box,j:Box){
  const a=corners(i),b=corners(j)
  if(overlap(a,b))return 0
  const min=(p:Point[],q:Point[])=>Math.min(...p.flatMap(v=>edges(q).map(e=>pointEdge(v,e))))
  return cm(Math.min(min(a,b),min(b,a)))
}
export function swing(s:Settings):Point[]{
  const z=s.doorZ+(s.reverse?0:door.width)
  return [[0,z],...Array.from({length:46},(_,i):Point=>[door.width*Math.sin(rad(i*2)),z+(s.reverse?1:-1)*door.width*Math.cos(rad(i*2))])]
}
export function freeFront(i:Box,others:Item[]){
  let lo=0,hi=depth+width
  for(let k=0;k<17;k++){
    const d=(lo+hi)/2,[x,z]=local(i,0,(i.d+d)/2)
    const zone={...i,x,z,d}
    if(!inside(zone)||others.some(j=>j!==i&&solid(j)&&overlap(corners(zone),corners(j))))hi=d
    else lo=d
  }
  return cm(lo)
}
export type Issue={ids:string[],hard:boolean,text:string}
export function inspect({items,settings:s}:Layout){
  const issues:Issue[]=[]
  const add=(i:Item,text:string,hard=false,j?:Item)=>issues.push({ids:j?[i.id,j.id]:[i.id],hard,text:i.name+' · '+text})
  const all=items.filter(solid)
  const wardrobe=all.find(i=>i.kind==='wardrobe')
  const sector=swing(s)
  for(const i of items.filter(i=>!i.hidden)){
    const shape=corners(i)
    if(mounted(i)){
      if(i.kind==='amberLamp'&&(!wardrobe||i.h>s.cubbies-s.shelf||i.d>wardrobe.d||i.w>arch.wardrobe.centralWidth))add(i,'revisar apoyo en el nicho')
      if(i.kind==='galleryRail'&&(i.z-i.w/2<transition||i.z+i.w/2>depth||i.d>8))add(i,'revisar montaje sobre D')
      if(i.kind==='shelves'&&overlap(shape,rect(width-20,s.blocksZ,20,glassBlocks.width)))add(i,'cruce con bloques de vidrio')
      if(i.kind==='romanShade'&&opening.bottomY+i.h>arch.miniSplit.bottomY)add(i,'revisar altura bajo minisplit')
      continue
    }
    if(!inside(i))add(i,'fuera del contorno',true)
    if(!solid(i))continue
    if(i.h>room.ceilingHeight||i.h>beam.bottomY&&overlap(shape,rect(beam.xStart,s.beamZ-beam.widthZ/2,beam.xEnd-beam.xStart,beam.widthZ)))add(i,'interfiere con techo o trabe',true)
    if(overlap(shape,sector))add(i,'invade el giro de la puerta F')
    if(i.h>opening.bottomY&&overlap(shape,rect(opening.xStart,depth-5,opening.width,5)))add(i,'tapa la ventana C')
    if(i.h>glassBlocks.bottomY&&overlap(shape,rect(width-4,s.blocksZ,4,glassBlocks.width)))add(i,'tapa bloques de vidrio B')
    for(const j of all.slice(all.indexOf(i)+1))if(overlap(shape,corners(j)))add(i,'choque con '+j.name,true,j)
    if(['desk','bookcase','shoeCabinet','credenza','displayCabinet'].includes(i.kind)){
      const free=freeFront(i,all.filter(j=>i.kind!=='desk'||j.kind!=='chair'))
      if(free<s.minGap)add(i,free+' cm libres al frente')
    }
    if(i.kind==='wardrobe'){
      for(const sign of [-1,1]){
        const w=i.w*arch.wardrobe.sideModuleWidths[0]/arch.wardrobe.footprint[2]
        const [x,z]=local(i,sign*(i.w-w)/2,0)
        const free=freeFront({...i,x,z,w},all.filter(j=>j!==i))
        if(free<s.minGap)add(i,'cajones '+(sign<0?'izq.':'der.')+' · '+free+' cm libres')
      }
    }
    if(i.kind==='bed'){
      const free=freeFront(i,all)
      if(free<s.minGap)add(i,free+' cm al pie')
    }
    if(i.kind==='desk'&&items.some(j=>j.kind==='shelves'&&!j.hidden)&&(i.angle!==-90||Math.abs(i.z-445)>15||Math.abs(i.x+i.d/2-width)>5))add(i,'revisar alineación con repisas B')
  }
  return issues.sort((a,b)=>Number(b.hard)-Number(a.hard))
}
export function place(template:Item,items:Item[]){
  const item={...template,id:mounted(template)?template.kind:crypto.randomUUID(),hidden:false}
  if(mounted(item))return item
  const others=items.filter(solid).map(corners)
  const fits=()=>inside(item)&&(!solid(item)||!others.some(b=>overlap(corners(item),b)))
  if(fits())return item
  for(let z=depth-10;z>0;z-=5)for(let x=10;x<width;x+=5){
    item.x=x;item.z=z
    if(fits())return item
  }
  return {...item,x:width/2,z:transition-40}
}
