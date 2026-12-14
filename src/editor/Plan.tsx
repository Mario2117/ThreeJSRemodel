import {useRef,useState} from 'react'
import {rackMetrics} from '../domain/rack'
import {clearSpan,wardrobeFront,transition,wallD,wallE,arch,beam,depth,door,glassBlocks,mounted,opening,room,width} from '../domain/model'
import type {Item} from '../domain/model'
import {cm,distance,swing} from '../domain/geometry'
import type {Point} from '../domain/geometry'
import type {ViewProps} from './view'

function Symbol({i}:{i:Item}){
  const {w,d,color,kind}=i
  const r=Math.min(w,d),rack=i.rack&&rackMetrics(i)
  return <g transform={`translate(${-w/2} ${-d/2})`} fill={color} stroke="#514d41" strokeWidth={1.1}>
    {['snakePlant','floorLamp','amberLamp'].includes(kind)?
    <><circle cx={w/2} cy={d/2} r={r/2}/><circle cx={w/2} cy={d/2} r={r*.26} fill="#f2e2ba"/></>:
    <rect width={w} height={d} rx={kind==='chair'?11:kind==='bed'?6:2}/>}
    {rack&&<>
      <rect x={w/2+rack.left} y={d/2+rack.back} width={rack.width} height={rack.depth} fill="none" strokeDasharray="3 2"/>
      {rack.pieces.filter(p=>p.visible).map((p,k)=><rect key={k} x={w/2+p.left} y={d/2+p.back} width={p.right-p.left} height={p.front-p.back} fill={p.card?'#dcdad0':'#342f2b'}/>)}
    </>}
    {kind==='rug' &&<rect x="6" y="6" width={w-12} height={d-12} strokeDasharray="5 4"/>}
    {kind==='bed'&&<g fill="#fff9ec">
      <rect x={w*.05} y="6" width={w*.43} height={d*.23} rx={6}/>
      <rect x={w*.52} y="6" width={w*.43} height={d*.23} rx={6}/>
      <rect x="1" y={d*.74} width={w-2} height={d*.18} fill="#b16e51"/>
    </g>}
    {kind==='wardrobe'&&<rect x={w*94/330} width={w*142/330} height={d} fill="#e5ccae"/>}
    {kind==='desk'&&<g fill="#41433e"><rect x={w*.31} y={d*.17} width={w*.38} height="6"/><rect x={w*.37} y={d*.59} width={w*.24} height="13"/><rect x={w*.83} y="5" width={w*.12} height={d*.79} fill="#d7dad6"/></g>}
    {['credenza','bookcase','shoeCabinet'].includes(kind)&&[.07,.38,.69].map(n=><rect key={n} x={n*w} y={.15*d} width={.24*w} height={.7*d} fill="#fff" opacity=".34"/>)}
    {r>=55&&kind!=='rug'&&kind!=='desk'&&<text x={w/2} y={d*.56} fontSize="10" fill={['chair','bed'].includes(kind)?'white':'#312e25'} textAnchor="middle" stroke="none">{i.name.split(' ')[0]}</text>}
  </g>
}
export default function Plan(v:ViewProps){
  const ref=useRef<SVGSVGElement>(null)
  const [pan,setPan]=useState<Point>([0,0])
  const s=v.layout.settings,sector=swing(s),[a,b]=v.points
  const w=(width+136)/v.zoom,h=(depth+116)/v.zoom
  function project(x:number,y:number):Point{
    const p=new DOMPoint(x,y).matrixTransform(ref.current!.getScreenCTM()!.inverse())
    return [p.x,p.y]
  }
  const items=v.layout.items.filter(i=>!i.hidden&&(!mounted(i)||i.kind==='galleryRail'&&!v.hidden.includes('D'))).sort((a,b)=>Number(a.kind!=='rug')-Number(b.kind!=='rug'))
  return <svg className="plan" ref={ref} viewBox={[width/2-w/2-pan[0],depth/2-h/2-pan[1],w,h].join(' ')}
    onPointerDown={e=>{
      const p=project(e.clientX,e.clientY)
      if(v.tool==='measure'){v.measure(p);return}
      v.select()
      const matrix=ref.current!.getScreenCTM()!.inverse()
      function move(ev:PointerEvent){
        const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(matrix)
        setPan([pan[0]+q.x-p[0],pan[1]+q.y-p[1]])
      }
      window.addEventListener('pointermove',move)
      window.addEventListener('pointerup',()=>window.removeEventListener('pointermove',move),{once:true})
    }}>
    <defs><pattern id="tiles" width="45" height="45" patternUnits="userSpaceOnUse"><rect width="45" height="45" fill="#f4ede0" stroke="#e2dacc"/></pattern></defs>
    <polygon points={room.polygonXZ.join(' ')} fill="url(#tiles)" stroke="#55594e" strokeWidth={.8}/>
    {room.walls.map(({id,from:[x,y],to:[u,t],modelLength:size})=>{
      const segmented=v.dimensions&&(id==='B'||id==='F')
      const offset=segmented?50:26
      const mx=(x+u)/2+(t>y?offset:t<y?-offset:0),my=(y+t)/2+(u>x?-22:u<x?29:0)
      return <g key={id}>
        {!v.hidden.includes(id)&&<line x1={x} y1={y} x2={u} y2={t} stroke="#494c42" strokeWidth="8" strokeLinecap="square"/>}
        <text x={mx} y={my} textAnchor="middle" fontSize="13" fontWeight="600" fill={id==='E'||id==='D'?'#b76c27':'#65685c'} transform={x===u?`rotate(-90 ${mx} ${my})`:undefined}>{id}{v.dimensions?' · '+size+' cm'+(segmented?' total':''):''}</text>
        {segmented&&<g transform={'translate('+(id==='B'?width+13:-13)+' 0)'} fill="#386e59" fontSize="12" fontWeight="600" textAnchor="middle">
          <path d={'M0 0V'+size+' M-5 0h10 M-5 '+wardrobeFront+'h10 M-5 '+transition+'h10'+(id==='B'?' M-5 '+depth+'h10':'')} stroke="#386e59" strokeWidth="1.2" fill="none"/>
          <g transform={'translate('+(id==='B'?13:-13)+' 0)'}>
            <text transform={'translate(0 '+wardrobeFront/2+') rotate(-90)'}>{wardrobeFront} cm</text>
            <text transform={'translate(0 '+(wardrobeFront+clearSpan/2)+') rotate(-90)'}>{clearSpan} cm libres</text>
            {id==='B'&&<text transform={'translate(0 '+(transition+depth)/2+') rotate(-90)'}>{depth-transition} cm</text>}
          </g>
        </g>}
      </g>
    })}
    <line x1={wallD.to[0]} y1={wallD.to[1]} x2={wallE.from[0]} y2={wallE.from[1]} stroke="#b76c27" strokeWidth="3" strokeDasharray="3 2"/>
    {!v.hidden.includes('F')&&<><line x1="0" x2="0" y1={s.doorZ} y2={s.doorZ+door.width} stroke="#f4ede0" strokeWidth="10"/>
      <polygon points={sector.join(' ')} fill="#dfa54d" fillOpacity=".14" stroke="#9c774a" strokeDasharray="4 4"/>
      <line x1="0" y1={sector[0][1]} x2={door.width*Math.sin(s.openingAngle*Math.PI/180)} y2={sector[0][1]+(s.reverse?1:-1)*door.width*Math.cos(s.openingAngle*Math.PI/180)} stroke="#996d39" strokeWidth="4"/></>}
    {!v.hidden.includes('C')&&<rect x={opening.xStart} y={depth-4} width={opening.width} height={8} fill="#accfd4"/>}
    {!v.hidden.includes('B')&&<rect x={width-4} y={s.blocksZ} height={glassBlocks.width} width={8} fill="#accfd4"/>}
    <rect x={beam.xStart} y={s.beamZ-beam.widthZ/2} width={beam.xEnd-beam.xStart} height={beam.widthZ} fill="#777777" fillOpacity=".07" stroke="#767767" strokeDasharray="6 3"/>
    {v.dimensions&&arch.ceilingLights.map(f=><circle key={f.id} cx={f.x} cy={f.z} r={5} fill="#c48232"/>)}
    {items.map(i=><g key={i.id} transform={`translate(${i.x} ${i.z}) rotate(${-i.angle})`} style={{cursor:'pointer'}}
      onPointerDown={e=>{
        if(v.tool==='measure')return
        e.stopPropagation();v.select(i.id)
        if(v.tool==='move'||v.tool==='rotate')v.start(i,project(e.clientX,e.clientY),project)
      }}>
      <Symbol i={i}/>
      {(v.selected?.id===i.id||v.conflicts.includes(i.id))&&<rect x={-i.w/2-2} y={-i.d/2-2} width={i.w+4} height={i.d+4} stroke={v.conflicts.includes(i.id)?'#c03f29':'#3e7735'} strokeWidth="3" fill="none"/>}
    </g>)}
    {v.dimensions&&<path d={'M-13 '+wardrobeFront+'H'+(width+13)+' M-13 '+transition+'H'+(width+13)} stroke="#386e59" strokeDasharray="5 4" strokeWidth="1.1" opacity=".8" pointerEvents="none"/>}
    {a&&<circle cx={a[0]} cy={a[1]} r="4" fill="#c0531d"/>}
    {a&&b&&<g><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth="2" stroke="#c0531d"/>
      <text x={(a[0]+b[0])/2} y={(a[1]+b[1])/2-8} fill="#a24116" stroke="white" paintOrder="stroke" strokeWidth={3} fontWeight="700" fontSize="15" textAnchor="middle">{cm(distance(a,b))} cm</text></g>}
  </svg>
}
