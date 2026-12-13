import {useState} from 'react'
import {Armchair,BedDouble,BookOpen,Box,Boxes,Check,ChevronDown,Copy,DoorOpen,Eye,EyeOff,Frame,Image as Picture,LampFloor,LampDesk,LockKeyhole,Monitor,PanelTop,Plus,RectangleVertical,Shirt,Sofa,Sprout,Trash2,TriangleAlert,Unlock,Wallpaper} from 'lucide-react'
import {arch,budget,catalog,defaults,finishes,fixed,lights,mounted,P,range,room,solid,states,validSettings,validUrl,wallE} from '../domain/model'
import type {Item,Kind,LightId,Settings} from '../domain/model'
import {cm,freeFront,gap} from '../domain/geometry'
import type {Issue} from '../domain/geometry'
import type {Store} from './useProject'

const icons:Partial<Record<Kind,typeof Box>>={wardrobe:DoorOpen,bed:BedDouble,desk:Monitor,chair:Armchair,bookcase:BookOpen,mirror:RectangleVertical,sofa:Sofa,boxes:Boxes,footballRack:Shirt,credenza:PanelTop,snakePlant:Sprout,rug:Wallpaper,floorLamp:LampFloor,amberLamp:LampDesk,galleryRail:Frame,shelves:Picture,loungeChair:Armchair,romanShade:PanelTop}
function Icon({i}:{i:Item}){const I=icons[i.kind]??Box;return <I/>}
const money=(n:number)=>'$'+n.toLocaleString('es-MX')
export function Objects({store,selected,select,add}:{store:Store,selected?:Item,select:(id:string)=>void,add:(i:Item)=>void}){
  const [search,filter]=useState('')
  const [tab,set]=useState(false)
  const {layout,change}=store
  const list=(tab?catalog:layout.items).filter(i=>i.name.toLowerCase().includes(search.toLowerCase()))
  const groups=['Dormitorio','Oficina y música','Accesorios']
  function group(i:Item){return mounted(i)||['rug','snakePlant','floorLamp'].includes(i.kind)?2:['desk','chair','bookcase','sofa','credenza'].includes(i.kind)?1:0}
  const total=layout.items.reduce((a,i)=>a+i.cost,0)
  return <aside className="library">
    <div className="library-top">
      <div className="tabs"><button className={!tab?'active':''} onClick={()=>{set(false);filter('')}}>Objetos</button><button className={tab?'active':''} onClick={()=>{set(true);filter('')}}>Catálogo</button></div>
      <input type="search" placeholder={tab?'Buscar en catálogo':'Buscar objeto'} value={search} onChange={e=>filter(e.target.value)}/>
    </div>
    <div className="list">
      {tab?<><p className="small">Candidatos · ancho × fondo × alto en cm</p>
        {list.map(i=><button className="candidate" key={i.id} disabled={mounted(i)&&layout.items.some(j=>j.kind===i.kind)} onClick={()=>add(i)}>
          <span className="sample" style={{background:i.color}}><Icon i={i}/></span>
          <span>{i.name}<small>{i.w} × {i.d} × {i.h}{range(i)?' · '+money(range(i)!.min)+'+':''}</small></span><Plus/>
        </button>)}
        <p className="small">Presupuesto base de 10 conceptos<br/>{budget.map(money).join(' – ')} MXN. Estimación sin cotizaciones.</p></>:
        groups.map((title,n)=>{
          const rows=list.filter(i=>group(i)===n)
          return rows.length?<details key={title} open>
            <summary><ChevronDown/>{title}<span>{rows.length}</span></summary>
            {rows.map(i=><div className={'object '+(selected?.id===i.id?'chosen ':'')+(i.hidden?'muted':'')} key={i.id}>
              <button onClick={()=>select(i.id)}><Icon i={i}/><span>{i.name}</span>{fixed(i)&&<LockKeyhole size={13}/>}</button>
              <button title={(i.hidden?'Mostrar ':'Ocultar ')+i.name} onClick={()=>change(i,{hidden:!i.hidden})}>{i.hidden?<EyeOff/>:<Eye/>}</button>
            </div>)}
          </details>:null
        })}
      {!list.length&&<p className="small">Sin resultados</p>}
    </div>
    <div className="add">{tab?<div>Costos ingresados <b>{money(total)} MXN</b></div>:<button className="primary" onClick={()=>{set(true);filter('')}}><Plus/>Agregar mueble</button>}</div>
  </aside>
}
function Num({label,n,min=1,max=800,save}:{label:string,n:number,min?:number,max?:number,save:(n:number)=>void}){
  return <label className="num">{label}<input key={n} aria-label={label} defaultValue={cm(n)} type="number" step="any" min={min} max={max}
    onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();if(e.key==='Escape'){e.currentTarget.value=String(n);e.currentTarget.blur()}}}
    onBlur={e=>{const a=e.target.valueAsNumber;e.target.value=String(cm(n));if(Number.isFinite(a)&&a>=min&&a<=max&&a!==n)save(a)}}/></label>
}
export function Inspector({store,i,unlocked,unlock,add,remove,issues}:{store:Store,i:Item,unlocked:boolean,unlock:()=>void,add:(i:Item)=>void,remove:()=>void,issues:Issue[]}){
  const {layout,change}=store
  const patch=(p:Partial<Item>)=>change(i,p)
  const lock=fixed(i)&&!unlocked
  const others=layout.items.filter(j=>solid(j)&&j!==i)
  const nearest=others.map(j=>({j,g:gap(i,j)})).sort((a,b)=>a.g-b.g)[0]
  const warning=issues.filter(a=>a.ids.includes(i.id))
  return <>
    <p className="small">{i.source}. Datos de partida en cm.</p>
    {fixed(i)&&<button className="outline" onClick={unlock}>{lock?<LockKeyhole/>:<Unlock/>}{lock?'Ajustar medidas fijas':'Volver a bloquear'}</button>}
    {!lock&&!mounted(i)&&<>
      <h4>Dimensiones · cm</h4>
      <div className="fields"><Num label="Ancho" n={i.w} save={w=>patch({w})}/><Num label="Fondo" n={i.d} save={d=>patch({d})}/><Num label="Alto" n={i.h} save={h=>patch({h})}/></div>
      <h4>Posición del centro</h4>
      <div className="fields"><Num label="X" n={i.x} min={-1000} max={1500} save={x=>patch({x})}/><Num label="Z" n={i.z} min={-1000} max={1500} save={z=>patch({z})}/><Num label="Giro °" n={i.angle} min={-360} max={360} save={angle=>patch({angle})}/></div>
      <div className="fields">{[-90,90].map(a=><button className="outline" key={a} onClick={()=>patch({angle:(i.angle+a)%360})}>{a>0?'+':''}{a}°</button>)}</div>
    </>}
    {lock&&<p>{i.w} × {i.d} × {i.h} cm</p>}
    {mounted(i)&&<><h4>Elemento montado</h4><div className="fields"><Num label="Ancho" n={i.w} save={w=>patch({w})}/><Num label="Alto" n={i.h} save={h=>patch({h})}/>{['galleryRail','shelves'].includes(i.kind)&&<Num label="Z" n={i.z} save={z=>patch({z})}/>}</div></>}
    {solid(i)&&nearest&&<p className="small">Más próximo · {nearest.j.name} a {nearest.g} cm<br/>Frente libre · {freeFront(i,others)} cm</p>}
    {warning.map(a=><p key={a.text} className="warn">{a.text}</p>)}
    <h4>Acabado</h4>
    <div className="swatches">{Object.values(P).map(color=><button title={color} className={i.color===color?'selected':''} key={color} style={{background:color}} onClick={()=>patch({color})}/>)}
      <input type="color" title="Color personalizado" value={i.color} onChange={e=>patch({color:e.target.value})}/></div>
    <select aria-label="Material" value={i.finish} onChange={e=>patch({finish:e.target.value as Item['finish']})}>{finishes.map(f=><option key={f}>{f}</option>)}</select>
    <h4>Inventario</h4>
    <div className="fields"><select aria-label="Estado" value={i.state} onChange={e=>patch({state:e.target.value as Item['state']})}>{states.map(f=><option key={f}>{f}</option>)}</select>
      <Num label="Costo MXN" min={0} max={1e8} n={i.cost} save={cost=>patch({cost})}/></div>
    {range(i)&&<p className="small">Estimado · {money(range(i)!.min)} – {money(range(i)!.max)} MXN</p>}
    <input type="url" key={i.url} placeholder="Enlace de producto" defaultValue={i.url} onBlur={e=>{if(validUrl(e.target.value))patch({url:e.target.value});else{e.target.value=i.url;alert('Usa un enlace http o https.')}}}/>
    {i.url&&<a href={i.url} target="_blank" rel="noreferrer">Ver producto ↗</a>}
    <label className="photo">Foto local (máx. 300 KB)<input type="file" accept="image/jpeg,image/webp,image/png" onChange={e=>{
      const f=e.target.files?.[0];if(!f)return
      if(f.size>300000||!['image/webp','image/jpeg','image/png'].includes(f.type))return alert('Elige un PNG, JPEG o WebP de hasta 300 KB.')
      const reader=new FileReader();reader.onload=()=>patch({photo:String(reader.result)});reader.readAsDataURL(f)
    }}/></label>
    {i.photo&&<button onClick={()=>patch({photo:''})}><img width="100" src={i.photo} alt={i.name}/>Quitar foto</button>}
    {!fixed(i)&&<div className="fields">{!mounted(i)&&<button className="outline" onClick={()=>add(i)}><Copy/>Duplicar</button>}<button className="outline danger" onClick={remove}><Trash2/>Eliminar</button></div>}
  </>
}
export function Lighting({store}:{store:Store}){
  const {layout:{lighting},edit}=store
  return <><p className="small">Simulación visual. Las luces de muebles requieren la pieza visible.</p>
    {(Object.keys(lights) as LightId[]).map(id=>{
      const q=lighting[id]
      const patch=(p:Partial<typeof q>)=>edit({lighting:{...lighting,[id]:{...q,...p}}})
      return <details key={id} className="light">
        <summary><ChevronDown/>{lights[id]}<input aria-label={lights[id]} type="checkbox" checked={q.on} onChange={()=>patch({on:!q.on})}/></summary>
        <label>Intensidad · {q.power} %<input type="range" value={q.power} onChange={e=>patch({power:+e.target.value})}/></label>
        <label>Temperatura · {q.k} K<input type="range" min="2000" max="6500" step="100" value={q.k} onChange={e=>patch({k:+e.target.value})}/></label>
      </details>
    })}</>
}
export function Measurements({store,issues,select}:{store:Store,issues:Issue[],select:(id:string)=>void}){
  const {layout:{settings:s},edit}=store
  const patch=(p:Partial<Settings>)=>{const settings={...s,...p};if(validSettings(settings))edit({settings});else alert('Valor fuera de la pared o incompatible con las alturas del nicho.')}
  return <>
    <p className="warn"><TriangleAlert/> Pared E · {wallE.reportedLength} cm reportados y {wallE.modelLength} cm modelados. Faltan {room.closure.deltaCm} cm por verificar.</p>
    <h4>Colisiones y paso</h4>
    {issues.map(a=><button className={'issue '+(a.hard?'danger':'')} key={a.text} onClick={()=>select(a.ids[0])}><TriangleAlert/>{a.text}</button>)}
    {!issues.length&&<p><Check/> Sin conflictos detectados</p>}
    <Num label="Paso mínimo (cm)" n={s.minGap} min={10} max={150} save={minGap=>patch({minGap})}/>
    <p className="small">Objetivo orientativo de 70–80 cm. El acceso al escritorio se evalúa con la silla retirada. Las alertas permiten seguir editando.</p>
    <h4>Arquitectura · cm</h4>
    <p>{room.walls.map(a=>a.id+' '+a.modelLength).join(' · ')}<br/>Techo {room.ceilingHeight} · Bajo trabe {arch.beam.bottomY}</p>
    <p className="small">Ventana C centrada. Laterales de 31 cm y margen superior de 51 cm derivados. Reportados aprox. 35 y 46 cm.</p>
    <details><summary><ChevronDown/>Ajustar estimaciones</summary>
      <p className="small">Posición de los huecos y alturas interiores del ropero. No cambia el perímetro.</p>
      {([['doorZ','Puerta · inicio Z'],['blocksZ','Bloques · inicio Z'],['beamZ','Trabe · centro Z'],['shelf','Apoyo del nicho'],['cubbies','Cubículos'],['cabinet','Gabinete superior']] as const).map(([k,title])=><Num key={k} label={title} n={s[k]} min={0} save={v=>patch({[k]:v})}/>)}
      <button className="outline" onClick={()=>patch(defaults)}>Restaurar medidas V4</button>
    </details>
  </>
}
