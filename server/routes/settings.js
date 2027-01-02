import express from "express";
import SiteSettings, { DEFAULT_FEATURED_SET } from "../models/SiteSettings.js";
import { requireAdmin } from "../middleware/auth.js";
import { publicSlices } from "../services/wheel.js";

const router = express.Router();

const TEXT_LIMITS = {
  line1: 40,
  line2: 40,
  line3: 40,
  intro: 400,
  showQuote: 3,
  quote: 200,
  quoteName: 60,
  favTitle: 60,
  favIntro: 200,
  reviewsTitle: 80,
  reviewsIntro: 200,
  showStats: 3,
  stat1: 12,
  stat1Label: 40,
  stat2: 12,
  stat2Label: 40,
  rating: 4,
  ratingLabel: 40,
  bagScript: 24,
  bagTitle: 40,
  bagLine: 100,
  showBagPicks: 3,
  bagPicksTitle: 40
};
const MAX_FAVOURITES = 6;
const MAX_BAG_PICKS = 6;
const MAX_REVIEWS = 30;
const MAX_FAQS = 20;

// The About page and "What's in the box"; the site's wording is in src/data/aboutContent.js
const ABOUT_LIMITS = {
  open1: 40, open2: 40, open3: 20, welcome: 500,
  bornTitle: 80, bornText: 300, belief: 300, made1: 400, made2: 400,
  promiseTitle: 40, promiseScript: 20, layersTitle: 60,
  boxTitle: 60, boxIntro: 200, boxNote: 200,
  noteText: 200, noteEm: 200, noteLove: 30, noteSigned: 60,
  faqTitle: 60, faqIntro: 200, endTitle: 60, endScript: 20
};
for (const i of [1, 2, 3]) {
  Object.assign(ABOUT_LIMITS, { [`promise${i}Title`]: 60, [`promise${i}Text`]: 300, [`promise${i}Tag`]: 40, [`layer${i}Title`]: 60, [`layer${i}Text`]: 300 });
}
for (const i of [1, 2, 3, 4, 5, 6]) Object.assign(ABOUT_LIMITS, { [`box${i}Title`]: 40, [`box${i}Text`]: 100 });
const ABOUT_PHOTOS = ["openPhoto", "madePhoto", "promise1Photo", "promise2Photo", "promise3Photo"];
for (const key of ABOUT_PHOTOS) ABOUT_LIMITS[key] = 1000;

const cleanText = (value, limit) => (typeof value === "string" ? value.trim().slice(0, limit) : "");

const cleanReview = (review) => ({
  id: cleanText(review?.id, 40),
  name: cleanText(review?.name, 60),
  city: cleanText(review?.city, 60),
  set: cleanText(review?.set, 80),
  review: cleanText(review?.review, 600),
  image: cleanText(review?.image, 1000),
  rating: Math.min(5, Math.max(1, Math.round(Number(review?.rating)) || 5)),
  verified: review?.verified === true
});

const cleanFaq = (faq) => ({
  id: cleanText(faq?.id, 40),
  question: cleanText(faq?.question, 160),
  answer: cleanText(faq?.answer, 1500)
});

/** Saved wording with the changes applied; a blank goes back to the built-in wording */
const withText = (saved, changes, limits) => {
  const next = { ...saved };
  for (const [key, limit] of Object.entries(limits)) {
    if (changes?.[key] === undefined) continue;
    const value = cleanText(changes[key], limit);
    if (value) next[key] = value;
    else delete next[key];
  }
  return next;
};

const toObject = (map) => (map instanceof Map ? Object.fromEntries(map) : map || {});

const serializeSettings = (doc) => {
  if (!doc) {
    return {
      featuredSet: { ...DEFAULT_FEATURED_SET },
      collectionCovers: {},
      homeText: {},
      favourites: [],
      bagPicks: [],
      reviews: null,
      aboutText: {},
      faqs: null
    };
  }
  return {
    featuredSet: {
      label: doc.featuredSet?.label || DEFAULT_FEATURED_SET.label,
      title: doc.featuredSet?.title || DEFAULT_FEATURED_SET.title,
      image: doc.featuredSet?.image || DEFAULT_FEATURED_SET.image
    },
    collectionCovers: toObject(doc.collectionCovers),
    homeText: toObject(doc.homeText),
    favourites: doc.favourites || [],
    bagPicks: doc.bagPicks || [],
    reviews: doc.reviews || null,
    aboutText: toObject(doc.aboutText),
    faqs: doc.faqs || null
  };
};

/**
 * Public: Get homepage & storefront settings
 * GET /api/settings
 */
router.get("/", async (req, res) => {
  try {
    const [doc, wheel] = await Promise.all([SiteSettings.findOne({ key: "default" }).lean(), publicSlices()]);
    return res.json({
      success: true,
      settings: { ...serializeSettings(doc), wheel }
    });
  } catch (error) {
    console.error("Fetch site settings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load site settings"
    });
  }
});

/**
 * Admin: Update homepage and About page photos, wording, reviews and questions (only what is sent changes)
 * PUT /api/settings or PUT /api/admin/settings
 */
router.put("/", requireAdmin, async (req, res) => {
  try {
    const { featuredSet, collectionCovers, homeText, favourites, bagPicks, reviews, aboutText, faqs } = req.body || {};

    const existing = await SiteSettings.findOne({ key: "default" });
    const current = serializeSettings(existing);

    const nextFeaturedSet = {
      label:
        typeof featuredSet?.label === "string" && featuredSet.label.trim()
          ? featuredSet.label.trim()
          : current.featuredSet.label,
      title:
        typeof featuredSet?.title === "string" && featuredSet.title.trim()
          ? featuredSet.title.trim()
          : current.featuredSet.title,
      image:
        typeof featuredSet?.image === "string" && featuredSet.image.trim()
          ? featuredSet.image.trim()
          : current.featuredSet.image
    };

    const nextCovers = { ...current.collectionCovers };
    if (collectionCovers && typeof collectionCovers === "object") {
      for (const [id, url] of Object.entries(collectionCovers)) {
        if (typeof url === "string" && url.trim()) {
          nextCovers[id] = url.trim();
        } else {
          delete nextCovers[id];
        }
      }
    }

    if (ABOUT_PHOTOS.some((key) => aboutText?.[key] && !/^(https?:\/\/|\/)/.test(cleanText(aboutText[key], 1000)))) {
      return res.status(400).json({ success: false, message: "That photo link isn't a web address" });
    }

    const isPicks = (ids, max) => Array.isArray(ids) && ids.length <= max && new Set(ids).size === ids.length &&
      ids.every((id) => typeof id === "string" && /^[\w-]{1,100}$/.test(id));
    if (favourites !== undefined && !isPicks(favourites, MAX_FAVOURITES)) {
      return res.status(400).json({ success: false, message: `Choose up to ${MAX_FAVOURITES} different sets` });
    }
    if (bagPicks !== undefined && !isPicks(bagPicks, MAX_BAG_PICKS)) {
      return res.status(400).json({ success: false, message: `Choose up to ${MAX_BAG_PICKS} different things for the bag` });
    }

    let nextReviews = current.reviews;
    if (reviews === null) {
      nextReviews = null;
    } else if (reviews !== undefined) {
      if (!Array.isArray(reviews) || reviews.length > MAX_REVIEWS) {
        return res.status(400).json({ success: false, message: `You can show up to ${MAX_REVIEWS} reviews` });
      }
      nextReviews = reviews.map(cleanReview);
      if (nextReviews.some((review) => !review.id || !review.name || !review.review)) {
        return res.status(400).json({ success: false, message: "Every review needs a name and some text" });
      }
    }

    let nextFaqs = current.faqs;
    if (faqs === null) {
      nextFaqs = null;
    } else if (faqs !== undefined) {
      if (!Array.isArray(faqs) || faqs.length > MAX_FAQS) {
        return res.status(400).json({ success: false, message: `You can show up to ${MAX_FAQS} questions` });
      }
      nextFaqs = faqs.map(cleanFaq);
      if (nextFaqs.some((faq) => !faq.id || !faq.question || !faq.answer)) {
        return res.status(400).json({ success: false, message: "Every question needs an answer" });
      }
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "default" },
      {
        $set: {
          key: "default",
          featuredSet: nextFeaturedSet,
          collectionCovers: nextCovers,
          homeText: withText(current.homeText, homeText, TEXT_LIMITS),
          favourites: favourites ?? current.favourites,
          bagPicks: bagPicks ?? current.bagPicks,
          reviews: nextReviews,
          aboutText: withText(current.aboutText, aboutText, ABOUT_LIMITS),
          faqs: nextFaqs
        }
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({
      success: true,
      message: "Homepage settings saved to MongoDB Atlas!",
      settings: { ...serializeSettings(updated), wheel: await publicSlices() }
    });
  } catch (error) {
    console.error("Update site settings error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save site settings"
    });
  }
});

export default router;
