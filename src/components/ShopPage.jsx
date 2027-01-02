import React, { useMemo, useState } from "react";
import { ArrowUpDown, ListFilter, Search, Sparkles, X } from "lucide-react";
import { FILTERS, collectionsOf, findSets, usefulFilters } from "../utils/shopFilters.js";
import { createWhatsAppUrl } from "../utils/whatsapp.js";
import { LoadFailed, LoadingCards } from "./LoadingCards.jsx";
import { ProductCard } from "./ProductCard.jsx";
import { ShopFilters } from "./ShopFilters.jsx";

const QUIZ_PLACE = 4; // the quiz card comes after this many sets

const SORTS = [
  ["recommended", "Recommended"],
  ["newest", "Newest first"],
  ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"]
];

// Sets the admin put on the homepage come first. Everything else stays as the shop has it: newest first.
const sortSets = (sets, sortBy, favourites) => {
  const place = ({ id }) => (favourites.includes(id) ? favourites.indexOf(id) : favourites.length);
  return [...sets].sort({
    recommended: (a, b) => place(a) - place(b),
    newest: (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price
  }[sortBy]);
};

const QuizCard = ({ onOpen }) => (
  <button type="button" className="quiz-tile" onClick={onOpen}>
    <Sparkles />
    <b>Can't decide?</b>
    <small>Find your set in 60 seconds</small>
    <span>Take the quiz</span>
  </button>
);

export const ShopPage = ({
  products,
  status, // "loading", "failed" or "ready"
  onRetry,
  onQuickView,
  onAddToCart,
  initialCollectionFilter = "All",
  favourites = [],
  wishlist = [],
  onToggleWishlist,
  onOpenQuiz,
  onOpenCustomOrder
}) => {
  const [collection, setCollection] = useState(initialCollectionFilter === "All" ? "" : initialCollectionFilter);
  const [picked, setPicked] = useState({}); // filter id -> the options she ticked
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recommended");
  const [isFiltering, setIsFiltering] = useState(false);

  const live = useMemo(() => products.filter((product) => product.isAvailable !== false), [products]);
  const view = { collection, query, picked };
  const sets = sortSets(findSets(live, view), sortBy, favourites);
  const filters = usefulFilters(live, view);

  const toggle = (filter, option) =>
    setPicked((prev) => {
      const now = prev[filter] || [];
      return { ...prev, [filter]: now.includes(option) ? now.filter((other) => other !== option) : [...now, option] };
    });
  const clearAll = () => {
    setCollection("");
    setPicked({});
    setQuery("");
  };

  const chips = FILTERS.flatMap(({ id, options }) => options.filter((option) => picked[id]?.includes(option.id)).map((option) => ({ filter: id, ...option })));
  const isNarrowed = Boolean(collection || query.trim() || chips.length);

  const cards = sets.map((product) => (
    <ProductCard
      key={product.id}
      product={product}
      onQuickView={onQuickView}
      onAddToCart={onAddToCart}
      isWishlisted={wishlist.includes(product.id)}
      onToggleWishlist={onToggleWishlist}
    />
  ));
  cards.splice(QUIZ_PLACE, 0, <QuizCard key="quiz" onOpen={onOpenQuiz} />);

  return (
    <div className="shop-list">
      <div className="container-custom">
        <div className="shop-top">
          <div>
            <h1>Shop press-on nails</h1>
            <p>{live.length > 1 && `${live.length} handmade designs. `}Every set comes with a free prep kit.</p>
          </div>
          {live.length > 0 && (
            <div className="shop-tools">
              <label className="shop-search">
                <Search />
                <input type="search" enterKeyHint="search" value={query} placeholder="Search" aria-label="Search sets" onChange={(e) => setQuery(e.target.value)} />
                {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X /></button>}
              </label>
              {filters.length > 0 && (
                <button type="button" aria-haspopup="dialog" onClick={() => setIsFiltering(true)}>
                  <ListFilter />Filters{chips.length > 0 && <i>{chips.length}</i>}
                </button>
              )}
              <label className="shop-sort">
                <ArrowUpDown />
                <select value={sortBy} aria-label="Sort by" onChange={(e) => setSortBy(e.target.value)}>
                  {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
            </div>
          )}
        </div>

        {live.length > 0 && (
          <div className="glam-tabs" role="group" aria-label="Collections">
            <button type="button" aria-pressed={!collection} onClick={() => setCollection("")}>All <i>{live.length}</i></button>
            {collectionsOf(live, collection).map(([name, count]) => (
              <button key={name} type="button" aria-pressed={collection === name} onClick={() => setCollection(name)}>{name} <i>{count}</i></button>
            ))}
          </div>
        )}

        <div className="shop-picked" aria-live="polite">
          {isNarrowed && sets.length > 0 && (
            <>
              <span>Showing {sets.length} of {live.length}</span>
              {chips.map(({ filter, id, label }) => (
                <button key={`${filter} ${id}`} type="button" aria-label={`Remove ${label}`} onClick={() => toggle(filter, id)}>{label}<X /></button>
              ))}
              <button type="button" className="clear" onClick={clearAll}>Clear all</button>
            </>
          )}
        </div>

        {sets.length > 0 ? (
          <div className="product-grid glow-cards">{cards}</div>
        ) : !live.length && status === "loading" ? (
          <>
            <div className="ghost-tools" aria-hidden="true"><i /><b /><b /><b /></div>
            <LoadingCards className="product-grid" />
          </>
        ) : !live.length && status === "failed" ? (
          <LoadFailed what="our nail sets" onRetry={onRetry} />
        ) : (
          <div className="shop-empty">
            {live.length ? (
              <>
                <h2>{collection && !live.some((product) => product.collection === collection) ? `No ${collection} sets right now` : "No sets match that"}</h2>
                <p>Try fewer filters, or ask us to make the set you have in mind.</p>
                <div>
                  <button type="button" className="glam-btn" onClick={clearAll}>See all sets</button>
                  <button type="button" className="glam-btn is-light" onClick={onOpenCustomOrder}>Ask for a custom set</button>
                </div>
              </>
            ) : (
              <>
                <h2>New nail sets are on the way</h2>
                <p>Our nail artists are making the next drop. Need a set right now? Message us and we'll help.</p>
                <div>
                  <a className="glam-btn" href={createWhatsAppUrl("Hi Games of Gloss! 💅🏻 I'd like to inquire about a custom press-on set.")} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {isFiltering && (
        <ShopFilters filters={filters} picked={picked} count={sets.length} onToggle={toggle} onClear={() => setPicked({})} onClose={() => setIsFiltering(false)} />
      )}
    </div>
  );
};
