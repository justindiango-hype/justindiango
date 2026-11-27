"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/site";
import { ProjectDetails } from "./project-frame";
import { asset } from "@/lib/asset";

/** Full-screen preview: the project's recording playing, with its details. Esc / backdrop / × to close. */
export function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    window.__lenis?.stop();
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      // Keep Tab inside the dialog.
      const items = dialog.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!dialog.current?.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      prev?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;
  const cover = project.image ? asset(project.image) : "";

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} preview`}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-midnight-deep/85 p-4 backdrop-blur-md animate-[modal-in_350ms_var(--ease-out)] sm:p-8"
      onClick={onClose}
    >
      <div className="relative w-[min(96vw,1400px)] animate-[modal-pop_500ms_var(--ease-out)]" onClick={(e) => e.stopPropagation()}>
        <div className="overflow-hidden rounded-[1.25rem] border border-white/10 bg-midnight-deep shadow-[0_60px_140px_-30px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-1.5 border-b border-white/[0.07] px-4 py-3">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="ml-3 truncate text-xs font-semibold text-white/50">{project.name}</span>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="ml-auto grid size-8 place-items-center rounded-full text-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              ×
            </button>
          </div>
          <div className="relative aspect-[16/9] max-h-[60svh] w-full bg-midnight-deep">
            {project.live ? (
              <LiveFrame key={project.live} src={project.live} title={`${project.name} (live preview)`} poster={cover} />
            ) : (
              cover && <Image src={cover} alt={`${project.name} (numbers blurred)`} fill sizes="96vw" className="object-cover object-top" />
            )}
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <ProjectDetails project={project} />
          {(project.url ?? project.live) && (
            <a href={project.url ?? project.live} target="_blank" rel="noreferrer" className="btn btn-acid shrink-0">
              Visit site ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** The real site, running live: rendered at desktop width and scaled to fit the frame. Scrollable and clickable. */
function LiveFrame({ src, title, poster }: { src: string; title: string; poster: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const DESKTOP = 1440;
  const scale = size.w ? Math.min(1, size.w / DESKTOP) : 1;
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      {poster && <Image src={poster} alt="" fill sizes="96vw" className="object-cover object-top" />}
      {size.w > 0 && (
        <iframe
          src={src}
          title={title}
          onLoad={() => setLoaded(true)}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          className={`absolute left-0 top-0 border-0 bg-white transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
          style={{ width: size.w / scale, height: size.h / scale, transform: `scale(${scale})`, transformOrigin: "0 0" }}
        />
      )}
      {!loaded && <p className="absolute bottom-3 left-4 rounded-full bg-midnight-deep/80 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-acid">Loading live site…</p>}
    </div>
  );
}
