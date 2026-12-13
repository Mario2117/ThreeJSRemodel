import seed from '../../room-studio-handoff/data/room.v4.json' with { type: 'json' }
import shopping from '../../room-studio-handoff/data/shopping.v1.json' with { type: 'json' }

export const {room, architecture: arch, palette: P, coordinateSystem: {threeScale: scale}} = seed
export const {wardrobe, beam, window: opening, door, glassBlocks} = arch
export const [width, depth] = room.polygonXZ[2]
export const [elbow, transition] = room.polygonXZ[4]
export const wallE = room.walls[4]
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
  url:string, source:string, photo:string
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
export type Project = {version:1, active:Scenario, layouts:Record<Scenario,Layout>}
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
function fromSeed(f:{id:string,footprint:number[],height:number}, proposed=false){
  const k=f.id as Kind
  const angle=['desk','bookcase','footballRack'].includes(k)?-90:['chair','shoeCabinet'].includes(k)?90:['mirror','credenza','sofa'].includes(k)?180:0
  const source= k==='bed'?'Dimensiones reportadas · posición derivada':k==='desk'?'Ancho y fondo reportados · altura y posición estimadas':
    k==='bookcase'?'Dimensiones reportadas · ubicación provisional':proposed?'Dimensiones y ubicación propuestas':'Dimensiones y ubicación estimadas'
  return create(k,[...f.footprint,f.height],angle,proposed&&k!=='bookcase'?'Aprobado':'Existente',source)
}
const existing=seed.existingFurniture.map(f=>fromSeed(f))
const proposals=seed.proposedFurniture.flatMap(f=>f.footprint && f.height?[fromSeed({id:f.id,footprint:f.footprint,height:f.height},true)]:[])
const gallery=seed.proposedFurniture.find(f=>f.id==='galleryRail')!
export const railY=gallery.heightY!
const lamp=seed.proposedFurniture.find(f=>f.id==='amberLamp')!
const accents=[
  create('galleryRail',[elbow,gallery.zRange![0],gallery.maxProjection!,gallery.length!,railY-95],90,'Aprobado','Montaje en D a 245 cm aprox.'),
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
    create('shelves',[310,365,20,160,82],-90,'Existente','Anclaje estimado en B'),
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
  return {version:1,active:'approved',layouts:{current:layout(true),approved,experimental:structuredClone(approved)}}
}
export const storageKey='my-room-studio:v1'
export const between=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max
export const validUrl=(s:string)=>!s||(/^https?:\/\//i.test(s)&&URL.canParse(s))
export function validSettings(s:Settings){
  return between(s.doorZ,0,transition-door.width)&&between(s.blocksZ,0,depth-glassBlocks.width)&&between(s.beamZ,0,depth)
    &&between(s.shelf,10,145)&&between(s.cubbies,s.shelf+25,210)&&between(s.cabinet,s.cubbies+15,245)
    &&between(s.minGap,10,150)&&between(s.openingAngle,0,90)&&typeof s.reverse==='boolean'
}
export function parse(raw:string):Project{
  try{
    const data:Project=JSON.parse(raw)
    if(data.version!==1||!Object.hasOwn(scenarios,data.active))throw Error()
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
        ids.add(i.id)
      }
      for(const kind of ['bed','wardrobe'])if(!l.items.some(i=>i.kind===kind))throw Error()
    }
    return data
  }catch{throw Error('Proyecto inválido. Verifica la versión 1, las medidas y los tres escenarios.')}
}
