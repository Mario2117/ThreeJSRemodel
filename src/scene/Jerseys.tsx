import * as T from 'three'
import {useEffect,useMemo} from 'react'
import {cloth} from '../domain/rack'

// A row is [drop, centre Z, half span, half thickness]. Each closed section
// follows an elliptical fabric envelope with vertical folds and a wavy hem.
type Section=[number,number,number,number]
function drape(rows:Section[],phase=0){
  const positions:number[]=[],indices:number[]=[]
  const count=48
  rows.forEach(([drop,z,span,thick],row)=>{
    for(let k=0;k<count;k++){
      const a=k*Math.PI*2/count, u=Math.sin(a)
      const fold=Math.cos(12*u+phase+drop*.035)+.4*Math.sin(19*u+drop*.028)
      const x=thick*Math.cos(a)*(.87+.13*Math.abs(Math.cos(a)))+.24*fold
      const y=-drop+(drop>70?.45*(1+Math.cos(8*u+phase)):0)
      positions.push(x,y,z+span*u)
      const i=row*count+k,j=row*count+(k+1)%count
      if(row)indices.push(i-count,i,j,j,j-count,i-count)
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
const hangerShape=new T.Shape()
hangerShape.moveTo(-21.5,-13)
hangerShape.quadraticCurveTo(-22,-11,-18,-10)
hangerShape.lineTo(-3,-5.8)
hangerShape.quadraticCurveTo(0,-4.7,3,-5.8)
hangerShape.lineTo(18,-10)
hangerShape.quadraticCurveTo(22,-11,21.5,-13)
hangerShape.lineTo(0,-8)
hangerShape.closePath()
const hanger=new T.ExtrudeGeometry(hangerShape,{depth:1.5,bevelSegments:2,bevelThickness:.15,bevelSize:.15})
const bodies=[0,1,2,3].map(n=>drape([[7,0,6,1.1],[8,0,11,1.4],[11,0,20,1.6],[16,0,21,1.8],[27,0,19,1.6],[44,0,19,1.4],[63,0,20,1.55],[cloth.drop-n,0,21,1.75]],n))
const collar=drape([[6.1,0,6,1.18],[7.7,0,7,1.35]])
const hem=drape([[82.5,0,21,1.79],[84,0,21,1.82]])
const sleeves=[1,-1].map(s=>({
  arm:drape([[9,15*s,2,1],[11,18*s,4,1.65],[16,21*s,4.6,1.9],[24,22*s,5,1.96],[25.5,22*s,5,1.99]]),
  band:drape([[25.5,22*s,5,1.99],[26.1,22*s,5,1.99],[27,22*s,4.96,1.97],[29,22*s,4.8,1.92]])
}))
const colors=['#a90e26','#dc2732','#f3ebda','#871628','#222935','#bf1831','#d93a33','#1b514c','#eee6cf','#b71628','#1c2030','#304c75','#a20c29','#cf2733','#deae53']
export function Jerseys({diameter,count,pitch,wood,shirts,hangers}:{diameter:number,count:number,pitch:number,wood:string,shirts:boolean,hangers:boolean}){
  const hook=useMemo(()=>{
    const r=diameter/2+.18
    const path=Array.from({length:24},(_,k)=>{
      const a=-.44+k*(Math.PI+.44)/23
      return new T.Vector3(0,Math.sin(a)*r,Math.cos(a)*r)
    })
    path.push(new T.Vector3(0,-2,-r*.67),new T.Vector3(0,-3.4,0),new T.Vector3(0,-6,0))
    return new T.TubeGeometry(new T.CatmullRomCurve3(path),36,.18,8,false)
  },[diameter])
  useEffect(()=>()=>hook.dispose(),[hook])
  return <>{Array.from({length:count},(_,n)=>{
    const color=colors[n%colors.length],accent=color.startsWith('#e')||color.startsWith('#f')?'#ac1724':n%3?'#ede5cf':'#23232c'
    return <group key={n} position={[(n-(count-1)/2)*pitch,0,0]}>
      {hangers&&<>
        <mesh geometry={hook}><meshStandardMaterial color="#bcb7ab" roughness={.32} metalness={.62}/></mesh>
        <mesh geometry={hanger} rotation={[0,Math.PI/2,0]} position={[-.75,0,0]}><meshStandardMaterial color={wood}/></mesh>
      </>}
      {shirts&&<>
        <mesh geometry={bodies[n%4]} castShadow receiveShadow><meshStandardMaterial side={T.DoubleSide} color={color} roughness={1}/></mesh>
        <mesh geometry={collar}><meshStandardMaterial side={T.DoubleSide} color={accent}/></mesh>
        {sleeves.map(({arm,band},k)=><group key={k}>
          <mesh castShadow receiveShadow geometry={arm}><meshStandardMaterial side={T.DoubleSide} color={color}/></mesh>
          <mesh geometry={band}><meshStandardMaterial side={T.DoubleSide} color={accent}/></mesh>
        </group>)}
        {n%4===0&&<mesh geometry={hem}><meshStandardMaterial color={accent} side={T.DoubleSide}/></mesh>}
      </>}
    </group>
  })}</>
}
