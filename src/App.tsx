import { useEffect, useRef, useState } from 'react';
import Scene, { Phase, Tilt } from './Scene';

const skills = ['React.js','Next.js','Node.js','TypeScript','MySQL','MongoDB','PostgreSQL','AWS','Docker','React Native','Express','Redux'];
const projects = [
  { name:'RepoMind AI', marker:'Marker 01 · Featured · Live', featured:true, desc:'Chat with any GitHub codebase. Paste a public repo URL, it indexes the code and answers questions with exact file and line citations. MERN + RAG, Gemini embeddings, MongoDB, deployed on Vercel + Render.', tags:'React · TypeScript · Node · Express · MongoDB · Gemini', live:'https://repomind-ai-nu.vercel.app', code:'https://github.com/Deepak0Patel/repomind-ai' },
  { name:'Promptopia', marker:'Marker 02 · Next.js Full Stack', desc:'Next.js full-stack app — a platform to share prompts with the community.', tags:'Next.js · Web App', live:'https://prompty-beige.vercel.app/', code:'https://github.com/Deepak0Patel/Prompty' },
  { name:'StreamPeak', marker:'Marker 03 · React', desc:'Advanced mountain-cinema streaming platform — profiles, watchlist, search, filters and player.', tags:'React · TypeScript · Streaming UX', live:'https://streampeak-eta.vercel.app/', code:'https://github.com/Deepak0Patel/streampeak' },
  { name:'Course App', marker:'Marker 04 · React UI/UX', desc:'Course app with beautiful UI/UX.', tags:'React.js · UI/UX', live:'https://course-app-front-end.vercel.app/', code:'https://github.com/Deepak0Patel/CourseApp-Front-end' },
  { name:'Work Manager', marker:'Marker 05 · Next.js Full Stack', desc:'Full-stack work manager app built with Next.js.', tags:'Next.js · Web App', live:'https://workymanager.vercel.app/', code:'https://github.com/Deepak0Patel/work_Manager2' },
];
const PHASES:{id:Phase;label:string}[]=[{id:'sunrise',label:'Sunrise'},{id:'day',label:'Day'},{id:'dusk',label:'Dusk'},{id:'night',label:'Night'}];
const CHECKPOINTS=[{x:10,y:80},{x:30,y:56},{x:50,y:66},{x:70,y:38},{x:89,y:20}];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz=()=>{try{navigator.vibrate?.(10)}catch{/* noop */}};

function useReveal(){useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));return()=>io.disconnect()},[])}

/* Clean inline SVG icons (no emoji) */
const PeakIcon=({flag}:{flag?:boolean})=><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M2 20 L9 6 L13 13 L16 8 L22 20 Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>{flag&&<path d="M9 6 V2 M9 2 L14 3.5 L9 5" stroke="#ffb347" strokeWidth="1.8" fill="#ffb347"/>}</svg>;
const FlagIcon=()=><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 22 V3 M5 4 L19 7 L5 11" fill="#ffb347" stroke="#ffb347" strokeWidth="1.6" strokeLinejoin="round"/></svg>;
const CampIcon=()=><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 4 L22 20 H2 Z M12 12 L16 20 H8 Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg>;
const CompassIcon=()=><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="rgba(7,26,18,.85)" stroke="#ffb347" strokeWidth="1.6"/><path d="M16 8 L13.5 13.5 L8 16 L10.5 10.5 Z" fill="#ffb347"/></svg>;

/* Staggered letter reveal + particle-text scatter (fireflies) on hover/touch */
function ScatterWord({word,className,base=0}:{word:string;className?:string;base?:number}){
  const refs=useRef<(HTMLSpanElement|null)[]>([]);
  const scatter=(cx:number,cy:number,boost=1)=>{
    if(reduced())return;
    refs.current.forEach((el,i)=>{if(!el)return;const b=el.getBoundingClientRect();const dx=b.left+b.width/2-cx,dy=b.top+b.height/2-cy;const d=Math.hypot(dx,dy);
      const R=230;
      if(d<R){const f=Math.pow((R-d)/R,1.15)*boost;const a=Math.atan2(dy,dx)+(i%2?0.35:-0.35);
        el.style.transform=`translate(${Math.cos(a)*f*118}px,${Math.sin(a)*f*86-f*26}px) rotate(${Math.sin(i*2.7)*f*44}deg) scale(${1+f*.28})`;
        el.style.opacity=`${Math.max(.25,1-f*.55)}`;el.style.textShadow=`0 0 ${18*f}px rgba(255,179,71,.95),0 0 ${42*f}px rgba(255,140,40,.55)`;}
      else{el.style.transform='';el.style.opacity='';el.style.textShadow='';}});
  };
  const reform=()=>refs.current.forEach(el=>{if(el){el.style.transform='';el.style.opacity='';el.style.textShadow='';}});
  return <span className={`scatter-word ${className??''}`} aria-label={word} title="Touch the name — letters scatter like fireflies"
    onPointerMove={e=>scatter(e.clientX,e.clientY)} onPointerDown={e=>scatter(e.clientX,e.clientY,1.45)} onPointerLeave={reform} onPointerUp={()=>setTimeout(reform,900)}>
    {word.split('').map((ch,i)=><span key={i} aria-hidden="true" ref={el=>{refs.current[i]=el}} className="scatter-letter" style={{animationDelay:`${base+i*65}ms`}}>{ch}</span>)}
  </span>;
}
function StaggerHeading({text,className}:{text:string;className?:string}){
  const words=text.split(' ');
  return <h2 className={`stagger reveal ${className??''}`} aria-label={text}>{words.map((w,wi)=>
    <span key={wi} aria-hidden="true"><span className="stagger-word">{w.split('').map((ch,i)=>
      <span key={i} className="stagger-letter" style={{transitionDelay:`${(wi*4+i)*28}ms`}}>{ch}</span>)}</span>{wi<words.length-1?'\u00A0':''}</span>)}</h2>;
}

/* Buttons that answer back: ripple + scale + haptic-like buzz, magnetic on mouse */
function Magnetic({children,href,ghost}:{children:string;href:string;ghost?:boolean}){
  const r=useRef<HTMLAnchorElement>(null);const[ripples,setRipples]=useState<{id:number;x:number;y:number}[]>([]);
  return <a ref={r} className={`btn magnetic${ghost?' ghost':''}`} href={href} target={href.startsWith('http')?'_blank':undefined} rel="noreferrer"
    onPointerMove={e=>{if(e.pointerType!=='mouse'||reduced())return;const b=r.current!.getBoundingClientRect();r.current!.style.transform=`translate(${(e.clientX-b.left-b.width/2)*.22}px,${(e.clientY-b.top-b.height/2)*.32}px)`}}
    onPointerLeave={()=>r.current!.style.transform=''}
    onClick={e=>{buzz();const b=r.current!.getBoundingClientRect();const id=Date.now()+Math.random();
      setRipples(p=>[...p,{id,x:e.clientX-b.left,y:e.clientY-b.top}]);setTimeout(()=>setRipples(p=>p.filter(x=>x.id!==id)),650);}}>
    <span className="btn-label">{children}</span>
    {ripples.map(x=><span key={x.id} className="ripple" style={{left:x.x,top:x.y}}/>)}</a>;
}
function TiltCard({children,featured}:{children:React.ReactNode;featured?:boolean}){
  const r=useRef<HTMLDivElement>(null);
  return <div ref={r} className={`card tilt reveal${featured?' featured':''}`}
    onPointerMove={e=>{if(e.pointerType!=='mouse'||reduced())return;const b=r.current!.getBoundingClientRect();const x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
      r.current!.style.transform=`perspective(900px) rotateY(${x*9}deg) rotateX(${-y*9}deg) translateY(-4px)`}}
    onPointerLeave={()=>r.current!.style.transform=''}>{children}</div>;
}

function PlayTrail(){
  const board=useRef<HTMLDivElement>(null);const[pos,setPos]=useState({x:4,y:90});const[got,setGot]=useState<number[]>([]);const dragging=useRef(false);
  const moveTo=(clientX:number,clientY:number)=>{const b=board.current!.getBoundingClientRect();
    const x=Math.min(97,Math.max(3,(clientX-b.left)/b.width*100));const y=Math.min(94,Math.max(6,(clientY-b.top)/b.height*100));setPos({x,y});
    setGot(prev=>{const next=[...prev];CHECKPOINTS.forEach((c,i)=>{if(!next.includes(i)&&Math.hypot(c.x-x,c.y-y)<11){next.push(i);buzz();}});return next;});};
  return <div className="game reveal"><div className="game-head">
    <div><h3>Play the Trail</h3><p>Drag the hiker along the mountain trail. Reach each checkpoint to unlock a project. Collect all 5 to summit.</p></div>
    <div className="game-score"><b>{got.length*1200}m</b><span>{got.length}/5 checkpoints</span>
    <button className="chip-btn" onClick={()=>{buzz();setPos({x:4,y:90});setGot([])}}>Reset trek</button></div></div>
    <div ref={board} className="game-board" role="application" aria-label="Play the Trail mini game: drag the hiker to collect project checkpoints"
      onPointerDown={e=>{dragging.current=true;(e.target as HTMLElement).setPointerCapture?.(e.pointerId);moveTo(e.clientX,e.clientY)}}
      onPointerMove={e=>dragging.current&&moveTo(e.clientX,e.clientY)}
      onPointerUp={()=>dragging.current=false} onPointerCancel={()=>dragging.current=false}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M4,90 C18,84 22,62 30,56 C38,50 44,70 50,66 C58,61 62,44 70,38 C78,32 84,24 89,20" fill="none" stroke="#ffb347" strokeWidth="1.1" strokeDasharray="2.4 2" strokeLinecap="round"/></svg>
      {CHECKPOINTS.map((c,i)=><div key={i} className={`checkpoint${got.includes(i)?' got':''}`} style={{left:`${c.x}%`,top:`${c.y}%`}}>
        <span>{got.includes(i)?<FlagIcon/>:<CampIcon/>}</span><em>{projects[i].name}</em></div>)}
      <div className="hiker" style={{left:`${pos.x}%`,top:`${pos.y}%`}} aria-hidden="true"><CompassIcon/></div>
      {got.length===5&&<div className="summit-badge">Summit reached — all 5 projects unlocked.</div>}
    </div>
    <div className="unlocks">{projects.map((p,i)=><a key={p.name} href="#projects" className={got.includes(i)?'unlocked':''}>{got.includes(i)?'Unlocked · ':'Locked · '}{p.name}</a>)}</div>
  </div>;
}

/* Pond ripple lake strip: touch / move to ripple the water */
function Pond(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{const cv=ref.current!;const ctx=cv.getContext('2d')!;let raf=0;let ripples:{x:number;y:number;r:number;a:number}[]=[];
    const size=()=>{const b=cv.getBoundingClientRect();const dpr=Math.min(devicePixelRatio,2);cv.width=b.width*dpr;cv.height=b.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};
    size();addEventListener('resize',size);
    const koi=Array.from({length:7},(_,i)=>({x:.12+i*.13,y:.35+(i%3)*.18,s:.5+Math.random()*.7,ph:Math.random()*6}));
    let visible=true;const io=new IntersectionObserver(es=>es.forEach(e=>visible=e.isIntersecting));io.observe(cv);
    const draw=(t:number)=>{raf=requestAnimationFrame(draw);if(!visible||document.hidden)return;
      const w=cv.clientWidth,h=cv.clientHeight;const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#16402c');g.addColorStop(.55,'#0d2b1e');g.addColorStop(1,'#071a12');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='rgba(255,179,71,.20)';ctx.beginPath();ctx.ellipse(w*.82,h*.22,54,10,0,0,7);ctx.fill();
      koi.forEach((k,i)=>{const x=(k.x+Math.sin(t*.00022*k.s+k.ph)*.05)*w,y=(k.y+Math.cos(t*.0003*k.s+k.ph)*.06)*h;
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.001+k.ph)*.5);ctx.fillStyle=i%2?'#ffb347':'#f3ead8';
        ctx.beginPath();ctx.ellipse(0,0,13,5,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(-20,-6);ctx.lineTo(-20,6);ctx.closePath();ctx.fill();ctx.restore();});
      ripples=ripples.filter(r=>r.a>.01);
      ripples.forEach(r=>{r.r+=1.5;r.a*=.965;for(let j=0;j<3;j++){ctx.strokeStyle=`rgba(255,210,122,${r.a*(1-j*.28)})`;ctx.lineWidth=1.6;
        ctx.beginPath();ctx.ellipse(r.x,r.y,r.r+j*11,(r.r+j*11)*.36,0,0,7);ctx.stroke();}});
    };
    if(reduced()){draw(0);cancelAnimationFrame(raf);}else raf=requestAnimationFrame(draw);
    const add=(e:PointerEvent)=>{const b=cv.getBoundingClientRect();ripples.push({x:e.clientX-b.left,y:e.clientY-b.top,r:4,a:.85});if(ripples.length>26)ripples.shift();};
    cv.addEventListener('pointermove',add);cv.addEventListener('pointerdown',add);
    return()=>{cancelAnimationFrame(raf);io.disconnect();removeEventListener('resize',size);cv.removeEventListener('pointermove',add);cv.removeEventListener('pointerdown',add);};
  },[]);
  return <div className="pond reveal"><canvas ref={ref} aria-label="Interactive mountain lake — touch to ripple the water"/>
    <p><strong>The lake below the trail.</strong> Touch the water — ripples follow your finger.</p></div>;
}

/* Mist reveal: drag to clear fog over the featured project panel */
function MistReveal(){
  const ref=useRef<HTMLCanvasElement>(null);const[cleared,setCleared]=useState(false);
  const paint=()=>{const cv=ref.current!;const ctx=cv.getContext('2d')!;const b=cv.getBoundingClientRect();const dpr=Math.min(devicePixelRatio,2);
    cv.width=b.width*dpr;cv.height=b.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const g=ctx.createLinearGradient(0,0,b.width,b.height);g.addColorStop(0,'rgba(220,238,226,.96)');g.addColorStop(.6,'rgba(159,200,180,.94)');g.addColorStop(1,'rgba(80,130,105,.96)');
    ctx.fillStyle=g;ctx.fillRect(0,0,b.width,b.height);
    for(let i=0;i<70;i++){ctx.fillStyle=`rgba(255,255,255,${.05+Math.random()*.12})`;ctx.beginPath();
      ctx.ellipse(Math.random()*b.width,Math.random()*b.height,40+Math.random()*90,12+Math.random()*24,0,0,7);ctx.fill();}
    setCleared(false);};
  useEffect(()=>{paint();addEventListener('resize',paint);return()=>removeEventListener('resize',paint)},[]);
  const wipe=(e:React.PointerEvent)=>{if(e.buttons===0&&e.pointerType==='mouse')return;const cv=ref.current!;const ctx=cv.getContext('2d')!;
    const b=cv.getBoundingClientRect();ctx.globalCompositeOperation='destination-out';
    const x=e.clientX-b.left,y=e.clientY-b.top;const g=ctx.createRadialGradient(x,y,0,x,y,64);
    g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;
    ctx.beginPath();ctx.arc(x,y,64,0,7);ctx.fill();ctx.globalCompositeOperation='source-over';setCleared(true);};
  return <div className="mist-reveal reveal">
    <div className="mist-under"><p className="marker">Featured summit</p><h3>RepoMind AI</h3>
      <p>Chat with any GitHub codebase — answers with exact file and line citations.</p>
      <div className="cta"><a className="btn" href="https://repomind-ai-nu.vercel.app" target="_blank" rel="noreferrer">Live demo</a>
      <a className="btn ghost" href="https://github.com/Deepak0Patel/repomind-ai" target="_blank" rel="noreferrer">GitHub code</a></div></div>
    <canvas ref={ref} onPointerMove={wipe} onPointerDown={wipe} aria-label="Drag to clear the mist and reveal the featured project"/>
    {!cleared&&<p className="mist-hint">Drag to clear the mist</p>}
    <button className="chip-btn mist-reset" onClick={()=>{buzz();paint();}}>Mist again</button>
  </div>;
}

/* Portal zoom: scroll zooms into the peak, revealing Projects */
function Portal(){
  const ref=useRef<HTMLDivElement>(null);const[scale,setScale]=useState(1);
  useEffect(()=>{const f=()=>{const el=ref.current;if(!el)return;const b=el.getBoundingClientRect();
    const p=Math.min(1,Math.max(0,(innerHeight-b.top)/(innerHeight+b.height)));setScale(reduced()?1:1+p*2.6);};
    addEventListener('scroll',f,{passive:true});f();return()=>removeEventListener('scroll',f)},[]);
  const pct=Math.round(Math.min(1,Math.max(0,(scale-1)/2.6))*100);
  return <div ref={ref} className="portal">
    <p className="portal-kicker">Portal peak · scroll to zoom through ↓</p>
    <div className="portal-peak" style={{transform:`scale(${scale})`}} aria-hidden="true">
      <svg viewBox="0 0 400 260"><path d="M0 260 L150 60 L205 140 L250 85 L400 260 Z" fill="#123524"/>
      <path d="M150 60 L178 102 L150 92 L126 104 Z" fill="#f3ead8"/><circle cx="322" cy="52" r="24" fill="#ffb347"/></svg>
    </div>
    <p className="portal-caption" style={{opacity:.55+Math.min(.45,Math.max(0,(scale-1)*.3))}}>
      {pct>=92?'You are through — projects below':'Step through the peak'} <span>{pct}%</span></p>
    <div className="portal-progress" aria-hidden="true"><i style={{width:`${pct}%`}}/></div>
  </div>;
}


/* ===== Reel Part 3 effects ===== */
/* Curved rotating text around the sun */
function SunRing(){
  return <div className="sun-ring" aria-hidden="true">
    <svg viewBox="0 0 140 140">
      <defs>
        <path id="sun-circle" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"/>
        <radialGradient id="sun-grad" cx="42%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#ffe3a3"/><stop offset="55%" stopColor="#ffb347"/><stop offset="100%" stopColor="#e07b1f"/>
        </radialGradient>
      </defs>
      <circle cx="70" cy="70" r="35" fill="url(#sun-grad)" className="sun-core"/>
      <path d="M42 92 L62 62 L74 80 L82 68 L100 92 Z" fill="#0d2b1e" opacity=".88"/>
      <g className="sun-ring-text"><text><textPath href="#sun-circle">CODE • MOUNTAINS • JOURNEY • CODE • MOUNTAINS • JOURNEY •</textPath></text></g>
    </svg>
  </div>;
}

/* Rising trail line that draws itself as you scroll */
function RisingTrail({progress}:{progress:number}){
  const d="M22 0 C6 140,40 240,22 390 C6 520,40 640,22 790 C10 890,32 950,22 1000";
  return <div className="rising-trail" aria-hidden="true">
    <svg viewBox="0 0 44 1000" preserveAspectRatio="none">
      <path d={d} className="trail-under"/>
      <path d={d} className="trail-draw" pathLength={100} strokeDasharray={100} strokeDashoffset={100-progress*100}/>
      {[120,390,640,890].map(cy=><circle key={cy} cx="22" cy={cy} r="4" className={progress*1000>=cy?'trail-dot lit':'trail-dot'}/>)}
    </svg>
  </div>;
}

/* Circle reveal: a sun-disc grows to reveal the next camp */
function CircleReveal(){
  const ref=useRef<HTMLElement>(null);const[p,setP]=useState(0);
  useEffect(()=>{let ticking=false;
    const f=()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;const el=ref.current;if(!el)return;
      if(reduced()){setP(1);return;}
      const b=el.getBoundingClientRect();
      setP(Math.min(1,Math.max(0,(innerHeight*.92-b.top)/(innerHeight*.85))));});};
    addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f();
    return()=>{removeEventListener('scroll',f);removeEventListener('resize',f)}},[]);
  const r=4+p*82;
  return <section ref={ref} className="circle-reveal" aria-label="Higher camp">
    <div className="circle-inner" style={{clipPath:`circle(${r}% at 50% 50%)`}}>
      <svg viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
        <circle cx="640" cy="70" r="42" fill="#ffb347"/>
        <path d="M0 300 L180 110 L300 210 L430 70 L560 190 L680 120 L800 300 Z" fill="#0d2b1e"/>
        <path d="M430 70 L468 112 L430 100 L398 114 Z" fill="#f3ead8"/>
      </svg>
      <div className="circle-copy" style={{opacity:Math.min(1,p*1.6)}}>
        <p className="kicker">Circle reveal · next camp</p>
        <h2>Higher camp,<br/>clearer view.</h2>
        <p>Scroll — the sun opens the route to the projects below.</p>
      </div>
    </div>
  </section>;
}

/* Link preview: hover / focus / first tap shows a project preview card */
function PreviewLink({project}:{project:{name:string;live:string;desc:string;tags:string}}){
  const[open,setOpen]=useState(false);const wrap=useRef<HTMLSpanElement>(null);
  const domain=(()=>{try{return new URL(project.live).hostname}catch{return project.live}})();
  useEffect(()=>{if(!open)return;const f=(e:PointerEvent)=>{if(wrap.current&&!wrap.current.contains(e.target as Node))setOpen(false)};
    document.addEventListener('pointerdown',f);return()=>document.removeEventListener('pointerdown',f)},[open]);
  return <span ref={wrap} className={`preview-wrap${open?' open':''}`}
    onMouseEnter={()=>setOpen(true)} onMouseLeave={()=>setOpen(false)}>
    <a className="btn" href={project.live} target="_blank" rel="noreferrer"
      aria-describedby={`preview-${project.name.replace(/\W+/g,'-')}`}
      onFocus={()=>setOpen(true)} onBlur={()=>setOpen(false)}
      onClick={e=>{buzz();if(matchMedia('(pointer:coarse)').matches&&!open){e.preventDefault();setOpen(true);}}}>
      <span className="btn-label">Live demo</span></a>
    <span className="link-preview" id={`preview-${project.name.replace(/\W+/g,'-')}`} role="tooltip">
      <span className="preview-scene" aria-hidden="true">
        <svg viewBox="0 0 320 130" preserveAspectRatio="none">
          <circle cx="262" cy="34" r="20" fill="#ffb347"/>
          <path d="M0 130 L90 42 L145 92 L205 30 L320 130 Z" fill="#123524"/>
          <path d="M205 30 L226 54 L205 47 L186 56 Z" fill="#f3ead8"/>
        </svg>
        <b>{project.name}</b>
      </span>
      <span className="preview-body">
        <em>{domain}</em>
        <span>{project.desc}</span>
        <small>{project.tags}</small>
        <small className="preview-hint">Tap Live demo again to open</small>
      </span>
    </span>
  </span>;
}

export default function App(){
  useReveal();
  const[menu,setMenu]=useState(false);const[progress,setProgress]=useState(0);const[scrolled,setScrolled]=useState(false);
  const[phase,setPhase]=useState<Phase>('night');const[mist,setMist]=useState(false);
  const[tiltOn,setTiltOn]=useState(false);const tiltRef=useRef<Tilt>({x:0,y:0});
  const[flags,setFlags]=useState<number[]>([]);
  const manualUntil=useRef(0);const heroRef=useRef<HTMLElement>(null);const torchRef=useRef<HTMLDivElement>(null);

  /* Scroll-linked motion: night -> sunrise -> day -> dusk as you climb the page */
  useEffect(()=>{const f=()=>{const h=document.documentElement;const p=h.scrollTop/Math.max(1,h.scrollHeight-innerHeight);setProgress(p);setScrolled(h.scrollTop>48);
      if(Date.now()<manualUntil.current)return;
      const heroH=heroRef.current?.offsetHeight??innerHeight;const hp=h.scrollTop/heroH;
      setPhase(hp<.25?'night':hp<.85?'sunrise':p<.72?'day':'dusk');};
    addEventListener('scroll',f,{passive:true});f();return()=>removeEventListener('scroll',f)},[]);
  useEffect(()=>{const glow=document.querySelector('.cursor-glow') as HTMLElement;
    const f=(e:PointerEvent)=>{if(glow&&e.pointerType==='mouse')glow.style.transform=`translate(${e.clientX-160}px,${e.clientY-160}px)`;
      const t=torchRef.current;if(t){const hero=heroRef.current?.getBoundingClientRect();
        if(hero)t.style.background=`radial-gradient(circle 190px at ${e.clientX-hero.left}px ${e.clientY-hero.top}px, transparent 0%, rgba(2,13,8,.18) 55%, rgba(2,13,8,.78) 100%)`;}};
    addEventListener('pointermove',f,{passive:true});return()=>removeEventListener('pointermove',f)},[]);

  const enableTilt=async()=>{const DOE=window.DeviceOrientationEvent as unknown as {requestPermission?:()=>Promise<string>}|undefined;
    try{if(DOE?.requestPermission){const r=await DOE.requestPermission();if(r!=='granted')return;}}catch{return;}
    addEventListener('deviceorientation',(e:DeviceOrientationEvent)=>{tiltRef.current={
      x:Math.max(-1,Math.min(1,(e.gamma??0)/28)),y:Math.max(-1,Math.min(1,((e.beta??45)-45)/28))};});
    setTiltOn(true);buzz();};
  const cyclePhase=()=>{buzz();manualUntil.current=Date.now()+14000;
    setPhase(PHASES[(PHASES.findIndex(p=>p.id===phase)+1)%PHASES.length].id);};
  const plantFlag=(i:number)=>{buzz();setFlags(prev=>prev.includes(i)?prev:[...prev,i]);};

  const links=[['Trail','#about'],['Altitude','#skills'],['Projects','#projects'],['Journey','#journey'],['Summit','#contact']];
  return <>
  <div className="film-grain" aria-hidden="true"/><div className="cursor-glow"/><RisingTrail progress={progress}/><div className="trail-progress" style={{transform:`scaleX(${progress})`}}/>
  <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>
    <filter id="liquid-glass"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="14"/></filter></defs></svg>
  <header className={`liquid-nav${scrolled?' scrolled':''}`}>
    <a className="logo" href="#top" aria-label={scrolled?'Menu':'Deepak Patel — home'} aria-expanded={menu}
      onClick={e=>{if(scrolled&&innerWidth<=768){e.preventDefault();buzz();setMenu(!menu);}}}>
      <PeakIcon/>
      <span className="logo-text">Deepak<span>Patel</span></span>
      <span className="logo-menu-lines" aria-hidden="true"><i/><i/><i/></span>
    </a>
    <button className="burger" aria-expanded={menu} aria-label="Menu" onClick={()=>{buzz();setMenu(!menu)}}>{menu?'✕':'☰'}</button>
    <nav className={menu?'open':''}>{links.map(([t,h])=><a key={h} href={h} onClick={()=>setMenu(false)}>{t}</a>)}
    <a className="nav-cta" href="#contact" onClick={()=>setMenu(false)}>Let's Connect</a></nav></header>

  <section ref={heroRef} className={`hero phase-${phase}`} id="top">
    <Scene phase={phase} mist={mist} tiltRef={tiltRef}/>
    <SunRing/>
    {phase==='night'&&<div ref={torchRef} className="torch" aria-hidden="true"/>}
    <div className="hero-inner">
      <p className="eyebrow reveal">Ludhiana, India · Full Stack Developer · 5+ years</p>
      <h1><ScatterWord word="DEEPAK"/><ScatterWord word="PATEL" className="outline" base={380}/></h1>
      <p className="tagline">Code. Mountains. Journey.</p>
      <p className="sub">Full-stack products with React, Node.js and TypeScript — built like a good trek: clear route, steady pace, no shortcuts at altitude.</p>
      <div className="cta"><Magnetic href="#projects">Explore projects</Magnetic>
        <a className="text-link" href="https://repomind-ai-nu.vercel.app" target="_blank" rel="noreferrer">RepoMind AI live →</a></div>
    </div>
    <div className="peaks" aria-label="Tap a peak to plant a flag">
      {projects.map((p,i)=><button key={p.name} className={`peak peak-${i}${flags.includes(i)?' flagged':''}`}
        onClick={()=>plantFlag(i)} aria-label={`Plant flag on ${p.name} peak`}>
        <PeakIcon flag={flags.includes(i)}/>{flags.includes(i)&&<em>{p.name}</em>}</button>)}
    </div>
    <div className="hero-bottom-bar">
      <div className="scene-controls" role="group" aria-label="Scene controls">
        <button className="chip-btn" onClick={cyclePhase} aria-label="Change time of day">
          {PHASES.find(p=>p.id===phase)?.label} · tap for {PHASES[(PHASES.findIndex(p=>p.id===phase)+1)%PHASES.length].label}</button>
        <button className="chip-btn" aria-pressed={mist} onClick={()=>{buzz();setMist(!mist)}}>Mist {mist?'on':'off'}</button>
        {!tiltOn&&'DeviceOrientationEvent' in window&&<button className="chip-btn" onClick={enableTilt}>Tilt to steer</button>}
        {tiltOn&&<span className="chip-btn static">Tilt steering on</span>}
      </div>
      <p className="hint">Touch the name · tap for fireflies · scroll and night turns to sunrise · tap a peak to plant a flag</p>
    </div>
  </section>

  <div className="marquee"><div>{Array(2).fill('REACT ✦ NODE.JS ✦ TYPESCRIPT ✦ MONGODB ✦ AWS ✦ REACT NATIVE ✦ MOUNTAINS ✦ ').join('')}</div></div>

  <section id="about" className="section reveal"><p className="kicker altitude-title">01 · The Trail <span>1,200m</span></p>
    <StaggerHeading text="Developer by profession, mountain traveller by heart."/>
    <p className="lead">Based in Ludhiana, I have spent 5+ years building web and mobile products across startups and product teams. Like a good trek, good software needs a clear route, steady pace and respect for the terrain — clean architecture, honest estimates, no shortcuts at altitude.</p>
    <div className="stats"><div><b>5+</b><span>years experience</span></div><div><b>3</b><span>companies</span></div><div><b>5</b><span>live projects</span></div><div><b>∞</b><span>mountains to climb</span></div></div>
    <Pond/></section>

  <section id="skills" className="section"><p className="kicker altitude-title">02 · Altitude <span>2,800m</span></p><StaggerHeading text="Skills, by elevation"/>
    <div className="skills">{skills.map((s,i)=><div key={s} className="skill reveal" style={{transitionDelay:`${i*50}ms`}}>
      <span>{s}</span><em>{5200-i*260}m</em><div className="bar"><i style={{width:`${96-i*3}%`}}/></div></div>)}</div></section>

  <CircleReveal/>
  <Portal/>
  <section id="projects" className="section"><p className="kicker altitude-title">03 · Trail Markers <span>4,100m</span></p><StaggerHeading text="Projects on the route"/>
    <MistReveal/><PlayTrail/>
    <p className="swipe-hint">Swipe the cards sideways</p>
    <div className="grid">{projects.map(p=><TiltCard key={p.name} featured={p.featured}>
      <p className="marker">{p.marker}</p><h3>{p.name}</h3><p>{p.desc}</p><p className="tags">{p.tags}</p>
      <div className="cta"><PreviewLink project={p}/><Magnetic href={p.code} ghost>GitHub code</Magnetic></div>
    </TiltCard>)}</div></section>

  <section id="journey" className="section"><p className="kicker altitude-title">04 · Journey Stations <span>5,200m</span></p><StaggerHeading text="The route so far"/>
    <div className="stations">{[['MethodHub','Full Stack Developer · Mohali','Oct 2024 — Dec 2026','Latest summit: full-stack product development with React, Node.js and MySQL.'],
      ['Synapse India','Full Stack Developer · Noida','Aug 2023 — Aug 2024','Built and shipped web applications across the MERN stack.'],
      ['Balkaar People Net','Frontend Developer · Ludhiana','May 2021 — Apr 2023','Where the trail began: frontend craft, UI and JavaScript foundations.']].map(([c,r,d,t])=>
      <article key={c} className="station reveal"><span className="dot"/><div><h3>{c}</h3><p className="role">{r}</p><p className="date">{d}</p><p>{t}</p></div></article>)}
    </div></section>

  <section id="contact" className="section summit reveal"><p className="kicker altitude-title">05 · The Summit <span>6,000m</span></p>
    <StaggerHeading text="Let's build something great."/>
    <p className="lead">Based in Ludhiana · Remote / Noida / Gurgaon / Chandigarh / Mohali</p>
    <div className="cta center"><Magnetic href="mailto:deepakpctebca2021@gmail.com">Email me</Magnetic>
      <Magnetic href="https://linkedin.com/in/deepak-patel-441375288" ghost>LinkedIn</Magnetic>
      <Magnetic href="https://github.com/Deepak0Patel" ghost>GitHub</Magnetic></div></section>
  <footer>Deepak Patel · Code. Mountains. Journey. · Built with React, Three.js and mountain air.</footer>
  </>;
}
