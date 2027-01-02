import React, { useCallback, useState } from "react";
import { ChevronDown, ChevronUp, Hash, Heart, Layers, MessageCircleHeart, PackageOpen, Plus, Quote, ShoppingBag, Star, Type, X } from "lucide-react";
import { DEFAULT_ABOUT, aboutText } from "../../data/aboutContent.js";
import { DEFAULT_TEXT, MAX_BAG_PICKS, MAX_FAVOURITES, NO_NUMBER, bagPicks, homeFavourites, homeReviews, homeText } from "../../data/homeContent.js";
import { FEATURED_COLLECTIONS } from "../../data/products.js";
import { updateSiteSettings } from "../../services/api.js";
import { Photo, PhotoPicker, isLive, itemId } from "./AdminUi.jsx";
import { LAYERS_SHEET } from "./layersSheet.js";
import { EditSheet, EditorHead, SitePreview, TextField, thisDevice } from "./SiteEditor.jsx";

const DEFAULT_FEATURED = {
  label: "Featured Signature Set",
  title: "Glazed Goddess Almond",
  image: "/images/hero_nail.jpg"
};

const SECTIONS = [
  ["headline", "Headline", Type],
  ["hero", "Main photo"],
  ["bag", "Empty bag", ShoppingBag],
  ["quote", "Photo quote", Quote],
  ...FEATURED_COLLECTIONS.map((item) => [item.id, item.title]),
  ["favourites", "Favourite sets", Heart],
  ["layers", "What nails are made of", Layers],
  ["box", "What's in the box", PackageOpen],
  ["reviews", "Reviews title", MessageCircleHeart],
  ["stats", "Your numbers", Hash],
  ["review-new", "Add a review", Plus],
  ["customer-reviews", "From customers", MessageCircleHeart]
];

const TEXT_SHEETS = {
  headline: {
    title: "Headline and intro",
    fields: [
      ["line1", "First line", 40],
      ["line2", "Second line (italic)", 40],
      ["line3", "Third line (gold)", 40],
      ["intro", "Intro", 400]
    ]
  },
  quote: {
    title: "Quote on the main photo",
    hint: "Only iPads and laptops show this. Phones don't have room for it.",
    hideKey: "showQuote",
    hideLabel: "Show this quote",
    fields: [["quote", "Quote", 200], ["quoteName", "Who said it", 60]]
  },
  layers: LAYERS_SHEET,
  box: {
    title: "What's in the box",
    savedIn: "aboutText", // where the site settings keep these words
    fields: [
      ["boxTitle", "Title", 60],
      ["boxIntro", "Line below it", 200],
      ...["Nails", "Tabs", "Glue", "Buffer", "Filer", "Cuticle pusher"].flatMap((name, i) => [[`box${i + 1}Title`, `${name}: name`, 40], [`box${i + 1}Text`, `${name}: what it's for`, 100]]),
      ["boxNote", "Line at the end", 200]
    ]
  },
  reviews: {
    title: "Reviews title",
    fields: [["reviewsTitle", "Title", 80], ["reviewsIntro", "Line below it", 200]]
  },
  stats: {
    title: "Your numbers",
    hint: "Use your real numbers. Customers don't see a box without a number.",
    hideKey: "showStats",
    hideLabel: "Show the numbers",
    fields: [
      ["stat1", "First number", 12],
      ["stat1Label", "Words below it", 40],
      ["stat2", "Second number", 12],
      ["stat2Label", "Words below it", 40],
      ["rating", "Rating out of 5", 4],
      ["ratingLabel", "Words below it", 40]
    ],
    check: (form) => {
      const rating = form.rating.trim();
      return rating && !(/^\d(\.\d{1,2})?$/.test(rating) && Number(rating) <= 5) ? "The rating must be a number up to 5, like 4.8" : "";
    }
  }
};
const BAG_FIELDS = [["bagScript", "Handwritten line", 24], ["bagTitle", "Title", 40], ["bagLine", "Line below it", 100]];
const NUMBER_KEYS = ["stat1", "stat2", "rating"]; // clearing one hides its box

const withoutNumbers = (form) =>
  Object.fromEntries(Object.entries(form).map(([key, value]) => [key, NUMBER_KEYS.includes(key) && !value.trim() && DEFAULT_TEXT[key] ? NO_NUMBER : value]));

const bagWords = ({ picks: _picks, ...words }) => words;

/** Chosen sets in order, with the rest below to add */
const SetPicker = ({ items, picks, max, where, firstNote, onChange }) => {
  const swap = (i, j) => onChange(picks.map((id, at) => (at === i ? picks[j] : at === j ? picks[i] : id)));
  const others = items.filter((item) => isLive(item) && !picks.includes(itemId(item)));
  return (
    <div className="set-picker">
      <span className="field-label">{where} ({picks.length} of {max})</span>
      <ol>
        {picks.map((id, i) => {
          const item = items.find((other) => itemId(other) === id);
          return (
            <li key={id}>
              <Photo src={item.image} />
              <span><b>{item.name}</b>{i === 0 && firstNote && <small>{firstNote}</small>}</span>
              <button type="button" aria-label={`Move ${item.name} up`} disabled={i === 0} onClick={() => swap(i, i - 1)}><ChevronUp /></button>
              <button type="button" aria-label={`Move ${item.name} down`} disabled={i === picks.length - 1} onClick={() => swap(i, i + 1)}><ChevronDown /></button>
              <button type="button" aria-label={`Remove ${item.name}`} onClick={() => onChange(picks.filter((other) => other !== id))}><X /></button>
            </li>
          );
        })}
      </ol>
      {others.length > 0 && <>
        <span className="field-label">{picks.length < max ? "Tap to add" : "Remove one above to add another"}</span>
        <div className="set-choices">
          {others.map((item) => (
            <button key={itemId(item)} type="button" disabled={picks.length >= max} onClick={() => onChange([...picks, itemId(item)])}>
              <Photo src={item.image} /><span><Plus />{item.name}</span>
            </button>
          ))}
        </div>
      </>}
    </div>
  );
};

export const AdminHomepage = ({ nails, jewellery, siteSettings, onUpdateSiteSettings, notify, onViewHome, onOpenReviews, onPage }) => {
  const [editing, setEditing] = useState(null); // an id from SECTIONS, or review-<id>
  const [draft, setDraft] = useState(null); // unsaved changes, shown in the preview only
  const [device, setDevice] = useState(thisDevice);
  const featured = { ...DEFAULT_FEATURED, ...siteSettings?.featuredSet };
  const covers = siteSettings?.collectionCovers || {};
  const reviews = homeReviews(siteSettings);
  const suggestions = nails
    .filter((item) => item.image)
    .map((item) => ({ id: itemId(item), name: item.name, image: item.image }))
    .filter((photo, i, list) => list.findIndex((other) => other.image === photo.image) === i);

  const collection = FEATURED_COLLECTIONS.find((item) => item.id === editing);
  const textSheet = TEXT_SHEETS[editing];
  const savedIn = textSheet?.savedIn || "homeText";
  const savedText = siteSettings?.[savedIn] || {};
  const [originalText, currentText] = savedIn === "aboutText" ? [DEFAULT_ABOUT, aboutText(siteSettings)] : [DEFAULT_TEXT, homeText(siteSettings)];
  const isNewReview = editing === "review-new";
  const review = isNewReview
    ? { id: "new", name: "", city: "", set: "", rating: 5, review: "", image: suggestions[0]?.image || DEFAULT_FEATURED.image, verified: false }
    : reviews.find((item) => `review-${item.id}` === editing);

  const withReview = ({ place, ...values }) => {
    const list = reviews.filter((item) => item.id !== values.id);
    list.splice(place, 0, values);
    return list;
  };
  const places = reviews.length + (isNewReview ? 1 : 0);

  const shown = { ...siteSettings, featuredSet: featured, collectionCovers: covers, reviews };
  if (draft && editing === "hero") shown.featuredSet = draft;
  if (draft && collection) shown.collectionCovers = { ...covers, [editing]: draft.image };
  if (draft && editing === "favourites") Object.assign(shown, { favourites: draft.picks, homeText: { ...savedText, favTitle: draft.favTitle, favIntro: draft.favIntro } });
  if (draft && editing === "bag") Object.assign(shown, { bagPicks: draft.picks, homeText: { ...savedText, ...bagWords(draft) } });
  if (draft && textSheet) shown[savedIn] = { ...savedText, ...withoutNumbers(draft) };
  if (draft && review) shown.reviews = withReview(draft);

  const open = useCallback((id) => {
    if (id === "customer-reviews") return onOpenReviews();
    if (id === "quote") setDevice((now) => (now === "phone" ? "tablet" : now)); // the phone page doesn't have it
    setEditing(id);
  }, [onOpenReviews]);
  const close = () => {
    setEditing(null);
    setDraft(null);
  };

  const save = async (settings) => onUpdateSiteSettings(await updateSiteSettings(settings));
  const saveAndClose = async (message, settings, before) => {
    await save(settings);
    close();
    notify(message, () => save(before));
  };

  const saveHero = (values) => saveAndClose("Homepage updated", { featuredSet: values }, { featuredSet: featured });
  // A blank cover or text tells the server to go back to the original
  const saveCover = (image) =>
    saveAndClose("Cover updated", { collectionCovers: { [editing]: image } }, { collectionCovers: { [editing]: covers[editing] || "" } });
  const saveText = (form) => {
    const values = withoutNumbers(form);
    const before = Object.fromEntries(Object.keys(values).map((key) => [key, savedText[key] || ""]));
    const changed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim() === originalText[key] ? "" : value])
    );
    return saveAndClose("Homepage updated", { [savedIn]: changed }, { [savedIn]: before });
  };
  const saveReviews = (message, list) =>
    saveAndClose(message, { reviews: list }, { reviews: siteSettings?.reviews || null });

  const liveNails = nails.filter(isLive).map((item) => ({ ...item, id: itemId(item) }));
  const favourites = { favTitle: currentText.favTitle, favIntro: currentText.favIntro, picks: homeFavourites(liveNails, siteSettings).map(({ id }) => id) };
  const ownFavourites = { favourites: siteSettings?.favourites || [], homeText: { favTitle: savedText.favTitle || "", favIntro: savedText.favIntro || "" } };
  const saveFavourites = ({ picks, ...words }) =>
    saveAndClose("Favourite sets updated", {
      favourites: picks,
      homeText: Object.fromEntries(Object.entries(words).map(([key, value]) => [key, value.trim() === DEFAULT_TEXT[key] ? "" : value]))
    }, ownFavourites);

  const bagItems = [...liveNails, ...jewellery.filter(isLive).map((item) => ({ ...item, id: itemId(item) }))];
  const bagKeys = [...BAG_FIELDS.map(([key]) => key), "showBagPicks", "bagPicksTitle"];
  const bag = {
    ...Object.fromEntries(bagKeys.map((key) => [key, currentText[key]])),
    picks: bagPicks(liveNails, bagItems.slice(liveNails.length), { ...siteSettings, homeText: {} }).map(({ id }) => id)
  };
  const ownBag = { bagPicks: siteSettings?.bagPicks || [], homeText: Object.fromEntries(bagKeys.map((key) => [key, savedText[key] || ""])) };
  const saveBag = ({ picks, ...words }) => {
    const isUntouched = !ownBag.bagPicks.length && picks.join() === bag.picks.join(); // keeps following the homepage favourites
    return saveAndClose("Empty bag updated", {
      bagPicks: isUntouched ? [] : picks,
      homeText: Object.fromEntries(Object.entries(words).map(([key, value]) => [key, value.trim() === DEFAULT_TEXT[key] ? "" : value]))
    }, ownBag);
  };

  const textKeys = textSheet ? [...textSheet.fields.map(([key]) => key), ...(textSheet.hideKey ? [textSheet.hideKey] : [])] : [];
  const sheetProps = { saveLabel: "Update homepage", deleteLabel: "Delete review", onDraft: setDraft, onClose: close };

  return (
    <div className={`home-editor ${editing ? "is-editing" : ""}`}>
      <EditorHead page="homepage" onPage={onPage} device={device} onDevice={setDevice} onView={onViewHome} />

      <div className="strip photo-strip" role="group" aria-label="Parts of the homepage">
        {SECTIONS.map(([id, label, Icon]) => (
          <button key={id} type="button" onClick={() => open(id)}>
            {Icon ? (
              <i><Icon /></i>
            ) : (
              <Photo src={id === "hero" ? featured.image : covers[id] || FEATURED_COLLECTIONS.find((item) => item.id === id).image} />
            )}
            {label}
          </button>
        ))}
      </div>

      <SitePreview page="homepage" device={device} settings={shown} showSpot={editing} onEdit={open} />

      {editing === "hero" && (
        <EditSheet
          {...sheetProps}
          key={editing}
          title="Main photo"
          start={featured}
          onSave={saveHero}
          onReset={JSON.stringify(featured) !== JSON.stringify(DEFAULT_FEATURED) ? () => saveHero(DEFAULT_FEATURED) : null}
        >
          {(form, change, setIsUploading) => (
            <>
              <TextField label="Small label" value={form.label} onChange={(label) => change({ label })} />
              <TextField label="Title" value={form.title} onChange={(title) => change({ title })} />
              <PhotoPicker
                value={form.image}
                suggestions={suggestions}
                onBusyChange={setIsUploading}
                onPick={({ image, name }) => change({ image, ...(name && { title: name }) })}
              />
            </>
          )}
        </EditSheet>
      )}

      {editing === "favourites" && (
        <EditSheet
          {...sheetProps}
          key={editing}
          title="Favourite sets"
          start={favourites}
          check={(form) => (form.picks.length ? "" : "Choose at least one set")}
          onSave={saveFavourites}
          onReset={
            siteSettings?.favourites?.length || savedText.favTitle || savedText.favIntro
              ? () => saveFavourites({ picks: [], favTitle: "", favIntro: "" })
              : null
          }
        >
          {(form, change) => (
            <>
              <p className="quiet">The first set gets the gold frame. If you hide or delete a set, it leaves the homepage by itself.</p>
              <SetPicker items={nails} max={MAX_FAVOURITES} where="On the homepage" firstNote="Our no. 1 pick" picks={form.picks} onChange={(picks) => change({ picks })} />
              <TextField label="Title" value={form.favTitle} maxLength={60} placeholder={DEFAULT_TEXT.favTitle} onChange={(favTitle) => change({ favTitle })} />
              <TextField label="Line below it" value={form.favIntro} maxLength={200} placeholder={DEFAULT_TEXT.favIntro} onChange={(favIntro) => change({ favIntro })} />
            </>
          )}
        </EditSheet>
      )}

      {editing === "bag" && (
        <EditSheet
          {...sheetProps}
          key={editing}
          title="Empty bag"
          saveLabel="Update empty bag"
          start={bag}
          check={(form) => (form.picks.length || form.showBagPicks === "no" ? "" : "Choose at least one, or turn this part off")}
          onSave={saveBag}
          onReset={
            ownBag.bagPicks.length || bagKeys.some((key) => savedText[key])
              ? () => saveBag({ picks: [], ...Object.fromEntries(bagKeys.map((key) => [key, ""])) })
              : null
          }
        >
          {(form, change) => (
            <>
              <p className="quiet">Customers see this when they open the bag before adding anything.</p>
              {BAG_FIELDS.map(([key, label, maxLength]) => (
                <TextField key={key} label={label} value={form[key]} maxLength={maxLength} placeholder={DEFAULT_TEXT[key]} onChange={(value) => change({ [key]: value })} />
              ))}
              <label className="check">
                <input type="checkbox" checked={form.showBagPicks !== "no"} onChange={(e) => change({ showBagPicks: e.target.checked ? "yes" : "no" })} />
                Suggest a few things to buy
              </label>
              {form.showBagPicks !== "no" && (
                <>
                  <TextField label="Title above them" value={form.bagPicksTitle} maxLength={40} placeholder={DEFAULT_TEXT.bagPicksTitle} onChange={(bagPicksTitle) => change({ bagPicksTitle })} />
                  <SetPicker items={bagItems} max={MAX_BAG_PICKS} where="In the empty bag" picks={form.picks} onChange={(picks) => change({ picks })} />
                  <p className="quiet">3 or 6 look best. If you hide or delete one, it leaves the bag by itself.</p>
                </>
              )}
              <p className="quiet">Leave a box empty to use the original words.</p>
            </>
          )}
        </EditSheet>
      )}

      {collection && (
        <EditSheet
          {...sheetProps}
          key={editing}
          title={collection.title}
          start={{ image: covers[editing] || collection.image }}
          onSave={(values) => saveCover(values.image)}
          onReset={covers[editing] ? () => saveCover("") : null}
        >
          {(form, change, setIsUploading) => (
            <PhotoPicker
              value={form.image}
              suggestions={suggestions}
              onBusyChange={setIsUploading}
              onPick={({ image }) => change({ image })}
            />
          )}
        </EditSheet>
      )}

      {textSheet && (
        <EditSheet
          {...sheetProps}
          key={editing}
          title={textSheet.title}
          check={textSheet.check}
          start={Object.fromEntries(textKeys.map((key) => [key, currentText[key]]))}
          onSave={saveText}
          onReset={
            textKeys.some((key) => savedText[key])
              ? () => saveText(Object.fromEntries(textKeys.map((key) => [key, originalText[key]])))
              : null
          }
        >
          {(form, change) => (
            <>
              {textSheet.hint && <p className="quiet">{textSheet.hint}</p>}
              {textSheet.hideKey && (
                <label className="check">
                  <input type="checkbox" checked={form[textSheet.hideKey] !== "no"} onChange={(e) => change({ [textSheet.hideKey]: e.target.checked ? "yes" : "no" })} />
                  {textSheet.hideLabel}
                </label>
              )}
              {textSheet.fields.map(([key, label, maxLength]) => (
                <TextField
                  key={key}
                  label={label}
                  value={form[key]}
                  maxLength={maxLength}
                  isLong={maxLength > 100}
                  inputMode={key === "rating" ? "decimal" : undefined}
                  placeholder={{ quote: "What a real customer told you", quoteName: "Their name", stat1: "5,000+", stat2: "1,200+", rating: "4.8" }[key] || originalText[key]}
                  onChange={(value) => change({ [key]: value })}
                />
              ))}
              {editing !== "stats" && editing !== "quote" && <p className="quiet">Leave a box empty to use the original words.</p>}
            </>
          )}
        </EditSheet>
      )}

      {review && (
        <EditSheet
          {...sheetProps}
          key={editing}
          title={isNewReview ? "Add a review" : "Edit review"}
          start={{ ...review, place: isNewReview ? 0 : reviews.indexOf(review) }}
          check={(form) => (!form.review.trim() ? "Add what the customer said" : !form.name.trim() ? "Add the customer's name" : "")}
          onSave={(form) =>
            saveReviews(
              isNewReview ? "Review added" : "Review updated",
              withReview(isNewReview ? { ...form, id: Date.now().toString(36) } : form)
            )
          }
          onDelete={isNewReview ? null : () => saveReviews("Review deleted", reviews.filter((item) => item.id !== review.id))}
        >
          {(form, change, setIsUploading) => (
            <>
              <TextField label="What they said" value={form.review} maxLength={600} isLong onChange={(value) => change({ review: value })} />
              <TextField label="Customer name" value={form.name} maxLength={60} onChange={(name) => change({ name })} />
              <TextField label="City" value={form.city} maxLength={60} onChange={(city) => change({ city })} />
              <div>
                <span className="field-label">Stars</span>
                <div className="stars" role="group" aria-label="Stars">
                  {[1, 2, 3, 4, 5].map((count) => (
                    <button key={count} type="button" className={count <= form.rating ? "is-on" : ""} aria-pressed={count === form.rating} aria-label={`${count} star${count > 1 ? "s" : ""}`} onClick={() => change({ rating: count })}><Star /></button>
                  ))}
                </div>
              </div>
              {places > 1 && (
                <label>
                  Place in the row
                  <select value={form.place} onChange={(e) => change({ place: Number(e.target.value) })}>
                    {Array.from({ length: places }, (_, i) => <option key={i} value={i}>{i === 0 ? "1 (shown first)" : i + 1}</option>)}
                  </select>
                </label>
              )}
              <TextField label="What they bought" value={form.set} maxLength={80} onChange={(set) => change({ set })} />
              <PhotoPicker
                value={form.image}
                suggestions={suggestions}
                onBusyChange={setIsUploading}
                onPick={({ image, name }) => change({ image, ...(name && { set: name }) })}
              />
              <label className="check">
                <input type="checkbox" checked={form.verified} onChange={(e) => change({ verified: e.target.checked })} />
                Show "Verified Order"
              </label>
              <p className="quiet">Only turn this on if you've matched the review to a real order.</p>
            </>
          )}
        </EditSheet>
      )}
    </div>
  );
};
