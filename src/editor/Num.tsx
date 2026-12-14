import {precise} from '../domain/rack'
export function Num({label,n,min=1,max=800,save}:{label:string,n:number,min?:number,max?:number,save:(n:number)=>void}){
  return <label className="num">{label}<input key={n} aria-label={label} defaultValue={precise(n)} type="number" step="any" min={min} max={max}
    onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();if(e.key==='Escape'){e.currentTarget.value=String(n);e.currentTarget.blur()}}}
    onBlur={e=>{const a=e.target.valueAsNumber;e.target.value=String(precise(n));if(Number.isFinite(a)&&a>=min&&a<=max&&a!==n)save(a)}}/></label>
}
