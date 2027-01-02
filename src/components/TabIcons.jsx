import React from "react";

// The bottom bar's own pictures. They share one light (top left), one rose gloss and one metal gold.
// Their colours, kept apart from the bar because a browser may not use ones from a part that is hidden.
export const TabShades = () => (
  <svg className="sr-only" aria-hidden="true"><defs>
    <linearGradient id="tab-gold" x1="0" y1="0" x2="1" y2="0.35">
      <stop stopColor="#b17a34" /><stop offset="0.22" stopColor="#efcf8e" /><stop offset="0.38" stopColor="#fff5d6" />
      <stop offset="0.6" stopColor="#dcb166" /><stop offset="1" stopColor="#a56d2b" />
    </linearGradient>
    <linearGradient id="tab-rose" x1="0.1" y1="0" x2="0.5" y2="1">
      <stop stopColor="#ffb0c9" /><stop offset="0.45" stopColor="#e56f96" /><stop offset="1" stopColor="#ad3561" />
    </linearGradient>
    <linearGradient id="tab-petal" x1="0.1" y1="0" x2="0.4" y2="1">
      <stop stopColor="#ffd0de" /><stop offset="1" stopColor="#ea7fa3" />
    </linearGradient>
    <linearGradient id="tab-cream" x1="0" y1="0" x2="0" y2="1">
      <stop stopColor="#fff" /><stop offset="1" stopColor="#ffd3e0" />
    </linearGradient>
    <linearGradient id="tab-awning" x1="0" y1="0" x2="0" y2="1">
      <stop stopColor="#fff6f9" /><stop offset="1" stopColor="#f9bdcf" />
    </linearGradient>
    <radialGradient id="tab-shine" cx="0.34" cy="0.2" r="0.62">
      <stop stopColor="#fff" stopOpacity="0.62" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
  </defs></svg>
);

const stripe = (i) => `M${10 + i * 5.6} 5h5.600L${5 + (i + 1) * 7.6} 17v2a3.800 3.800 0 0 1-7.600 0v-2Z`;

const ART = {
  home: (
    <>
      <path d="M9 18h30v21.500a4.500 4.500 0 0 1-4.500 4.500h-21A4.500 4.500 0 0 1 9 39.500Z" fill="url(#tab-cream)" stroke="#f0a9c0" strokeWidth="0.9" />
      <path d="M9.500 19h29v6.500c-9 2.300-20 2.300-29 0Z" fill="#d9698f" opacity="0.28" />
      <path d="M18.500 44V33.500a5.500 5.500 0 0 1 11 0V44Z" fill="#ffe9ae" />
      <g className="door">
        <path d="M18.500 44V33.500a5.500 5.500 0 0 1 11 0V44Z" fill="url(#tab-gold)" />
        <circle cx="26.700" cy="37.500" r="0.900" fill="#8c5a20" />
      </g>
      <g className="awning">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={stripe(i)} fill={i % 2 ? "url(#tab-awning)" : "url(#tab-rose)"} />)}
      </g>
      <rect x="8.500" y="3.200" width="31" height="4" rx="2" fill="url(#tab-gold)" />
    </>
  ),
  shop: (
    <>
      <g className="cap">
        <path d="M23 21h2v11h-2Z" fill="#8c5a20" />
        <path d="M22.500 31h3l.5 5.500a2 2 0 0 1-4 0Z" fill="#c0547c" />
        <path d="M19.600 5.500A2.300 2.300 0 0 1 21.900 3.400h4.200a2.300 2.300 0 0 1 2.300 2.100L29.600 20H18.400Z" fill="url(#tab-gold)" />
        <rect x="17.300" y="19" width="13.400" height="4" rx="1.400" fill="url(#tab-gold)" />
      </g>
      <path d="M18.500 23h11c.3 1.400 1.600 3.300 3.700 4.400 3.100 1.700 5.300 4.100 5.300 7.900v3.900a6.300 6.300 0 0 1-6.300 6.300H15.800a6.300 6.300 0 0 1-6.300-6.300v-3.900c0-3.800 2.200-6.200 5.300-7.900 2.100-1.100 3.400-2 3.700-4.400Z" fill="url(#tab-rose)" />
      <path d="M35.500 33.500v4.800a3.800 3.800 0 0 1-3.800 3.800H24" fill="none" stroke="#ffc4d6" strokeOpacity="0.55" strokeWidth="1.500" strokeLinecap="round" />
      <path d="M13.700 34.800c0-2.800 1.500-4.300 3.700-5.400" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.300" strokeLinecap="round" />
      <circle cx="13.800" cy="39" r="1.200" fill="#fff" opacity="0.8" />
    </>
  ),
  jewellery: (
    <>
      <circle cx="24" cy="32" r="11" fill="none" stroke="url(#tab-gold)" strokeWidth="4.400" />
      <path d="M14.600 36.500a10.400 10.400 0 0 0 9 5.900" fill="none" stroke="#fff8e0" strokeOpacity="0.9" strokeWidth="1.200" strokeLinecap="round" />
      <path d="M15.500 17.500 24 25.500l8.500-8" fill="none" stroke="url(#tab-gold)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.500 3.500h15L38 11.300H10Z" fill="#ffd9e5" />
      <path d="M16.500 3.500 10 11.300h8.400L24 3.500Z" fill="#fff" />
      <path d="M31.500 3.500 38 11.300h-8.400L24 3.500Z" fill="#f59db9" />
      <path d="M10 11.300h8.400L24 23.500Z" fill="#ee86a8" /><path d="M18.400 11.300h11.200L24 23.500Z" fill="#ffc2d5" /><path d="M38 11.300h-8.400L24 23.500Z" fill="#c4477a" />
      <path d="M10 11.300 16.500 3.500h15L38 11.300 24 23.500Z" fill="none" stroke="#d9688f" strokeWidth="0.800" strokeLinejoin="round" />
      <clipPath id="tab-gem"><path d="M10 11.300 16.500 3.500h15L38 11.300 24 23.500Z" /></clipPath>
      <g clipPath="url(#tab-gem)"><path className="gleam" d="M6 0h7L5 26h-7Z" fill="#fff" /></g>
      <path className="star always" d="M40 15c0.4 2.7 1.2 3.5 4 4-2.8 0.5-3.6 1.3-4 4-0.4-2.7-1.2-3.5-4-4 2.8-0.5 3.6-1.3 4-4Z" fill="url(#tab-gold)" />
      <path className="star" d="M7 1.6c0.44 2.97 1.32 3.85 4.4 4.4-3.08 0.55-3.96 1.43-4.4 4.4-0.44-2.97-1.32-3.85-4.4-4.4 3.08-0.55 3.96-1.43 4.4-4.4Z" fill="url(#tab-gold)" />
      <path className="star" d="M42 0.4c0.36 2.43 1.08 3.15 3.6 3.6-2.52 0.45-3.24 1.17-3.6 3.6-0.36-2.43-1.08-3.15-3.6-3.6 2.52-0.45 3.24-1.17 3.6-3.6Z" fill="url(#tab-gold)" />
    </>
  ),
  bag: (
    <>
      <path d="M16.300 20v-5.300a7.700 7.700 0 0 1 15.400 0V20" fill="none" stroke="url(#tab-gold)" strokeWidth="3.200" strokeLinecap="round" />
      <path d="M13 17.500h22a3 3 0 0 1 3 2.600l2.300 18a5.700 5.700 0 0 1-5.700 6.400H13.400a5.700 5.700 0 0 1-5.700-6.400l2.300-18a3 3 0 0 1 3-2.600Z" fill="url(#tab-rose)" />
      <path d="M11.800 19.500h24.400l.8 4.500c-5 2.800-21 2.800-26 0Z" fill="#6b1f3f" />
      <g className="flap">
        <path className="fold" d="M9.200 27.500C13 33.500 19 36 24 36s11-2.500 14.800-8.500l-.3-2.500h-29Z" fill="#8e234c" opacity="0.28" />
        <path d="M13 17.500h22a3 3 0 0 1 3 2.600l.7 5.400C35 31.500 29 34 24 34S13 31.500 9.300 25.500l.7-5.400a3 3 0 0 1 3-2.600Z" fill="url(#tab-petal)" />
        <path d="M13 21.500c.2-.9.700-1.300 1.500-1.300h6" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.700" strokeLinecap="round" />
        <path className="clasp" d="M24 38.300c-3.600-2.300-5.300-4.100-5.300-6.300a2.800 2.800 0 0 1 5.300-1.400 2.800 2.800 0 0 1 5.300 1.400c0 2.200-1.700 4-5.300 6.300Z" fill="url(#tab-gold)" />
      </g>
      <path className="treat" d="M24 12.2c0.48 3.24 1.44 4.2 4.8 4.8-3.36 0.6-4.32 1.56-4.8 4.8-0.48-3.24-1.44-4.2-4.8-4.8 3.36-0.6 4.32-1.56 4.8-4.8Z" fill="url(#tab-gold)" />
    </>
  )
};

export const TabArt = ({ name }) => ART[name];

export const TabIcon = ({ name, className = "" }) => <svg className={`tab-icon is-${name} ${className}`} viewBox="0 0 48 48" aria-hidden="true">{ART[name]}</svg>;

const SLICES = ["#6b2842", "#f9c6d5", "#c0547c", "#fff0f4", "#6b2842", "#f9c6d5", "#c0547c", "#fff0f4"];
const edge = (i) => `${(23.5 * Math.sin((i * Math.PI) / 4)).toFixed(2)} ${(-23.5 * Math.cos((i * Math.PI) / 4)).toFixed(2)}`;

export const TabWheel = ({ className = "" }) => (
  <svg className={`tab-wheel ${className}`} viewBox="-28 -28 56 56" aria-hidden="true">
    <circle r="28" fill="url(#tab-gold)" />
    <circle r="25" fill="#fff" />
    <g className="turns">
      {SLICES.map((fill, i) => <path key={i} d={`M0 0L${edge(i)}A23.5 23.5 0 0 1 ${edge(i + 1)}Z`} fill={fill} stroke="#fff" strokeWidth="0.8" />)}
    </g>
    <circle r="23.500" fill="url(#tab-shine)" />
    <circle r="8.600" fill="url(#tab-gold)" />
    <circle r="7" fill="#fff" />
    <path d="M0-5.500C.6-1.700 1.700-.6 5.500 0 1.700.6.6 1.700 0 5.500-.6 1.700-1.700.6-5.500 0-1.700-.6-.6-1.700 0-5.500Z" fill="url(#tab-gold)" />
  </svg>
);
