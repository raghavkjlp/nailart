// The wishlist opens like a keepsake: the heart in the header becomes a gold locket on a chain, beats, and swings open.
// The light inside it grows, heart-shaped, until it is the wishlist page. Leaving plays the same film backwards.
import { during, film, glide, hush, mix, settle } from "./film.js";

const LENGTH = 2050; // ms
const COVERED = 330; // the velvet hides the page from here, so the wishlist can be put in place
const GLOW = 1400;
const SHOWN = 1760;
const CLOSING_SPEED = 1.35;

const beat = (t, at, size) => size * Math.sin(Math.PI * during(t, at, at + 170));

const rise = (page) => {
  [...page.querySelectorAll(".wish-rise, .wishlist-page li")].slice(0, 9).forEach((element, i) => {
    element.animate([{ opacity: 0, transform: "translateY(26px) scale(0.97)" }, { opacity: 1, transform: "none" }], {
      duration: 520, delay: 40 + i * 65, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards"
    });
  });
};

/** Plays it once, forwards or backwards. onCovered: nothing of the old page shows any more. Returns { skip, stop }. */
export const openLocket = (root, heart, { isClosing, onCovered, onDone }) => {
  const part = (name) => root.querySelector(`.locket-${name}`);
  const { innerWidth: width, innerHeight: height } = window;
  const size = part("body").offsetWidth;
  const middle = { x: width / 2, y: height * 0.46 };
  const from = heart?.width ? { x: heart.left + heart.width / 2, y: heart.top + heart.height / 2 } : { x: width / 2, y: 40 };
  const filling = (Math.hypot(width, height) * 2.7) / part("glow").getBoundingClientRect().width;

  const opening = (t) => glide(during(t, 900, 1400));
  const lid = (t) => -168 * opening(t);
  const move = (element, draw) => film(element, LENGTH, draw);

  const moves = [
    move(root, (t) => ({ opacity: 1 - glide(during(t, SHOWN, LENGTH)) })),
    move(part("velvet"), (t) => ({ opacity: glide(during(t, 0, COVERED - 20)) })),
    move(part("travel"), (t) => {
      const go = glide(during(t, 40, 640));
      const x = mix(from.x, middle.x, go) + (size / 2) * opening(t); // open, it is twice as wide
      const y = mix(from.y, middle.y, go);
      const scale = mix(20 / size, 1, go) * (1 + 0.5 * glide(during(t, 1360, 1800)));
      return { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})` };
    }),
    move(part("swing"), (t) => ({ transform: `rotate(${during(t, 200, 560) * 9 * Math.cos(during(t, 380, 1150) * Math.PI * 3) * (1 - during(t, 380, 1150)) ** 1.5}deg)` })),
    move(part("chain"), (t) => ({ opacity: during(t, 220, 560) * (1 - during(t, GLOW, GLOW + 200)) })),
    move(part("body"), (t) => ({ transform: `scale(${1 + beat(t, 640, 0.12) + beat(t, 790, 0.07)})` })),
    move(part("pulse"), (t) => ({ opacity: 0.7 * (1 - during(t, 690, 1120)) * (t > 690 ? 1 : 0), transform: `scale(${1 + 1.1 * settle(during(t, 690, 1120))})` })),
    move(part("lid"), (t) => ({ transform: `perspective(900px) rotateY(${lid(t)}deg)` })),
    move(part("lid-front"), (t) => ({ opacity: lid(t) > -90 ? 1 : 0 })), // swapping the sides by hand works in every browser
    move(part("lid-back"), (t) => ({ opacity: lid(t) > -90 ? 0 : 1 })),
    ...[...root.querySelectorAll(".locket-spark")].map((spark, i, all) => {
      const angle = (i / all.length) * Math.PI * 2 + 0.3;
      const far = size * (0.95 + (i % 3) * 0.28);
      return move(spark, (t) => {
        const out = during(t, 980 + (i % 4) * 30, 1640);
        const gone = settle(out);
        return {
          opacity: Math.sin(Math.PI * Math.min(1, out * 1.05)) ** 0.7 || 0,
          transform: `translate(${Math.cos(angle) * far * gone}px, ${Math.sin(angle) * far * gone - 30 * out}px) rotate(${(i % 2 ? 1 : -1) * 90 * out}deg) scale(${0.4 + 0.8 * Math.sin(Math.PI * out)})`
        };
      });
    }),
    move(part("glow"), (t) => {
      const grow = during(t, GLOW, SHOWN);
      return { opacity: during(t, GLOW, GLOW + 90), transform: `translate3d(${middle.x}px, ${middle.y}px, 0) scale(${0.12 + filling * grow ** 2.6})` };
    })
  ];

  let isCovered = false;
  const cover = () => {
    if (isCovered) return;
    isCovered = true;
    onCovered();
  };
  if (isClosing) {
    moves.forEach((one) => {
      one.pause();
      one.currentTime = LENGTH;
      one.playbackRate = -CLOSING_SPEED;
      one.play();
    });
  }

  // A slow phone needs a moment before the first frame, so the page is swapped by the animation's own clock
  const timers = [];
  let release = () => {};
  let isOver = false;
  moves[0].ready.then(() => {
    if (isOver) return;
    release = hush(root);
    const at = (ms, act) => timers.push(setTimeout(act, isClosing ? (moves[0].currentTime - ms) / CLOSING_SPEED : ms - moves[0].currentTime));
    at(isClosing ? SHOWN - 20 : COVERED, cover);
    if (!isClosing) at(SHOWN - 60, () => rise(document));
  }).catch(() => {}); // stopped before it began
  moves[0].onfinish = () => {
    cover();
    onDone();
    // Back in the header, the heart gives one last beat
    if (isClosing) document.querySelector(".header-wish svg")?.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 0.92 }, { scale: 1 }], { duration: 420, easing: "ease-out" });
  };

  const stop = () => {
    isOver = true;
    release();
    timers.forEach(clearTimeout);
    moves.forEach((one) => {
      one.onfinish = null;
      one.cancel();
    });
  };
  return {
    stop,
    /** For people who would rather not wait */
    skip: () => {
      cover();
      stop();
      onDone();
    }
  };
};
