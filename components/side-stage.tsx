"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/content/site";
import { arcPath } from "./electric";
import SoftAurora from "./ui/soft-aurora";
import { IntroPanel } from "./intro";
import { ProjectModal } from "./project-modal";
import { WORK_BG, WorkPanel } from "./work";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    /** Scroll position where the work gallery is fully on screen (for the "Work" nav link). */
    __workY?: number;
    /** Until this time (ms), jumps (nav links, keyboard focus) pass the PROOF lightning without stopping. */
    __noStrike?: number;
    /** Where the stage's phases sit, for the traveling bolt (travel-bolt.tsx). */
    __stage?: { tl: gsap.core.Timeline; slide: number; start: number; galleryEndY: number; endY: number };
  }
}

export const SLIDE = 1.5; // screen-heights of scrolling for the sideways slide
const GROW = 1.8; // screen-heights after the last project: "Yours could be here" is struck, then the bolt grows and spins up, then BOOM

/**
 * "A business mind…" and the work share one locked stage. Scrolling down, the
 * screen slides sideways: the spinning 3D bolt flies in from the right and brings
 * the work in behind it while "A business mind…" slides out to the left.
 * Then "THE WORK." slams in and the projects glide past (arriving from the right).
 */
export function SideStage() {
  const stage = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState(false);
  const [open, setOpen] = useState<Project | null>(null);
  // The Soft Aurora background only runs while the work is on screen.
  const [auroraOn, setAuroraOn] = useState(false);
  const auroraRef = useRef(false);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    setMotion(mq.matches);
    const on = () => setMotion(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el || !motion) return;
    const ctx = gsap.context(() => {
      const intro = el.querySelector<HTMLElement>("[data-intro-panel]")!;
      const work = el.querySelector<HTMLElement>("[data-work-panel-wrap]")!;
      const titleBox = el.querySelector<HTMLElement>("[data-expand-title]")!;
      const vp = el.querySelector<HTMLElement>("[data-work-viewport]")!;
      const tr = el.querySelector<HTMLElement>("[data-work-track]")!;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", tr);
      // The 3D fly-through: every item hangs at its own depth; scrolling carries the group toward you.
      const items = cards;
      const phone = window.innerWidth < 640;
      const GAP = phone ? 820 : 560; // depth between projects, px (wider on phones so fewer overlap)
      const END = (items.length - 1) * GAP + 40; // how far the group travels in total
      const gallery = () => items.length * 0.55; // screen-heights of scrolling for the fly-through
      const total = () => SLIDE + gallery() + GROW;
      const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
      const place = items.map((item, i) => {
        const side = i === 0 ? 0 : i % 2 ? 1 : -1;
        return { item, x: side * (i === 0 ? 0 : 22 + ((i * 7) % 8)), y: i === 0 ? 0 : ((i % 3) - 1) * 14 - side * 3, z: -i * GAP, tilt: -side * 7 };
      });
      const fly = { p: 0 };
      let px = 0;
      let py = 0;
      let tx = 0;
      let ty = 0;
      const render = () => {
        const w = vp.clientWidth / 100;
        const h = vp.clientHeight / 100;
        const narrow = window.innerWidth < 640 ? 0.45 : 1;
        const travel = fly.p * END;
        tr.style.transform = `rotateY(${px * 3}deg) rotateX(${-py * 2}deg)`;
        place.forEach(({ item, x, y, z, tilt }) => {
          const depth = z + travel; // 0 = at the screen, negative = still ahead
          const o = phone ? clamp01((depth + 1500) / 600) * (1 - clamp01((depth - 40) / 240)) : clamp01((depth + 1900) / 800) * (1 - clamp01((depth - 250) / 350));
          item.style.opacity = String(o);
          // Names and blurbs only read once a project is close.
          const info = item.querySelector<HTMLElement>("[data-details]");
          if (info) info.style.opacity = String(clamp01((depth + (phone ? 520 : 750)) / (phone ? 320 : 450)));
          item.style.visibility = o > 0.01 ? "inherit" : "hidden";
          if (o > 0.01) item.style.transform = `translate(-50%, -50%) translate3d(${x * w * narrow}px, ${y * h * narrow}px, ${depth}px) rotateY(${tilt * narrow}deg)`;
        });
      };
      const onPointer = (e: PointerEvent) => {
        tx = (e.clientX / window.innerWidth) * 2 - 1;
        ty = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer);
      let active = false; // only animate the cards while the work is on screen
      const ease = (_t: number, dt: number) => {
        if (!active) return;
        const k = 1 - Math.pow(0.92, Math.min(dt, 50) / 16.667);
        px += (tx - px) * k;
        py += (ty - py) * k;
        render();
      };
      gsap.ticker.add(ease);
      render();

      // When the work lands: a flash, a little shake, then the projects fly in.
      const land = gsap.timeline({ paused: true });
      land
        .fromTo("[data-work-flash]", { opacity: 0.5 }, { opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false })
        .to("[data-shake]", { keyframes: { x: [8, -10, 6, -4, 2, 0], y: [-5, 4, -2, 1, 0, 0] }, duration: 0.3, ease: "none" }, "<")
        .fromTo(
          "[data-fly]",
          { x: 220, rotateY: -30, opacity: 0, transformPerspective: 1400 },
          { x: 0, rotateY: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08 },
          "<0.05",
        );
      let slammed = false;

      // Keyboard: tabbing to a card scrolls the page to where that card is in front of you.
      const onFocusIn = (e: FocusEvent) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
        const S = window.__stage;
        if (!card || !S) return;
        vp.scrollLeft = 0;
        window.__noStrike = performance.now() + 2500;
        const idx = place.findIndex((pl) => pl.item === card);
        const prog = clamp01((-place[idx].z - 150) / END);
        const y = S.start + (SLIDE + gallery() * prog) * window.innerHeight;
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo({ top: y });
      };
      tr.addEventListener("focusin", onFocusIn);

      // PROOF. and "Yours could be here." are struck by lightning; scrolling is held until each strike is over.
      const flash = el.querySelector<HTMLElement>("[data-proof-flash]")!;
      const makeStrike = (box: HTMLElement, word: HTMLElement, arcs: SVGSVGElement) => () => {
        const r = box.getBoundingClientRect();
        const draw = () => arcs.querySelectorAll<SVGPathElement>("path").forEach((pa) => pa.setAttribute("d", arcPath(r.width * 1.3, r.height, 11)));
        arcs.setAttribute("viewBox", `0 0 ${r.width * 1.3} ${r.height}`);
        draw();
        window.__lenis?.stop();
        const t = gsap.timeline({ onComplete: () => window.__lenis?.start() });
        t.add(() => {
          word.classList.remove("is-surging");
          void word.offsetWidth;
          word.classList.add("is-surging");
        }, 0)
          .fromTo(flash, { opacity: 0.85 }, { opacity: 0, duration: 0.7, ease: "power2.out" }, 0)
          .fromTo(box, { x: 0 }, { keyframes: { x: [14, -16, 10, -6, 3, 0] }, duration: 0.36, ease: "none" }, 0)
          .fromTo(arcs, { opacity: 1 }, { keyframes: { opacity: [1, 0.2, 1, 0.1, 0.9, 0.3, 0] }, duration: 0.9, ease: "none" }, 0)
          .add(draw, 0.18)
          .add(draw, 0.4)
          .add(() => window.dispatchEvent(new Event("jd:beat")), 0)
          .to({}, { duration: 1.25 }, 0); // hold scrolling until the strike has played out
      };
      const G0 = SLIDE + gallery(); // where the last project has passed
      const yoursBox = el.querySelector<HTMLElement>("[data-yours-title]")!;
      const strikes = [
        { at: SLIDE * 0.36, reset: SLIDE * 0.2, fn: makeStrike(titleBox, el.querySelector<HTMLElement>("[data-proof]")!, el.querySelector<SVGSVGElement>("[data-proof-arcs]")!), struck: false },
        { at: G0 + GROW * 0.28, reset: G0 + GROW * 0.1, fn: makeStrike(yoursBox, el.querySelector<HTMLElement>("[data-yours]")!, el.querySelector<SVGSVGElement>("[data-yours-arcs]")!), struck: false },
      ];
      let lastT = -1;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${total() * window.innerHeight}`,
          pin: true,
          scrub: 0.25, // Lenis already smooths the scroll; a long scrub on top just makes it feel floaty
          refreshPriority: 1, // measured before the sections after it (Let's talk)
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            const vh = window.innerHeight;
            window.__workY = self.start + SLIDE * vh;
            window.__stage = { tl, slide: SLIDE, start: self.start, galleryEndY: self.start + (SLIDE + gallery()) * vh, endY: self.end };
          },
          onUpdate: (self) => {
            const t = self.progress * total();
            strikes.forEach((k) => {
              if (lastT < 0) k.struck = t >= k.at;
              else if (!k.struck && lastT < k.at && t >= k.at && self.direction > 0) {
                k.struck = true;
                if (performance.now() > (window.__noStrike ?? 0)) {
                  window.__lenis?.scrollTo(self.start + k.at * window.innerHeight, { immediate: true, force: true });
                  k.fn();
                }
              } else if (k.struck && t < k.reset) k.struck = false;
            });
            lastT = t;
            active = t > SLIDE * 0.5 && t < G0 + GROW * 0.5;
            // Starts a little before "PROOF." is struck, so its one-time graphics setup happens during the scroll hold.
            const on = t > SLIDE * 0.3 && t < G0 + GROW * 0.6;
            if (on !== auroraRef.current) {
              auroraRef.current = on;
              setAuroraOn(on);
            }
            if (!slammed && t >= SLIDE * 0.9) {
              slammed = true;
              land.restart();
            } else if (slammed && t < SLIDE * 0.5) {
              slammed = false;
              land.pause(0);
              gsap.set("[data-work-flash]", { opacity: 0 }); // never leave the flash glowing
            }
          },
        },
      });

      // 1. Scroll Expand, with the words: "THE WORK." fades in, grows until you are inside its O, and the projects drift out of it.
      tl.fromTo(intro, { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: SLIDE * 0.16, ease: "power1.in" }, 0)
        .fromTo(titleBox, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: SLIDE * 0.14, ease: "power2.out" }, SLIDE * 0.2)
        .to(titleBox, { scale: 26, duration: SLIDE * 0.56, ease: "power3.in" }, SLIDE * 0.42)
        .to(titleBox, { opacity: 0, duration: SLIDE * 0.14, ease: "power1.in" }, SLIDE * 0.84)
        .fromTo(work, { autoAlpha: 0 }, { autoAlpha: 1, duration: SLIDE * 0.28, ease: "power1.inOut" }, SLIDE * 0.7);
      // 2. The gallery: projects glide in from the right.
      tl.fromTo(fly, { p: 0 }, { p: 1, duration: gallery(), onUpdate: render }, SLIDE);
      // 3. After the last project: the gallery steps away, "Yours could be here." appears, is struck by lightning,
      //    fades, and the bolt takes over: it appears, spins up and carries you to the CTA (travel-bolt.tsx).
      tl.fromTo("[data-shake]", { scale: 1, opacity: 1 }, { scale: 0.92, opacity: 0, duration: GROW * 0.14, ease: "power1.in" }, G0)
        .fromTo(yoursBox, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: GROW * 0.12, ease: "power2.out" }, G0 + GROW * 0.1)
        .to(yoursBox, { opacity: 0, scale: 1.12, duration: GROW * 0.14, ease: "power1.in" }, G0 + GROW * 0.46)
        // keep the timeline as long as the scroll, so scroll time and timeline time stay 1:1
        .to({}, { duration: 0.001 }, total() - 0.001);
      return () => {
        tr.removeEventListener("focusin", onFocusIn);
        window.removeEventListener("pointermove", onPointer);
        gsap.ticker.remove(ease);
      };
    }, el);
    // This pin is created after the later sections' triggers, so re-measure them.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
      window.__workY = undefined;
      window.__stage = undefined;
    };
  }, [motion]);

  return (
    <>
      <section id="about" ref={stage} aria-label="About and selected work" className={`relative overflow-hidden ${motion ? "h-[100svh]" : ""}`}>
        <span id="work" className="absolute top-0" aria-hidden="true" />
        {motion ? (
          <>
            <IntroPanel className="absolute inset-0" />
            {/* Scroll Expand: the title grows until you fly through its O */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6] grid place-items-center overflow-hidden">
              <div data-expand-title className="display opacity-0 [transform-origin:66%_52%] text-[clamp(3.6rem,21vw,17rem)] md:text-[clamp(5rem,16vw,17rem)]">
                <span data-proof data-text="Proof." className="electric electric-strong relative block w-fit text-acid">
                  <span className="electric-text block">Proof.</span>
                </span>
                {/* Lightning arcs across the word, drawn when it is struck */}
                <svg data-proof-arcs aria-hidden="true" className="pointer-events-none absolute -inset-x-[15%] inset-y-0 h-full w-[130%] opacity-0" preserveAspectRatio="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
                  <path stroke="#fff" strokeWidth="5" style={{ filter: "drop-shadow(0 0 12px #def434) drop-shadow(0 0 28px #0f7fc4)" }} />
                  <path stroke="#def434" strokeWidth="3" style={{ filter: "drop-shadow(0 0 10px #def434)" }} />
                  <path stroke="#fff" strokeWidth="2" style={{ filter: "drop-shadow(0 0 8px #0f7fc4)" }} />
                </svg>
              </div>
            </div>
            {/* "Yours could be here." gets the same entrance as PROOF.: it appears, is struck, then the bolt takes over */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6] grid place-items-center overflow-hidden px-5">
              <div data-yours-title className="display relative opacity-0 text-[clamp(2.8rem,13vw,13rem)] md:text-[clamp(3.4rem,9.2vw,11rem)]">
                <span data-yours className="electric electric-strong relative block w-fit">
                  <span className="electric-text block">
                    <span className="block">Yours</span>
                    <span className="block">could be</span>
                    <span className="block text-acid">here.</span>
                  </span>
                </span>
                <svg data-yours-arcs aria-hidden="true" className="pointer-events-none absolute -inset-x-[15%] inset-y-0 h-full w-[130%] opacity-0" preserveAspectRatio="none" fill="none" strokeLinejoin="round" strokeLinecap="round">
                  <path stroke="#fff" strokeWidth="5" style={{ filter: "drop-shadow(0 0 12px #def434) drop-shadow(0 0 28px #0f7fc4)" }} />
                  <path stroke="#def434" strokeWidth="3" style={{ filter: "drop-shadow(0 0 10px #def434)" }} />
                  <path stroke="#fff" strokeWidth="2" style={{ filter: "drop-shadow(0 0 8px #0f7fc4)" }} />
                </svg>
              </div>
            </div>
            <div data-proof-flash aria-hidden="true" className="pointer-events-none absolute inset-0 z-[7] opacity-0" style={{ background: "radial-gradient(60% 50% at 50% 50%, rgba(255,255,255,0.9), rgba(222,244,52,0.35) 55%, transparent 80%)" }} />
            <div data-work-panel-wrap className="absolute inset-0 invisible z-[3]">
              {/* The work's background, with a long soft fade on its leading edge so there's no line as it slides in */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-[-40vw] right-0"
                style={{
                  backgroundColor: "#01047B",
                  backgroundImage: WORK_BG,
                  maskImage: "linear-gradient(to right, transparent 0, #000 40vw)",
                  WebkitMaskImage: "linear-gradient(to right, transparent 0, #000 40vw)",
                }}
              />
              {/* Soft Aurora: a slow glow of ocean blue and acid behind the flying projects */}
              <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-1/4 w-1/4 origin-top-left transition-opacity duration-1000" style={{ opacity: auroraOn ? 1 : 0, filter: "blur(9px)", transform: "scale(4)" }}>
                {auroraOn && <SoftAurora color1="#0f7fc4" color2="#5b73ff" spectrum={0} brightness={1.15} bandHeight={0.95} bandSpread={2.2} speed={0.4} enableMouseInteraction={false} clickPulse={false} />}
              </div>
              <WorkPanel onOpen={setOpen} bg={false} fly className="absolute inset-0" />
              {/* Where the traveling bolt leads the work in from the right */}
              <div data-bolt-slot="lead" aria-hidden="true" className="pointer-events-none absolute left-[62%] top-[12%] aspect-square w-[22vw] md:w-[clamp(110px,14vw,240px)]" />
            </div>
          </>
        ) : (
          <>
            <IntroPanel />
            <WorkPanel onOpen={setOpen} />
          </>
        )}
      </section>
      <ProjectModal project={open} onClose={close} />
    </>
  );
}
