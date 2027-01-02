import React, { useState } from "react";
import { Eye, EyeOff, IndianRupee, MoreHorizontal, Package, Pencil, Plus, Search } from "lucide-react";
import {
  ConfirmSheet,
  FilterChips,
  Photo,
  Segments,
  Sheet,
  SheetHead,
  Stat,
  Switch,
  discountText,
  isLive,
  itemId,
  onlyDigits,
  rupees
} from "./AdminUi.jsx";
import { isReadyMade } from "../../../server/utils/readyMade.js";
import { JEWELLERY_TYPES } from "./productFields.js";

const PRICE_STEPS = [-100, -50, 50, 100];

const PriceSheet = ({ item, onSave, onClose }) => {
  const [price, setPrice] = useState(String(item.price));
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(Number(price) > 0)) {
      setError("Enter a price");
      return;
    }
    if (Number(price) === item.price) {
      onClose();
      return;
    }
    setIsSaving(true);
    try {
      await onSave(Number(price));
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <Sheet label="Change price" onClose={onClose}>
      <SheetHead title={item.name} onClose={onClose} />
      <form onSubmit={handleSubmit}>
        <div className="big-price">
          <span>₹</span>
          <input
            inputMode="numeric"
            aria-label="New price in rupees"
            value={price}
            style={{ width: `${Math.max(3, price.length) + 0.6}ch` }}
            onChange={(e) => {
              setPrice(onlyDigits(e.target.value));
              setError("");
            }}
          />
        </div>
        <div className="steps">
          {PRICE_STEPS.map((step) => (
            <button key={step} type="button" onClick={() => setPrice(String(Math.max(1, Number(price) + step)))}>
              {step > 0 ? "+" : "−"}{Math.abs(step)}
            </button>
          ))}
        </div>
        <p className="saving">
          {item.originalPrice
            ? `Old price ${rupees(item.originalPrice)}. ${discountText(price, item.originalPrice) || "No discount will show"}`
            : "No old price set, so no discount will show"}
        </p>
        <div className="actions">
          <p className="error" aria-live="polite">{error}</p>
          <button className="btn" disabled={isSaving}>{isSaving ? "Saving…" : "Save price"}</button>
        </div>
      </form>
    </Sheet>
  );
};

export const AdminProducts = ({ catalog, filters, onFilters, fail, notify, onAdd, onEdit, onView, onViewShop }) => {
  const { kind, show, type, search } = filters;
  const [pricing, setPricing] = useState(null);
  const [menuFor, setMenuFor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const isNails = kind === "nails";
  const all = catalog.items[kind];
  const live = all.filter(isLive).length;
  const query = search.trim().toLowerCase();
  const visible = all.filter(
    (item) =>
      (show === "all" || isLive(item) === (show === "live")) &&
      (isNails || type === "All" || item.category === type) &&
      `${item.name} ${item.collection || item.category || ""}`.toLowerCase().includes(query)
  );
  const prices = all.map((item) => item.price);
  const priceRange =
    Math.min(...prices) === Math.max(...prices)
      ? rupees(prices[0])
      : `${rupees(Math.min(...prices))}–${Math.max(...prices).toLocaleString("en-IN")}`;

  // Undo handlers outlive this render, so they name the kind they belong to
  const setLive = async (item, next) => {
    const id = itemId(item);
    setBusyId(id);
    try {
      await catalog.update(kind, id, { isAvailable: next });
      notify(next ? `${item.name} is in your shop` : `${item.name} is hidden`, () =>
        catalog.update(kind, id, { isAvailable: !next })
      );
    } catch (err) {
      notify(fail(err), undefined, "error");
    } finally {
      setBusyId(null);
    }
  };

  const savePrice = async (price) => {
    const id = itemId(pricing);
    const before = pricing.price;
    await catalog.update(kind, id, { price });
    setPricing(null);
    notify(`${pricing.name} is now ${rupees(price)}`, () => catalog.update(kind, id, { price: before }));
  };

  // The database gives each product its own id, so a copy must not carry the original's
  const withoutIds = (item) => {
    const copy = { ...item };
    ["_id", "id", "customId", "__v", "createdAt", "updatedAt"].forEach((key) => delete copy[key]);
    return copy;
  };

  const duplicate = async (item) => {
    setMenuFor(null);
    try {
      await catalog.create(kind, { ...withoutIds(item), name: `${item.name} (Copy)`, isAvailable: false, oldSlugs: [] });
      notify("Copy made. It's hidden until you're ready");
    } catch (err) {
      notify(fail(err), undefined, "error");
    }
  };

  const remove = async (item) => {
    await catalog.remove(kind, itemId(item));
    setDeleting(null);
    notify(`${item.name} deleted`, () =>
      catalog.create(kind, { ...withoutIds(item), customId: item.customId, createdAt: item.createdAt })
    );
  };

  return (
    <>
      <header className="page-head products-head">
        <div className="page-title">
          <h1>Products</h1>
          <p>Tap a photo to edit it, or a price to change it</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn soft small" onClick={() => onViewShop(kind)}><Eye />View shop</button>
          <button type="button" className="btn small" onClick={() => onAdd(kind)}><Plus />Add {isNails ? "nail set" : "jewellery"}</button>
        </div>
        <div className="stats">
          <Stat icon={Package} value={live} label="In your shop" onClick={() => onFilters({ ...filters, show: "live" })} />
          <Stat icon={EyeOff} value={all.length - live} label="Hidden" onClick={() => onFilters({ ...filters, show: "hidden" })} />
          <Stat icon={IndianRupee} tone="is-gold is-text" value={all.length ? priceRange : "–"} label="Prices" />
        </div>
      </header>

      <div className="toolbar">
        <Segments
          label="Kind of product"
          value={kind}
          options={[
            ["nails", `Nails ${catalog.items.nails.length}`],
            ["jewellery", `Jewellery ${catalog.items.jewellery.length}`]
          ]}
          onChange={(next) => onFilters({ kind: next, show: "all", type: "All", search })}
        />
        <div className="search">
          <Search />
          <input
            type="search"
            aria-label="Search products"
            placeholder={isNails ? "Search name or collection" : "Search name or type"}
            value={search}
            onChange={(e) => onFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <FilterChips
          label="Show"
          value={show}
          options={[["all", `All ${all.length}`], ["live", `In shop ${live}`], ["hidden", `Hidden ${all.length - live}`]]}
          onChange={(next) => onFilters({ ...filters, show: next })}
        />
        {!isNails && (
          <FilterChips
            label="Type of jewellery"
            value={type}
            options={[["All", "All types"], ...JEWELLERY_TYPES.map((name) => [name, name])]}
            onChange={(next) => onFilters({ ...filters, type: next })}
          />
        )}
      </div>

      {catalog.status === "error" && (
        <div className="notice">
          <span>We couldn't load your products. Check your connection.</span>
          <button type="button" className="btn soft" onClick={catalog.load}>Try again</button>
        </div>
      )}

      <div className="product-grid">
        {catalog.status === "loading" && !all.length && [1, 2, 3, 4].map((n) => <div key={n} className="skeleton-card" />)}
        {visible.map((item) => (
          <article key={itemId(item)} className={isLive(item) ? "" : "is-hidden"}>
            <div className="photo">
              <button type="button" onClick={() => onEdit(kind, item)} aria-label={`Edit ${item.name}`}>
                <Photo src={item.image} />
              </button>
              {discountText(item.price, item.originalPrice) && (
                <span className="off">{Math.round((1 - item.price / item.originalPrice) * 100)}% off</span>
              )}
              {item.badge && <span className="tag">{item.badge}</span>}
              <button type="button" className="more" onClick={() => setMenuFor(item)} aria-label={`More actions for ${item.name}`}>
                <MoreHorizontal />
              </button>
            </div>
            <div className="card-text">
              <small>{isNails && isReadyMade(item) && <b className="pill good">Pre-made</b>}{item.collection || item.category}</small>
              <h3>{item.name}</h3>
              <button type="button" className="price" onClick={() => setPricing(item)} aria-label={`Change price, now ${rupees(item.price)}`}>
                {rupees(item.price)}{item.originalPrice > item.price && <s>{rupees(item.originalPrice)}</s>}<Pencil />
              </button>
            </div>
            <div className="card-foot">
              <span>{isLive(item) ? "In shop" : "Hidden"}</span>
              <Switch
                checked={isLive(item)}
                disabled={busyId === itemId(item)}
                label={`Show ${item.name} in shop`}
                onChange={(next) => setLive(item, next)}
              />
            </div>
          </article>
        ))}
        {catalog.status === "ready" && visible.length > 0 && (
          <button type="button" className="add-tile" onClick={() => onAdd(kind)}>
            <i><Plus /></i><b>Add {isNails ? "a nail set" : "jewellery"}</b>
          </button>
        )}
      </div>

      {catalog.status === "ready" && !visible.length && (
        <div className="empty">
          <p>{all.length ? "Nothing matches those filters." : isNails ? "No nail sets yet." : "No jewellery yet."}</p>
          {!all.length && <button type="button" className="btn" onClick={() => onAdd(kind)}><Plus />Add your first</button>}
        </div>
      )}

      {pricing && <PriceSheet item={pricing} onSave={savePrice} onClose={() => setPricing(null)} />}

      {menuFor && (
        <Sheet label={`Actions for ${menuFor.name}`} onClose={() => setMenuFor(null)}>
          <SheetHead title={menuFor.name} onClose={() => setMenuFor(null)} />
          <div className="actions">
            <button type="button" className="btn" onClick={() => { setMenuFor(null); onEdit(kind, menuFor); }}>Edit everything</button>
            <button type="button" className="btn soft" onClick={() => { setMenuFor(null); onView(kind, menuFor); }}>View as a customer</button>
            <button type="button" className="btn soft" onClick={() => duplicate(menuFor)}>Duplicate</button>
            <button type="button" className="btn soft is-danger" onClick={() => { setDeleting(menuFor); setMenuFor(null); }}>Delete</button>
          </div>
        </Sheet>
      )}

      {deleting && (
        <ConfirmSheet
          title={`Delete ${deleting.name}?`}
          text={isLive(deleting) ? "To stop selling it for now, hide it instead. You can bring it back any time." : "It's already hidden from customers."}
          action="Delete"
          onConfirm={() => remove(deleting)}
          onClose={() => setDeleting(null)}
        >
          {isLive(deleting) && (
            <button type="button" className="btn" onClick={() => { setDeleting(null); setLive(deleting, false); }}>
              Hide it instead
            </button>
          )}
        </ConfirmSheet>
      )}
    </>
  );
};
