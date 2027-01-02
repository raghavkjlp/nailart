import { lightPhoto } from "./lightPhoto.js";
import { slugify } from "../../server/utils/slugs.js";

// Every page's address and what Google and WhatsApp show for it.
// Used by the shop, by the build (index.html) and by api/page.js.

export const SITE = "https://www.gamesofgloss.com";
const LOGO = "/images/logo/share.jpg";

export const PAGES = {
  home: {
    path: "/",
    title: "Games of Gloss | Press-On Nails & Jewellery in India",
    description: "Handmade press-on nails with a free prep kit. Salon finish in 10 minutes, reusable up to 5 times. Plus rings and jhumkas. Free delivery in India over ₹999.",
    image: LOGO
  },
  shop: {
    path: "/nails",
    title: "Handcrafted Press-On Nails | Games of Gloss",
    description: "Shop handcrafted press-on nail sets in almond, square, coffin, oval and stiletto shapes. Every set comes with glue, adhesive tabs and a prep kit. Delivered across India.",
    image: "/images/hero_nail.jpg"
  },
  jewellery: {
    path: "/jewellery",
    title: "Rings, Necklaces & Jhumkas | Games of Gloss",
    description: "Shop adjustable and rotating rings, necklaces, festive jhumkas and western earrings, picked to go with your press-on nails. Delivered across India.",
    image: LOGO
  },
  about: {
    path: "/about",
    title: "About Us | Games of Gloss",
    description: "Meet Games of Gloss: handcrafted press-on nails, statement jewellery and little luxuries, made with love in India.",
    image: LOGO
  },
  wishlist: {
    path: "/wishlist",
    title: "My Wishlist | Games of Gloss",
    description: "The nail sets and jewellery you've saved at Games of Gloss.",
    image: LOGO,
    isPersonal: true // different for everyone, so Google is asked to leave it out
  },
  contact: {
    path: "/contact",
    title: "Contact Us | Games of Gloss",
    description: "Questions about an order, nail sizing or a bridal set? Message Games of Gloss on WhatsApp, Instagram or email.",
    image: LOGO
  }
};

/** Which page an address is, and which product is open on it */
export const placeAt = (pathname) => {
  const [first = "", slug = "", ...more] = pathname.split("/").filter(Boolean);
  const page = Object.keys(PAGES).find((id) => PAGES[id].path === `/${first}`);
  const isKnown = Boolean(page) && !more.length && (!slug || page === "shop" || page === "jewellery");
  return isKnown ? { page, slug, isKnown } : { page: "home", slug: "", isKnown };
};

export const itemPath = (page, item) => `${PAGES[page].path}/${item.slug || slugify(item.name) || slugify(item.customId || item.id)}`;

export const itemTitle = (page, item) =>
  `${item.name}${page === "shop" && !/nail/i.test(item.name) ? " Press-On Nails" : ""} | Games of Gloss`;

const shorten = (text, max) => {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
};

/** A photo WhatsApp can show: a full address, a JPG and not too heavy */
const sharePhoto = (src) => {
  const photo = lightPhoto(src || LOGO, 1200);
  if (photo.startsWith("/images/light/")) return SITE + src; // the JPG it was made from
  if (photo.startsWith("/")) return SITE + photo;
  if (photo.includes("ik.imagekit.io") && photo.includes("c-at_max,q-80")) return `${photo},f-jpg`;
  return photo;
};

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** JSON that can't close the script tag it sits in */
export const safeJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

const shopData = {
  "@context": "https://schema.org",
  "@graph": [
    // The name Google shows above the link, instead of the web address
    {
      "@type": "WebSite",
      name: "Games of Gloss",
      alternateName: ["GamesofGloss", "gamesofgloss.com"],
      url: `${SITE}/`
    },
    {
      "@type": "OnlineStore",
      name: "Games of Gloss",
      url: `${SITE}/`,
      logo: `${SITE}/images/logo/icon-180.png`,
      image: SITE + LOGO,
      sameAs: ["https://www.instagram.com/games_of_gloss/"]
    }
  ]
};

// Ratings are left out on purpose: the ones saved on products are starting values, not from customers
const productData = (page, item, url, description) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: item.name,
  description,
  image: [...new Set([item.image, ...(item.gallery || [])].filter(Boolean).map(sharePhoto))],
  sku: String(item.customId || item.id || item._id),
  category: page === "shop" ? "Press-on nails" : item.category,
  brand: { "@type": "Brand", name: "Games of Gloss" },
  offers: {
    "@type": "Offer",
    url,
    priceCurrency: "INR",
    price: item.price,
    itemCondition: "https://schema.org/NewCondition",
    availability: `https://schema.org/${item.isAvailable === false ? "OutOfStock" : "InStock"}`
  }
});

/** The part of <head> that says what a page is. Everything from a product is escaped. */
export const pageHead = (page, item) => {
  const about = PAGES[page];
  const url = SITE + (item ? itemPath(page, item) : about.path);
  const text = item?.shortDescription || item?.longDescription;
  const title = item ? itemTitle(page, item) : about.title;
  const description = item ? shorten(text || about.description, 160) : about.description;
  const shareTitle = item ? `${item.name}, ₹${item.price}` : title;
  const image = sharePhoto(item ? item.image : about.image);
  const data = item ? productData(page, item, url, shorten(item.longDescription || text || about.description, 4000)) : page === "home" && shopData;

  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    ${about.isPersonal ? '<meta name="robots" content="noindex" />' : ""}
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:site_name" content="Games of Gloss" />
    <meta property="og:type" content="${item ? "product" : "website"}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:title" content="${escapeHtml(shareTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    ${data ? `<script type="application/ld+json">${safeJson(data)}</script>` : ""}
    `;
};

/** For an address with nothing on it */
export const missingHead = `
    <title>Page not found | Games of Gloss</title>
    <meta name="robots" content="noindex" />
    `;

// index.html marks where that part starts and ends
const START = "<!-- page -->";
const END = "<!-- /page -->";

export const withHead = (html, head) => {
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start < 0 || end < start) throw new Error("index.html has lost its page markers");
  return html.slice(0, start + START.length) + head + html.slice(end);
};
