import React from "react";
import { LocketFront } from "./Locket.jsx";

// Where each bit flies to, and how far it turns
const BITS = [[-34, -26, -40], [-14, -42, 20], [14, -44, -25], [36, -24, 35], [-36, 8, 30], [34, 14, -30]];
const HEART = "M0 7C-5.500 3-7.500 0-7.500-2.600A3.900 3.900 0 0 1 0-4.200 3.900 3.900 0 0 1 7.500-2.600C7.500 0 5.500 3 0 7Z";
const STAR = "M0-8C.8-2.600 2.400-.9 8 0 2.400.9.8 2.600 0 8-.8 2.600-2.400.9-8 0-2.400-.9-.8-2.600 0-8Z";

const jingle = (e) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const [locket, ...bits] = e.currentTarget.children;
  e.currentTarget.getAnimations({ subtree: true }).forEach((old) => old.cancel());
  locket.animate(
    [[9, 1], [-7, 0.93], [20, 1.1], [0, 1.05], [14, 1], [6, 1], [9, 1]].map(([turn, size]) => ({ transform: `rotate(${turn}deg) scale(${size})` })),
    { duration: 720, easing: "ease-in-out" }
  );
  bits.forEach((bit, i) => {
    const [x, y, turn] = BITS[i];
    bit.animate([
      { opacity: 0, transform: "scale(0.2)" },
      { opacity: 1, transform: `translate(${x * 0.75}px, ${y * 0.75}px) rotate(${turn}deg) scale(1)`, offset: 0.45 },
      { opacity: 0, transform: `translate(${x}px, ${y}px) rotate(${turn * 2}deg) scale(0.5)` }
    ], { duration: 680, delay: 90 + i * 18, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" });
  });
};

/** The small locket beside the wishlist's title. Only for fun: it jingles when tapped. */
export const LocketCharm = () => (
  <span className="locket-charm" aria-hidden="true" onClick={jingle}>
    <LocketFront />
    {BITS.map((_, i) => <svg key={i} className="charm-bit" viewBox="-8 -8 16 16"><path d={i % 2 ? HEART : STAR} /></svg>)}
  </span>
);
