import { useEffect, useRef, useState } from 'react';
import Scene from './Scene';

const skills = ['React.js','Next.js','Node.js','TypeScript','MySQL','MongoDB','PostgreSQL','AWS','Docker','React Native','Express','Redux'];
function useReveal(){useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.14});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));return()=>io.disconnect()},[])}
function Magnetic({children,href}:{children:string,href:string}){const r=useRef<HTMLAnchorElement>(null);
return <a ref={r} className="btn magnetic" href={href} target={href.startsWith('http')?'_blank':undefined} rel="noreferrer"
onPointerMove={e=>{const b=r.current!.getBoundingClientRect();r.current!.style.transform=`translate(${(e.clientX-b.left-b.width/2)*.25}px,${(e.clientY-b.top-b.height/2)*.35}px)`}}
onPointerLeave={()=>r.current!.style.transform=''}>{children}</a>}
function Tilt({children}:{children:React.ReactNode}){const r=useRef<HTMLDivElement>(null);
return <div ref={r} className="card tilt reveal" onPointerMove={e=>{const b=r.current!.getBoundingClientRect();
const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
r.current!.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`}}
onPointerLeave={()=>r.current!.style.transform=''}>{children}</div>}

export default function App(){
useReveal();const[menu,setMenu]=useState(false);const[progress,setProgress]=useState(0);
useEffect(()=>{const f=()=>{const h=document.documentElement;setProgress(h.scrollTop/Math.max(1,h.scrollHeight-innerHeight))};
addEventListener('scroll',f,{passive:true});f();return()=>removeEventListener('scroll',f)},[]);
useEffect(()=>{const glow=document.querySelector('.cursor-glow') as HTMLElement;
const f=(e:PointerEvent)=>{if(glow)glow.style.transform=`translate(${e.clientX-160}px,${e.clientY-160}px)`};
addEventListener('pointermove',f);return()=>removeEventListener('pointermove',f)},[]);
const links=[['Trail','#about'],['Altitude','#skills'],['Projects','#projects'],['Journey','#journey'],['Summit','#contact']];
return <>
<div className="cursor-glow"/><div className="trail-progress" style={{transform:`scaleX(${progress})`}}/>
<header><a className="logo" href="#top">⛰️ Deepak<span>Patel</span></a>
<button className="burger" aria-expanded={menu} aria-label="Menu" onClick={()=>setMenu(!menu)}>{menu?'✕':'☰'}</button>
<nav className={menu?'open':''}>{links.map(([t,h])=><a key={h} href={h} onClick={()=>setMenu(false)}>{t}</a>)}
<a className="nav-cta" href="#contact" onClick={()=>setMenu(false)}>Open to Work</a></nav></header>

<section className="hero" id="top"><Scene/><div className="hero-inner">
<p className="eyebrow reveal">🏔️ Ludhiana, India · Full Stack Developer · 5+ years</p>
<h1><span>DEEPAK</span><span className="outline">PATEL</span></h1>
<p className="tagline">Code. Mountains. Journey.</p>
<p className="sub">I build full-stack products with React, Node.js and TypeScript — and chase mountain trails whenever the code compiles. Move your mouse, drag, click anywhere: the mountains react.</p>
<div className="cta"><Magnetic href="#projects">Explore projects ↓</Magnetic><Magnetic href="https://repomind-ai-nu.vercel.app">▶ RepoMind AI live</Magnetic></div>
<p className="hint">🖱️ Move = parallax · Drag = orbit · Click = firefly burst + birds · Scroll = climb</p>
</div><div className="scroll-cue">scroll to climb ↑</div></section>

<div className="marquee"><div>{Array(2).fill('REACT ✦ NODE.JS ✦ TYPESCRIPT ✦ MONGODB ✦ AWS ✦ REACT NATIVE ✦ MOUNTAINS ✦ ').join('')}</div></div>

<section id="about" className="section reveal"><p className="kicker">01 · The Trail</p><h2>Developer by profession,<br/>mountain traveller by heart.</h2>
<p className="lead">Based in Ludhiana, I have spent 5+ years building web and mobile products across startups and product teams. Like a good trek, good software needs a clear route, steady pace and respect for the terrain — clean architecture, honest estimates, no shortcuts at altitude.</p>
<div className="stats"><div><b>5+</b><span>years experience</span></div><div><b>3</b><span>companies</span></div><div><b>2</b><span>live products</span></div><div><b>∞</b><span>mountains to climb</span></div></div></section>

<section id="skills" className="section"><p className="kicker">02 · Altitude</p><h2 className="reveal">Skills, by elevation</h2>
<div className="skills">{skills.map((s,i)=><div key={s} className="skill reveal" style={{transitionDelay:`${i*50}ms`}}>
<span>{s}</span><em>{5200-i*260}m</em><div className="bar"><i style={{width:`${96-i*3}%`}}/></div></div>)}</div></section>

<section id="projects" className="section"><p className="kicker">03 · Trail Markers</p><h2 className="reveal">Projects on the route</h2>
<div className="grid">
<Tilt><p className="marker">📍 Marker 01 · Live</p><h3>RepoMind AI</h3>
<p>Chat with any GitHub codebase. Paste a public repo URL, it indexes the code and answers questions with exact file and line citations. MERN + RAG, Gemini embeddings, MongoDB, deployed on Vercel + Render.</p>
<p className="tags">React · TypeScript · Node · Express · MongoDB · Gemini</p>
<div className="cta"><a className="btn" href="https://repomind-ai-nu.vercel.app" target="_blank" rel="noreferrer">Live demo ↗</a>
<a className="btn ghost" href="https://github.com/Deepak0Patel/repomind-ai" target="_blank" rel="noreferrer">GitHub code ↗</a></div></Tilt>
<Tilt><p className="marker">📍 Marker 02 · Mobile</p><h3>Zynvero</h3>
<p>Expo React Native mobile app — cross-platform product built with React Native and Expo, taking the same full-stack craft from browser to pocket.</p>
<p className="tags">React Native · Expo · TypeScript</p></Tilt>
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
