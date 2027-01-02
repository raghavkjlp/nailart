import mongoose from "mongoose";

export const DEFAULT_FEATURED_SET = {
  label: "Featured Signature Set",
  title: "Glazed Goddess Almond",
  image: "/images/hero_nail.jpg"
};

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true
    },
    featuredSet: {
      label: {
        type: String,
        trim: true,
        default: DEFAULT_FEATURED_SET.label
      },
      title: {
        type: String,
        trim: true,
        default: DEFAULT_FEATURED_SET.title
      },
      image: {
        type: String,
        trim: true,
        default: DEFAULT_FEATURED_SET.image
      }
    },
    collectionCovers: {
      type: Map,
      of: String,
      default: () => ({})
    },
    // Wording the admin has changed; anything missing uses the site's built-in text
    homeText: {
      type: Map,
      of: String,
      default: () => ({})
    },
    // Ids of the nail sets on the homepage, in order. Empty means the first ones in the shop.
    favourites: {
      type: [String],
      default: []
    },
    // Ids of the nails and jewellery an empty bag suggests. Empty means the first homepage favourites.
    bagPicks: {
      type: [String],
      default: []
    },
    // null means the built-in reviews; checked in routes/settings.js
    reviews: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    // The About page works the same way: changed wording and photo links, and its questions
    aboutText: {
      type: Map,
      of: String,
      default: () => ({})
    },
    faqs: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
