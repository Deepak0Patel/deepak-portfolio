import { useEffect, useRef, useState } from 'react';
import Scene, { Phase, Tilt } from './Scene';

const skills = ['React.js','Next.js','Node.js','TypeScript','MySQL','MongoDB','PostgreSQL','AWS','Docker','React Native','Express','Redux'];

const projects = [
  { name: 'RepoMind AI', marker: '📍 Marker 01 · Featured · Live', featured: true,
    desc: 'Chat with any GitHub codebase. Paste a public repo URL, it indexes the code and answers questions with exact file and line citations. MERN + RAG, Gemini embeddings, MongoDB, deployed on Vercel + Render.',
    tags: 'React · TypeScript · Node · Express · MongoDB · Gemini',
    live: 'https://repomind-ai-nu.vercel.app', code: 'https://github.com/Deepak0Patel/repomind-ai' },
  { name: 'Promptopia', marker: '📍 Marker 02 · Next.js Full Stack',
    desc: 'Next.js full-stack app — a platform to share prompts with the community.',
    tags: 'Next.js · Web App',
    live: 'https://prompty-beige.vercel.app/', code: 'https://github.com/Deepak0Patel/Prompty' },
  { name: 'NetFlix Clone', marker: '📍 Marker 03 · React',
    desc: 'Netflix clone with Firebase authentication.',
    tags: 'React.js · Firebase Auth',
    live: 'https://netflix-clone-bay-mu.vercel.app/', code: 'https://github.com/Deepak0Patel/netflix-clone' },
  { name: 'Course App', marker: '📍 Marker 04 · React UI/UX',
    desc: 'Course app with beautiful UI/UX.',
    tags: 'React.js · UI/UX',
    live: 'https://course-app-front-end.vercel.app/', code: 'https://github.com/Deepak0Patel/CourseApp-Front-end' },
  { name: 'Work Manager', marker: '📍 Marker 05 · Next.js Full Stack',
    desc: 'Full-stack work manager app built with Next.js.',
    tags: 'Next.js · Web App',
    live: 'https://workymanager.vercel.app/', code: 'https://github.com/Deepak0Patel/work_Manager2' },
];

const PHASES: { id: Phase; label: string }[] = [
  { id: 'sunrise', label: '🌅 Sunrise' }, { id: 'day', label: '☀️ Day' },
  { id: 'dusk', label: '🌇 Dusk' }, { id: 'night', label: '🌙 Night' },
];

// Play-the-Trail checkpoints (% coords on the game board), one per project
const CHECKPOINTS = [
  { x: 10, y: 80 }, { x: 30, y: 56 }, { x: 50, y: 66 }, { x: 70, y: 38 }, { x: 89, y: 20 },
];

function useReveal(){useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));return()=>io.disconnect()},[])}

function Magnetic({children,href}:{children:string,href:string}){const r=useRef<HTMLAnchorElement>(null);
return <a ref={r} className="btn magnetic" href={href} target={href.startsWith('http')?'_blank':undefined} rel="noreferrer"
onPointerMove={e=>{if(e.pointerType!=='mouse')return;const b=r.current!.getBoundingClientRect();r.current!.style.transform=`translate(${(e.clientX-b.left-b.width/2)*.25}px,${(e.clientY-b.top-b.height/2)*.35}px)`}}
onPointerLeave={()=>r.current!.style.transform=''}>{children}</a>}

function TiltCard({children,featured}:{children:React.ReactNode,featured?:boolean}){const r=useRef<HTMLDivElement>(null);
return <div ref={r} className={`card tilt reveal${featured?' featured':''}`}
onPointerMove={e=>{if(e.pointerType!=='mouse')return;const b=r.current!.getBoundingClientRect();
const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
r.current!.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`}}
onPointerLeave={()=>r.current!.style.transform=''}>{children}</div>}

function PlayTrail(){
  const board=useRef<HTMLDivElement>(null);
  const [pos,setPos]=useState({x:4,y:90});
  const [got,setGot]=useState<number[]>([]);
  const dragging=useRef(false);
  const moveTo=(clientX:number,clientY:number)=>{
    const b=board.current!.getBoundingClientRect();
    const x=Math.min(97,Math.max(3,(clientX-b.left)/b.width*100));
    const y=Math.min(94,Math.max(6,(clientY-b.top)/b.height*100));
    setPos({x,y});
    setGot(prev=>{
      const next=[...prev];
      CHECKPOINTS.forEach((c,i)=>{ if(!next.includes(i)&&Math.hypot(c.x-x,c.y-y)<11) next.push(i); });
      return next;
    });
  };
  const altitude=got.length*1200;
  return <div className="game reveal">
    <div className="game-head">
      <div><h3>🥾 Play the Trail</h3>
      <p>Drag the hiker along the mountain trail. Reach each checkpoint to unlock a project. Collect all 5 to summit!</p></div>
      <div className="game-score"><b>{altitude}m</b><span>{got.length}/5 checkpoints</span>
      <button className="chip-btn" onClick={()=>{setPos({x:4,y:90});setGot([])}}>↺ Reset trek</button></div>
    </div>
    <div ref={board} className="game-board" role="application" aria-label="Play the Trail mini game: drag the hiker to collect project checkpoints"
      onPointerDown={e=>{dragging.current=true;(e.target as HTMLElement).setPointerCapture?.(e.pointerId);moveTo(e.clientX,e.clientY)}}
      onPointerMove={e=>dragging.current&&moveTo(e.clientX,e.clientY)}
      onPointerUp={()=>dragging.current=false} onPointerCancel={()=>dragging.current=false}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M4,90 C18,84 22,62 30,56 C38,50 44,70 50,66 C58,61 62,44 70,38 C78,32 84,24 89,20" fill="none" stroke="#ffb347" strokeWidth="1.1" strokeDasharray="2.4 2" strokeLinecap="round"/>
      </svg>
      {CHECKPOINTS.map((c,i)=><div key={i} className={`checkpoint${got.includes(i)?' got':''}`} style={{left:`${c.x}%`,top:`${c.y}%`}}>
        <span>{got.includes(i)?'🚩':'⛺'}</span><em>{projects[i].name}</em></div>)}
      <div className="hiker" style={{left:`${pos.x}%`,top:`${pos.y}%`}} aria-hidden="true">🧭</div>
      {got.length===5&&<div className="summit-badge">🏔️ Summit reached! All 5 projects unlocked.</div>}
    </div>
    <div className="unlocks">{projects.map((p,i)=>
      <a key={p.name} href="#projects" className={got.includes(i)?'unlocked':''}>{got.includes(i)?'🚩':'🔒'} {p.name}</a>)}</div>
  </div>;
}

export default function App(){
useReveal();
const[menu,setMenu]=useState(false);const[progress,setProgress]=useState(0);
const[phase,setPhase]=useState<Phase>('sunrise');const[mist,setMist]=useState(false);
const[tiltOn,setTiltOn]=useState(false);const tiltRef=useRef<Tilt>({x:0,y:0});
const[flags,setFlags]=useState<number[]>([]);
useEffect(()=>{const f=()=>{const h=document.documentElement;setProgress(h.scrollTop/Math.max(1,h.scrollHeight-innerHeight))};
addEventListener('scroll',f,{passive:true});f();return()=>removeEventListener('scroll',f)},[]);
useEffect(()=>{const glow=document.querySelector('.cursor-glow') as HTMLElement;
const f=(e:PointerEvent)=>{if(glow&&e.pointerType==='mouse')glow.style.transform=`translate(${e.clientX-160}px,${e.clientY-160}px)`};
addEventListener('pointermove',f,{passive:true});return()=>removeEventListener('pointermove',f)},[]);

const enableTilt=async()=>{
  const DOE=window.DeviceOrientationEvent as unknown as {requestPermission?:()=>Promise<string>}|undefined;
  try{ if(DOE?.requestPermission){ const r=await DOE.requestPermission(); if(r!=='granted')return; } }catch{ return; }
  const onTilt=(e:DeviceOrientationEvent)=>{
    tiltRef.current={
      x:Math.max(-1,Math.min(1,(e.gamma??0)/28)),
      y:Math.max(-1,Math.min(1,((e.beta??45)-45)/28)),
    };
  };
  addEventListener('deviceorientation',onTilt); setTiltOn(true);
};
const cyclePhase=()=>setPhase(PHASES[(PHASES.findIndex(p=>p.id===phase)+1)%PHASES.length].id);
const plantFlag=(i:number)=>setFlags(prev=>prev.includes(i)?prev: [...prev,i]);

const links=[['Trail','#about'],['Altitude','#skills'],['Projects','#projects'],['Journey','#journey'],['Summit','#contact']];
return <>
<div className="cursor-glow"/><div className="trail-progress" style={{transform:`scaleX(${progress})`}}/>
<header><a className="logo" href="#top">⛰️ Deepak<span>Patel</span></a>
<button className="burger" aria-expanded={menu} aria-label="Menu" onClick={()=>setMenu(!menu)}>{menu?'✕':'☰'}</button>
<nav className={menu?'open':''}>{links.map(([t,h])=><a key={h} href={h} onClick={()=>setMenu(false)}>{t}</a>)}
<a className="nav-cta" href="#contact" onClick={()=>setMenu(false)}>Open to Work</a></nav></header>

<section className={`hero phase-${phase}`} id="top"><Scene phase={phase} mist={mist} tiltRef={tiltRef}/><div className="hero-inner">
<p className="eyebrow reveal">🏔️ Ludhiana, India · Full Stack Developer · 5+ years</p>
<h1><span>DEEPAK</span><span className="outline">PATEL</span></h1>
<p className="tagline">Code. Mountains. Journey.</p>
<p className="sub">I build full-stack products with React, Node.js and TypeScript — and chase mountain trails whenever the code compiles. This portfolio is a playable trek: change the time of day, plant flags on peaks, and play the trail below.</p>
<div className="cta"><Magnetic href="#projects">Explore projects ↓</Magnetic><Magnetic href="https://repomind-ai-nu.vercel.app">▶ RepoMind AI live</Magnetic></div>
<div className="scene-controls" role="group" aria-label="Scene controls">
  <button className="chip-btn" onClick={cyclePhase} aria-label="Change time of day">
    {PHASES.find(p=>p.id===phase)?.label} → tap for {PHASES[(PHASES.findIndex(p=>p.id===phase)+1)%PHASES.length].label.split(' ')[1]}</button>
  <button className="chip-btn" aria-pressed={mist} onClick={()=>setMist(!mist)}>🌫️ Mist {mist?'on':'off'}</button>
  {!tiltOn&&'DeviceOrientationEvent' in window&&<button className="chip-btn" onClick={enableTilt}>📱 Tilt to steer</button>}
  {tiltOn&&<span className="chip-btn static">📱 Tilt steering on</span>}
</div>
<p className="hint">👆 Tap = firefly burst + birds · Swipe sideways = orbit · Pinch = zoom · Scroll = climb · Tap a peak ⛰️ to plant your flag</p>
</div>
{/* Tap-the-peaks: plant a flag on each project peak */}
<div className="peaks" aria-label="Tap a peak to plant a flag">
  {projects.map((p,i)=><button key={p.name} className={`peak peak-${i}${flags.includes(i)?' flagged':''}`}
    onClick={()=>plantFlag(i)} aria-label={`Plant flag on ${p.name} peak`}>
    <span>{flags.includes(i)?'🚩':'⛰️'}</span>{flags.includes(i)&&<em>{p.name}</em>}</button>)}
</div>
<div className="scroll-cue">scroll to climb ↑</div></section>

<div className="marquee"><div>{Array(2).fill('REACT ✦ NODE.JS ✦ TYPESCRIPT ✦ MONGODB ✦ AWS ✦ REACT NATIVE ✦ MOUNTAINS ✦ ').join('')}</div></div>

<section id="about" className="section reveal"><p className="kicker">01 · The Trail</p><h2>Developer by profession,<br/>mountain traveller by heart.</h2>
<p className="lead">Based in Ludhiana, I have spent 5+ years building web and mobile products across startups and product teams. Like a good trek, good software needs a clear route, steady pace and respect for the terrain — clean architecture, honest estimates, no shortcuts at altitude.</p>
<div className="stats"><div><b>5+</b><span>years experience</span></div><div><b>3</b><span>companies</span></div><div><b>5</b><span>live projects</span></div><div><b>∞</b><span>mountains to climb</span></div></div></section>

<section id="skills" className="section"><p className="kicker">02 · Altitude</p><h2 className="reveal">Skills, by elevation</h2>
<div className="skills">{skills.map((s,i)=><div key={s} className="skill reveal" style={{transitionDelay:`${i*50}ms`}}>
<span>{s}</span><em>{5200-i*260}m</em><div className="bar"><i style={{width:`${96-i*3}%`}}/></div></div>)}</div></section>

<section id="projects" className="section"><p className="kicker">03 · Trail Markers</p><h2 className="reveal">Projects on the route</h2>
<PlayTrail/>
<p className="swipe-hint">👉 Swipe the cards sideways on mobile</p>
<div className="grid">
{projects.map(p=><TiltCard key={p.name} featured={p.featured}>
<p className="marker">{p.marker}</p><h3>{p.name}</h3><p>{p.desc}</p>
<p className="tags">{p.tags}</p>
<div className="cta"><a className="btn" href={p.live} target="_blank" rel="noreferrer">Live demo ↗</a>
<a className="btn ghost" href={p.code} target="_blank" rel="noreferrer">GitHub code ↗</a></div>
</TiltCard>)}
</div></section>

<section id="journey" className="section"><p className="kicker">04 · Journey Stations</p><h2 className="reveal">The route so far</h2>
<div className="stations">
{[['MethodHub','Full Stack Developer · Mohali','Oct 2024 — Dec 2026','Latest summit: full-stack product development with React, Node.js and MySQL.'],
['Synapse India','Full Stack Developer · Noida','Aug 2023 — Aug 2024','Built and shipped web applications across the MERN stack.'],
['Balkaar People Net','Frontend Developer · Ludhiana','May 2021 — Apr 2023','Where the trail began: frontend craft, UI and JavaScript foundations.']].map(([c,r,d,t])=>
<article key={c} className="station reveal"><span className="dot"/><div><h3>{c}</h3><p className="role">{r}</p><p className="date">{d}</p><p>{t}</p></div></article>)}
</div></section>

<section id="contact" className="section summit reveal"><p className="kicker">05 · The Summit</p>
<h2>Open to Work.<br/>Immediate joiner.</h2>
<p className="lead">Available immediately after 31 December 2026 · Remote / Noida / Gurgaon / Chandigarh / Mohali</p>
<div className="cta center"><Magnetic href="mailto:deepakpctebca2021@gmail.com">✉️ Email me</Magnetic>
<Magnetic href="https://linkedin.com/in/deepak-patel-441375288">LinkedIn ↗</Magnetic>
<Magnetic href="https://github.com/Deepak0Patel">GitHub ↗</Magnetic></div></section>
<footer>⛰️ Deepak Patel · Code. Mountains. Journey. · Built with React, Three.js and mountain air.</footer>
</>}
