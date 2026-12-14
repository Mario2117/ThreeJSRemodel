import {useEffect,useMemo} from 'react'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type {Item,Lighting} from '../domain/model'
import {rackMetrics,finishesMetal} from '../domain/rack'
import {artwork,walnut} from './rackArt'
import {Jerseys} from './Jerseys'
import type {XYZ} from './parts'
import {temp} from './temperature'

const signs=[-1,1]
const grains=[walnut(false),walnut(true)]
type Exhibit=ReturnType<typeof rackMetrics>['pieces'][number]
function ExhibitModel({piece}:{piece:Exhibit}){
  const {n,card,p,x,z,t,a,lift}=piece,{w,h}=p
  const map=useMemo(()=>artwork(n,card,p.image),[n,card,p.image])
  useEffect(()=>()=>map.dispose(),[map])
  const inset=card?.38:2.1
  const leg=card?3:12
  const rise=card?3:h*.36
  const run=leg-rise*Math.tan(a)-t/2
  const translucent=<meshStandardMaterial color="#daedf0" roughness={.12} transparent opacity={.38} depthWrite={false}/>
  const black=<meshStandardMaterial color="#1c1b1b" roughness={.75}/>
  return <group position={[x,0,z]}>
    <group rotation={[-a,0,0]} position={[0,lift+t/2*Math.sin(a),0]}>
      <mesh position={[0,h/2,card?0:-.14]} castShadow>
        <boxGeometry args={[w,h,card?t:t-.28]}/>{card?translucent:black}
      </mesh>
      <mesh position={[0,h/2,card?t/2+.01:t/2-.26]} receiveShadow>
        <planeGeometry args={[w-2*inset,h-2*inset]}/>
        <meshStandardMaterial map={map} roughness={.72}/>
      </mesh>
      {!card&&signs.map(s=><group key={s}>
        <mesh position={[s*(w-inset)/2,h/2,t/2-.14]}><boxGeometry args={[inset,h,.28]}/>{black}</mesh>
        <mesh position={[0,h/2+s*(h-inset)/2,t/2-.14]}><boxGeometry args={[w-2*inset,inset,.28]}/>{black}</mesh>
      </group>)}
    </group>
    {card&&<mesh position={[0,.25,0]}><boxGeometry args={[6,.5,6]}/>{translucent}</mesh>}
    {signs.map(s=><group key={s} position={[s*(card?1.1:w*.28),0,0]}>
      <mesh position={[0,rise/2,-leg+run/2]} rotation={[Math.atan2(run,rise),0,0]}>
        <boxGeometry args={[card?.55:1.25,Math.hypot(rise,run),card?.3:.7]}/>{card?translucent:black}
      </mesh>
      {!card&&<mesh position={[0,.23,-6.8]}><boxGeometry args={[1.3,.46,10.4]}/>{black}</mesh>}
      <mesh position={[0,.64,t/2+.55]}><boxGeometry args={[card?.7:1.6,1.28,.52]}/>{card?translucent:black}</mesh>
    </group>)}
  </group>
}

export default function FootballRack({i,led}:{i:Item,led:Lighting['rackLED']}){
  const {w,d,h,rack:r}=i
  const wood=r?.wood??2.5
  const board=useMemo(()=>new RoundedBoxGeometry(w,wood,d,3,.42),[w,d,wood])
  useEffect(()=>()=>board.dispose(),[board])
  if(!r)return null
  const m=rackMetrics(i)
  const {profile:p,wood:b,rail:y,bottom:low,diameter:dia}=r
  const rough=[.74,.42,.2][finishesMetal.indexOf(r.metal)]
  const steel=<meshStandardMaterial color={r.steel} roughness={rough} metalness={.38}/>
  const length=Math.max(.1,w-2*p)
  const sides=Math.max(.1,d-2*p)
  const top=h-b
  const bar=(pos:XYZ,size:XYZ)=><mesh position={pos} castShadow receiveShadow>
    <boxGeometry args={size}/>{steel}
  </mesh>
  const groove=d/2-p-2
  const powered=led.on&&r.collection
  return <group name="Stand V2">
    {[low,h].map(level=><group key={level}>
      <mesh geometry={board} position={[0,level-b/2,0]} castShadow receiveShadow>
        <meshStandardMaterial color={i.color} map={r.grain==='Liso'?null:grains[r.grain==='Nogal'?0:1]} roughness={.57}/>
      </mesh>
      {signs.map(s=><group key={s}>
        {bar([0,level-b-p/2,s*(d-p)/2],[length,p,p])}
        {bar([s*(w-p)/2,level-b-p/2,0],[p,p,sides])}
      </group>)}
      {level===low&&bar([0,level-b-p/2,0],[p,p,sides])}
    </group>)}
    {signs.map(s=><group key={s} position={[s*(w-p)/2,0,0]}>
      {signs.map(k=><group key={k} position={[0,0,k*(d-p)/2]}>
        <mesh position={[0,.5,0]}><cylinderGeometry args={[p*.42,p*.5,1,24]}/>{steel}</mesh>
        {bar([0,(low-b+1)/2,0],[p,Math.max(.1,low-b-1),p])}
        {bar([0,(top+low)/2,0],[p,Math.max(.1,top-low),p])}
      </group>)}
      {bar([0,y,0],[p,p,sides])}
      <mesh rotation={[0,0,Math.PI/2]} position={[-s*(p/2+.75),y,m.railZ]}>
        <cylinderGeometry args={[dia/2+.45,dia/2+.45,1.5,32]}/>{steel}
      </mesh>
      {r.collection&&<group position={[-s*(p/2+1),top-p,-d/2+.48]} name="Ojal antivuelco propuesto">
        {bar([0,-.4,0],[2,.8,.9])}
        <mesh position={[0,-1.6,0]}><torusGeometry args={[1,.32,8,24]}/>{steel}</mesh>
      </group>}
    </group>)}
    <mesh rotation={[0,0,Math.PI/2]} position={[0,y,m.railZ]} castShadow>
      <cylinderGeometry args={[dia/2,dia/2,length,40]}/>
      <meshStandardMaterial color={r.rod} roughness={rough} metalness={.48}/>
    </mesh>
    <group position={[0,y,m.railZ]}>
      {(m.hangers||m.shirts)&&<Jerseys diameter={dia} count={r.count} pitch={m.pitch} wood={r.hanger} shirts={m.shirts} hangers={m.hangers}/>}
    </group>
    <group position={[0,h,0]}>
      {m.pieces.map(piece=>piece.visible&&<ExhibitModel key={piece.n+String(piece.card)} piece={piece}/>)}
    </group>
    {r.collection&&<group position={[0,top,groove]}>
      <mesh position={[0,-.45,0]}><boxGeometry args={[length,.9,1.8]}/><meshStandardMaterial color="#8f908d" metalness={.6}/></mesh>
      <mesh position={[0,-1,0]}><boxGeometry args={[length,.2,1.4]}/>
        <meshStandardMaterial color="#eee6d6" emissive={temp(led.k)} emissiveIntensity={powered?led.power/45:0}/>
      </mesh>
      {[-.34,0,.34].map(v=><pointLight key={v} position={[v*length,-4,3]} intensity={powered?led.power*.0034:0} distance={1.06} decay={1.45} color={temp(led.k)}/>)}
    </group>}
  </group>
}
