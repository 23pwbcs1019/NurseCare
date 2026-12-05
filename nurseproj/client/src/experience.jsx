// Visual identity and shared experience: original logo, 3D heart scene, alert watcher, reports.
import React,{useEffect,useRef,useState} from 'react';
import{HeartPulse,ShieldCheck,QrCode,Activity,Users,ClipboardList,FileText,BedDouble,LogOut}from'lucide-react';

export function Logo(){return <svg className="logo" viewBox="0 0 64 64" role="img" aria-label="NurseCare logo">
 <defs><linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5ff0e0"/><stop offset="1" stopColor="#2563eb"/></linearGradient><linearGradient id="lg-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8fa8"/><stop offset="1" stopColor="#e11d62"/></linearGradient></defs>
 <path d="M32 3 57 13v18c0 15-10 25-25 30C17 56 7 46 7 31V13z" fill="url(#lg-a)"/><path d="M32 3 57 13v18c0 15-10 25-25 30z" fill="#0b2b5c" opacity=".16"/>
 <path d="M18 17q14-9 28 0l-3 9H21z" fill="#fff"/><path d="M30 15h4v3h3v4h-3v3h-4v-3h-3v-4h3z" fill="#e11d62"/>
 <path d="M32 50C20 42 17 37 17 33a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 4-3 9-15 17z" fill="url(#lg-b)"/>
 <path d="M18 37h8l3-6 5 11 3-5h9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>}

// A true 3D scene drawn on a canvas: a beating heart made of points, circled by two rings.
function HeartScene(){
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d'),still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const points=[];
  // Evenly spread directions, each walked out to the surface of the classic implicit heart.
  const inside=(x,y,z)=>(x*x+2.25*z*z+y*y-1)**3-x*x*y*y*y-.1125*z*z*y*y*y<0;
  for(let i=0;i<820;i++){const v=1-2*(i+.5)/820,r=Math.sqrt(1-v*v),a=i*2.399963,dx=r*Math.cos(a),dz=r*Math.sin(a);let lo=0,hi=2;for(let k=0;k<22;k++){const m=(lo+hi)/2;if(inside(dx*m,v*m,dz*m))lo=m;else hi=m}points.push({x:dx*lo*14,y:-(v*lo-.12)*14,z:dz*lo*14,heart:true})}
  for(let ring=0;ring<2;ring++)for(let i=0;i<110;i++){const a=(i/110)*Math.PI*2,r=24+ring*3,tilt=ring?-.5:.42;points.push({x:r*Math.cos(a),y:r*Math.sin(a)*Math.sin(tilt),z:r*Math.sin(a)*Math.cos(tilt),ring,a})}
  let frame,mx=0,my=0;const move=e=>{mx=e.clientX/window.innerWidth-.5;my=e.clientY/window.innerHeight-.5};window.addEventListener('pointermove',move);
  function draw(ms){
   const dpr=Math.min(2,window.devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;
   if(canvas.width!==w*dpr||canvas.height!==h*dpr){canvas.width=w*dpr;canvas.height=h*dpr}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const t=still?900:ms,phase=(t%1100)/1100,beat=1+.09*Math.exp(-((phase-.12)**2)/.002)+.05*Math.exp(-((phase-.34)**2)/.003);
   const ay=Math.sin(t/2600)*.75+mx*.9,ax=-.12+my*.5,scale=Math.min(w,h)/58;
   const drawn=points.map(p=>{const s=p.heart?beat:1,spin=p.heart?0:t/(p.ring?-3200:2600);let x=p.x*s,y=p.y*s,z=p.z*s;[x,z]=[x*Math.cos(ay+spin)-z*Math.sin(ay+spin),x*Math.sin(ay+spin)+z*Math.cos(ay+spin)];[y,z]=[y*Math.cos(ax)-z*Math.sin(ax),y*Math.sin(ax)+z*Math.cos(ax)];const persp=70/(70+z);return{p,z,px:w/2+x*scale*persp,py:h/2+y*scale*persp,persp}}).sort((a,b)=>b.z-a.z);
   for(const d of drawn){const near=Math.max(.15,Math.min(1,(24-d.z)/42));ctx.beginPath();ctx.fillStyle=d.p.heart?`hsla(${342+near*14},92%,${52+near*22}%,${.3+near*.7})`:`hsla(${d.p.ring?200:172},90%,70%,${.12+near*.65})`;ctx.arc(d.px,d.py,(d.p.heart?2.5:1.5)*d.persp*(.6+near*.7)*scale/6.5,0,7);ctx.fill()}
   if(!still)frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move)};
 },[]);
 return <canvas ref={ref} className="heart-scene" aria-hidden="true"/>;
}

export function LoginHero(){return <section className="auth-hero"><div className="aurora"/><div className="auth-brand"><Logo/><b>NurseCare Pro</b></div>
 <div className="scene"><HeartScene/><div className="float-card f1"><HeartPulse/><span><b>Early warning</b>NEWS2 risk at a glance</span></div><div className="float-card f2"><QrCode/><span><b>Family voice</b>Scan, tap, be heard</span></div><div className="float-card f3"><ShieldCheck/><span><b>Safe handover</b>SBAR drafted from records</span></div></div>
 <h2>No patient’s warning<br/>goes <em>unanswered</em>.</h2>
 <svg className="ecg" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 32h110l12-7 12 7h26l9 10 13-38 14 48 10-20h30l16-12 16 12h110l12-7 12 7h26l9 10 13-38 14 48 10-20h126"/></svg></section>}

export function Backdrop(){return <div className="backdrop" aria-hidden="true"><i/><i/><i/></div>}

// Cards lean towards the pointer. One listener for the whole app; off for touch and reduced motion.
export function startTilt(){
 if(!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)return;
 let last=null;
 document.addEventListener('pointermove',e=>{const el=e.target.closest?.('.tilt');if(last&&last!==el){last.style.transform='';last=null}if(!el)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,k=r.width>500?2:9;el.style.transform=`perspective(800px) rotateX(${-y*k}deg) rotateY(${x*k}deg) translateY(-3px)`;last=el});
}

function chime(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[880,1175,880].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(.12,a.currentTime+i*.2);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+i*.2+.18);o.connect(g).connect(a.destination);o.start(a.currentTime+i*.2);o.stop(a.currentTime+i*.2+.2)});setTimeout(()=>a.close(),1200)}catch{}}
// Watches for unanswered alerts on every screen, with a sound when a new one arrives
// or one escalates.
export function useAlertWatch(call,active){
 const[state,setState]=useState({open:0,fresh:''});const seen=useRef(new Set());
 useEffect(()=>{if(!active){seen.current=new Set();setState({open:0,fresh:''});return}
  let stopped=false;
  async function check(){try{const b=await call('/safety/board');if(stopped)return;const waiting=b.patients.flatMap(p=>p.alerts.filter(a=>a.status==='open').map(a=>({...a,name:p.full_name})));const news=waiting.filter(a=>!seen.current.has(`${a.id}:${a.escalation.level}`));news.forEach(a=>seen.current.add(`${a.id}:${a.escalation.level}`));if(news.length)chime();setState(s=>({open:waiting.length,fresh:news.length?`${news[0].name}: now with ${news[0].escalation.owner.toLowerCase()}`:waiting.length?s.fresh:''}))}catch{}}
  check();const t=setInterval(check,15000);return()=>{stopped=true;clearInterval(t)}},[active]);
 useEffect(()=>{if(!state.fresh)return;const t=setTimeout(()=>setState(s=>({...s,fresh:''})),9000);return()=>clearTimeout(t)},[state.fresh]);
 return{...state,dismiss:()=>setState(s=>({...s,fresh:''}))};
}

export function WardChooser({call,user,setError,onChosen}){
 const[needed,setNeeded]=useState(false);const[wards,setWards]=useState([]);
 const nurse=['staff_nurse','charge_nurse'].includes(user?.role);
 useEffect(()=>{if(!nurse)return;Promise.all([call('/me/wards'),call('/public/wards')]).then(([mine,all])=>{setNeeded(!mine.length);setWards(all)}).catch(e=>setError(e.message))},[user?.role]);
 if(!nurse||!needed)return null;
 return <form className="panel ward-chooser" onSubmit={async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget).entries());try{await call('/me/ward',{method:'POST',body:JSON.stringify(body)});setNeeded(false);onChosen()}catch(x){setError(x.message)}}}><BedDouble/><div><h3>Choose your ward to see patients</h3><p>Your account has no ward yet. You can choose once; later changes go through your administrator.</p></div><select name="wardId" required defaultValue="" aria-label="Ward"><option value="" disabled>{wards.length?'Select your ward':'No wards created yet'}</option>{wards.map(w=><option key={w.id} value={w.id}>{w.department_name} · {w.ward_name}</option>)}</select><input name="signupKey" type="password" placeholder="Nurse secret key" aria-label="Nurse secret key" required/><button className="primary">Join ward</button></form>;
}

const TILES=[['patients','Patients',Users],['activeAdmissions','Active admissions',BedDouble],['openTasks','Open tasks',ClipboardList],['nursingNotes','Nursing notes',FileText],['vitalRecords','Vital sign records',Activity],['completedDischarges','Completed discharges',LogOut]];
export function Reports({summary,patients,canExport,onExport}){
 const max=Math.max(1,...TILES.map(([k])=>summary[k]||0));
 return <div className="panel report-sheet"><div className="panel-head"><div><h3>Operational report</h3><p>Generated {new Date().toLocaleString()} · system counts for your caseload</p></div><div className="bed-actions no-print">{canExport&&<button className="secondary" onClick={onExport}>Export CSV</button>}<button className="primary" onClick={()=>window.print()}>Print / Save as PDF</button></div></div>
  <div className="report-tiles">{TILES.map(([k,label,I])=><div className="stat tilt" key={k}><div className="stat-top"><span>{label}</span><i className="orb"><I size={18}/></i></div><strong>{summary[k]??'—'}</strong><div className="meter"><span style={{width:`${((summary[k]||0)/max)*100}%`}}/></div></div>)}</div>
  <p className="muted">{patients.filter(p=>p.admission_status==='admitted').length} patients currently admitted. This is not a signed clinical report.</p></div>;
}
