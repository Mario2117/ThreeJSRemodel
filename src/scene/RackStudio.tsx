import {useLayoutEffect} from 'react'
import {Canvas,useThree} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import type {Item,Layout} from '../domain/model'
import {scale} from '../domain/model'
import {rackMetrics} from '../domain/rack'
import type {RackView} from '../domain/rack'
import FootballRack from './FootballRack'

function Lens({i,view}:{i:Item,view:RackView}){
  const {camera,size}=useThree()
  const {width:w,depth:d,top:h}=rackMetrics(i)
  useLayoutEffect(()=>{
    const side=view==='side',top=view==='top',angled=view==='iso'||view==='free'
    camera.up.set(0,top?0:1,top?-1:0)
    camera.position.set(side?12:angled?8:0,top?12:angled?8:0,side||top?0:angled?8:12)
    camera.lookAt(0,0,0)
    const width=angled?(w+d)/Math.SQRT2:side?d:w
    const height=angled?(w+d+2*h)/Math.sqrt(6):top?d:h
    camera.zoom=.86*Math.min(size.width/width,size.height/height)/scale
    camera.updateProjectionMatrix()
  },[camera,size,view,w,h,d])
  return view==='free'?<OrbitControls makeDefault enableDamping/>:null
}

export default function RackStudio({i,view,l}:{i:Item,view:RackView,l:Layout}){
  const m=rackMetrics(i),night=l.night&&i.rack?.collection
  return <Canvas orthographic shadows dpr={[1.5,2]} gl={{antialias:true,preserveDrawingBuffer:true}}
    camera={{near:.01,far:100}} fallback={<p>WebGL no disponible. Elige Vista técnica.</p>}>
    <color attach="background" args={[night?'#30343a':'#f6f6f5']}/>
    <Lens i={i} view={view}/>
    <hemisphereLight args={['#fffaf2','#dbd5cb',night?.44:1.75]}/>
    <directionalLight position={[3,6,4]} intensity={night?.32:2.1} castShadow shadow-mapSize={[2048,2048]}
      shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-normalBias={.003}/>
    <directionalLight position={[-2,2,-3]} intensity={night?.38:1.1}/>
    <group scale={scale}>
      <group position={[-m.dx,-m.top/2,-m.dz]}>
        <FootballRack i={i} led={l.lighting.rackLED}/>
      </group>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-m.top/2-.05,0]} receiveShadow>
        <planeGeometry args={[2000,2000]}/><shadowMaterial transparent opacity={.13}/>
      </mesh>
    </group>
  </Canvas>
}
