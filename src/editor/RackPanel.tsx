import {ChevronDown,Focus} from 'lucide-react'
import {beam,glassBlocks} from '../domain/model'
import type {Item} from '../domain/model'
import type {Issue} from '../domain/geometry'
import {rackCheck} from '../domain/geometry'
import {cloth,finishesMetal,grainTypes,labels,precise,spanB,variants} from '../domain/rack'
import type {Piece,Rack,RackView} from '../domain/rack'
import type {Store} from './useProject'
import {Num} from './Num'

export type Isolate=(view?:RackView,dimensions?:boolean)=>void
function PieceFields({piece,save,card}:{piece:Piece,save:(p:Partial<Piece>)=>void,card:boolean}){
  const min=card?3:10
  return <>
    <h4>{card?'Carta con protector':'Marco'} · alto × ancho</h4>
    <div className="fields">
      <Num label="Alto" n={piece.h} min={min} max={200} save={h=>save({h})}/>
      <Num label="Ancho" n={piece.w} min={min} max={200} save={w=>save({w})}/>
    </div>
    <div className="fields">
      <Num label="Δ lateral" n={piece.x} min={-800} save={x=>save({x})}/>
      <Num label="Desde atrás" n={piece.z} min={0} save={z=>save({z})}/>
      <Num label="Ángulo °" n={piece.tilt} min={0} max={30} save={tilt=>save({tilt})}/>
    </div>
    <label className="photo">Textura local · hasta 300 KB<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
      const f=e.target.files?.[0]
      if(!f)return
      if(f.size>300000||!['image/jpeg','image/png','image/webp'].includes(f.type))return alert('Usa JPEG, PNG o WebP de hasta 300 KB.')
      const reader=new FileReader()
      reader.onload=()=>save({image:String(reader.result)})
      reader.readAsDataURL(f)
    }}/></label>
    {piece.image&&<button className="outline" onClick={()=>save({image:''})}>Usar ilustración</button>}
  </>
}
export function RackPanel({i,store,isolate,isolated,warnings}:{warnings:Issue[],i:Item,store:Store,isolate:Isolate,isolated:boolean}){
  const {layout,change,edit}=store,r=i.rack!,q=layout.lighting.rackLED
  const {m,free,margins,bed,desk,projected}=rackCheck(i,layout)
  const patch=(p:Partial<Rack>)=>change(i,{rack:{...r,...p}})
  const led=(p:Partial<typeof q>)=>edit({lighting:{...layout.lighting,rackLED:{...q,...p}}})
  function display(mode:'empty'|'full'|'night'|'tech'){
    const collection=mode==='full'||mode==='night'
    const rack={...r,collection,...(collection?{shirts:true,hangers:true,cards:true,frames:true,count:r.count||25}:{})}
    edit({items:layout.items.map(j=>j.id===i.id?{...j,rack}:j),night:mode==='night',
      lighting:mode==='night'?{...layout.lighting,rackLED:{on:true,power:q.power||65,k:2700}}:layout.lighting})
    if(mode==='tech')isolate('front',true)
    else if(isolated)isolate('iso',false)
  }
  return <section className="rack-panel">
    <div className="rack-facts"><strong>{i.w} × {i.d} × {i.h} cm</strong><br/>
      Tramo B · {spanB} cm · {precise(100*i.w/spanB)} %<br/>
      Márgenes estimados · {margins?margins.join(' / ')+' cm':'por medir'}
    </div>
    <button className="primary" onClick={()=>isolate(isolated?undefined:'iso')}><Focus/>{isolated?'Volver al cuarto':'Aislar stand'}</button>
    <div className="rack-options">
      <button onClick={()=>display('empty')}>Mueble vacío</button>
      <button onClick={()=>display('full')}>Completa</button>
      <button onClick={()=>display('night')}>Nocturna</button>
      <button onClick={()=>display('tech')}>Vista técnica</button>
    </div>
    <h4>Variantes · largo en cm</h4>
    <div className="tabs">{variants.map((w,k)=><button className={i.w===w?'active':''} key={w} title={['Compacta','Intermedia','Recomendada','Ampliada'][k]} onClick={()=>change(i,{w})}>{w}</button>)}</div>
    <div className="rack-facts">
      Paso frontal · <strong className={free<layout.settings.minGap?'danger':''}>{free} cm</strong> / {layout.settings.minGap} cm<br/>
      Cama · {bed??'—'} cm &nbsp; Escritorio · {desk??'—'} cm<br/>
      Fondo ocupado · {precise(m.depth)} cm<br/>
      Saliente frontal · {precise(m.front-i.d/2)} cm
    </div>
    {warnings.map((a,k)=><p key={k} className={'warn'+(a.hard?' danger':'')}>{a.text.replace(i.name+' · ','')}</p>)}
    <details><summary><ChevronDown/>Ubicación y holguras</summary>
      <p>Proyección entre pie de cama y escritorio · {projected??'pendiente'} cm. El tramo de {spanB} cm se estima desde el inicio del escritorio. Medir ambos extremos sobre B.</p>
      <p>Altura del conjunto · {precise(m.top)} cm<br/>Hasta trabe · {precise(beam.bottomY-m.top)} cm<br/>Hasta bloques · {precise(glassBlocks.bottomY-m.top)} cm</p>
      <p className="small">Diferencias de altura, independientemente de la posición en planta. Pendiente medir ejes de trabe y bloques, enchufes, clavijas y paso. Confirmar retenciones y antivuelco con el fabricante.</p>
    </details>
    <details><summary><ChevronDown/>Estructura y riel</summary>
      <div className="fields">{([['wood','Madera'],['profile','Perfil □'],['diameter','Ø riel']] as const).map(([k,label])=>
        <Num key={k} label={label} n={r[k]} min={.5} max={15} save={n=>patch({[k]:n})}/>)}</div>
      <div className="fields">{([['rail','Eje riel'],['bottom','Repisa'],['offset','Desde atrás']] as const).map(([k,label])=>
        <Num key={k} label={label} n={r[k]} min={0} save={n=>patch({[k]:n})}/>)}</div>
      <p>Riel útil · {precise(m.usable)} cm<br/>Luz vertical · {precise(r.rail-r.bottom)} cm</p>
    </details>
    <details><summary><ChevronDown/>Materiales</summary>
      {([['grain','Textura',grainTypes],['metal','Acero',finishesMetal]] as const).map(([k,label,options])=><label key={k}>{label}
        <select value={r[k]} onChange={e=>patch({[k]:e.target.value})}>{options.map(o=><option key={o}>{o}</option>)}</select></label>)}
      {([['steel','Estructura'],['rod','Riel'],['hanger','Ganchos']] as const).map(([k,label])=><label className="check" key={k}>{label}
        <input type="color" value={r[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}
    </details>
    <details><summary><ChevronDown/>Colección · {r.count} camisetas</summary>
      <div className="fields">
        <Num label="Cantidad" n={r.count} min={0} max={50} save={n=>patch({count:Math.round(n)})}/>
        <Num label="Separación" n={r.spacing} min={0} max={50} save={spacing=>patch({spacing})}/>
      </div>
      <p className="small">0 distribuye automáticamente. Entre centros · {r.count>1?precise(m.pitch)+' cm':'—'}. Gancho de {cloth.hanger} cm y prenda de {cloth.depth} cm estimados.</p>
      {([['collection','Mostrar colección'],['shirts','Camisetas'],['hangers','Ganchos'],['frames','Marcos'],['cards','Cartas']] as const).map(([k,label])=>
        <label className="check" key={k}>{label}<input type="checkbox" checked={r[k]} onChange={()=>patch({[k]:!r[k]})}/></label>)}
    </details>
    <details><summary><ChevronDown/>Marcos y cartas</summary>
      <p className="small">Marcos · {precise(m.sum)} cm de ancho total. Desplazamiento lateral desde el centro de cada posición. Cartas e imágenes provisionales.</p>
      {r.displays.map((f,n)=><details key={n}>
        <summary><ChevronDown/>{labels[n]}</summary>
        <PieceFields piece={f} card={false} save={p=>patch({displays:r.displays.map((a,k)=>n===k?{...a,...p}:a)})}/>
        <PieceFields piece={f.card} card save={p=>patch({displays:r.displays.map((a,k)=>n===k?{...a,card:{...a.card,...p}}:a)})}/>
      </details>)}
    </details>
    <details><summary><ChevronDown/>LED · {q.on?q.k+' K':'apagado'}</summary>
      <label className="check">Encender LED<input type="checkbox" checked={q.on} onChange={()=>led({on:!q.on})}/></label>
      <label>Intensidad · {q.power} %<input type="range" value={q.power} onChange={e=>led({power:+e.target.value})}/></label>
      <label>Temperatura · {q.k} K<input type="range" value={q.k} min="2000" max="6500" step="100" onChange={e=>led({k:+e.target.value})}/></label>
    </details>
  </section>
}
