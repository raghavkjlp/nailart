import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChartNoAxesCombined, ClipboardList, Gem, Heart, Home, MessageCircleHeart, Package, Plus, Settings, Sparkles, Sun, Ticket } from "lucide-react";
import "./admin/admin.css"; // first, so each tab's own styles can build on it
import { adminLogin, adminLogout, clearAdminSession, isAuthenticated } from "../services/api.js";
import { AdminAbout } from "./admin/AdminAbout.jsx";
import { AdminHomepage } from "./admin/AdminHomepage.jsx";
import { AdminOrders } from "./admin/AdminOrders.jsx";
import { AdminSales } from "./admin/AdminSales.jsx";
import { AdminProducts } from "./admin/AdminProducts.jsx";
import { AdminReviews } from "./admin/AdminReviews.jsx";
import { AdminSettings } from "./admin/AdminSettings.jsx";
import { AdminSpins } from "./admin/AdminSpins.jsx";
import { AdminToday } from "./admin/AdminToday.jsx";
import { ProductEditor } from "./admin/ProductEditor.jsx";
import { Sheet, SheetHead, itemId } from "./admin/AdminUi.jsx";
import { useCatalog } from "./admin/useCatalog.js";

const TABS = [
  ["today", "Today", Sun],
  ["products", "Products", Package],
  ["orders", "Orders", ClipboardList],
  ["sales", "Sales", ChartNoAxesCombined],
  ["spins", "Spins", Ticket],
  ["homepage", "Homepage", Home]
];
const NO_FILTERS = { kind: "nails", show: "all", type: "All", search: "" };

const SignIn = ({ message, onSignedIn, onBack }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isShown, setIsShown] = useState(false);
  const [error, setError] = useState(message);
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Enter your username and password");
      return;
    }
    setIsBusy(true);
    setError("");
    try {
      await adminLogin(username.trim(), password.trim());
      onSignedIn();
    } catch (err) {
      // fetch reports network failures as a TypeError with a technical message
      setError(err instanceof TypeError ? "We couldn't reach the shop. Check your connection and try again." : err.message);
      setIsBusy(false);
    }
  };

  return (
    <div className="adm sign-in">
      <div className="sign-in-art"><img src="/images/hero_nail.jpg" alt="" /></div>
      <form className="stack" onSubmit={handleSubmit} noValidate>
        <img className="sign-in-logo" src="/images/logo/round.webp" alt="" />
        <h1>Games of Gloss admin</h1>
        <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" /></label>
        <label>Password<input type={isShown ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
        <label className="check"><input type="checkbox" checked={isShown} onChange={(e) => setIsShown(e.target.checked)} />Show password</label>
        <p className="error" aria-live="polite">{error}</p>
        <button className="btn" disabled={isBusy}>{isBusy ? "Signing in…" : "Sign in"}</button>
        <button type="button" className="text-btn" onClick={onBack}>Back to the shop</button>
      </form>
    </div>
  );
};

const Dashboard = ({ siteSettings, onUpdateSiteSettings, onViewProduct, onViewJewelleryItem, onOpenShop, onOpenJewellery, onOpenHome, onOpenAbout, onSignedOut }) => {
  const catalog = useCatalog();
  const [tab, setTab] = useState("orders");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [spinSort, setSpinSort] = useState("newest");
  const [editor, setEditor] = useState(null); // { kind, item }
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState(null); // { message, undo, tone }
  const toastTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const notify = useCallback((message, undo, tone) => {
    clearTimeout(toastTimerRef.current);
    setToast({ message, undo, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), undo || tone === "error" ? 7000 : 3500);
  }, []);

  /** Turns an error into words for the screen, and returns to sign-in if the session has run out */
  const fail = useCallback(
    (err) => {
      if (/session expired|authentication required/i.test(err.message)) {
        clearAdminSession();
        onSignedOut("You were signed out. Please sign in again.");
      }
      return err instanceof TypeError ? "We couldn't reach the shop. Check your connection." : err.message;
    },
    [onSignedOut]
  );

  const handleUndo = async () => {
    const { undo } = toast;
    setToast(null);
    try {
      await undo();
      notify("Undone");
    } catch (err) {
      notify(`Couldn't undo. ${fail(err)}`, undefined, "error");
    }
  };

  const goTo = (next, nextFilters = NO_FILTERS) => {
    setTab(next);
    setFilters(nextFilters);
    setSpinSort("newest");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleSignOut = async () => {
    await adminLogout();
    onSignedOut("");
    onOpenShop();
  };

  return (
    <div className="adm">
      <nav className="tabs" aria-label="Admin">
        <strong><img src="/images/logo/icon-96.png" alt="" />Games of Gloss</strong>
        <button type="button" className="add-button" onClick={() => setAddOpen(true)} aria-label="Add a product">
          <Plus /><span>Add<span className="wide-text"> a product</span></span>
        </button>
        {TABS.map(([id, label, Icon]) => (
          <button key={id} type="button" className={`tab-${id}`} aria-current={tab === id || (id === "homepage" && tab === "about" && window.innerWidth < 960) ? "page" : undefined} onClick={() => goTo(id)}>
            <Icon /><span>{id === "homepage" ? <>Home<span className="wide-text">page</span></> : label}</span>
          </button>
        ))}
        <button type="button" className="only-wide" aria-current={tab === "about" ? "page" : undefined} onClick={() => setTab("about")}><Heart /><span>About us</span></button>
        <button type="button" className="only-wide" aria-current={tab === "reviews" ? "page" : undefined} onClick={() => goTo("reviews")}><MessageCircleHeart /><span>Reviews</span></button>
        <button type="button" className="only-wide" onClick={() => setSettingsOpen(true)}><Settings /><span>Settings</span></button>
      </nav>

      <div className="screen" key={tab}>
        {tab === "today" && (
          <AdminToday
            catalog={catalog}
            fail={fail}
            notify={notify}
            heroImage={siteSettings?.featuredSet?.image || "/images/hero_nail.jpg"}
            onOpenSettings={() => setSettingsOpen(true)}
            onEdit={(kind, item) => setEditor({ kind, item })}
            onShowProducts={(kind) => goTo("products", { ...NO_FILTERS, kind })}
            onShowSpins={() => goTo("spins")}
            onShowReviews={() => goTo("reviews")}
            onShowOrders={() => goTo("orders")}
            onShowAbout={() => setTab("about")}
            onAdd={(kind) => setEditor({ kind })}
            onShowEnding={() => {
              goTo("spins");
              setSpinSort("ending");
            }}
            onShowHidden={() =>
              goTo("products", {
                ...NO_FILTERS,
                kind: catalog.items.nails.some((item) => item.isAvailable === false) ? "nails" : "jewellery",
                show: "hidden"
              })
            }
          />
        )}
        {tab === "products" && (
          <AdminProducts
            catalog={catalog}
            filters={filters}
            onFilters={setFilters}
            fail={fail}
            notify={notify}
            onAdd={(kind) => setEditor({ kind })}
            onEdit={(kind, item) => setEditor({ kind, item })}
            onViewShop={(kind) => (kind === "nails" ? onOpenShop() : onOpenJewellery())}
            onView={(kind, item) => (kind === "nails" ? onViewProduct(item) : onViewJewelleryItem(item))}
          />
        )}
        {tab === "orders" && <AdminOrders items={catalog.items} fail={fail} notify={notify} />}
        {tab === "sales" && <AdminSales items={catalog.items} fail={fail} />}
        {tab === "spins" && <AdminSpins initialSort={spinSort} fail={fail} notify={notify} onWheelChange={(wheel) => onUpdateSiteSettings({ ...siteSettings, wheel })} />}
        {tab === "reviews" && <AdminReviews fail={fail} notify={notify} onEditHomepage={() => goTo("homepage")} />}
        {tab === "homepage" && (
          <AdminHomepage
            nails={catalog.items.nails}
            jewellery={catalog.items.jewellery}
            siteSettings={siteSettings}
            onUpdateSiteSettings={onUpdateSiteSettings}
            notify={notify}
            onViewHome={onOpenHome}
            onOpenReviews={() => goTo("reviews")}
            onPage={setTab}
          />
        )}
        {tab === "about" && (
          <AdminAbout
            nails={catalog.items.nails}
            siteSettings={siteSettings}
            onUpdateSiteSettings={onUpdateSiteSettings}
            notify={notify}
            onViewAbout={onOpenAbout}
            onPage={setTab}
          />
        )}
      </div>

      {addOpen && (
        <Sheet label="Add a product" onClose={() => setAddOpen(false)}>
          <SheetHead title="What are you adding?" onClose={() => setAddOpen(false)} />
          <div className="two add-choice">
            {[["nails", "Nail set", Sparkles], ["jewellery", "Jewellery", Gem]].map(([kind, label, Icon]) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  setAddOpen(false);
                  setEditor({ kind });
                }}
              >
                <Icon /><b>{label}</b>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {editor && (
        <ProductEditor
          key={editor.item ? itemId(editor.item) : "new"}
          {...editor}
          catalog={catalog}
          fail={fail}
          onClose={() => setEditor(null)}
          onSaved={(kind, saved, isNew) => {
            setEditor(null);
            if (isNew) goTo("products", { ...NO_FILTERS, kind });
            notify(isNew ? `${saved.name} added` : "Changes saved");
          }}
        />
      )}
      {settingsOpen && (
        <AdminSettings
          catalog={catalog}
          fail={fail}
          notify={notify}
          onViewShop={onOpenShop}
          onViewJewellery={onOpenJewellery}
          onSignOut={handleSignOut}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <div className="toast-area" aria-live="polite">
        {toast && (
          <div className={`toast${toast.tone === "error" ? " is-error" : ""}`}>
            <span>{toast.message}</span>
            {toast.undo && <button type="button" onClick={handleUndo}>Undo</button>}
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminPortal = (props) => {
  const [isSignedIn, setIsSignedIn] = useState(isAuthenticated);
  const [message, setMessage] = useState("");

  const handleSignedOut = useCallback((reason) => {
    setMessage(reason);
    setIsSignedIn(false);
  }, []);

  return isSignedIn ? (
    <Dashboard {...props} onSignedOut={handleSignedOut} />
  ) : (
    <SignIn message={message} onSignedIn={() => setIsSignedIn(true)} onBack={props.onOpenShop} />
  );
};
