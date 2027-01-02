import React from "react";
import { HeroSection } from "./HeroSection.jsx";
import { FeaturedCollections } from "./FeaturedCollections.jsx";
import { BestsellersSection } from "./BestsellersSection.jsx";
import { BrandStory } from "./BrandStory.jsx";
import { NailLayers } from "./NailLayers.jsx";
import { QuizBanner } from "./QuizBanner.jsx";
import { TenMinuteNails } from "./TenMinuteNails.jsx";
import { WhatsInTheBox } from "./WhatsInTheBox.jsx";
import { CustomerReviews } from "./CustomerReviews.jsx";

// Used by the shop and by the admin's homepage editor, so both always show the same page.
// onEdit is only passed by the editor.
export const HomePage = ({
  siteSettings,
  products,
  shopStatus,
  onRetryShop,
  wishlist,
  onOpenQuiz,
  onOpenCustomOrder,
  onExploreShop,
  onSelectCollection,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
  onEdit
}) => (
  <>
    <HeroSection
      siteSettings={siteSettings}
      onOpenQuiz={onOpenQuiz}
      onExploreShop={onExploreShop}
      onEdit={onEdit}
    />
    <FeaturedCollections
      collectionCovers={siteSettings?.collectionCovers}
      onSelectCollection={onSelectCollection}
      onOpenCustomOrder={onOpenCustomOrder}
      onEdit={onEdit}
    />
    <BestsellersSection
      products={products}
      status={shopStatus}
      onRetry={onRetryShop}
      siteSettings={siteSettings}
      onQuickView={onQuickView}
      onAddToCart={onAddToCart}
      wishlist={wishlist}
      onToggleWishlist={onToggleWishlist}
      onExploreShop={onExploreShop}
      onEdit={onEdit}
    />
    <NailLayers siteSettings={siteSettings} onEdit={onEdit} />
    <QuizBanner onOpenQuiz={onOpenQuiz} />
    <WhatsInTheBox siteSettings={siteSettings} onEdit={onEdit} />
    <TenMinuteNails />
    <BrandStory />
    <CustomerReviews siteSettings={siteSettings} onEdit={onEdit} />
  </>
);
