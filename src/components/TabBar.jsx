import React, { useEffect, useRef, useState } from "react";
import { PageLink } from "./PageLink.jsx";
import { TabIcon, TabWheel } from "./TabIcons.jsx";
import { PAGES } from "../utils/pages.js";

const PLACES = ["home", "shop", "spin", "jewellery", "bag"];

/** The shop's main places, in thumb reach on phones and iPads. Laptops use the menu at the top. */
export const TabBar = ({ activeTab, bagCount, isBagOpen, onGo, onSpin, onOpenBag }) => {
  const at = PLACES.indexOf(activeTab);

  // Each picture has a small act of its own. A new number starts it again, even on a second tap.
  const [act, setAct] = useState({ id: "", takes: {} });
  const play = (id) => setAct(({ takes }) => ({ id, takes: { ...takes, [id]: (takes[id] || 0) + 1 } }));
  const takeOf = (id) => act.takes[id] || 0;
  const acting = (id) => (act.id === id ? "is-acting" : "");

  // The bag opens and closes once when something is put in it
  const [lastCount, setLastCount] = useState(bagCount);
  if (bagCount !== lastCount) {
    setLastCount(bagCount);
    if (bagCount > lastCount) play("bag");
  }

  // The bag and the wheel open a panel over this bar, so their act gets a moment before the panel comes
  const [isOpening, setIsOpening] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const after = (ms, open) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(open, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms);
  };
  const openBag = () => {
    setAct(({ takes }) => ({ id: "", takes }));
    setIsOpening(true);
    after(200, () => {
      setIsOpening(false);
      onOpenBag();
    });
  };
  const spin = () => {
    play("spin");
    after(480, onSpin);
  };

  const tab = (id, label) => (
    <PageLink to={PAGES[id].path} aria-current={activeTab === id ? "page" : undefined} onGo={() => { play(id); onGo(id); }}>
      <TabIcon key={takeOf(id)} name={id} className={acting(id)} />
      {label}
    </PageLink>
  );

  return (
    <nav className="tab-bar" aria-label="Shop">
      {/* The bar itself, with a pink dish the wheel rests in. The dish is solid, so bits of the page never show round the wheel */}
      <span className="tab-shape" aria-hidden="true">
        <span />
        <svg viewBox="0 0 120 64" preserveAspectRatio="none"><path className="tab-dish" d="M17 0H103V40H17Z" /><path d="M0 0H17.670A10 10 0 0 1 27.290 7.270A34 34 0 0 0 92.710 7.270A10 10 0 0 1 102.330 0H120V64H0Z" /></svg>
        <span />
      </span>
      <span className="tab-mark" hidden={at < 0} style={{ "--at": Math.max(at, 0) }} aria-hidden="true" />
      {tab("home", "Home")}
      {tab("shop", "Nails")}
      <button type="button" className="tab-spin" onClick={spin}>
        <TabWheel key={takeOf("spin")} className={acting("spin")} />
        Spin &amp; win
      </button>
      {tab("jewellery", "Jewellery")}
      <button type="button" onClick={openBag} aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}>
        <TabIcon key={`bag${takeOf("bag")}`} name="bag" className={isOpening || isBagOpen ? "is-open" : acting("bag")} />
        Bag
        {bagCount > 0 && <b key={bagCount}>{bagCount}</b>}
      </button>
    </nav>
  );
};
