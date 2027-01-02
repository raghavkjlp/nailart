import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { LOOP, MINUTES, STEP_STARTS, tracks } from "../data/tenMinuteTimeline.js";

const STEPS = [
  ["Prep and buff", "Gently push back your cuticles with the wooden stick. Lightly buff each nail with the mini buffer, then wipe with the alcohol pad to remove natural oils."],
  ["Size and stick", "Choose the best size for each finger. Turn the press-on over and put a drop of glue on the back for 2–3 weeks of wear, or use the jelly tabs for 3–5 days of reusable glam."],
  ["Press and slay", "Start at your cuticle at a 45-degree angle, then press firmly for 20 seconds. Admire your salon-worthy manicure!"]
];
const CAPTIONS = ["Cuticles back, then buff", "Find your size", "Flip it, glue the back", "Press for 20 seconds"];
const FINGERS = [1, 2, 3, 4];
const SPARKLES = [1, 2, 3, 4, 5, 6, 7, 8];

const stepAt = (ms) => STEP_STARTS.findLastIndex((start) => ms >= start);
const minuteAt = (ms) => {
  const next = MINUTES.findIndex(([at]) => at > ms);
  if (next < 0) return 10;
  const [[fromMs, from], [toMs, to]] = [MINUTES[next - 1], MINUTES[next]];
  return from + ((ms - fromMs) / (toMs - fromMs)) * (to - from);
};

/** A real hand getting its press-ons in front of you: one looping film, made of photos moved by the browser */
export const TenMinuteNails = () => {
  const root = useRef(null);
  const clock = useRef(null);
  const ring = useRef(null);
  const film = useRef([]); // every animation, all running on the same clock
  const [step, setStep] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [isPaused, setIsPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const isPlaying = isInView && !isPaused;

  // Distances depend on how wide the picture is, so the film is laid out again when that changes
  useEffect(() => {
    const section = root.current; // kept, because a resize can still arrive just after the page is left
    const stage = section.querySelector(".ten-stage");
    let width = 0;
    const build = () => {
      if (stage.clientWidth === width) return;
      width = stage.clientWidth;
      const at = film.current[0]?.currentTime ?? (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? LOOP - 1500 : 0);
      const wasPlaying = film.current[0]?.playState === "running";
      film.current.forEach((animation) => animation.cancel());
      film.current = Object.entries(tracks(width / 100)).flatMap(([selector, frames]) =>
        [...section.querySelectorAll(selector)].map((el) => {
          const animation = el.animate(frames.map(([ms, style, easing = "ease-in-out"]) => ({ offset: ms / LOOP, easing, ...style })), { duration: LOOP, iterations: Infinity });
          if (!wasPlaying) animation.pause();
          animation.currentTime = at;
          return animation;
        })
      );
    };
    build();
    const resize = new ResizeObserver(build);
    resize.observe(stage);
    const view = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.35 });
    view.observe(stage);
    return () => {
      resize.disconnect();
      view.disconnect();
      film.current.forEach((animation) => animation.cancel());
      film.current = [];
    };
  }, []);

  const showTime = () => {
    const ms = (film.current[0]?.currentTime ?? 0) % LOOP;
    const time = minuteAt(ms);
    const minute = String(Math.floor(time));
    // Set here rather than animated, which would make the page redraw on every frame
    ring.current.style.strokeDashoffset = 100 - time * 10;
    if (clock.current.textContent !== minute) clock.current.textContent = minute;
    setStep(stepAt(ms));
  };

  useEffect(() => {
    film.current.forEach((animation) => (isPlaying ? animation.play() : animation.pause()));
    showTime();
    if (!isPlaying) return undefined;
    const timer = setInterval(showTime, 100);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const jumpTo = (index) => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Without motion, show how the step ends instead of playing it
    const ms = isStill ? [4300, 8700, LOOP - 1500][index] : STEP_STARTS[index];
    film.current.forEach((animation) => { animation.currentTime = ms; });
    if (!isStill) setIsPaused(false);
    showTime();
  };

  return (
    <section className="ten" ref={root} aria-labelledby="ten-title">
      <div className="container-custom">
        <h2 id="ten-title">Salon nails <span>in 10 minutes</span></h2>
        <div className="ten-stage">
          <div className="ten-hand" aria-hidden="true">
            <img src="/images/steps/hand-1360.webp" srcSet="/images/steps/hand-820.webp 820w, /images/steps/hand-1360.webp 1360w" sizes="(min-width: 1024px) 560px, (min-width: 640px) 560px, 100vw" alt="" loading="lazy" decoding="async" />
            {FINGERS.map((n) => <i key={n} className={`ten-pulse is-${n}`} />)}
            {FINGERS.map((n) => (
              <div key={n} className={`ten-nail is-${n}`}>
                <div className="ten-flip">
                  <div>
                    <img src={`/images/steps/nail-${n}.webp`} alt="" loading="lazy" decoding="async" />
                    <i className="ten-gleam" style={{ "--shape": `url(/images/steps/nail-${n}.webp)` }}><b /></i>
                  </div>
                  <div className="is-back">
                    <img src={`/images/steps/back-${n}.webp`} alt="" loading="lazy" decoding="async" />
                    <i className="ten-bead" />
                  </div>
                </div>
              </div>
            ))}
            {FINGERS.map((n) => <i key={n} className={`ten-drop is-${n}`} />)}
            <img className="ten-pusher" src="/images/steps/pusher.webp" alt="" loading="lazy" />
            <img className="ten-buffer" src="/images/steps/buffer.webp" alt="" loading="lazy" />
            <img className="ten-glue" src="/images/steps/glue.webp" alt="" loading="lazy" />
            {SPARKLES.map((n) => <i key={n} className={`ten-spark is-${n}`} />)}
          </div>
          <div className="ten-captions" aria-hidden="true">{CAPTIONS.map((text, i) => <span key={text} className={`is-${i + 1}`}>{text}</span>)}</div>
          <div className="ten-clock" aria-hidden="true">
            <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" /><circle ref={ring} className="ten-ring" cx="50" cy="50" r="46" pathLength="100" /></svg>
            <b ref={clock}>0</b><span>min</span>
          </div>
          <button type="button" className="ten-pause" aria-label={isPaused ? "Play the animation" : "Pause the animation"} onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? <Play /> : <Pause />}
          </button>
        </div>
        <ol>
          {STEPS.map(([title, text], i) => (
            <li key={title} className={i === step ? "is-on" : ""}>
              <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => jumpTo(i)}>
                <i><i className={`ten-fill is-${i + 1}`} /><b>{i + 1}</b></i><h3>{title}</h3>
              </button>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p className="ten-note">No drills and no thinning. Take them off gently, keep them safe and wear them up to 5 times.</p>
      </div>
    </section>
  );
};
