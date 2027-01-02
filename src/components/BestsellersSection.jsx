import React, { useEffect, useRef, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { homeFavourites, homeText } from "../data/homeContent.js";
import { LoadFailed, LoadingCards } from "./LoadingCards.jsx";
import { ProductCard } from "./ProductCard.jsx";
import { PageLink } from "./PageLink.jsx";
import { EditSpot } from "./EditSpot.jsx";
import { PAGES } from "../utils/pages.js";

const TABS = [
  { id: "all", label: "All favourites 💖" },
  { id: "cateye", label: "Cat Eye 🔮", word: "cat eye" },
  { id: "coquette", label: "Coquette 🎀", word: "coquette" },
  { id: "clean", label: "Clean Girl 🤍", word: "clean girl" },
  { id: "chrome", label: "Chrome & Glazed ✨", word: "chrome" },
  { id: "baddie", label: "Baddie Energy 🖤", word: "baddie" }
];
const inTab = (product, { id, word }) =>
  product.collection?.toLowerCase().includes(word) || (id === "cateye" && product.aestheticTags?.some((tag) => tag.toLowerCase().includes(word)));

const badgeFor = (product, isTop) => (isTop ? "★ Our no. 1 pick" : product.badge === "Bestseller" ? "We love it" : product.badge);

export const BestsellersSection = ({
  products,
  status, // "loading", "failed" or "ready"
  onRetry,
  siteSettings,
  onQuickView,
  onAddToCart,
  wishlist = [],
  onToggleWishlist,
  onExploreShop,
  onEdit
}) => {
  const [activeTab, setActiveTab] = useState("all");
  const rowRef = useRef(null);

  const activeProducts = (products || []).filter((p) => p.isAvailable !== false);
  const shownTabs = TABS.filter((tab) => tab.id === "all" || activeProducts.some((p) => inTab(p, tab))); // no tabs that lead to nothing
  const tab = shownTabs.find(({ id }) => id === activeTab) || shownTabs[0];
  const isAll = tab.id === "all";
  const sets = isAll ? homeFavourites(activeProducts, siteSettings) : activeProducts.filter((p) => inTab(p, tab)).slice(0, 6);
  const isShowcase = isAll && sets.length >= 4; // laptops: one big card, the rest beside it
  const text = homeText(siteSettings);
  const shownIds = sets.map(({ id }) => id).join();

  // A shine crosses each card's nails once, the first time it comes into view
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.dataset.lit = "";
        observer.unobserve(target);
      }
    }, { threshold: 0.45 });
    rowRef.current?.querySelectorAll(".product-card").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [shownIds]);

  if (activeProducts.length === 0 && status !== "ready") {
    return (
      <section className="glam-section bestsellers">
        <div className="container-custom">
          <div className="glam-head">
            <h2>{text.favTitle}</h2>
            <p>{text.favIntro}</p>
          </div>
          {status === "failed" ? <LoadFailed what="our favourites" onRetry={onRetry} /> : <LoadingCards className="product-row" count={4} />}
        </div>
      </section>
    );
  }

  // If no products at all in store
  if (activeProducts.length === 0) {
    return (
      <section className="py-12 bg-gradient-to-b from-[#FFF9F5] via-[#F8DCE5]/20 to-[#FFF9F5] border-t border-pink-100">
        <div className="container-custom text-center">
          <div className="p-8 rounded-3xl bg-white border border-pink-200 shadow-sm max-w-lg mx-auto">
            <span className="text-2xl mb-2 block">💅🏻</span>
            <h3 className="font-serif font-bold text-xl text-[#64263C] mb-2">
              Signature Sets Dropping Soon
            </h3>
            <p className="text-xs text-[#5A5255] mb-4">
              Explore our complete bespoke press-on catalog or order a custom sizing set tailored to your exact nail beds!
            </p>
            <button
              onClick={onExploreShop}
              className="px-5 py-2.5 rounded-full bg-[#64263C] text-white text-xs font-bold hover:bg-[#4E1C2E] inline-flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D6B477]" />
              <span>Explore Boutique 💅🏻</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`glam-section bestsellers ${isShowcase ? "is-showcase" : ""}`}>
      <div className="container-custom">
        <div className={`glam-head ${onEdit ? "relative" : ""}`} data-edit={onEdit ? "favourites" : undefined}>
          <h2>{text.favTitle}</h2>
          <p>{text.favIntro}</p>
          <EditSpot id="favourites" name="Favourite sets" label="Choose sets" kind="is-text" onEdit={onEdit} />
        </div>

        {shownTabs.length > 2 && (
          <div className="glam-tabs scrollbar-none">
            {shownTabs.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={tab.id === id} onClick={() => setActiveTab(id)}>
                {label}
              </button>
            ))}
          </div>
        )}

        <div ref={rowRef} className={`product-row glow-cards ${sets.length === 1 ? "is-single" : ""}`}>
          {sets.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              badge={badgeFor(product, isAll && i === 0)}
              isTopPick={isAll && i === 0}
              onQuickView={onQuickView}
              onAddToCart={onAddToCart}
              isWishlisted={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
          {isShowcase && (
            <PageLink to={PAGES.shop.path} className="see-all" style={{ gridColumn: `span ${7 - sets.length}` }} onGo={onExploreShop}>
              See all<br />nail sets<small>{activeProducts.length} designs</small><ArrowRight />
            </PageLink>
          )}
        </div>

        <PageLink to={PAGES.shop.path} className="glam-btn is-light is-center" onGo={onExploreShop}>
          See all nail sets ({activeProducts.length})<ArrowRight />
        </PageLink>
      </div>
    </section>
  );
};
