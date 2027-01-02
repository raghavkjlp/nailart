import React from "react";
import { Heart, ShoppingBag, X } from "lucide-react";
import { Photo } from "./Photo.jsx";
import { PageLink } from "./PageLink.jsx";
import { LocketCharm } from "./LocketCharm.jsx";
import { LocketHeart, LocketInside, LocketWish } from "./Locket.jsx";
import { isReadyMade } from "../../server/utils/readyMade.js";
import { isSameWish } from "../utils/bag.js";
import { PAGES, itemPath } from "../utils/pages.js";

/** Everything she has loved. Things the shop removed stay here, marked out of stock. */
export const WishlistPage = ({ wishlist, picks, onSave, onOpen, onAddToCart, onRemove, onGo }) => {
  const addToBag = (wish) => onAddToCart(wish.type === "jewellery" ? { ...wish, quantity: 1 } : {
    ...wish, selectedShape: wish.shape, selectedLength: wish.defaultLength, selectedSize: wish.defaultSize || "M", quantity: 1
  });

  // Until she has a few, some favourites to start with
  const suggestions = wishlist.length < 4 ? picks.filter((item) => !wishlist.some((wish) => isSameWish(wish, item.id, "nails"))) : [];
  const save = (item) => {
    onSave(item);
    if (!wishlist.length) window.scrollTo({ top: 0, behavior: "smooth" }); // up to her first wish
  };

  return (
    <section className="wishlist-page">
      <div className="container-custom">
        <header className="wish-rise">
          <div>
            <h1>My wishlist</h1>
            <p>{wishlist.length ? `${wishlist.length} saved on this device` : "Nothing saved yet"}</p>
          </div>
          {wishlist.length > 0 && <LocketCharm />}
        </header>

        {wishlist.length === 0 && (
          <div className="wish-velvet wish-rise">
            {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className="wish-star" aria-hidden="true" />)}
            <div className="wish-pendant" aria-hidden="true">
              <i className="locket-chain" />
              <LocketInside><LocketWish /></LocketInside>
              <LocketInside><LocketHeart /></LocketInside>
            </div>
            <span className="paper-script">Make a wish</span>
            <p>Tap the heart on anything you love and it will wait for you here.</p>
            <div>
              <PageLink to={PAGES.shop.path} onGo={() => onGo("shop")} className="glam-btn is-gold">See nail sets</PageLink>
              <PageLink to={PAGES.jewellery.path} onGo={() => onGo("jewellery")} className="glam-btn is-clear">See jewellery</PageLink>
            </div>
          </div>
        )}

        <ul>
          {wishlist.map((wish) => {
            const name = wish.name || "Something you saved";
            const open = () => onOpen(wish);
            return (
              <li key={`${wish.type} ${wish.id}`} className={wish.soldOut ? "is-sold-out" : ""}>
                <div className="wish-photo" onClick={wish.soldOut ? undefined : open}>
                  {wish.image ? <Photo src={wish.image} alt="" loading="lazy" /> : <Heart aria-hidden="true" />}
                  {wish.soldOut && <span className="sold-out-tag">{wish.soldOut}</span>}
                  <button type="button" aria-label={`Remove ${name} from wishlist`} onClick={(e) => { e.stopPropagation(); onRemove(wish); }}><X /></button>
                </div>
                <div className="wish-words">
                  {!wish.soldOut && wish.type === "nails" && isReadyMade(wish) && <span className="ready-tag">Pre-made nail set</span>}
                  <h2>{wish.soldOut || !wish.name ? name : <PageLink to={itemPath(wish.type === "jewellery" ? "jewellery" : "shop", wish)} onGo={open}>{name}</PageLink>}</h2>
                  {wish.price > 0 && <p>₹{wish.price}</p>}
                  {wish.soldOut ? <small>You can't order this right now. We'll keep it here for you.</small> : wish.name && (
                    <>
                      <button type="button" className="glam-btn" onClick={() => addToBag(wish)}><ShoppingBag />Add to bag</button>
                      <button type="button" className="product-more" onClick={open}>View details</button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {suggestions.length > 0 && (
          <>
            <h2 className="wish-start wish-rise">{wishlist.length ? "You might love these too" : "Love one of these? Tap its heart"}</h2>
            <ul className="wish-suggestions">
              {suggestions.map((item) => (
                <li key={item.id}>
                  <div className="wish-photo" onClick={() => onOpen({ ...item, type: "nails" })}>
                    <Photo src={item.image} alt="" />
                    <button type="button" className="love" aria-label={`Save ${item.name} to wishlist`} onClick={(e) => { e.stopPropagation(); save(item); }}><Heart /></button>
                  </div>
                  <div className="wish-words">
                    <h2><PageLink to={itemPath("shop", item)} onGo={() => onOpen({ ...item, type: "nails" })}>{item.name}</PageLink></h2>
                    <p>₹{item.price}</p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
};
