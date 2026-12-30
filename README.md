# Deepak Patel — Code. Mountains. Journey.
3D interactive mountain/nature portfolio. React + Vite + TypeScript + Three.js.
Forest green + amber, no purple.
Projects: RepoMind AI (featured), Promptopia, NetFlix Clone, Course App, Work Manager.
Unique travel-format play: "Play the Trail" drag-the-hiker checkpoint game unlocking projects,
tap-the-peaks flag planting, time-of-day cycle (sunrise/day/dusk/night lighting, stars, fireflies),
mist toggle, optional phone tilt steering (deviceorientation, permission-gated).
Interactions: mouse/touch parallax, horizontal swipe orbit (vertical scroll never blocked), pinch zoom,
tap firefly burst + birds, scroll climbs camera + trail progress, magnetic buttons, 3D tilt cards,
swipeable project cards on mobile, marquee, scroll reveals, hamburger, reduced-motion respect, WebGL fallback.
Mobile perf: adaptive pixel-ratio cap (1.5 mobile / 1.75 desktop), fewer trees/particles/stars and
lower ridge segments on small/coarse screens, no antialias on mobile, rendering paused off-screen/hidden tab.
Run: npm install && npm run dev · Build: npm run build
Premium pass (both reels): visual hierarchy (one primary hero button), 12-column grid, 3-size type scale,
one amber accent, staggered letter reveals, scroll-linked night->sunrise->day->dusk, button ripple/micro-interactions,
SVG icons instead of emoji. Mountain effects: particle-text name scatter/reform, pond ripple lake,
portal zoom into peak, night flashlight torch, liquid-glass nav, mist-reveal featured project.

## Reel Part 3 effects
Curved rotating "CODE • MOUNTAINS • JOURNEY" text around the hero sun, subtle film-grain overlay, circle-reveal camp transition, project link previews (hover/focus desktop, first-tap bottom sheet mobile), sticky altitude section titles, rising trail line drawing on scroll, and a logo that morphs into a menu pill on scroll (tap-to-menu on mobile). All respect prefers-reduced-motion.
