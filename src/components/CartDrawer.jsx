import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X, Trash2, Plus, Minus, ShoppingBag, Sparkles } from "lucide-react";
import { CartCheckout } from "./OrderCheckout.jsx";
import { BRAND_CONFIG } from "../config/brandConfig.js";
import { Photo } from "./Photo.jsx";
import { bagPageMotion } from "../utils/bagPageMotion.js";

/** The letter that comes out of the handbag and unfolds into the bag page. Only seen while it moves. */
const Seal = () => <span className="paper-seal"><img src="/images/logo/round.webp" alt="" /></span>;

const Flourish = () => (
  <svg className="paper-flourish" viewBox="0 0 160 16" fill="none" stroke="#c8963e" strokeWidth="1.500" strokeLinecap="round">
    <path d="M4 8h50c7 0 8-5 4-5s-4 6 6 5M156 8h-50c-7 0-8-5-4-5s4 6-6 5" />
    <path d="M80 14c-5.500-3.800-8-6.200-8-9a4 4 0 0 1 8-1.500A4 4 0 0 1 88 5c0 2.800-2.500 5.200-8 9Z" fill="url(#tab-gold)" stroke="none" />
  </svg>
);

const BagPaper = ({ ref }) => (
  <div ref={ref} className="bag-paper" aria-hidden="true">
    <div className="paper-sheet w-full max-w-md">
      <div className="paper-shadow" />
      <div className="paper-middle">
        <div className="paper-print"><Seal /></div>
        <i className="paper-crease" />
      </div>
      <div className="paper-bottom">
        <div className="paper-front">
          <div className="paper-print"><p>Your little bag of gloss</p><Flourish /></div>
          <i className="paper-dim" />
        </div>
        <div className="paper-back"><span className="paper-script">with love</span></div>
      </div>
      <div className="paper-top">
        <div className="paper-front">
          <div className="paper-print"><span className="paper-script">Hello gorgeous</span><Flourish /></div>
          <i className="paper-dim" />
        </div>
        <div className="paper-back"><Seal /></div>
      </div>
    </div>
  </div>
);

const BagPage = ({
  isOpen,
  onGone,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onExploreShop
}) => {
  const panelRef = useRef(null);
  const shadeRef = useRef(null);
  const paperRef = useRef(null);
  const motionRef = useRef(null);
  useLayoutEffect(() => {
    motionRef.current ??= bagPageMotion({ panel: panelRef.current, shade: shadeRef.current, paper: paperRef.current });
    if (isOpen) motionRef.current.open();
    else motionRef.current.close(onGone);
  }, [isOpen, onGone]);
  useEffect(() => () => motionRef.current.stop(), []);

  const totalQuantity = cartItems.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);
  const canOrder = cartItems.filter((item) => !item.soldOut);
  const soldOutCount = cartItems.length - canOrder.length;
  const subtotal = canOrder.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const freeShippingThreshold = BRAND_CONFIG.freeShippingThreshold;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const amountNeeded = freeShippingThreshold - subtotal;


  return (
    <div
      className={`fixed inset-0 z-70 overflow-hidden flex justify-end ${isOpen ? "" : "pointer-events-none"}`}
      onClick={() => motionRef.current.skip() || onClose()}
    >
      <div ref={shadeRef} className="bag-shade" />
      <BagPaper ref={paperRef} />
      <div
        ref={panelRef}
        className="bag-page w-full max-w-md bg-[#FFF9F5] h-full shadow-2xl border-l border-pink-200 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-pink-200 flex items-center justify-between bg-white/80">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#64263C]" />
            <h3 className="font-serif font-bold text-lg text-[#64263C]">Your Shopping Bag</h3>
            <span className="px-2 py-0.5 rounded-full bg-pink-100 text-[#64263C] text-xs font-bold">
              {totalQuantity}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-pink-100 text-[#64263C] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="px-5 py-3 bg-pink-50 border-b border-pink-100 text-xs text-[#5A5255]">
          {amountNeeded > 0 ? (
            <p className="mb-1.5">
              Add <strong className="text-[#64263C]">₹{amountNeeded}</strong> more for <strong>FREE Pan-India Shipping</strong>! 📦
            </p>
          ) : (
            <p className="mb-1.5 text-emerald-800 font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>You've unlocked FREE Express Shipping! ✨</span>
            </p>
          )}
          <div className="w-full bg-pink-200/60 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#F3B6CB] via-[#D6B477] to-[#64263C] transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 divide-y divide-pink-100">
          {cartItems.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-pink-100 text-3xl flex items-center justify-center mx-auto mb-4">
                💅🏻
              </div>
              <h4 className="font-serif font-bold text-lg text-[#64263C] mb-1">Your bag is empty</h4>
              <p className="text-xs text-[#5A5255] max-w-xs mx-auto mb-6">
                Discover your signature press-on vibe and treat yourself to salon luxury at home.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onExploreShop?.();
                }}
                className="btn-primary text-xs py-2.5 px-6"
              >
                Explore Nail Sets ✨
              </button>
            </div>
          ) : (
            cartItems.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className={`bag-item py-4 flex gap-4 items-center ${item.soldOut ? "is-sold-out" : ""}`}>
                <Photo
                  src={item.image}
                  alt={item.name}
                  style={{ width: "80px", height: "80px", minWidth: "80px", minHeight: "80px" }}
                  className="rounded-xl object-cover border border-pink-200 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-serif font-bold text-sm text-[#64263C] truncate">
                      {item.name}
                    </h4>
                    <button
                      onClick={() => onRemoveItem(idx)}
                      className="text-gray-400 hover:text-red-600 p-1 transition-colors"
                      aria-label="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-[11px] text-[#5A5255] mb-2">
                    {item.type === "jewellery" || (!item.selectedShape && !item.shape)
                      ? `${item.category || "Jewellery"} • ${item.material || "Free Size"}`
                      : `${item.selectedShape || item.shape || "Almond"} • ${item.selectedLength || item.defaultLength || "Medium"} • Size: ${item.selectedSize || "M"}`}
                  </div>

                  {item.soldOut ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="sold-out-tag">{item.soldOut}</span>
                      <button type="button" className="bag-remove" onClick={() => onRemoveItem(idx)}>Remove</button>
                    </div>
                  ) : <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#64263C]">
                      ₹{(Number(item.price) || 0) * (Number(item.quantity) || 1)}
                    </span>

                    {/* Quantity controls */}
                    <div className="flex items-center border border-pink-200 rounded-lg bg-white overflow-hidden">
                      <button
                        onClick={() => onUpdateQuantity(idx, (item.quantity || 1) - 1)}
                        className="px-2 py-0.5 text-xs text-[#5A5255] hover:bg-pink-50"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 py-0.5 text-xs font-bold text-[#64263C]">
                        {item.quantity || 1}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(idx, (item.quantity || 1) + 1)}
                        className="px-2 py-0.5 text-xs text-[#5A5255] hover:bg-pink-50"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-pink-200 bg-white/90 space-y-3 max-h-[56%] overflow-y-auto shrink-0">
            {soldOutCount > 0 && (
              <p className="bag-notice" role="status">
                {canOrder.length ? `${soldOutCount} out-of-stock ${soldOutCount === 1 ? "item isn't" : "items aren't"} in your total or your order.` : "Everything in your bag is out of stock, so there's nothing to order right now."}
              </p>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A5255]">Subtotal</span>
              <span className="font-bold text-lg text-[#64263C]">₹{subtotal}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-[#5A5255]">
              <span>Prep Kits & Sizing Consultation</span>
              <span className="font-bold text-emerald-700">FREE</span>
            </div>

            {canOrder.length > 0 && <CartCheckout cartItems={canOrder} />}

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={onClearCart}
                className="text-[11px] text-[#5A5255] hover:text-red-600 underline"
              >
                Clear Bag
              </button>
              <span className="text-[11px] text-[#5A5255]">
                🔒 Fast Pan-India Delivery
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/** Stays on the page a moment after closing, so the bag page can slip back into the bag */
export const CartDrawer = (props) => {
  const [isShown, setIsShown] = useState(props.isOpen);
  const [hide] = useState(() => () => setIsShown(false));
  if (props.isOpen && !isShown) setIsShown(true);
  // The letter's handwriting, ready before the first tap
  useEffect(() => {
    document.fonts?.load('50px "Imperial Script"').catch(() => {});
  }, []);
  return isShown || props.isOpen ? <BagPage {...props} onGone={hide} /> : null;
};
