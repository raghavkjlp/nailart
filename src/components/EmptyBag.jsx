import React from "react";
import { Sparkles } from "lucide-react";
import { homeText } from "../data/homeContent.js";
import { itemPath } from "../utils/pages.js";
import { BagArt } from "./BagArt.jsx";
import { PageLink } from "./PageLink.jsx";
import { Photo } from "./Photo.jsx";

const HEART = "M12 21C5 16.200 1.500 12.700 1.500 8.300A5.500 5.500 0 0 1 12 6a5.500 5.500 0 0 1 10.500 2.300C22.500 12.700 19 16.200 12 21Z";

/** What the bag shows before anything is in it: the letter's paper, a full little bag, and a few things to start with */
export const EmptyBag = ({ siteSettings, picks, onExploreShop, onExploreJewellery, onOpenQuiz, onOpenProduct }) => {
  const text = homeText(siteSettings);
  return (
    <div className="empty-bag">
      <div className="empty-card">
        <div className="empty-art" aria-hidden="true">
          <BagArt />
          {[0, 1, 2, 3].map((i) => <svg key={i} className="empty-heart" viewBox="0 0 24 24"><path d={HEART} /></svg>)}
        </div>
        <span className="paper-script">{text.bagScript}</span>
        <h4>{text.bagTitle}</h4>
        <p>{text.bagLine}</p>
        <div className="empty-actions">
          <button type="button" className="glam-btn" onClick={onExploreShop}>Shop nails</button>
          <button type="button" className="glam-btn is-light" onClick={onExploreJewellery}>Jewellery</button>
        </div>
        <button type="button" className="empty-quiz" onClick={onOpenQuiz}><Sparkles />Not sure? Find your vibe</button>
      </div>

      {picks.length > 0 && (
        <>
          <h5>{text.bagPicksTitle}</h5>
          <div className="empty-picks">
            {picks.map((item) => (
              <PageLink key={item.id} to={itemPath(item.page, item)} onGo={() => onOpenProduct(item)}>
                <Photo src={item.image} alt="" />
                <b>{item.name}</b>
                <span>₹{item.price}</span>
              </PageLink>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
