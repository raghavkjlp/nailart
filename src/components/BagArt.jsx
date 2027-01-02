import React from "react";
import { TabArt } from "./TabIcons.jsx";

// An almond nail, 30 wide and 76 tall, standing on its cuticle at 0 0
const NAIL = "M0 0C-10.500 0-14.500-8-14.500-23-14.500-47-6.500-76 0-76S14.500-47 14.500-23C14.500-8 10.500 0 0 0Z";
const HEART = "M0 5.500C-4.800 2-6.400 0-6.400-2.400A3.300 3.300 0 0 1 0-3.600 3.300 3.300 0 0 1 6.400-2.400C6.400 0 4.800 2 0 5.500Z";
const PETALS = [0, 72, 144, 216, 288];

const ART = {
  // A deep wine French tip with a gold line and a heart
  french: (
    <>
      <path d="M-16-43Q0-27 16-43V-80H-16Z" fill="url(#nail-wine)" />
      <path d="M-16-43Q0-27 16-43" fill="none" stroke="url(#tab-gold)" strokeWidth="2" />
      <path d={HEART} transform="translate(0 -47) scale(0.95)" fill="url(#tab-gold)" />
    </>
  ),
  // White flowers with gold centres and a few pearls
  flowers: (
    <>
      {[[-3, -41, 1], [7, -22, 0.72], [-8, -18, 0.55]].map(([x, y, size]) => (
        <g key={y} transform={`translate(${x} ${y}) scale(${size})`}>
          {PETALS.map((turn) => <ellipse key={turn} cy="-5.200" rx="3.700" ry="4.700" transform={`rotate(${turn})`} fill="#fff" stroke="#f3a9c1" strokeWidth="0.600" />)}
          <circle r="2.500" fill="url(#tab-gold)" />
        </g>
      ))}
      <circle cx="4" cy="-57" r="1.700" fill="#fff" /><circle cx="0" cy="-64" r="1.200" fill="#fff" /><circle cx="-3" cy="-7" r="1.300" fill="#fff" />
    </>
  ),
  // Gold glitter that fades down from the tip
  glitter: (
    <>
      <path d="M-16-80H16V-46Q8-52 3-44T-7-45-16-40Z" fill="url(#tab-gold)" />
      {[[-8, -36, 1.500], [-1, -38, 1.100], [6, -37, 1.600], [10, -31, 1], [-4, -29, 1.200], [3, -26, 1], [-10, -25, 0.900], [7, -19, 0.800], [-2, -17, 0.800]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#d9a548" />)}
      {[[-3, -58, 1.100], [3, -51, 1.300], [-7, -49, 0.900], [1, -66, 0.900]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#fffbe9" />)}
    </>
  ),
  // White polka dots and a bow
  bow: (
    <>
      {[[-5, -57], [4, -59], [0, -68], [-8, -27], [1, -24], [10, -28], [-4, -14], [6, -13]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.500" fill="#ffe3ec" />)}
      <g transform="translate(1.500 -43)">
        <path d="M-1 1C-3 6-5 9-7.500 11M1 1C3 6 5 9 7.500 11" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M0 0C-4-6.500-10.500-7.500-11-3.500S-5 4.500 0 0ZM0 0C4-6.500 10.500-7.500 11-3.500S5 4.500 0 0Z" fill="#fff" stroke="#f3a9c1" strokeWidth="0.600" />
        <circle r="2.300" fill="url(#tab-gold)" />
      </g>
    </>
  )
};

const Nail = ({ art, fill, x, y, tilt }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <path d={NAIL} fill={fill} />
    <g clipPath="url(#nail-shape)">
      {ART[art]}
      <path d={NAIL} fill="url(#nail-round)" />
      <path d="M-9.500-20C-10.500-38-7-54-3-64" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M-8.800-12v.5" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.600" strokeLinecap="round" />
    </g>
    <path d={NAIL} fill="none" stroke="#8e234c" strokeOpacity="0.38" strokeWidth="0.900" />
  </g>
);

const Sparkle = ({ x, y, size }) => (
  <path className="bag-sparkle" transform={`translate(${x} ${y}) scale(${size})`} d="M0-8C.8-2.600 2.400-.9 8 0 2.400.9.8 2.600 0 8-.8 2.600-2.400.9-8 0-2.400-.9-.8-2.600 0-8Z" fill="url(#tab-gold)" />
);

/** An open quilted handbag with a polish, a ring and four painted nails peeking out */
export const BagArt = () => (
  <svg className="bag-art" viewBox="0 26 240 180" aria-hidden="true">
    <defs>
      <linearGradient id="bag-body" x1="0.15" y1="0" x2="0.6" y2="1">
        <stop stopColor="#ffbdd1" /><stop offset="0.5" stopColor="#ea7c9f" /><stop offset="1" stopColor="#b53c69" />
      </linearGradient>
      <linearGradient id="bag-gloss" x1="0" y1="0" x2="1" y2="0">
        <stop stopColor="#fff" stopOpacity="0.5" /><stop offset="0.35" stopColor="#fff" stopOpacity="0" /><stop offset="0.8" stopColor="#64263c" stopOpacity="0" /><stop offset="1" stopColor="#64263c" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id="nail-nude" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff3ef" /><stop offset="1" stopColor="#f6bfc2" /></linearGradient>
      <linearGradient id="nail-pink" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffc4d7" /><stop offset="1" stopColor="#e9789c" /></linearGradient>
      <linearGradient id="nail-wine" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b03a63" /><stop offset="1" stopColor="#6b1f3f" /></linearGradient>
      <linearGradient id="nail-round" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" stopOpacity="0.25" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#64263c" stopOpacity="0.3" /></linearGradient>
      <clipPath id="nail-shape"><path d={NAIL} /></clipPath>
      <pattern id="bag-quilt" width="26" height="26" patternUnits="userSpaceOnUse" x="3" y="6">
        <path d="M0 14.200 13 1.200 26 14.200 13 27.200Z" fill="none" stroke="#8e234c" strokeOpacity="0.3" strokeWidth="1.400" />
        <path d="M0 13 13 0 26 13 13 26Z" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.200" />
      </pattern>
    </defs>
    <ellipse cx="120" cy="198" rx="92" ry="7" fill="#64263c" opacity="0.14" />
    <path d="M66 104C58 14 182 14 174 104" fill="none" stroke="#a56d2b" strokeWidth="8" />
    <path d="M66 103C58 13 182 13 174 103" fill="none" stroke="url(#tab-gold)" strokeWidth="6.500" />
    <path d="M42 98C70 82 170 82 198 98 170 116 70 116 42 98Z" fill="#6b1f3f" />

    <g className="bag-goodie"><g transform="translate(33 58) rotate(-20 26 40) scale(1.350)"><TabArt name="shop" /></g></g>
    <g className="bag-goodie"><g transform="translate(153 47) rotate(21 26 40) scale(1.250)"><TabArt name="jewellery" /></g></g>
    <g className="bag-goodie">
      <Nail art="french" fill="url(#nail-nude)" x={100} y={125} tilt={-21} />
      <Nail art="bow" fill="url(#nail-wine)" x={148} y={125} tilt={21} />
      <Nail art="flowers" fill="url(#nail-pink)" x={112} y={122} tilt={-7} />
      <Nail art="glitter" fill="url(#nail-nude)" x={133} y={122} tilt={8} />
    </g>

    <path d="M41 97C72 113 168 113 199 97L213 176C215 190 207 197 194 197H46C33 197 25 190 27 176Z" fill="url(#bag-body)" />
    <path d="M41 97C72 113 168 113 199 97L213 176C215 190 207 197 194 197H46C33 197 25 190 27 176Z" fill="url(#bag-quilt)" />
    <path d="M41 97C72 113 168 113 199 97L213 176C215 190 207 197 194 197H46C33 197 25 190 27 176Z" fill="url(#bag-gloss)" />
    <path d="M40 95C72 111 168 111 200 95L201.500 104C168 120 72 120 38.500 104Z" fill="url(#tab-gold)" />
    <circle cx="66" cy="108" r="5" fill="url(#tab-gold)" stroke="#a56d2b" strokeWidth="0.800" />
    <circle cx="174" cy="108" r="5" fill="url(#tab-gold)" stroke="#a56d2b" strokeWidth="0.800" />

    <path d="M120 174C103 162 95 153.500 95 143.500A13.300 13.300 0 0 1 120 137a13.300 13.300 0 0 1 25 6.500C145 153.500 137 162 120 174Z" fill="#8e234c" opacity="0.35" />
    <path d="M120 171C103 159 95 150.500 95 140.500A13.300 13.300 0 0 1 120 134a13.300 13.300 0 0 1 25 6.500C145 150.500 137 159 120 171Z" fill="url(#tab-gold)" />
    <path d="M101 141C101 136.500 104 134 107.500 134" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="2.400" strokeLinecap="round" />

    <Sparkle x={34} y={62} size={1} />
    <Sparkle x={210} y={50} size={0.8} />
    <Sparkle x={222} y={88} size={0.55} />
  </svg>
);
