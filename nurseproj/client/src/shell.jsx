// Phone navigation, and table labels so rows can be shown as cards on narrow screens.
import React from 'react';
import{Activity,HeartPulse,Users,Menu,ClipboardList}from'lucide-react';

export function MobileBar({tab,onTab,onMenu,alerts}){
 const items=[['Overview','Home',Activity],['Ward Safety Board','Safety',HeartPulse],['Patients','Patients',Users],['Vital Signs','Vitals',ClipboardList]];
 return <div className="mobile-bar" role="navigation" aria-label="Quick navigation">{items.map(([id,label,I])=><button key={id} className={tab===id?'active':''} onClick={()=>onTab(id)}><I size={20}/><span>{label}</span>{id==='Ward Safety Board'&&alerts>0&&<em>{alerts}</em>}</button>)}<button onClick={onMenu}><Menu size={20}/><span>Menu</span></button></div>;
}

export function labelTables(){
 let queued=false;
 const apply=()=>{queued=false;document.querySelectorAll('.table-wrap table').forEach(t=>{const heads=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((c,i)=>{const label=c.colSpan>1?'':heads[i]||'';if(c.getAttribute('data-label')!==label)c.setAttribute('data-label',label)}))})};
 new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(apply)}}).observe(document.body,{childList:true,subtree:true});
}
