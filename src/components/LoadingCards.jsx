import React from "react";

/** Soft empty cards that hold the place until the real products arrive */
export const LoadingCards = ({ className, count = 6 }) => (
  <>
    <p className="sr-only" role="status">Loading our latest designs</p>
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="ghost-card" style={{ "--n": i }}><i /><b /><b /><u /></div>
      ))}
    </div>
  </>
);

/** When the shop could not be reached and there is nothing saved to show */
export const LoadFailed = ({ what, onRetry }) => (
  <div className="shop-empty" role="alert">
    <h2>We couldn't load {what}</h2>
    <p>Please check your internet and try again.</p>
    <div><button type="button" className="glam-btn" onClick={onRetry}>Try again</button></div>
  </div>
);
