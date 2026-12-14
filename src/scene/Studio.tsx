import {temp} from './temperature'
import FootballRack from './FootballRack'
import {rackMetrics} from '../domain/rack'
import {useEffect, useLayoutEffect, useMemo, useRef} from 'react'
import {Canvas, useFrame, useThree} from '@react-three/fiber'
import {Edges, Html, Line, OrbitControls} from '@react-three/drei'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {arch,room,scale,width,transition,depth,clearSpan,wardrobeFront} from '../domain/model'
import type {Item,Layout,LightId} from '../domain/model'
import {cm, distance, inRoom, rad} from '../domain/geometry'
import type {Point} from '../domain/geometry'
import type {ViewProps} from '../editor/view'
import {furniture,position,shell} from './parts'
import type {Part,XYZ} from './parts'

function pattern(kind:string){
  const el=document.createElement('canvas')
  el.width=el.height=512
  const g=el.getContext('2d')!
  g.fillStyle='white';g.fillRect(0,0,512,512)
  if(kind==='Madera'){
    for(let n=0;n<210;n++){
      const x=Math.sin(n*62)*256+256
      g.strokeStyle='rgba(78,44,16,'+(.025+n%6*.013)+')'
      g.lineWidth=1+n%4;g.beginPath();g.moveTo(x,0)
      g.bezierCurveTo(x+10,190,x-14,260,x,512);g.stroke()
    }
  }else if(kind==='Tapete'){
    g.strokeStyle='#737d51';g.lineWidth=4;g.strokeRect(14,14,484,484)
    for(let k=0;k<5;k++)for(let n=0;n<4;n++){
      g.save();g.translate(68+k*94,78+n*119);g.scale(1,1.35);g.rotate(Math.PI/4)
      g.strokeRect(-27,-27,54,54);g.fillStyle='#99855a';g.fillRect(-8,-8,16,16);g.restore()
    }
  }else{
    g.strokeStyle=kind==='piso'?'#cabfae':'#ece9e1';g.lineWidth=kind==='piso'?9:1
    if(kind==='piso')g.strokeRect(0,0,512,512)
    else for(let i=0;i<512;i+=4){g.fillStyle='#f5f5f5';g.fillRect(i,0,1,512);g.fillRect(0,i,512,1)}
  }
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  if(kind==='piso')map.repeat.set(1/45,1/45)
  return map
}
const maps:Record<string,T.Texture>=Object.fromEntries(['Madera','Tela','Tapete','piso'].map(k=>[k,pattern(k)]))
const shapes={box:new T.BoxGeometry(),round:new RoundedBoxGeometry(1,1,1,2,.088),ball:new T.SphereGeometry(.5,18,14),tube:new T.CylinderGeometry(.5,.5,1,24)}
const floor=new T.Shape(room.polygonXZ.map(([x,z])=>new T.Vector2(x,-z)))
function Parts({parts,l}:{parts:Part[],l:Layout}){
  return <>{parts.map(({shape,at,size,rotation,color,material,light},n)=>{
    const glass=material==='Vidrio', bulb=light&&l.lighting[light]
    return <mesh key={n} geometry={shapes[shape]} position={at} rotation={rotation} scale={size} castShadow={!glass} receiveShadow>
      <meshStandardMaterial color={color} map={maps[material]??null} transparent={glass} opacity={glass?.58:1}
        metalness={material==='Metal'?.38:.015} roughness={glass?.14:material==='Metal'?.31:.79}
        emissive={bulb&&bulb.on?temp(bulb.k):'#000'} emissiveIntensity={bulb?bulb.power/60:0}/>
    </mesh>
  })}</>
}
function Lamp({id,l,at,factor=1}:{id:LightId,l:Layout,at:XYZ,factor?:number}){
  const q=l.lighting[id]
  return <pointLight position={at} color={temp(q.k)} intensity={q.on?factor*q.power/100:0} distance={factor>=2?4:1.7} decay={1.65}/>
}
function Model({i,v}:{i:Item,v:ViewProps}){
  const {layout:l,tool,conflicts,selected}=v
  const parts=useMemo(()=>furniture(i,l,v.current),[i,l,v.current])
  const {camera,gl}=useThree()
  const visible=()=>{
    const wall=onWall[i.kind]
    if(!wall||!v.cut||v.mode!=='iso')return true
    const dir=camera.getWorldDirection(new T.Vector3()),[nx,nz]=normal[wall]
    return nx*dir.x+nz*dir.z>=-.005
  }
  const m=i.rack&&rackMetrics(i)
  const selectedHere=selected?.id===i.id
  const bad=conflicts.includes(i.id)
  const project=(x:number,y:number):Point=>{
    const r=gl.domElement.getBoundingClientRect(),ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera)
    const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
    return hit?[hit.x/scale,hit.z/scale]:[i.x,i.z]
  }
  return <group position={position(i,l)} rotation={[0,rad(i.angle),0]}
    onClick={e=>{
      if(!visible())return
      e.stopPropagation()
      if(e.delta>5)return
      if(tool==='measure')v.measure([e.point.x/scale,e.point.z/scale])
      else v.select(i.id)
    }}
    onPointerDown={e=>{
      if(!visible()||tool!=='move'&&tool!=='rotate')return
      e.stopPropagation()
      v.start(i,project(e.clientX,e.clientY),project)
    }}>
    {i.rack?<FootballRack i={i} led={l.lighting.rackLED}/>:<Parts parts={parts} l={l}/>}
    {(selectedHere||bad)&&<mesh position={[m?.dx??0,(m?.top??i.h)/2,m?.dz??0]}>
      <boxGeometry args={[(m?.width??i.w)+2,(m?.top??i.h)+2,(m?.depth??i.d)+2]}/>
      <meshBasicMaterial transparent opacity={.055} color={bad?'#de4832':'#537149'} depthWrite={false}/>
      <Edges color={bad?'#e24428':'#557544'} lineWidth={1.6}/>
    </mesh>}
    {i.kind==='floorLamp'&&<Lamp l={l} at={[0,i.h-35,0]} id="floorLamp" factor={.92}/>}
    {i.kind==='amberLamp'&&<Lamp l={l} at={[0,20,14]} id="amberLamp" factor={.38}/>}
    {i.kind==='wardrobe'&&<Lamp l={l} at={[0,l.settings.cubbies-13,17]} id="nicheLED" factor={.8}/>}

    {i.kind==='desk'&&<Lamp l={l} at={[0,i.h+36,-24]} id="deskBias" factor={.24}/>}
  </group>
}
const normal:Record<string,Point>={A:[0,-1],B:[1,0],C:[0,1],D:[-1,0],E:[0,1],F:[-1,0]}
const onWall:Record<string,string>={galleryRail:'D',shelves:'B',romanShade:'C'}
const noHit=()=>{}
function Wall({id,v}:{id:string,v:ViewProps}){
  const group=useRef<T.Group>(null),base=useRef<T.Group>(null)
  const data=room.walls.find(w=>w.id===id)!
  const [nx,nz]=normal[id],a=data.from,b=data.to
  const pieces=useMemo(()=>shell(v.layout,id),[id,v.layout])
  const dir=useMemo(()=>new T.Vector3(),[])
  useFrame(({camera})=>{
    camera.getWorldDirection(dir)
    const cut=v.cut&&v.mode==='iso'&&nx*dir.x+nz*dir.z<-.005
    if(group.current)group.current.visible=!cut
    if(base.current)base.current.visible=cut
  })
  return <>
    <group ref={group}>
      <Parts parts={pieces} l={v.layout}/>
      {v.layout.items.filter(i=>!i.hidden&&onWall[i.kind]===id).map(i=><Model key={i.id} i={i} v={v}/>)}
    </group>
    <group ref={base}>
      <mesh position={[(a[0]+b[0])/2+nx*4,3,(a[1]+b[1])/2+nz*4]} raycast={noHit}>
        <boxGeometry args={[nx?8:data.modelLength,6,nz?8:data.modelLength]}/><meshStandardMaterial color="#e9e4dc"/>
      </mesh>
    </group>
    {v.dimensions&&<Html center position={[(a[0]+b[0])/2+nx*33,5,(a[1]+b[1])/2+nz*33]} style={{pointerEvents:'none'}} zIndexRange={[4,0]}><span className="dimension">{id} · {data.modelLength} cm{(id==='F'||id==='B')&&<><br/>{clearSpan} cm libres desde el clóset</>}</span></Html>}
  </>
}
const target:XYZ=[1.82,1.07,depth*scale/2]
function Camera({v}:{v:ViewProps}){
  const {camera,gl,size}=useThree()
  const walk=v.mode==='walk'
  useLayoutEffect(()=>{
    if(walk){
      camera.position.set(2.12,1.59,(transition-25)*scale)
      camera.rotation.order='YXZ'
      camera.rotation.set(-.15,Math.PI,0)
    }else{
      camera.position.set(target[0]-7.6,target[1]+7.8,target[2]+5.3)
      camera.lookAt(...target)
    }
    camera.updateProjectionMatrix()
  },[camera,walk,v.reset])
  useLayoutEffect(()=>{
    camera.zoom=walk?v.zoom:Math.max(1,Math.min((size.width-38)/8.55,(size.height-108)/8.6))*v.zoom
    camera.updateProjectionMatrix()
  },[camera,v.zoom,size,walk,v.reset])
  const keys=useRef(new Set<string>())
  useEffect(()=>{
    if(!walk)return
    const el=gl.domElement
    let last:Point|undefined
    function down(e:PointerEvent){last=[e.clientX,e.clientY]}
    function move(e:PointerEvent){
      if(!last)return
      camera.rotation.y-=(e.clientX-last[0])*.005
      camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-(e.clientY-last[1])*.005,-1.48,1.48)
      last=[e.clientX,e.clientY]
    }
    const stop=()=>{last=undefined}
    function key(e:KeyboardEvent){
      if((e.target as Element)?.matches('input,select,textarea'))return
      if(e.type==='keydown')keys.current.add(e.code)
      else keys.current.delete(e.code)
    }
    const clear=()=>{keys.current.clear();v.held.clear();stop()}
    el.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',stop)
    window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',clear)
    return ()=>{
      clear();el.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',stop)
      window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',clear)
    }
  },[walk,gl,camera,v.held])
  useFrame((_,dt)=>{
    if(!walk)return
    const k=(a:string,b:string)=>Number(v.held.has(a)||keys.current.has(a)||keys.current.has(b))
    const x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),z=k('KeyS','ArrowDown')-k('KeyW','ArrowUp')
    if(!x&&!z)return
    const dir=new T.Vector3(x,0,z).normalize().applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y)
    const p=camera.position.clone().addScaledVector(dir,Math.min(dt,.06)*1.7)
    if([-9,9].every(a=>[-9,9].every(b=>inRoom(p.x/scale+a,p.z/scale+b))))camera.position.copy(p)
  })
  return walk?null:<OrbitControls key={v.reset} makeDefault target={target} enabled={v.tool==='select'} maxPolarAngle={1.53} minZoom={12} maxZoom={900} enableDamping/>
}
function World({v}:{v:ViewProps}){
  const l=v.layout,roof=!v.hidden.includes('ceiling')
  const parts=useMemo(()=>[...shell(l,'beam'),...(roof?shell(l,'ceiling'):[])],[l,roof])
  const [a,b]=v.points
  return <>
    <Camera v={v}/>
    <hemisphereLight args={[l.night?'#889bcd':'#fff6ea','#d6c8b4',l.night?.34:1.55]}/>
    <ambientLight intensity={l.night?.12:.42}/>
    <directionalLight position={[-3,8,5]} intensity={l.night?.18:1.85} color="#fff4db" castShadow
      shadow-mapSize={[2048,2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={.013}/>
    <group scale={scale}>
      {a&&!b&&<mesh position={[a[0],3,a[1]]} renderOrder={5}>
        <sphereGeometry args={[3,12,8]}/><meshBasicMaterial color="#dc7138" depthTest={false}/>
      </mesh>}
      {v.dimensions&&v.mode==='iso'&&[-12,width+12].map(x=><Line key={x} color="#386e59" lineWidth={2} points={[[x-5,6,wardrobeFront],[x+5,6,wardrobeFront],[x,6,wardrobeFront],[x,6,transition],[x-5,6,transition],[x+5,6,transition]]}/>)}
      {arch.ceilingLights.map(f=><Lamp key={f.id} id={f.id as LightId} l={l} at={[f.x,f.heightY-32,f.z]} factor={3.4}/>)}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-10,0]} receiveShadow onClick={e=>{
        if(e.delta>5)return
        if(v.tool==='measure')v.measure([e.point.x/scale,e.point.z/scale])
        else v.select()
      }}>
        <extrudeGeometry args={[floor,{depth:10,bevelEnabled:false}]}/>
        <meshStandardMaterial color="#e2d5be" map={maps.piso}/>
      </mesh>
      {roof&&<mesh rotation={[-Math.PI/2,0,0]} position={[0,room.ceilingHeight,0]}>
        <extrudeGeometry args={[floor,{depth:5,bevelEnabled:false}]}/><meshStandardMaterial color="#f1ece2"/>
      </mesh>}
      {room.walls.filter(w=>!v.hidden.includes(w.id)).map(w=><Wall id={w.id} key={w.id} v={v}/>)}
      <Parts parts={parts} l={l}/>
      {l.items.filter(i=>!i.hidden&&!onWall[i.kind]&&(i.kind!=='amberLamp'||!l.items.find(j=>j.kind==='wardrobe')?.hidden)).map(i=><Model key={i.id} v={v} i={i}/>)}
      {a&&b&&<><Line points={[[a[0],4,a[1]],[b[0],4,b[1]]]} color="#da792b" lineWidth={3} depthTest={false}/>
        <Html center position={[(a[0]+b[0])/2,12,(a[1]+b[1])/2]} zIndexRange={[4,0]}><span className="dimension">{cm(distance(a,b))} cm</span></Html></>}
      <mesh position={[width/2,-10.5,transition]} rotation={[-Math.PI/2,0,0]} receiveShadow>
        <planeGeometry args={[2000,2000]}/><shadowMaterial transparent opacity={.14}/>
      </mesh>
    </group>
  </>
}
export default function Studio(v:ViewProps){
  return <Canvas key={v.mode} fallback={<p className="fallback">WebGL no disponible. Abre Planta en el menú superior.</p>} orthographic={v.mode==='iso'} camera={{near:.015,far:80,position:[-6,9,8],...(v.mode==='walk'?{fov:73}:{})}}
    shadows dpr={[1,2]} gl={{antialias:true,preserveDrawingBuffer:true}} onPointerMissed={()=>v.select()}>
    <World v={v}/>
  </Canvas>
}
