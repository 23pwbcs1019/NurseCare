import React,{useEffect,useState} from 'react';
import{GraduationCap,Hospital,Phone,Mail,MapPin,Sparkles,Languages,IdCard,ArrowLeft}from'lucide-react';
import{Logo}from'./experience.jsx';

const PROFILE={
  name:'Muhammad Saqib',
  title:'BS Nursing graduate · Khyber Medical University',
  about:'I’m Muhammad Saqib, a BS Nursing graduate from Khyber Medical University (KMU), Institute of Health Sciences, Swabi, with a CGPA of 3.50. I have completed supervised clinical training at Bacha Khan Medical Complex, Swabi, with experience in medical, surgical, paediatric, emergency, and coronary care settings. I am passionate about compassionate, patient-centered care, clinical excellence, infection prevention, and improving healthcare services. My goal is to promote safe nursing practices and better patient outcomes through professional dedication and continuous learning.',
  facts:[['Full name','Muhammad Saqib'],['Father’s name','Wazir Azam'],['Qualification','BS Nursing (2022–2026)'],['University','Khyber Medical University (KMU)'],['Institute','Institute of Health Sciences, Swabi'],['CGPA','3.50'],['Clinical training','Bacha Khan Medical Complex, Swabi'],['PNMC registration','PNMC-23-GBSNK-16423 (Pre-Registration)']],
  areas:['Medical','Surgical','Paediatric','Emergency','Coronary care'],
  phone:'0300 5834111',email:'kmc5834111@gmail.com',location:'District Kurram, Khyber Pakhtunkhwa, Pakistan',
  skills:['Patient Assessment','Vital Signs Monitoring','Basic Nursing Care','Infection Prevention','Medication Safety','Clinical Documentation','Patient Education','Emergency Response','Teamwork','Effective Communication'],
  languages:['Urdu','English','Pashto']
};

const Card=({icon:I,title,children,wide})=><section className={`panel about-card ${wide?'wide':''}`}><h3><i className="orb"><I size={18}/></i>{title}</h3>{children}</section>;

export function About(){
 const p=PROFILE;
 return <div className="about">
  <div className="about-hero"><div className="about-avatar" aria-hidden="true">MS</div><div><h2>{p.name}</h2><p>{p.title}</p><div className="about-tags"><span>CGPA 3.50</span><span>2022–2026</span><span>Swabi, KP</span></div></div></div>
  <div className="about-grid">
   <Card icon={Sparkles} title="About me" wide><p>{p.about}</p></Card>
   <Card icon={IdCard} title="Personal and professional information"><dl>{p.facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Card>
   <div className="about-column">
    <Card icon={Phone} title="Contact"><ul className="about-contact"><li><Phone size={17}/><a href={`tel:${p.phone.replace(/\s/g,'')}`}>{p.phone}</a></li><li><Mail size={17}/><a href={`mailto:${p.email}`}>{p.email}</a></li><li><MapPin size={17}/><span>{p.location}</span></li></ul></Card>
    <Card icon={Hospital} title="Clinical training areas"><div className="chips">{p.areas.map(x=><span key={x}>{x}</span>)}</div></Card>
    <Card icon={Languages} title="Languages"><div className="chips">{p.languages.map(x=><span key={x}>{x}</span>)}</div></Card>
   </div>
   <Card icon={GraduationCap} title="Core skills" wide><div className="chips">{p.skills.map(x=><span key={x}>{x}</span>)}</div></Card>
  </div>
 </div>;
}

// The About page can be read without signing in, at #about.
export function PublicRoutes({children}){
 const[hash,setHash]=useState(window.location.hash);
 useEffect(()=>{const f=()=>{setHash(window.location.hash);window.scrollTo(0,0)};window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);
 if(hash!=='#about')return children;
 return <div className="about-public"><header className="about-top"><a href="#" className="about-brand"><span><Logo/></span><b>NurseCare Pro</b></a><a href="#" className="about-back"><ArrowLeft size={17}/>Back</a></header><About/></div>;
}
