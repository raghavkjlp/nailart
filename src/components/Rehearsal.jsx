import React, { useEffect, useRef, useState } from "react";
import { BagPage } from "./CartDrawer.jsx";
import { LocketScene } from "./WishLocket.jsx";

const AFTER_LOADING = 2500; // ms
const QUIET = 700; // ms since the last touch or scroll
const PARTS = ".bag-page, .bag-page > *, .paper-sheet > div, .locket-velvet, .locket-chain, .locket-base, .locket-lid-front, .locket-lid-back, .locket-spark:nth-of-type(-n+2), .locket-pulse, .locket-glow";
// The real ones, which must have the phone to themselves
const isPlaying = () => Boolean(document.querySelector(".wish-locket, .bag-page:not(.rehearsal *)"));
const TOUCHES = ["scroll", "pointerdown", "touchmove", "wheel", "keydown"];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The first time a phone draws gold, gradients and shadows it stops for a moment to work out how, and loads the lettering.
 * This draws the bag page, its letter and the locket once beforehand, too faint to see, a piece at a time and only while nobody
 * touches the page, so the real animations start without that pause.
 */
export const Rehearsal = ({ cart, picks, siteSettings }) => {
  const root = useRef(null);
  const [isOver, setIsOver] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (isOver) return undefined;
    let isStopped = false;
    let lastTouch = 0;
    const touched = () => { lastTouch = performance.now(); };
    TOUCHES.forEach((name) => window.addEventListener(name, touched, { passive: true, capture: true }));

    (async () => {
      await wait(AFTER_LOADING);
      // Backwards, so the pieces of the bag page come before the whole of it
      for (const part of [...(root.current?.querySelectorAll(PARTS) || [])].reverse()) {
        while (!isStopped && (document.hidden || isPlaying() || performance.now() - lastTouch < QUIET)) await wait(250);
        if (isStopped) return;
        part.style.visibility = "visible";
        await wait(120);
        part.style.visibility = "";
      }
      if (!isStopped) setIsOver(true);
    })();

    return () => {
      isStopped = true;
      TOUCHES.forEach((name) => window.removeEventListener(name, touched, { capture: true }));
    };
  }, [isOver]);

  return isOver ? null : (
    <div ref={root} className="rehearsal" aria-hidden="true" inert>
      <BagPage isRehearsal cartItems={cart} picks={picks} siteSettings={siteSettings} />
      <LocketScene />
    </div>
  );
};
