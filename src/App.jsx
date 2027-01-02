import React, { useState, useEffect, useMemo, useRef } from "react";
import { Navbar } from "./components/Navbar.jsx";
import { HomePage } from "./components/HomePage.jsx";
import { Footer } from "./components/Footer.jsx";
import { ShopPage } from "./components/ShopPage.jsx";
import { AboutSection } from "./components/AboutSection.jsx";
import { ContactSection } from "./components/ContactSection.jsx";
import { NailVibeQuiz } from "./components/NailVibeQuiz.jsx";
import { ProductDetailModal } from "./components/ProductDetailModal.jsx";
import { SizingGuideModal } from "./components/SizingGuideModal.jsx";
import { CustomOrderModal } from "./components/CustomOrderModal.jsx";
import { CartDrawer } from "./components/CartDrawer.jsx";
import { AdminPortal } from "./components/AdminPortal.jsx";
import { SpinWheelModal } from "./components/SpinWheelModal.jsx";
import { SpinLauncherBadge } from "./components/SpinLauncherBadge.jsx";
import { JewelleryPage } from "./components/JewelleryPage.jsx";
import { JewelleryDetailModal } from "./components/JewelleryDetailModal.jsx";
import { bagPicks, homeFavourites } from "./data/homeContent.js";
import { getStoredProducts, subscribeProducts, syncProductsWithDb } from "./data/productStore.js";
import { sameOr } from "./utils/sameOr.js";
import { fetchJewelleryFromDb, fetchSiteSettings } from "./services/api.js";
import { PAGES, itemPath, itemTitle } from "./utils/pages.js";
import { Rehearsal } from "./components/Rehearsal.jsx";
import { usePlace } from "./utils/usePlace.js";
import { findBySlug, withSlugs } from "../server/utils/slugs.js";
import { fetchCatalog, freshBag, freshWishlist, isSameWish, readWishlist, toWish } from "./utils/bag.js";
import { WishlistPage } from "./components/WishlistPage.jsx";
import { WishLocket } from "./components/WishLocket.jsx";
import { LocketShades } from "./components/Locket.jsx";
import { UpdateNotice } from "./components/UpdateNotice.jsx";
import { TabBar } from "./components/TabBar.jsx";
import { TabShades } from "./components/TabIcons.jsx";
import { sparkle } from "./utils/sparkles.js";
import { BackToTop } from "./components/BackToTop.jsx";
import { Sparkles, X, CheckCircle, Heart } from "lucide-react";

// The product a link leads to, sent along with the page by api/page.js
const linkedItem = JSON.parse(document.getElementById("opened-item")?.textContent || "null");

const WHEEL_WAIT_MS = 4000; // a sleeping server can take a minute

const shouldOfferSpin = () => {
  if (window.location.hash === "#admin") return false;
  try {
    return localStorage.getItem("gog_user_spun") !== "true" && !sessionStorage.getItem("gog_spin_completed");
  } catch {
    return true; // storage can be unavailable in private browsing
  }
};

export function App() {
  // Navigation: activeTab is 'home' | 'shop' | 'jewellery' | 'about' | 'contact' | 'admin'.
  // page and slug say which product is open, over activeTab.
  const { tab: activeTab, page, slug, go, goBack, closeItem } = usePlace();
  const handleTabChange = (tab) => go(PAGES[tab].path);

  // Dynamic Product Catalog State
  const [storedProducts, setProducts] = useState(() => getStoredProducts());
  const products = useMemo(() => withSlugs(storedProducts), [storedProducts]);
  const [jewellery, setJewellery] = useState([]); // only loaded for a link to a piece, or for an empty bag that suggests one
  const [shopStatus, setShopStatus] = useState("loading"); // "loading", "failed" or "ready"
  const [isJewelleryLoaded, setIsJewelleryLoaded] = useState(false);
  const isLoaded = { shop: shopStatus === "ready", jewellery: isJewelleryLoaded };
  const loadShop = () =>
    syncProductsWithDb()
      .then((list) => {
        setProducts((shown) => sameOr(shown, list));
        setShopStatus("ready");
      })
      .catch((err) => {
        console.warn("Could not load the nail sets:", err.message);
        setShopStatus("failed");
      });
  const retryShop = () => {
    setShopStatus("loading");
    loadShop();
  };

  // Homepage Site Settings (Featured Set + Collection Covers)
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("gog_site_settings");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Modals & Drawers
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [sizingModalOpen, setSizingModalOpen] = useState(false);
  const [customOrderModalOpen, setCustomOrderModalOpen] = useState(false);
  const [picked, setPicked] = useState(null); // { page, slug, item, isAdmin }: the last product tapped
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  // Spin wheel: false, "offered" (it opens by itself, once a visit) or "asked" (they tapped the wheel button)
  const [spinWheel, setSpinWheel] = useState(() => (shouldOfferSpin() ? "offered" : false));

  const [isWheelKnown, setIsWheelKnown] = useState(Boolean(siteSettings?.wheel)); // so it opens with today's prizes on it

  useEffect(() => {
    if (shouldOfferSpin()) setSpinWheel((shown) => shown || "offered");
  }, [activeTab]);

  // Shop filter preselection (e.g. when clicking featured collection)
  const [shopCategoryFilter, setShopCategoryFilter] = useState("All");

  // Cart State (Persisted in localStorage)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("gog_cart");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Wishlist State (Persisted in localStorage)
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("gog_wishlist");
      return readWishlist(saved ? JSON.parse(saved) : [], storedProducts);
    } catch {
      return [];
    }
  });
  const wishedIds = (type) => wishlist.filter((wish) => !wish.type || wish.type === type).map((wish) => wish.id);

  // Toast feedback
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Scroll to Top visibility

  const cartRef = useRef(cart);
  const wishlistRef = useRef(wishlist);
  useEffect(() => {
    cartRef.current = cart;
    try {
      localStorage.setItem("gog_cart", JSON.stringify(cart));
    } catch (err) {
      console.error("Cart save error:", err);
    }
    // Someone who is buying isn't offered the wheel again this visit
    if (!cart.length) return;
    setSpinWheel((shown) => (shown === "offered" ? false : shown));
    try {
      sessionStorage.setItem("gog_spin_completed", "true");
    } catch {
      // Storage can be unavailable in private browsing
    }
  }, [cart]);

  useEffect(() => {
    wishlistRef.current = wishlist;
    try {
      localStorage.setItem("gog_wishlist", JSON.stringify(wishlist));
    } catch (err) {
      console.error("Wishlist save error:", err);
    }
  }, [wishlist]);

  // Sync with MongoDB Atlas on initial website load
  useEffect(() => {
    loadShop();

    fetchSiteSettings()
      .then((settings) => {
        if (settings) {
          setSiteSettings((shown) => sameOr(shown, settings));
          try {
            localStorage.setItem("gog_site_settings", JSON.stringify(settings));
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch((err) => {
        console.warn("Site settings sync notice:", err.message);
      })
      .finally(() => setIsWheelKnown(true));
    const timer = setTimeout(() => setIsWheelKnown(true), WHEEL_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  const handleUpdateSiteSettings = (nextSettings) => {
    setSiteSettings(nextSettings);
    try {
      localStorage.setItem("gog_site_settings", JSON.stringify(nextSettings));
    } catch {
      // Ignore storage errors
    }
  };

  // Subscribe to dynamic product store updates
  useEffect(() => {
    const unsubscribe = subscribeProducts((updatedProducts) => {
      setProducts((shown) => sameOr(shown, updatedProducts));
    });
    return unsubscribe;
  }, []);

  // Whatever was open belongs to the page it was opened on
  useEffect(() => {
    setCartDrawerOpen(false);
    setQuizModalOpen(false);
    setSizingModalOpen(false);
    setCustomOrderModalOpen(false);
  }, [activeTab]);

  const showToast = (message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // The open product. Admins look at products without leaving the admin, so theirs has no address.
  const isAdmin = activeTab === "admin"; // the admin fills the page without the shop around it
  const isPicked = picked?.isAdmin === isAdmin && (isAdmin || (picked.page === page && picked.slug === slug));
  const findItem = () => {
    if (isPicked) return picked.item;
    if (!slug) return null;
    const list = page === "shop" ? products.filter((item) => item.isAvailable !== false) : jewellery;
    return findBySlug(list, slug) || (!isLoaded[page] && linkedItem?.slug === slug ? linkedItem : null);
  };
  const openItem = findItem();
  const openPage = isAdmin ? picked?.page : page;

  const showItem = (itemPage) => (item) => {
    const path = itemPath(itemPage, item);
    setPicked({ page: itemPage, slug: path.split("/").pop(), item, isAdmin });
    if (!isAdmin) go(path, { under: activeTab });
  };
  const showProduct = showItem("shop");
  const showJewellery = showItem("jewellery");
  const handleCloseItem = () => (isAdmin ? setPicked(null) : closeItem());

  const picks = bagPicks(products, jewellery, siteSettings, isJewelleryLoaded);
  const bagNeedsJewellery = cartDrawerOpen && (siteSettings?.bagPicks || []).some((id) => !picks.some((item) => item.id === id));
  const needsJewellery = !isLoaded.jewellery && (bagNeedsJewellery || (page === "jewellery" && Boolean(slug) && !isPicked));
  useEffect(() => {
    if (!needsJewellery) return;
    fetchJewelleryFromDb()
      .then((list) => {
        setJewellery(list);
        setIsJewelleryLoaded(true);
      })
      .catch((err) => console.warn("Could not load the jewellery:", err.message));
  }, [needsJewellery]);

  const isMissing = Boolean(slug) && !openItem && isLoaded[page];
  useEffect(() => {
    if (!isMissing) return;
    showToast("We couldn't find that one, but here's everything else");
    closeItem();
  }, [isMissing, closeItem]);

  useEffect(() => {
    if (isAdmin) document.title = "Admin | Games of Gloss";
    else document.title = openItem ? itemTitle(page, openItem) : PAGES[activeTab].title;
  }, [isAdmin, openItem, page, activeTab]);

  // The bag and wishlist remember things as they were when added, so check them on arrival and each time they open
  const isWishlistOpen = activeTab === "wishlist";
  useEffect(() => {
    if (!cartRef.current.length && !wishlistRef.current.length) return;
    fetchCatalog()
      .then((catalog) => {
        const old = cartRef.current;
        const bag = freshBag(old, catalog);
        setCart((prev) => freshBag(prev, catalog));
        setWishlist((prev) => freshWishlist(prev, catalog));
        if (bag.some((item, i) => item.soldOut && !old[i].soldOut)) showToast("Something in your bag is out of stock");
        else if (bag.some((item, i) => item.price !== old[i].price)) showToast("Prices in your bag were updated");
      })
      .catch((err) => console.warn("Could not check the bag and wishlist:", err.message));
  }, [cartDrawerOpen, isWishlistOpen]);

  const [locket, setLocket] = useState(null); // "opening" or "closing" while the wishlist is on its way in or out
  const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openTab = (tab) => {
    if (tab === "wishlist" && !isWishlistOpen && !isCalm()) setLocket("opening");
    else handleTabChange(tab);
  };
  // The heart at the top opens the wishlist, and tapping it again goes back to where she was
  const toggleWishlist = () => {
    if (!isWishlistOpen) openTab("wishlist");
    else if (isCalm()) goBack();
    else setLocket("closing");
  };

  const leaveBagFor = (tab) => {
    setCartDrawerOpen(false);
    handleTabChange(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cart Handlers
  const handleAddToCart = (productWithCustomizations, openBag = false) => {
    if (!productWithCustomizations) return;

    const itemId =
      productWithCustomizations.id ||
      productWithCustomizations.customId ||
      productWithCustomizations._id;
    const addedQty = Math.max(1, Number(productWithCustomizations.quantity) || 1);
    const isJewellery = productWithCustomizations.type === "jewellery";
    const normalizedItem = {
      ...productWithCustomizations,
      id: itemId,
      price: Number(productWithCustomizations.price) || 0,
      type: isJewellery ? "jewellery" : "nails",
      quantity: addedQty
    };

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => {
        const prevId = item.id || item.customId || item._id;
        if (prevId !== itemId) return false;
        if (isJewellery || item.type === "jewellery") {
          return (item.type === "jewellery") === isJewellery;
        }
        return (
          item.selectedShape === normalizedItem.selectedShape &&
          item.selectedLength === normalizedItem.selectedLength &&
          item.selectedSize === normalizedItem.selectedSize
        );
      });

      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: (Number(item.quantity) || 1) + addedQty }
            : item
        );
      }
      return [...prev, normalizedItem];
    });

    if (openBag === true) setCartDrawerOpen(true);
    sparkle();
    showToast(`Added ${normalizedItem.name} to your Shopping Bag! 🛍️`);
  };

  const handleUpdateCartQuantity = (index, newQty) => {
    if (newQty <= 0) {
      handleRemoveCartItem(index);
    } else {
      setCart((prev) =>
        prev.map((item, idx) =>
          idx === index ? { ...item, quantity: newQty } : item
        )
      );
    }
  };

  const handleRemoveCartItem = (index) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
    showToast("Item removed from your bag");
  };

  const handleClearCart = () => {
    setCart([]);
    showToast("Shopping bag cleared");
  };

  // Wishlist Handler
  const handleToggleWishlist = (product, type = "nails") => {
    const { id } = toWish(product, type);
    if (wishlist.some((wish) => isSameWish(wish, id, type))) {
      showToast("Removed from your wishlist");
      setWishlist((prev) => prev.filter((wish) => !isSameWish(wish, id, type)));
    } else {
      sparkle();
      showToast("Saved! Tap the heart at the top to see your wishlist");
      setWishlist((prev) => [toWish(product, type), ...prev]);
    }
  };
  const goToTop = (tab) => {
    handleTabChange(tab);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Collection Select -> Opens Shop pre-filtered
  const handleSelectCollection = (collectionTag) => {
    setShopCategoryFilter(collectionTag);
    handleTabChange("shop");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // The wheel never opens by itself over something the customer is doing
  const isBusy = Boolean(slug) || cart.length > 0 || cartDrawerOpen || quizModalOpen || Boolean(locket) || sizingModalOpen || customOrderModalOpen;
  const isSpinOpen = !isAdmin && (spinWheel === "asked" || (spinWheel === "offered" && !isBusy && isWheelKnown));

  const totalCartCount = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);

  return (
    <div className={`${isAdmin ? "" : "shop-page "}min-h-screen flex flex-col bg-[#FFF9F5] text-[#242124] selection:bg-[#F3B6CB] selection:text-[#64263C]`}>
      {/* Toast Notification */}
      {toast && (
        <div
          className="above-tabs fixed bottom-6 left-1/2 -translate-x-1/2 z-70 bg-[#64263C] text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 text-xs font-semibold animate-fade-in border border-pink-300"
          style={{ zIndex: 9999 }}
        >
          <Sparkles className="w-4 h-4 text-[#D6B477]" />
          <span>{toast}</span>
        </div>
      )}

      {!cartDrawerOpen && <UpdateNotice isAdmin={isAdmin} />}

      {/* Navigation */}
      {!isAdmin && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={openTab}
          cartCount={totalCartCount}
          wishlistCount={wishlist.length}
          onToggleWishlist={toggleWishlist}
          onOpenCart={() => setCartDrawerOpen(true)}
          onOpenQuiz={() => setQuizModalOpen(true)}
          onOpenSizing={() => setSizingModalOpen(true)}
        />
      )}

      {/* Main Page Routing */}
      <main className="flex-1">
        {activeTab === "home" && (
          <HomePage
            siteSettings={siteSettings}
            products={products}
            shopStatus={shopStatus}
            onRetryShop={retryShop}
            wishlist={wishedIds("nails")}
            onOpenQuiz={() => setQuizModalOpen(true)}
            onOpenCustomOrder={() => setCustomOrderModalOpen(true)}
            onExploreShop={() => {
              handleTabChange("shop");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSelectCollection={handleSelectCollection}
            onQuickView={showProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {activeTab === "shop" && (
          <ShopPage
            products={products}
            status={shopStatus}
            onRetry={retryShop}
            initialCollectionFilter={shopCategoryFilter}
            favourites={siteSettings?.favourites}
            onOpenCustomOrder={() => setCustomOrderModalOpen(true)}
            onQuickView={showProduct}
            onAddToCart={handleAddToCart}
            wishlist={wishedIds("nails")}
            onToggleWishlist={handleToggleWishlist}
            onOpenQuiz={() => setQuizModalOpen(true)}
          />
        )}

        {activeTab === "jewellery" && (
          <JewelleryPage
            onQuickView={showJewellery}
            onAddToCart={handleAddToCart}
            wishlist={wishedIds("jewellery")}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {activeTab === "wishlist" && (
          <WishlistPage
            wishlist={wishlist}
            picks={homeFavourites(products.filter((item) => item.isAvailable !== false), siteSettings).slice(0, 4)}
            onSave={(item) => handleToggleWishlist(item)}
            onOpen={(wish) => (wish.type === "jewellery" ? showJewellery : showProduct)(wish)}
            onAddToCart={handleAddToCart}
            onRemove={(wish) => {
              setWishlist((prev) => prev.filter((other) => other !== wish));
              showToast("Removed from your wishlist");
            }}
            onGo={goToTop}
          />
        )}

        {activeTab === "about" && (
          <AboutSection
            siteSettings={siteSettings}
            setActiveTab={handleTabChange}
            onOpenQuiz={() => setQuizModalOpen(true)}
            onOpenCustomOrder={() => setCustomOrderModalOpen(true)}
          />
        )}

        {activeTab === "contact" && <ContactSection />}

        {activeTab === "admin" && (
          <AdminPortal
            siteSettings={siteSettings}
            onUpdateSiteSettings={handleUpdateSiteSettings}
            onViewProduct={showProduct}
            onViewJewelleryItem={showJewellery}
            onOpenShop={() => {
              handleTabChange("shop");
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            onOpenHome={() => {
              handleTabChange("home");
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            onOpenAbout={() => handleTabChange("about")}
            onOpenJewellery={() => {
              handleTabChange("jewellery");
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
          />
        )}
      </main>

      {/* Footer */}
      {!isAdmin && (
        <Footer
          setActiveTab={handleTabChange}
          onOpenQuiz={() => setQuizModalOpen(true)}
          onOpenSizing={() => setSizingModalOpen(true)}
          onOpenCustomOrder={() => setCustomOrderModalOpen(true)}
        />
      )}

      {/* Scroll to Top Floating Button */}
      {!isAdmin && <BackToTop />}

      {/* =========================================================================
          MODALS & DRAWERS
          ========================================================================= */}

      {/* 1. Signature "Find My Nail Vibe" Interactive Quiz Modal */}
      {quizModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content modal-content-lg">
            {/* Modal Close Button */}
            <button
              onClick={() => setQuizModalOpen(false)}
              className="modal-close-btn"
              aria-label="Close Quiz"
            >
              <X className="w-5 h-5" />
            </button>

            <NailVibeQuiz
              products={products}
              siteSettings={siteSettings}
              onAddToCart={handleAddToCart}
              onSelectProduct={showProduct}
              onSelectJewellery={showJewellery}
              onOpenCustomOrder={() => {
                setQuizModalOpen(false);
                setCustomOrderModalOpen(true);
              }}
              onExploreShop={() => {
                setQuizModalOpen(false);
                handleTabChange("shop");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </div>
      )}

      {/* 2. Product Detail / Quick View Modal */}
      {openItem && openPage === "shop" && (
        <ProductDetailModal
          key={slug}
          product={openItem}
          onClose={handleCloseItem}
          onAddToCart={handleAddToCart}
          onOpenCart={() => {
            handleCloseItem();
            setCartDrawerOpen(true);
          }}
          onOpenSizing={() => setSizingModalOpen(true)} // opens on top, so closing it brings her back to the set
          onOpenCustomOrder={() => {
            handleCloseItem();
            setCustomOrderModalOpen(true);
          }}
        />
      )}

      {/* 3. Sizing Guide Modal */}
      {sizingModalOpen && (
        <SizingGuideModal onClose={() => setSizingModalOpen(false)} />
      )}

      {/* 4. Custom Atelier Order Modal */}
      {customOrderModalOpen && (
        <CustomOrderModal onClose={() => setCustomOrderModalOpen(false)} />
      )}

      {/* 5. Shopping Bag Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        siteSettings={siteSettings}
        picks={picks}
        onExploreShop={() => leaveBagFor("shop")}
        onExploreJewellery={() => leaveBagFor("jewellery")}
        onOpenQuiz={() => {
          setCartDrawerOpen(false);
          setQuizModalOpen(true);
        }}
        onOpenProduct={(item) => {
          setCartDrawerOpen(false);
          (item.page === "jewellery" ? showJewellery : showProduct)(item);
        }}
      />

      {/* 6. Jewellery Quick View / Detail Modal */}
      {openItem && openPage === "jewellery" && (
        <JewelleryDetailModal
          key={slug}
          product={openItem}
          onClose={handleCloseItem}
          onAddToCart={handleAddToCart}
          wishlist={wishedIds("jewellery")}
          onToggleWishlist={handleToggleWishlist}
        />
      )}

      {/* 7. Spin the Wheel Promotional Entry Popup */}
      <SpinWheelModal
        isOpen={isSpinOpen}
        slices={siteSettings?.wheel}
        onClose={() => setSpinWheel(false)}
        onExploreShop={() => {
          setSpinWheel(false);
          handleTabChange("shop");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onExploreJewellery={() => {
          setSpinWheel(false);
          handleTabChange("jewellery");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {/* 8. Floating Spin to Win Trigger Badge (Bottom-Left) */}
      {!isAdmin && <TabShades />}
      {!isAdmin && <LocketShades />}
      {!isAdmin && <Rehearsal key={cart.length ? "full" : "empty"} cart={cart} picks={picks} siteSettings={siteSettings} />}
      {locket && (
        <WishLocket
          wishlist={wishlist}
          isClosing={locket === "closing"}
          onCovered={() => {
            if (locket === "closing") {
              if (isWishlistOpen) goBack(); // unless the phone's own back button was quicker
              return;
            }
            handleTabChange("wishlist");
          }}
          onDone={() => setLocket(null)}
        />
      )}
      {!isAdmin && <SpinLauncherBadge onClick={() => setSpinWheel("asked")} />}
      {!isAdmin && (
        <TabBar
          activeTab={activeTab}
          bagCount={totalCartCount}
          isBagOpen={cartDrawerOpen}
          onGo={(tab) => {
            if (tab === "shop") setShopCategoryFilter("All");
            handleTabChange(tab);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
          onSpin={() => setSpinWheel("asked")}
          onOpenBag={() => setCartDrawerOpen(true)}
        />
      )}
    </div>
  );
}

export default App;
