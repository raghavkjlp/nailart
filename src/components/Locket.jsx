import React from "react";
import { lightPhoto } from "../utils/lightPhoto.js";

const HEART = "M60 107C22 81 5 61 5 37A28.500 28.500 0 0 1 60 23A28.500 28.500 0 0 1 115 37C115 61 98 81 60 107Z";
const INNER = "M60 94C29 73 15.500 56 15.500 38.500A20.500 20.500 0 0 1 60 32A20.500 20.500 0 0 1 104.500 38.500C104.500 56 91 73 60 94Z";
const GEM = "M60 73C47 64 41 57.500 41 50A10.300 10.300 0 0 1 60 46A10.300 10.300 0 0 1 79 50C79 57.500 73 64 60 73Z";

/** The locket's colours, on the page once however many lockets there are */
export const LocketShades = () => (
  <svg className="sr-only" aria-hidden="true"><defs>
    <linearGradient id="locket-gold" x1="0.05" y1="0" x2="0.9" y2="1">
      <stop stopColor="#fff3cf" /><stop offset="0.28" stopColor="#ecc67e" /><stop offset="0.52" stopColor="#cf9c4c" /><stop offset="0.72" stopColor="#f3d699" /><stop offset="1" stopColor="#a06a2a" />
    </linearGradient>
    <linearGradient id="locket-rim" x1="0" y1="0" x2="1" y2="1">
      <stop stopColor="#fffaf0" /><stop offset="0.5" stopColor="#d7a958" /><stop offset="1" stopColor="#8c5a20" />
    </linearGradient>
    <radialGradient id="locket-silk" cx="0.42" cy="0.3" r="0.8">
      <stop stopColor="#fff" /><stop offset="0.6" stopColor="#ffe3ec" /><stop offset="1" stopColor="#f5b5c9" />
    </radialGradient>
    <linearGradient id="locket-gem" x1="0.1" y1="0" x2="0.7" y2="1">
      <stop stopColor="#ffc2d6" /><stop offset="0.45" stopColor="#e2608d" /><stop offset="1" stopColor="#8e234c" />
    </linearGradient>
    <clipPath id="locket-slot"><path d={INNER} /></clipPath>
    <clipPath id="locket-jewel"><path d={JEWEL} /></clipPath>
  </defs></svg>
);

/** The closed lid: polished gold, engraved leaves and a pink heart gem */
export const LocketFront = (props) => (
  <svg viewBox="0 0 120 110" aria-hidden="true" {...props}>
    <circle cx="60" cy="13" r="7" fill="none" stroke="url(#locket-gold)" strokeWidth="4" />
    <path d={HEART} fill="url(#locket-gold)" stroke="url(#locket-rim)" strokeWidth="3" />
    <path d={INNER} fill="none" stroke="#8c5a20" strokeOpacity="0.5" strokeWidth="1.200" />
    <path d={INNER} fill="none" stroke="#fff8e2" strokeWidth="1.800" strokeDasharray="0.100 5.100" strokeLinecap="round" transform="translate(0.600 0.800)" />
    {[1, -1].map((side) => (
      <g key={side} transform={`translate(60 0) scale(${side} 1)`} fill="none" stroke="#8c5a20" strokeOpacity="0.6" strokeWidth="1.300" strokeLinecap="round">
        <path d="M6 82C18 76 31 64 34 50C36 40 29 33 23 37C18 41 22 47 26 44" />
        <path d="M17 76C18 70 22 67 27 67C26 72 22 76 17 76ZM28 65C27 59 30 55 35 53C36 58 33 63 28 65Z" fill="#8c5a20" fillOpacity="0.28" strokeWidth="0.900" />
      </g>
    ))}
    <path d={GEM} fill="url(#locket-gem)" stroke="url(#locket-rim)" strokeWidth="2.600" />
    <path d="M60 46 52 53 60 73 68 53ZM41.500 51 52 53M78.500 51 68 53" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.900" />
    <path d="M45 50C45 46 48 44 51 44" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="2.200" strokeLinecap="round" />
    <path d="M13 35C13 22 22 14 33 14" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.600" strokeLinecap="round" />
  </svg>
);

/** An open half: a gold rim round pink silk, with a photo or a few words on it */
export const LocketInside = ({ photo, children }) => (
  <svg viewBox="0 0 120 110" aria-hidden="true">
    <path d={HEART} fill="url(#locket-gold)" stroke="url(#locket-rim)" strokeWidth="3" />
    <path d={INNER} fill="url(#locket-silk)" />
    {photo ? <image href={lightPhoto(photo, 640)} x="12" y="12" width="96" height="88" preserveAspectRatio="xMidYMid slice" clipPath="url(#locket-slot)" /> : (
      <>
        <path d={INNER} transform="translate(60 60) scale(0.88) translate(-60 -60)" fill="none" stroke="#d7a958" strokeWidth="1.700" strokeDasharray="0.100 4.600" strokeLinecap="round" />
        {children}
      </>
    )}
    <path d={INNER} fill="none" stroke="#8c5a20" strokeOpacity="0.55" strokeWidth="1.600" />
    <path d="M21 38C21 28 28 22.500 36 22.500" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.600" strokeLinecap="round" />
  </svg>
);

export const LocketWish = () => <text x="60" y="65" textAnchor="middle" className="locket-word">xoxo</text>;

const JEWEL = "M60 84C42 71 33 61.500 33 50.500A14.500 14.500 0 0 1 60 44.500A14.500 14.500 0 0 1 87 50.500C87 61.500 78 71 60 84Z";

/** A cut pink gem in a gold setting, each facet catching the light its own way */
export const LocketHeart = () => (
  <g className="locket-beat">
    <path d={JEWEL} fill="url(#locket-gem)" stroke="url(#locket-rim)" strokeWidth="5" />
    <g clipPath="url(#locket-jewel)">
      <path d="M33 50 44 34 54 46 45 53Z" fill="#fff" opacity="0.55" /><path d="M44 34 60 44 60 51 54 46Z" fill="#fff" opacity="0.28" />
      <path d="M60 44 76 34 66 46 60 51Z" fill="#fff" opacity="0.42" /><path d="M76 34 90 50 75 53 66 46Z" fill="#fff" opacity="0.14" />
      <path d="M33 50 45 53 50 63 40 70Z" fill="#fff" opacity="0.2" /><path d="M40 70 50 63 60 72 60 86Z" fill="#6b1f3f" opacity="0.22" />
      <path d="M87 50 75 53 70 63 80 70Z" fill="#6b1f3f" opacity="0.2" /><path d="M80 70 70 63 60 72 60 86Z" fill="#6b1f3f" opacity="0.42" />
      <path d="M45 53 54 46 60 51 66 46 75 53 70 63 60 72 50 63Z" fill="#ff9fc0" opacity="0.5" /><path d="M45 53 54 46 60 51 50 63Z" fill="#fff" opacity="0.38" />
      <path d="M33 50 45 53 50 63 60 72 70 63 75 53 87 50M44 34 54 46 60 51 66 46 76 34M45 53 54 46M66 46 75 53M50 63 40 70M70 63 80 70M60 72V86M60 44V51" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.700" />
    </g>
    <path d="M38 50C38 45 41 41.500 46 41" fill="none" stroke="#fff" strokeOpacity="0.95" strokeWidth="2.400" strokeLinecap="round" />
    <path className="locket-twinkle" d="M79 33C79.900 38.500 81.500 40.100 87 41 81.500 41.900 79.900 43.500 79 49 78.100 43.500 76.500 41.900 71 41 76.500 40.100 78.100 38.500 79 33Z" fill="#fff" />
  </g>
);
