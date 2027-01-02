// On phones and iPads the bag page arrives as a letter: a small folded paper rises out of the handbag in the bottom bar,
// floats up, unfolds top then bottom, grows to the size of the bag page, and the bag's contents appear on it.
// Every part is worked out from one clock, so the moves overlap and nothing stops and starts.
import { during, film, glide, hush, mix, settle } from "./film.js";

const LETTER = 1900; // ms
const SLIDE = 350;
const CLOSING_SPEED = 2.4;

const letterMoves = ({ panel, shade, paper }, bag) => {
  const part = (name) => paper.querySelector(`.paper-${name}`);
  const { offsetLeft: left, offsetWidth: width, offsetHeight: height } = panel;
  const fold = height / 3;

  const mouth = bag.top + bag.height * 0.42;
  const below = window.innerHeight - mouth;
  const tiny = (bag.width * 0.6) / width;
  const middling = 0.62;
  const home = { x: left + width / 2, y: height / 2 };
  const start = { x: bag.left + bag.width / 2 - home.x, y: mouth + (fold * tiny) / 2 + 2 - home.y };
  const risen = mouth - (fold * tiny) / 2 - 3 - home.y;

  const top = (t) => -180 + 180 * glide(during(t, 680, 1160)) + 5 * Math.sin(Math.PI * during(t, 1040, 1300));
  const bottom = (t) => 180 - 180 * glide(during(t, 840, 1320)) - 5 * Math.sin(Math.PI * during(t, 1200, 1460));
  const reach = (angle) => Math.max(0, Math.cos((angle * Math.PI) / 180));
  const dim = (angle) => 0.5 * Math.sin((Math.min(180, Math.abs(angle)) * Math.PI) / 360);

  const move = (element, draw) => film(element, LETTER, draw);
  return [
    // Until the paper is clear of the bag, whatever is below the bag's mouth is cut off:
    // the window over it is moved up and the paper inside moved down just as far, which costs a phone nothing
    move(paper, (t) => ({ opacity: 1, transform: `translateY(${t < 400 ? -below : 0}px)` })),
    move(part("window"), (t) => ({ transform: `translateY(${t < 400 ? below : 0}px)` })),
    move(part("sheet"), (t) => {
      const x = start.x * (1 - glide(during(t, 340, 1060)));
      const y = mix(start.y, risen, settle(during(t, 0, 380))) - risen * glide(during(t, 300, 1020));
      const size = tiny + (middling - tiny) * glide(during(t, 320, 1060)) + (1 - middling) * glide(during(t, 1080, 1680));
      const tilt = -9 * Math.sin(Math.PI * glide(during(t, 260, 860)));
      return { transform: `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg) scale(${size})` };
    }),
    move(part("top"), (t) => ({ transform: `perspective(2400px) rotateX(${top(t)}deg)` })),
    move(part("bottom"), (t) => ({ transform: `perspective(2400px) rotateX(${bottom(t)}deg)` })),
    move(part("shadow"), (t) => {
      const up = reach(top(t));
      const down = reach(bottom(t));
      return { transform: `translateY(${((down - up) * fold) / 2}px) scaleY(${(1 + up + down) / 3})` };
    }),
    // Past halfway a flap shows its inside. Swapping the sides by hand works in every browser.
    move(part("top .paper-back"), (t) => ({ opacity: top(t) < -90 ? 1 : 0 })),
    move(part("bottom .paper-back"), (t) => ({ opacity: bottom(t) > 90 ? 1 : 0 })),
    move(part("top .paper-dim"), (t) => ({ opacity: dim(top(t)) })),
    move(part("bottom .paper-dim"), (t) => ({ opacity: dim(bottom(t)) })),
    ...[...paper.querySelectorAll(".paper-crease")].map((crease) => move(crease, (t) => ({ opacity: 1 - during(t, 1400, 1620) }))),
    // The printing makes way for what is in the bag
    ...[...paper.querySelectorAll(".paper-print")].map((print) => move(print, (t) => ({ opacity: 1 - glide(during(t, 1500, 1690)) }))),
    move(shade, (t) => ({ opacity: glide(during(t, 300, 1300)) })),
    // The bag page takes over once the paper is exactly its size, and its contents come up one after another
    move(panel, (t) => ({ opacity: during(t, 1640, 1690) })),
    ...[...panel.children].map((section, i) =>
      move(section, (t) => {
        const shown = settle(during(t, 1580 + i * 35, 1790 + i * 35));
        return { opacity: shown, transform: `translateY(${14 * (1 - shown)}px)` };
      })
    )
  ];
};

const slideMoves = ({ panel, shade }) => [
  film(panel, SLIDE, (t) => ({ transform: `translateX(${100 * (1 - settle(t / SLIDE))}%)` })),
  film(shade, SLIDE, (t) => ({ opacity: t / SLIDE }))
];

/** Runs the bag page's way in and out. Closing halfway through opening simply turns it round. */
export const bagPageMotion = (parts) => {
  let moves = null;
  let release = () => {};

  const stop = () => {
    moves?.forEach((move) => move.cancel());
    moves = null;
    release();
    parts.panel.style.pointerEvents = "";
  };

  const run = (isOpening, onDone) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stop();
      onDone?.();
      return;
    }
    if (!moves) {
      const bag = document.querySelector(".tab-bar .tab-icon.is-bag")?.getBoundingClientRect();
      moves = bag?.width ? letterMoves(parts, bag) : slideMoves(parts); // laptops have no bottom bar
      if (!isOpening) {
        moves.forEach((move) => {
          move.pause();
          move.currentTime = move.effect.getTiming().duration;
        });
      }
    }
    // Nothing on the page can be tapped before it can be seen
    parts.panel.style.pointerEvents = "none";
    moves.forEach((move) => {
      move.playbackRate = isOpening ? 1 : -CLOSING_SPEED;
      move.play();
    });
    const playing = moves;
    playing[0].ready.then(() => {
      release();
      if (moves === playing && playing[0].playState === "running") release = hush(parts.paper.parentElement);
    }).catch(() => {}); // stopped before it began
    moves[0].onfinish = () => {
      if (isOpening) stop();
      onDone?.();
    };
  };

  return {
    open: () => run(true),
    close: (onDone) => run(false, onDone),
    /** For people who would rather not wait. True if there was something to skip. */
    skip: () => {
      if (!moves) return false;
      moves.forEach((move) => move.finish());
      return true;
    },
    stop
  };
};
