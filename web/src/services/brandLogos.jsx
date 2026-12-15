/**
 * SmartCart AI — Verified Brand Logos Fallback Component
 * All 34 brands rendered with crisp official imagery from /logos/
 */

import React from 'react';
import { assetUrl } from './api.js';

const LogoImg = ({ src, alt, maxH = 68, maxW = 145 }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
    <img
      src={assetUrl(src)}
      alt={alt}
      style={{
        maxHeight: maxH,
        maxWidth: maxW,
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        display: 'block'
      }}
    />
  </div>
);

export const BRAND_SVG_LOGOS = {
  // POPULAR
  'amazon-pay': () => <LogoImg src="/logos/amazon-pay.svg" alt="Amazon Pay" maxH={50} maxW={140} />,
  'flipkart':   () => <LogoImg src="/logos/flipkart.png" alt="Flipkart" maxH={48} maxW={140} />,
  'myntra':     () => <LogoImg src="/logos/myntra.svg" alt="Myntra" maxH={48} maxW={140} />,
  'swiggy':     () => <LogoImg src="/logos/swiggy.png" alt="Swiggy" maxH={52} maxW={140} />,
  'zomato':     () => <LogoImg src="/logos/zomato.png" alt="Zomato" maxH={48} maxW={140} />,
  'blinkit':    () => <LogoImg src="/logos/blinkit.svg" alt="Blinkit" maxH={54} maxW={140} />,
  'zepto':      () => <LogoImg src="/logos/zepto.svg" alt="Zepto" maxH={50} maxW={140} />,
  'ajio':       () => <LogoImg src="/logos/ajio.svg" alt="AJIO" maxH={50} maxW={140} />,
  'bookmyshow': () => <LogoImg src="/logos/bookmyshow.svg" alt="BookMyShow" maxH={50} maxW={140} />,
  'bigbasket':  () => <LogoImg src="/logos/bigbasket.svg" alt="BigBasket" maxH={52} maxW={140} />,
  'nykaa':      () => <LogoImg src="/logos/nykaa.svg" alt="Nykaa" maxH={50} maxW={140} />,
  'makemytrip': () => <LogoImg src="/logos/makemytrip.svg" alt="MakeMyTrip" maxH={50} maxW={140} />,

  // FOOD
  'dominos':    () => <LogoImg src="/logos/dominos.svg" alt="Dominos" maxH={52} maxW={140} />,
  'kfc':        () => <LogoImg src="/logos/kfc.svg" alt="KFC" maxH={52} maxW={140} />,
  'pizzahut':   () => <LogoImg src="/logos/pizzahut.svg" alt="Pizza Hut" maxH={52} maxW={140} />,
  'starbucks':  () => <LogoImg src="/logos/starbucks.svg" alt="Starbucks" maxH={54} maxW={140} />,
  'subway':     () => <LogoImg src="/logos/subway.svg" alt="Subway" maxH={42} maxW={140} />,
  'mcdonalds':  () => <LogoImg src="/logos/mcdonalds.svg" alt="McDonalds" maxH={54} maxW={140} />,

  // FASHION
  'firstcry':   () => <LogoImg src="/logos/firstcry.svg" alt="FirstCry" maxH={54} maxW={140} />,
  'tatacliq':   () => <LogoImg src="/logos/tatacliq.png" alt="Tata CLiQ" maxH={52} maxW={140} />,
  'jockey':     () => <LogoImg src="/logos/jockey.svg" alt="Jockey" maxH={52} maxW={140} />,

  // GROCERY
  'jiomart':    () => <LogoImg src="/logos/jiomart.png" alt="JioMart" maxH={52} maxW={140} />,
  'healthkart': () => <LogoImg src="/logos/healthkart.svg" alt="HealthKart" maxH={52} maxW={140} />,

  // HOME
  'ikea':        () => <LogoImg src="/logos/ikea.svg" alt="IKEA" maxH={46} maxW={120} />,
  'urbanladder': () => <LogoImg src="/logos/urbanladder.png" alt="Urban Ladder" maxH={48} maxW={140} />,

  // GAMING
  'steam':       () => <LogoImg src="/logos/steam.svg" alt="Steam" maxH={54} maxW={140} />,
  'playstation': () => <LogoImg src="/logos/playstation.svg" alt="PlayStation" maxH={52} maxW={140} />,
  'bgmi':        () => <LogoImg src="/logos/bgmi.webp" alt="BGMI" maxH={52} maxW={140} />,
  'valorant':    () => <LogoImg src="/logos/valorant.svg" alt="Valorant" maxH={52} maxW={140} />,
  'roblox':      () => <LogoImg src="/logos/roblox.svg" alt="Roblox" maxH={52} maxW={140} />,

  // E-COMMERCE / ENTERTAINMENT
  'croma':       () => <LogoImg src="/logos/croma.png" alt="Croma" maxH={50} maxW={140} />,
  'pvr':         () => <LogoImg src="/logos/pvr.png" alt="PVR" maxH={50} maxW={140} />,
  'snapdeal':    () => <LogoImg src="/logos/snapdeal.svg" alt="Snapdeal" maxH={50} maxW={140} />,
  'meesho':      () => <LogoImg src="/logos/meesho.svg" alt="Meesho" maxH={54} maxW={140} />,
};
