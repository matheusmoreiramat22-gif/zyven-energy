"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "framer-motion";
import { Brand, Mark, Wordmark } from "@/components/Brand";
import { FLAVORS, flavorAt, type Flavor, type Ingredient } from "./flavors";

const SPRING = { type: "spring", duration: 1.15, bounce: 0.18 } as const;
const SPRING_MOUSE = { stiffness: 130, damping: 25, mass: 0.7 } as const;

function IngredientPiece({ data, mouseX, mouseY, direction }: {
  data: Ingredient;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  direction: number;
}) {
  const px = useTransform(mouseX, (v) => v * data.depth);
  const py = useTransform(mouseY, (v) => v * data.depth * 0.58);
  return (
    <div className="ingredient-piece" style={{ left: `${data.x}%`, top: `${data.y}%`, width: data.width }}>
      <motion.div style={{ x: px, y: py }}>
        <motion.div
          custom={direction}
          initial={{ opacity: 0, y: -direction * 90, scale: .92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: direction * 90, scale: .94 }}
          transition={SPRING}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <motion.img
            src={data.src}
            alt=""
            draggable={false}
            className="ingredient-img"
            style={{ filter: data.blur ? `blur(${data.blur}px)` : undefined }}
            animate={{ y: [0, -12, 0], rotate: [data.rotate ?? 0, (data.rotate ?? 0) + 2.5, data.rotate ?? 0] }}
            transition={{ duration: data.float, ease: "easeInOut", repeat: Infinity }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

function PulsoFragments({ front = false }: { front?: boolean }) {
  const pieces = front ? [0, 1, 2] : [0, 1, 2, 3, 4, 5];
  return <div className={`pulso-fragments ${front ? "front" : ""}`}>
    {pieces.map((p) => <i key={p} className={`energy-fragment ef-${p}`} />)}
  </div>;
}

function FlavorAtmosphere({ flavor, direction, mouseX, mouseY, front = false }: {
  flavor: Flavor;
  direction: number;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  front?: boolean;
}) {
  if (flavor.id === "pulso") return <PulsoFragments front={front} />;
  return (
    <div className="ingredient-layer">
      <AnimatePresence mode="popLayout" initial={false}>
        {flavor.ingredients.filter(i => !!i.front === front).map((item, idx) => (
          <IngredientPiece key={`${flavor.id}-${front}-${idx}`} data={item} mouseX={mouseX} mouseY={mouseY} direction={direction} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Hero() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [interacted, setInteracted] = useState(false);
  const [canWidth, setCanWidth] = useState(320);
  const indexRef = useRef(0);
  const canRef = useRef<HTMLDivElement>(null);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const progress = useMotionValue(0);
  const flavor = flavorAt(index);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const mouseX = useSpring(pointerX, SPRING_MOUSE);
  const mouseY = useSpring(pointerY, SPRING_MOUSE);
  const canParallaxX = useSpring(useTransform(pointerX, v => v * -18), { stiffness: 60, damping: 22, mass: 1.1 });
  const canParallaxY = useSpring(useTransform(pointerY, v => v * -10), { stiffness: 60, damping: 22, mass: 1.1 });
  const fractional = useTransform(progress, v => v - Math.round(v));
  const canRotateY = useTransform(fractional, [-.5, 0, .5], [28, 0, -28]);
  const canRotateZ = useTransform(fractional, [-.5, 0, .5], [-2.2, 0, 2.2]);
  const canScale = useTransform(fractional, [-.5, 0, .5], [.96, 1, .96]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerX.set((e.clientX / innerWidth) * 2 - 1);
      pointerY.set((e.clientY / innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerX, pointerY]);

  useEffect(() => {
    const measure = () => setCanWidth(canRef.current?.getBoundingClientRect().width || 320);
    measure(); window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const goTo = useCallback((target: number) => {
    const current = indexRef.current;
    controls.current?.stop();
    if (target !== current) {
      setDirection(target > current ? 1 : -1);
      indexRef.current = target;
      setIndex(target);
    }
    controls.current = animate(progress, target, SPRING);
  }, [progress]);

  const go = useCallback((delta: number) => goTo(indexRef.current + delta), [goTo]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const drag = useRef<{ id:number; startX:number; startProgress:number; moved:number; onCan:boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    controls.current?.stop(); setInteracted(true);
    drag.current = { id:e.pointerId, startX:e.clientX, startProgress:progress.get(), moved:0, onCan:!!canRef.current?.contains(e.target as Node) };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d=drag.current; if (!d || d.id!==e.pointerId) return;
    const dx=e.clientX-d.startX; d.moved=Math.max(d.moved, Math.abs(dx));
    progress.set(d.startProgress - dx/Math.max(1,canWidth));
  };
  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const d=drag.current; if (!d || d.id!==e.pointerId) return; drag.current=null;
    const dx=e.clientX-d.startX;
    if (d.moved<6) { if (d.onCan) go(1); else goTo(indexRef.current); return; }
    const from=Math.round(d.startProgress); const flicked=Math.abs(dx)>canWidth*.18;
    goTo(flicked ? from-Math.sign(dx) : Math.round(progress.get()));
  };

  const stripX = useTransform(progress, p => `${-p*100}%`);
  const panels = useMemo(() => [-2,-1,0,1,2].map(offset=>index+offset), [index]);
  const nearest = ((index % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;

  return (
    <section id="top" className="hero" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      <div className="hero-base" />
      <motion.div className="accent-plane accent-plane-a" animate={{ backgroundColor: flavor.accent }} transition={SPRING} />
      <motion.div className="accent-plane accent-plane-b" animate={{ backgroundColor: flavor.accent }} transition={SPRING} />
      <div className="glass-shard shard-a"/><div className="glass-shard shard-b"/><div className="glass-shard shard-c"/>

      <motion.div className="word-strip" style={{ x: stripX }}>
        {panels.map((i) => {
          const f=flavorAt(i);
          return <div className="word-panel" key={i} style={{ left:`${i*100}%` }}>
            <span style={{ color:f.accent }}>{f.name}</span>
          </div>;
        })}
      </motion.div>

      <FlavorAtmosphere flavor={flavor} direction={direction} mouseX={mouseX} mouseY={mouseY} />

      <div className="can-stage">
        <motion.div ref={canRef} className="hero-can-wrap" style={{ x:canParallaxX, y:canParallaxY, rotateY:canRotateY, rotateZ:canRotateZ, scale:canScale }}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.img
              key={flavor.id}
              src={flavor.can}
              alt={`ZYVEN ${flavor.name}`}
              className="hero-can"
              draggable={false}
              initial={{ opacity:0, rotateY: direction*58, scale:.95 }}
              animate={{ opacity:1, rotateY:0, scale:1 }}
              exit={{ opacity:0, rotateY: direction*-50, scale:.97 }}
              transition={{ duration:.42, ease:[.2,.8,.2,1] }}
            />
          </AnimatePresence>
          <motion.div className="can-edge-light" animate={{ backgroundColor:flavor.accent }} transition={SPRING}/>
        </motion.div>
      </div>

      <FlavorAtmosphere flavor={flavor} direction={direction} mouseX={mouseX} mouseY={mouseY} front />

      <header className="hero-header">
        <a href="#top" className="brand-link" aria-label="ZYVEN"><Brand compact/></a>
        <nav>
          <a href="#flavors">FLAVORS</a>
          <a href="#performance">PERFORMANCE</a>
          <a href="#story">STORY</a>
        </nav>
      </header>

      <div className="hero-meta">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={flavor.id} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:.35}}>
            <p className="eyebrow"><span style={{color:flavor.accent}}>{flavor.number}</span> / {flavor.name}</p>
            <p>{flavor.descriptor}</p>
            <strong>{flavor.heroLine}</strong>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flavor-dots">
        {FLAVORS.map((f,i) => {
          const active=i===nearest;
          return <button key={f.id} aria-label={f.name} onClick={(e)=>{e.stopPropagation(); setInteracted(true); const current=indexRef.current; const mod=(n:number)=>((n%FLAVORS.length)+FLAVORS.length)%FLAVORS.length; const forward=mod(i-current); goTo(current+(forward>2?forward-FLAVORS.length:forward));}}>
            <span>{f.number}</span><i style={{ width:active?34:8, backgroundColor:active?flavor.accent:"#fff" }}/>
          </button>;
        })}
      </div>

      <AnimatePresence>{!interacted && <motion.div className="drag-hint" initial={{opacity:0}} animate={{opacity:.7}} exit={{opacity:0}} transition={{delay:1.2}}><span>←</span> DRAG TO EXPLORE <span>→</span></motion.div>}</AnimatePresence>
      <a className="scroll-hint" href="#performance"><span>SCROLL TO MOVE</span><i/></a>
    </section>
  );
}

function PerformanceSection() {
  return (
    <section id="performance" className="performance-section">
      <div className="performance-orbit orbit-a"/><div className="performance-orbit orbit-b"/>
      <div className="precision-line line-a"/><div className="precision-line line-b"/>
      <motion.div className="performance-copy" initial={{opacity:0,y:80}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.4}} transition={{duration:.9,ease:[.2,.8,.2,1]}}>
        <p className="section-kicker">02 / PERFORMANCE</p>
        <h2>PRECISION<br/>IN MOTION.</h2>
        <p className="performance-lead">Energia não é excesso. <strong>É direção.</strong></p>
        <p className="performance-body">Foco para avançar. Controle para sustentar. Uma ideia de performance construída em torno de intenção, ritmo e clareza.</p>
      </motion.div>
      <div className="glass-console">
        <div><span>FOCUS</span><strong>96</strong></div>
        <div><span>CONTROL</span><strong>84</strong></div>
        <div><span>MOMENTUM</span><strong>92</strong></div>
      </div>
      <div className="energy-node node-a"/><div className="energy-node node-b"/><div className="energy-node node-c"/>
    </section>
  );
}

function FlavorShowcase() {
  const sectionRef=useRef<HTMLElement>(null);
  const { scrollYProgress }=useScroll({ target:sectionRef, offset:["start start","end end"] });
  const [active,setActive]=useState(0);
  useMotionValueEvent(scrollYProgress,"change",v=>setActive(Math.min(4,Math.max(0,Math.round(v*4)))));
  const f=FLAVORS[active];
  return (
    <section ref={sectionRef} id="flavors" className="flavor-showcase">
      <div className="showcase-sticky">
        <motion.div className="showcase-accent" animate={{backgroundColor:f.accent}} transition={{duration:.65}}/>
        <div className="showcase-grid">
          <div className="showcase-copy">
            <p className="section-kicker">03 / FLAVOR SYSTEM</p>
            <AnimatePresence mode="wait">
              <motion.div key={f.id} initial={{opacity:0,y:28}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-24}} transition={{duration:.45}}>
                <span className="showcase-number" style={{color:f.accent}}>{f.number}</span>
                <h3>{f.name}</h3>
                <p className="showcase-flavor">{f.flavor}</p>
                <p className="showcase-benefit">{f.benefit}</p>
                <div className="metric-grid">
                  <div><span>SENSORY</span><strong>{f.sensory}</strong></div>
                  <div><span>PERFORMANCE</span><strong>{f.performance}</strong></div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="showcase-product">
            <div className="showcase-word" style={{color:f.accent}}>{f.name}</div>
            <AnimatePresence mode="wait">
              <motion.img key={f.id} src={f.can} alt={`ZYVEN ${f.name}`} draggable={false} initial={{opacity:0,scale:.94,rotate:2}} animate={{opacity:1,scale:1,rotate:0}} exit={{opacity:0,scale:.96,rotate:-2}} transition={{duration:.55,ease:[.2,.8,.2,1]}}/>
            </AnimatePresence>
            <ShowcaseIngredients flavor={f}/>
          </div>
        </div>
        <div className="showcase-rail">
          {FLAVORS.map((item,i)=><i key={item.id} className={i===active?"active":""} style={{backgroundColor:i===active?f.accent:"#4b4b4b"}}/>)}
        </div>
        <motion.div className="showcase-progress" style={{scaleX:scrollYProgress}}/>
      </div>
    </section>
  );
}

function ShowcaseIngredients({flavor}:{flavor:Flavor}) {
  if (flavor.id==="pulso") return <PulsoFragments/>;
  const bits=flavor.ingredients.slice(0,4);
  return <div className="showcase-ingredients">
    <AnimatePresence mode="popLayout">
      {bits.map((item,i)=><motion.img key={`${flavor.id}-${i}`} src={item.src} alt="" draggable={false} initial={{opacity:0,scale:.7,y:50}} animate={{opacity:.9,scale:1,y:0,rotate:(i%2?1:-1)*(8+i*5)}} exit={{opacity:0,scale:.8,y:-40}} transition={{duration:.55,delay:i*.04}} style={{left:[2,72,8,78][i]+"%",top:[12,16,68,70][i]+"%",width:[180,160,200,190][i]}}/>)}
    </AnimatePresence>
  </div>;
}

function Manifesto() {
  return <section id="story" className="manifesto">
    <div className="manifesto-mark"><Mark/></div>
    <motion.div className="manifesto-inner" initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true,amount:.4}} transition={{duration:1}}>
      <p className="section-kicker">04 / MANIFESTO</p>
      <h2>PERFORMANCE<br/>IS NOT MORE.<br/><em>IT&apos;S PRECISION.</em></h2>
      <div className="manifesto-lines"><span>FOCO PARA AVANÇAR.</span><span>CONTROLE PARA SUSTENTAR.</span><span>ENERGIA PARA TRANSFORMAR MOVIMENTO EM RESULTADO.</span></div>
      <p className="manifesto-end">MOVE WITH INTENT.</p>
    </motion.div>
  </section>;
}

function BrandEnd() {
  return <footer className="brand-end">
    <div className="end-symbol"><Mark/></div>
    <div className="end-center"><Wordmark/><h2>MOVE WITH INTENT.</h2><p>Energy shaped by precision.</p></div>
    <div className="end-footer">
      <div><a href="#flavors">FLAVORS</a><a href="#performance">PERFORMANCE</a><a href="#story">STORY</a></div>
      <span>© 2026 ZYVEN</span>
      <strong>SITE BY AURI LABS</strong>
    </div>
  </footer>;
}

export default function Home() {
  return <main><Hero/><PerformanceSection/><FlavorShowcase/><Manifesto/><BrandEnd/></main>;
}
