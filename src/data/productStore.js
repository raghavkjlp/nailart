// ============================================================================
// GAMES OF GLOSS — ATELIER PRODUCT STORE (MONGODB ATLAS + IMAGEKIT SYNC)
// Centralized, persistent catalog management with MongoDB API & dynamic updates
// ============================================================================

import { fetchProductsFromDb } from "../services/api.js";

const STORAGE_KEY = "gog_products";
const OLD_KEY = "gog_products_catalog"; // could hold demo sets that were never for sale
const STORAGE_EVENT = "gog_products_updated";

/**
 * The products the shop last sent to this device. Empty on a first visit.
 */
export const getStoredProducts = () => {
  try {
    localStorage.removeItem(OLD_KEY);
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (err) {
    console.error("Failed to read products from localStorage:", err);
    return [];
  }
};

/**
 * Save products to cache and broadcast an update event
 */
export const saveStoredProducts = (products) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: products }));
    return true;
  } catch (err) {
    console.error("Failed to save products to localStorage:", err);
    return false;
  }
};

/**
 * Load fresh products from MongoDB Atlas. Fails when the shop can't be reached.
 */
export const syncProductsWithDb = async () => {
  const products = await fetchProductsFromDb();
  saveStoredProducts(products);
  return products;
};

/**
 * Subscribe to product catalog changes
 */
export const subscribeProducts = (callback) => {
  const handler = (event) => {
    callback(event.detail || getStoredProducts());
  };
  window.addEventListener(STORAGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STORAGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
};
