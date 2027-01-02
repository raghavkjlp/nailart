import React, { useEffect, useRef } from "react";
import { FEATURED_COLLECTIONS } from "../data/products.js";
import { EditSpot } from "./EditSpot.jsx";
import { Photo } from "./Photo.jsx";

// --p tells each nail how far it is from the middle (-1 = one nail to the left). glam.css turns that into the fan and the moving light.
const SETTLED = 90; // ms without scrolling
const LONGEST_WAIT = 600;

const useNailFan = () => {
  const rowRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current;
    const cards = [...row.children];
    let frame = 0;

    const fan = () => {
      frame = 0;
      const middle = row.scrollLeft + row.clientWidth / 2;
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      cards.forEach((card) => {
        const p = (card.offsetLeft + card.offsetWidth / 2 - middle) / step;
        card.style.setProperty("--p", Math.max(-3, Math.min(3, p)).toFixed(3));
      });
    };
    const queueFan = () => { frame ||= requestAnimationFrame(fan); };

    // Each nail gets its coat of polish the first time it comes into view. On laptops the whole photo slides in, which
    // makes scrolling stutter, so it starts when the page settles. Scroll straight past and the nails are simply polished.
    // On phones and iPads the photo is always there and only a light gloss passes over it, so there is nothing to wait for.
    const isLaptop = window.matchMedia("(min-width: 1024px)");
    let lastScroll = 0;
    let timer = 0;
    let waiting = [];
    let isGone = false;
    const noteScroll = () => { lastScroll = performance.now(); };
    const paint = (since) => {
      const now = performance.now();
      const isMoving = isLaptop.matches && now - lastScroll < SETTLED;
      if (isMoving && now - since < LONGEST_WAIT) {
        timer = setTimeout(paint, 60, since);
        return;
      }
      timer = 0;
      waiting.forEach((card, i) => {
        card.style.setProperty("--wait", `${i * 80}ms`);
        card.classList.add("is-painted", ...(isMoving ? ["is-quick"] : []));
      });
      waiting = [];
    };
    const painter = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!seen.length) return;
      seen.forEach((card) => {
        painter.unobserve(card);
        // Painting before the photo has arrived would leave an empty nail
        const photo = card.querySelector("img");
        photo.loading = "eager";
        photo.decode().catch(() => {}).then(() => {
          if (isGone) return;
          waiting.push(card);
          timer ||= setTimeout(paint, 0, performance.now());
        });
      });
    }, { threshold: isLaptop.matches ? 0.15 : 0.3 });

    // Nails off to the side count as hidden, so iPhones only fetched their photos mid-swipe. Fetch all seven as the row gets near.
    const loader = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      row.querySelectorAll("img").forEach((photo) => { photo.loading = "eager"; });
    }, { rootMargin: "1000px 0px" });
    loader.observe(row);
    window.addEventListener("scroll", noteScroll, { passive: true });

    // Start on the second nail, so there is one to swipe to on both sides.
    // On slow phones the styles can arrive after this runs, so it waits until the nails really are in a row.
    let hasStarted = false;
    const start = () => {
      if (!hasStarted && getComputedStyle(row).display === "flex") {
        hasStarted = true;
        row.scrollLeft = cards[1].offsetLeft + cards[1].offsetWidth / 2 - row.clientWidth / 2;
      }
      queueFan();
    };
    start();
    fan();
    cards.forEach((card) => painter.observe(card));
    row.addEventListener("scroll", queueFan, { passive: true });
    const resizer = new ResizeObserver(start);
    resizer.observe(row);
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("scroll", noteScroll);
      painter.disconnect();
      loader.disconnect();
      resizer.disconnect();
      row.removeEventListener("scroll", queueFan);
    };
  }, []);

  return rowRef;
};

export const FeaturedCollections = ({ onSelectCollection, onOpenCustomOrder, collectionCovers = {}, onEdit }) => {
  const rowRef = useNailFan();

  return (
    <section className="glam-section collections">
      <div className="container-custom glam-head">
        <h2>Pick your vibe</h2>
        <p>Seven moods, all made by hand.</p>
      </div>

      <div className="nail-row" ref={rowRef}>
        {FEATURED_COLLECTIONS.map((item) => (
          <div
            key={item.id}
            className="nail-card"
            onClick={() => (item.id === "custom" ? onOpenCustomOrder?.() : onSelectCollection?.(item.filterTag))}
          >
            <div data-edit={item.id} className="nail-photo">
              <Photo src={collectionCovers?.[item.id] || item.image} alt="" loading="lazy" />
              <EditSpot id={item.id} name={item.title} label="Change" kind="is-nail" onEdit={onEdit} />
            </div>
            <button type="button">{item.title}</button>
            <small>{item.tagline}</small>
          </div>
        ))}
      </div>
    </section>
  );
};
