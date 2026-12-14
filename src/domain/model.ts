import seed from '../../room-studio-handoff/data/room.v4.json' with { type: 'json' }
import shopping from '../../room-studio-handoff/data/shopping.v1.json' with { type: 'json' }

import measures from './measurements.json' with {type:'json'}
import {rackDefaults,spanB,standard,validRack} from './rack.ts'
import type {Rack} from './rack.ts'

export const {palette: P, coordinateSystem: {threeScale: scale}} = seed
export const arch=structuredClone(seed.architecture)
export const {wardrobe, beam, window: opening, door, glassBlocks} = arch
// Measurements on F and the matching stretch of B start at the wardrobe face.
// Keep the A–F origin, and derive the continuous length of B from the two rooms.
export const [width,previousDepth]=seed.room.polygonXZ[2]
export const [elbow]=seed.room.polygonXZ[3]
export const wardrobeFront=wardrobe.footprint[1]+wardrobe.footprint[3]
export const clearSpan=measures.wardrobeFrontToE
export const transition=wardrobeFront+clearSpan
export const depth=transition+measures.wallD
const shiftE=transition-seed.room.walls[5].from[1]
const shiftC=depth-previousDepth
const walls=structuredClone(seed.room.walls)
export const [,wallB,wallC,wallD,wallE,wallF]=walls
wallB.modelLength=depth
wallB.to=[width,depth]
wallC.from=[width,depth]
wallC.to=[elbow,depth]
wallD.modelLength=wallD.reportedLength=measures.wallD
wallD.from=[elbow,depth]
wallD.to=[elbow,transition]
wallE.modelLength=wallE.reportedLength=measures.wallE
wallE.from=[measures.wallE,transition]
wallE.to=[0,transition]
wallF.reportedLength=clearSpan
wallF.modelLength=transition
wallF.from=[0,transition]
// The unmeasured horizontal gap closes the floor only, never extend E.
const polygonXZ=walls.flatMap(w=>w.id==='D'?[w.from,w.to]:[w.from])
const areaM2=polygonXZ.reduce((a,[x,z],i)=>{
  const [u,v]=polygonXZ[(i+1)%polygonXZ.length]
  return a+x*v-z*u
},0)/20000
export const room={...seed.room,walls,polygonXZ,areaM2,closure:{
  dx:elbow-wallE.modelLength,dz:transition+wallD.modelLength-depth,status:'unresolved'
}}
// Keep offset measurements tied to their original reference wall.
door.zStart+=shiftE
door.hinge='near z='+(door.zStart+door.width)+' provisional'
beam.zCenter=transition
for(const s of arch.switches)if(s.wall==='F')s.z+=shiftE
for(const o of arch.outlets)if(['T1','T2','T3'].includes(o.id))o.z+=shiftC
for(const light of arch.ceilingLights)light.z=light.id==='L1'?transition/2:(transition+depth)/2
export const scenarios = {current:'Cuarto actual', approved:'Remodelación aprobada', experimental:'Experimental'}
export type Scenario = keyof typeof scenarios
export const names = {
  wardrobe:'Ropero empotrado', bed:'Cama', desk:'Escritorio', chair:'Silla ergonómica', bookcase:'Librero',
  mirror:'Espejo', sofa:'Sofá', currentShoeRack:'Zapatero abierto', boxes:'Cajas', shoeCabinet:'Zapatero',
  footballRack:'Estación de fútbol', credenza:'Credenza Hi-Fi', snakePlant:'Sansevieria', rug:'Tapete marroquí',
  floorLamp:'Lámpara de pie', loungeChair:'Sillón coñac', displayCabinet:'Vitrina', amberLamp:'Lámpara hongo',
  galleryRail:'Galería D', romanShade:'Persiana C', shelves:'Arte y repisas B'
}
export type Kind = keyof typeof names
export const states = ['Existente','Aprobado','Candidato','Comprado','Instalado'] as const
export const finishes = ['Madera','Tela','Mate','Metal'] as const
export type Item = {
  id:string, kind:Kind, name:string, x:number, z:number, w:number, d:number, h:number, angle:number,
  color:string, finish:typeof finishes[number], state:typeof states[number], hidden:boolean, cost:number,
  url:string, source:string, photo:string, rack?:Rack
}
export const fixed = (i:Item) => i.kind==='bed'||i.kind==='wardrobe'
export const mounted = (i:Item) => ['galleryRail','romanShade','shelves','amberLamp'].includes(i.kind)
export const solid = (i:Item) => !mounted(i) && i.kind!=='rug' && !i.hidden
export const lights = {L1:'Ventilador',L2:'Oficina',floorLamp:'Lámpara de pie',amberLamp:'Lámpara hongo',nicheLED:'LED del nicho',deskBias:'Monitor',rackLED:'Riel de fútbol'}
export type LightId = keyof typeof lights
export type Lighting = Record<LightId,{on:boolean,power:number,k:number}>
export const defaults = {
  doorZ:door.zStart, blocksZ:glassBlocks.zStart, beamZ:beam.zCenter,
  shelf:wardrobe.centralShelfHeight, cubbies:wardrobe.openCubbiesBottomY, cabinet:wardrobe.upperCabinetBottomY,
  openingAngle:0, reverse:false, minGap:60
}
export type Settings = typeof defaults
export type Layout = {items:Item[], settings:Settings, lighting:Lighting, night:boolean}
export type Project = {version:1, geometryVersion:2, active:Scenario, layouts:Record<Scenario,Layout>}
const colors:Partial<Record<Kind,string>> = {
  wardrobe:P.lightWood, bed:P.olive, desk:P.warmWhite, bookcase:P.warmWhite, chair:P.black, mirror:P.black,
  rug:P.cream, sofa:'#93897e', boxes:'#b7885c', snakePlant:'#687841', floorLamp:P.cream, amberLamp:P.amber,
  galleryRail:P.warmWhite, romanShade:P.cream, loungeChair:P.cognac, shelves:P.warmWhite
}
function create(kind:Kind,[x,z,sx,sz,h]:number[],angle=0,state:Item['state']='Candidato',source='Medidas y ubicación estimadas'):Item {
  const side = Math.abs(angle)===90
  const finish = (['rug','bed','sofa','loungeChair','romanShade','floorLamp'].includes(kind)?'Tela':
    ['chair','mirror','snakePlant','amberLamp','galleryRail'].includes(kind)?'Mate':'Madera')
  return {id:kind,kind,name:names[kind],x:x+sx/2,z:z+sz/2,w:side?sz:sx,d:side?sx:sz,h,angle,
    color:colors[kind]??P.walnut,finish,state,hidden:false,cost:0,url:'',photo:'',source}
}
const deskSeed=seed.existingFurniture.find(f=>f.id==='desk')!.footprint
const deskStart=deskSeed[1]+shiftC
export const deskCenter=deskStart+deskSeed[3]/2
function placementShift(kind:Kind,current:boolean){
  if(kind==='mirror')return shiftE
  if(kind==='galleryRail')return (shiftE+shiftC)/2
  if(kind==='bookcase'&&current)return 0
  return ['desk','chair','shelves','sofa','bookcase','credenza','snakePlant','floorLamp','romanShade','footballRack'].includes(kind)?shiftC:0
}
export const rackOrigin={x:width-2.5-standard.d/2,z:deskStart-spanB/2}
function fromSeed(f:{id:string,footprint:number[],height:number}, proposed=false){
  const k=f.id as Kind
  if(k==='footballRack')return {...create(k,[0,0,standard.d,standard.w,standard.h],-90,'Aprobado',
    'Tramo B de 190.5 cm · posición estimada desde el escritorio'),...rackOrigin,rack:rackDefaults()}
  const angle=['desk','bookcase'].includes(k)?-90:['chair','shoeCabinet'].includes(k)?90:['mirror','credenza','sofa'].includes(k)?180:0
  const source= k==='bed'?'Dimensiones reportadas · posición derivada':k==='desk'?'Ancho y fondo reportados · altura y posición estimadas':
    k==='bookcase'?'Dimensiones reportadas · ubicación provisional':proposed?'Dimensiones y ubicación propuestas':'Dimensiones y ubicación estimadas'
  const [x,z,sx,sz]=f.footprint
  return create(k,[x,z+placementShift(k,!proposed),sx,sz,f.height],angle,proposed&&k!=='bookcase'?'Aprobado':'Existente',source)
}
const existing=seed.existingFurniture.map(f=>fromSeed(f))
const proposals=seed.proposedFurniture.flatMap(f=>f.footprint && f.height?[fromSeed({id:f.id,footprint:f.footprint,height:f.height},true)]:[])
const gallery=seed.proposedFurniture.find(f=>f.id==='galleryRail')!
export const railY=gallery.heightY!
const lamp=seed.proposedFurniture.find(f=>f.id==='amberLamp')!
const accents=[
  create('galleryRail',[elbow,gallery.zRange![0]+placementShift('galleryRail',false),gallery.maxProjection!,gallery.length!,railY-95],90,'Aprobado','Montaje en D a 245 cm aprox.'),
  create('amberLamp',[0,0,...lamp.sizeWDHEstimate!],0,'Aprobado','En el nicho · medidas estimadas'),
]
const cabinet=create('wardrobe',[...wardrobe.footprint,wardrobe.height],0,'Existente','Dimensiones reportadas · alturas interiores estimadas')
const budgetIds:Partial<Record<Kind,number>>={rug:1,romanShade:2,floorLamp:4,amberLamp:5,snakePlant:6,footballRack:7,credenza:8,galleryRail:9}
export const budget = shopping.computedTotal
export function range(i:Item){
  const index=budgetIds[i.kind]
  return index===undefined || i.state==='Existente' || i.name!==names[i.kind] ? undefined : shopping.items[index]
}
export const catalog:Item[]=[
  ...shopping.credenzaCandidates.map(({name,widthDepthHeightCm},n)=>({
    ...create('credenza',[153,depth-widthDepthHeightCm[1],...widthDepthHeightCm],180,'Candidato','Variante por confirmar · sin cotización'),name,id:'candidate'+n
  })),
  ...proposals,...accents,...existing.filter(i=>!fixed(i)&&i.kind!=='bookcase'),
  create('loungeChair',[0,0,75,78,88]), create('displayCabinet',[0,0,70,35,170])
]
function layout(current:boolean):Layout{
  const items=[cabinet,...(current ? existing : [...existing.filter(i=>['desk','bed','chair','mirror'].includes(i.id)),...proposals,...accents]),
    create('shelves',[310,deskCenter-80,20,160,82],-90,'Existente','Anclaje estimado en B'),
    create('romanShade',[opening.xStart-3,depth-5,opening.width+6,5,opening.height],180,current?'Existente':'Aprobado','Montaje estimado en C')]
  const lighting=Object.fromEntries(Object.keys(lights).map(id=>[id,{on:!current||['L1','L2','deskBias'].includes(id),power:65,k:id==='amberLamp'?seed.lighting.decorativeKelvin:seed.lighting.ambientKelvin}])) as Lighting
  const result=structuredClone({items,settings:defaults,lighting,night:false})
  if(current){
    result.items.find(i=>i.kind==='bed')!.color='#70899d'
    result.items.find(i=>i.kind==='romanShade')!.color='#63676b'
  }
  return result
}
export function initial():Project{
  const approved=layout(false)
  return {version:1,geometryVersion:2,active:'approved',layouts:{current:layout(true),approved,experimental:structuredClone(approved)}}
}
export const storageKey='my-room-studio:v1'
export const between=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max
export const validUrl=(s:string)=>!s||(/^https?:\/\//i.test(s)&&URL.canParse(s))
export function validSettings(s:Settings){
  return between(s.doorZ,0,transition-door.width)&&between(s.blocksZ,0,depth-glassBlocks.width)&&between(s.beamZ,0,depth)
    &&between(s.shelf,10,145)&&between(s.cubbies,s.shelf+25,210)&&between(s.cabinet,s.cubbies+15,245)
    &&between(s.minGap,10,150)&&between(s.openingAngle,0,90)&&typeof s.reverse==='boolean'
}
// Apply the new anchors once to untouched coordinates in V1 saves.
// User-positioned items, copies and custom architecture estimates keep their coordinates.
function migratePlacement(l:Layout,id:Scenario){
  const old=seed.architecture
  if(l.settings.doorZ===old.door.zStart)l.settings.doorZ=defaults.doorZ
  if(l.settings.beamZ===old.beam.zCenter)l.settings.beamZ=defaults.beamZ
  const templates=layout(id==='current').items
  for(const item of l.items){
    const target=templates.find(t=>t.kind===item.kind&&t.id===item.id)
    if(!target)continue
    const delta=placementShift(item.kind,id==='current')
    if(item.x===target.x&&item.z===target.z-delta)item.z=target.z
  }
}
export function parse(raw:string):Project{
  try{
    const data:Project=JSON.parse(raw)
    const legacy=data.geometryVersion===undefined
    if((!legacy&&data.geometryVersion!==2)||data.version!==1||!Object.hasOwn(scenarios,data.active))throw Error()
    for(const id of Object.keys(scenarios) as Scenario[]){
      const l=data.layouts[id]
      if(!validSettings(l.settings)||typeof l.night!=='boolean'||!Array.isArray(l.items)||l.items.length>100)throw Error()
      for(const key of Object.keys(lights) as LightId[]){
        const v=l.lighting[key]
        if(typeof v.on!=='boolean'||!between(v.power,0,100)||!between(v.k,2000,6500))throw Error()
      }
      const ids=new Set<string>()
      for(const i of l.items){
        if(typeof i.id!=='string'||!i.id||ids.has(i.id)||!Object.hasOwn(names,i.kind)||typeof i.name!=='string'||!i.name.trim()||
          ![i.x,i.z].every(n=>between(n,-1000,1500))||![i.w,i.d,i.h].every(n=>between(n,1,800))||!between(i.angle,-360,360)||
          !states.includes(i.state)||!finishes.includes(i.finish)||typeof i.hidden!=='boolean'||!between(i.cost,0,1e8)||
          typeof i.url!=='string'||!validUrl(i.url)||typeof i.photo!=='string'||(i.photo&&!/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(i.photo))||
          typeof i.source!=='string'||!/^#[0-9a-f]{6}$/i.test(i.color)||((fixed(i)||mounted(i))&&i.id!==i.kind))throw Error()
        if(i.kind==='footballRack'){
          if(i.rack===undefined){
            // Migrate only untouched seed geometry. Keep user placements and custom sizes.
            if(i.id==='footballRack'&&i.w===80&&i.d===45&&i.h===125&&i.x===307.5&&i.z===290&&i.angle===-90)
              Object.assign(i,standard,rackOrigin)
            i.rack=rackDefaults()
          }
          if(!validRack(i.rack))throw Error()
        }else if(i.rack!==undefined)throw Error()
        ids.add(i.id)
      }
      if(legacy)migratePlacement(l,id)
      for(const kind of ['bed','wardrobe'])if(!l.items.some(i=>i.kind===kind))throw Error()
    }
    data.geometryVersion=2
    return data
  }catch{throw Error('Proyecto inválido. Verifica la versión 1, las medidas y los tres escenarios.')}
}
