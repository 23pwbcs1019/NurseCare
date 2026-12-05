// In-app dialogs, replacing the browser's plain pop-up boxes.
import React,{useEffect,useState} from 'react';
let open=null;
export const ask=options=>new Promise(resolve=>open?open({...options,resolve}):resolve(null));
export const tell=(title,message,danger=false)=>ask({title,message,danger,confirm:'OK',noCancel:true});

export function DialogHost(){
 const[d,setD]=useState(null);const[error,setError]=useState('');
 useEffect(()=>{open=x=>{setError('');setD(x)};return()=>{open=null}},[]);
 useEffect(()=>{if(!d)return;const k=e=>{if(e.key==='Escape')close(null)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[d]);
 function close(value){d.resolve(value);setD(null)}
 if(!d)return null;
 return <div className="modal-back dialog-back" role="dialog" aria-modal="true" aria-label={d.title}><form className={`modal dialog ${d.danger?'danger':''}`} onSubmit={e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.currentTarget).entries());const missing=(d.fields||[]).find(f=>f.required&&!String(v[f.name]||'').trim());if(missing){setError(`${missing.label} is required.`);return}const problem=d.validate?.(v);if(problem){setError(problem);return}close(v)}}>
  <h3>{d.title}</h3>{d.message&&<p className="dialog-text">{d.message}</p>}
  {(d.fields||[]).map((f,i)=>f.type==='checkbox'?<label className="check" key={f.name}><input type="checkbox" name={f.name} required={f.required}/>{f.label}</label>:<label className="draft-field" key={f.name}>{f.label}{f.type==='select'?<select name={f.name} defaultValue={f.value||''} required={f.required} autoFocus={i===0}><option value="">Select…</option>{(f.pairs||f.options.map(o=>[o,o.replace('_',' ')])).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>:f.area?<textarea name={f.name} rows="3" defaultValue={f.value} required={f.required} autoFocus={i===0}/>:<input name={f.name} defaultValue={f.value} required={f.required} autoFocus={i===0}/>}</label>)}
  {error&&<p className="error">{error}</p>}
  <div className="bed-actions dialog-actions">{!d.noCancel&&<button type="button" className="secondary" onClick={()=>close(null)}>Cancel</button>}<button className="primary" autoFocus={!d.fields?.length}>{d.confirm||'Save'}</button></div>
 </form></div>;
}
