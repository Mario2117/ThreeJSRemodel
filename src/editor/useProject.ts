import {useEffect,useRef,useState} from 'react'
import {initial,parse,storageKey} from '../domain/model'
import type {Layout,Scenario,Item} from '../domain/model'
function read(){
  try{
    const raw=localStorage.getItem(storageKey)
    return {project:raw?parse(raw):initial(),blocked:false}
  }catch{return {project:initial(),blocked:true}}
}
export function useProject(){
  const [loaded]=useState(read)
  const [project,set]=useState(loaded.project)
  const [error,setError]=useState(loaded.blocked?'Guardado protegido · exporta tus cambios':'')
  const history=useRef<{past:Layout[],future:Layout[]}>({past:[],future:[]})
  const active=project.active,layout=project.layouts[active]
  useEffect(()=>{
    if(loaded.blocked)return
    try{
      const raw=JSON.stringify(project)
      parse(raw)
      localStorage.setItem(storageKey,raw)
      setError('')
    }catch{setError('Sin guardar · revisa datos o espacio')}
  },[project,loaded])
  function update(l:Layout){
    set(p=>({...p,layouts:{...p.layouts,[active]:l}}))
  }
  function edit(changes:Partial<Layout>){
    history.current={past:[...history.current.past.slice(-39),layout],future:[]}
    update({...layout,...changes})
  }
  function change(i:Item,patch:Partial<Item>){
    edit({items:layout.items.map(o=>o.id===i.id?{...o,...patch}:o)})
  }
  function undo(redo=false){
    const {past,future}=history.current
    const l=(redo?future:past).pop()
    if(l){(redo?past:future).push(layout);update(l)}
  }
  function switchTo(s:Scenario,data=project){
    history.current={past:[],future:[]}
    set({...data,active:s})
  }
  return {project,layout,active,error,edit,change,undo,switchTo,history:history.current}
}
export type Store=ReturnType<typeof useProject>
