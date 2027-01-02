import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PAGES, placeAt } from "./pages.js";

// The admin stays at #admin. A product opens over the page it was picked from, which history.state remembers.
const read = () => {
  if (window.location.hash === "#admin") return { tab: "admin", page: "admin", slug: "" };
  const { page, slug } = placeAt(window.location.pathname);
  return { tab: (slug && history.state?.under) || page, page, slug };
};

/** Where the visitor is, from the address bar, so links and the back button work as on any website */
export const usePlace = () => {
  const [place, setPlace] = useState(read);
  const scrollTo = useRef(0);
  const isGoingBack = useRef(false);

  useEffect(() => {
    const onPop = () => {
      isGoingBack.current = false;
      scrollTo.current = history.state?.y || 0;
      setPlace(read());
    };
    window.addEventListener("popstate", onPop); // also fires when #admin is typed
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // A new page opens at its top, and going back returns to the same spot
  useLayoutEffect(() => { window.scrollTo({ top: scrollTo.current, behavior: "instant" }); }, [place.tab]);

  const go = useCallback((path, { under, replace = false } = {}) => {
    if (path === window.location.pathname + window.location.hash) return;
    if (replace) {
      history.replaceState({ under }, "", path);
    } else {
      history.replaceState({ ...history.state, y: window.scrollY }, "");
      history.pushState({ under, cameFromShop: true }, "", path);
    }
    scrollTo.current = 0;
    setPlace(read());
  }, []);

  /** Closes the open product: back to where it was opened, or to the full list for someone who came by link */
  const closeItem = useCallback(() => {
    const { page, slug } = placeAt(window.location.pathname);
    if (!slug || isGoingBack.current) return;
    if (history.state?.cameFromShop) {
      isGoingBack.current = true;
      history.back();
    } else {
      go(PAGES[page].path, { replace: true });
    }
  }, [go]);

  /** Back to the page she came from, or home for someone who came straight here */
  const goBack = useCallback(() => {
    if (history.state?.cameFromShop) history.back();
    else go(PAGES.home.path);
  }, [go]);

  return { ...place, go, goBack, closeItem };
};
