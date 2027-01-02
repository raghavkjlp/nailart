import React, { useEffect, useLayoutEffect, useRef } from "react";
import { openLocket } from "../utils/locketMotion.js";
import { LocketFront, LocketHeart, LocketInside, LocketWish } from "./Locket.jsx";

const SPARKS = Array.from({ length: 12 }, (_, i) => i);

/** Everything the animation moves */
export const LocketScene = ({ photos = [] }) => (
  <>
    <div className="locket-velvet" />
    <div className="locket-travel">
      <div className="locket-swing">
        <i className="locket-chain" />
        <div className="locket-body">
          <svg className="locket-pulse" viewBox="0 0 120 110"><path d="M60 107C22 81 5 61 5 37A28.500 28.500 0 0 1 60 23A28.500 28.500 0 0 1 115 37C115 61 98 81 60 107Z" /></svg>
          <div className="locket-base"><LocketInside photo={photos[0]}><LocketHeart /></LocketInside></div>
          <div className="locket-lid">
            <div className="locket-lid-front"><LocketFront /></div>
            <div className="locket-lid-back"><LocketInside photo={photos[1]}><LocketWish /></LocketInside></div>
          </div>
        </div>
      </div>
      {SPARKS.map((i) => <svg key={i} className="locket-spark" viewBox="-8 -8 16 16"><path d={i % 3 ? "M0-8C.8-2.600 2.400-.9 8 0 2.400.9.8 2.600 0 8-.8 2.600-2.400.9-8 0-2.400-.9-.8-2.600 0-8Z" : "M0 7C-5.500 3-7.500 0-7.500-2.600A3.900 3.900 0 0 1 0-4.200 3.900 3.900 0 0 1 7.500-2.600C7.500 0 5.500 3 0 7Z"} /></svg>)}
    </div>
    <svg className="locket-glow" viewBox="0 0 120 110"><path d="M60 107C22 81 5 61 5 37A28.500 28.500 0 0 1 60 23A28.500 28.500 0 0 1 115 37C115 61 98 81 60 107Z" /></svg>
  </>
);

/** The way into the wishlist, and out of it. The last two things she saved are the photos inside the locket. */
export const WishLocket = ({ wishlist, isClosing, onCovered, onDone }) => {
  const root = useRef(null);
  const motion = useRef(null);
  const then = useRef({});
  useEffect(() => {
    then.current = { onCovered, onDone };
  });
  const photos = wishlist.filter((wish) => wish.image && !wish.soldOut).map((wish) => wish.image);

  useLayoutEffect(() => {
    const heart = document.querySelector(".header-wish svg")?.getBoundingClientRect();
    motion.current = openLocket(root.current, heart, {
      isClosing,
      onCovered: () => then.current.onCovered(),
      onDone: () => then.current.onDone()
    });
    return motion.current.stop;
  }, [isClosing]);

  return (
    <div className="wish-locket" ref={root} aria-hidden="true" onClick={() => motion.current.skip()}>
      <LocketScene photos={photos} />
    </div>
  );
};
