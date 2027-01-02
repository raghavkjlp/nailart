// Small helpers for animations whose every part is worked out from one clock
const clamp = (n) => Math.min(1, Math.max(0, n));
export const during = (t, from, to) => clamp((t - from) / (to - from));
export const glide = (n) => n * n * n * (n * (n * 6 - 15) + 10); // starts and ends at a standstill
export const settle = (n) => 1 - (1 - n) ** 3;
export const mix = (a, b, n) => a + (b - a) * n;

/** One animation made of many small steps, so any curve can run on the phone's graphics chip */
export const film = (element, duration, draw) => {
  const count = Math.round(duration / 20);
  const looks = Array.from({ length: count + 1 }, (_, i) => draw((duration * i) / count));
  const same = (i, j) => JSON.stringify(looks[i]) === JSON.stringify(looks[j]);
  // While a part stands still only its first and last step are needed, which is far less for a phone to prepare
  const needed = looks.map((look, i) => ({ ...look, offset: i / count })).filter((_, i) => !same(i, i - 1) || !same(i, i + 1));
  return element.animate(needed, { duration, fill: "both" });
};

/** Holds the page's endless little decorations still, so a big animation has the phone to itself. Returns how to let them go. */
export const hush = (root) => {
  const held = document.getAnimations().filter(({ effect, playState }) => playState === "running" && effect.getTiming().iterations === Infinity && !root.contains(effect.target));
  // Not pause(): after that, the style sheet could no longer stop them when they are off screen
  held.forEach((one) => { one.playbackRate = 0; });
  return () => held.forEach((one) => { one.playbackRate = 1; });
};
