/**
 * SmartCart AI — Deals Data
 * Realistic Indian e-commerce product deals with categories, prices, discounts.
 * "Real-time" simulation: prices are seeded + updated periodically.
 */

export const DEAL_CATEGORIES = [
  {
    id: 'smartphones',
    name: 'Latest Smartphones',
    icon: '📱',
    maxDiscount: 21,
    color: '#3b82f6',
    products: [
      { id: 'sg-s24-fe', name: 'Samsung Galaxy S24 FE 5G (256GB, Graphite)', brand: 'Samsung', currentPrice: 29999, originalPrice: 37999, discount: 21, stores: 4, emoji: '📱', rating: 4.4, reviews: '2.1k', badge: 'Trending' },
      { id: 'rm-note13pp', name: 'Redmi Note 13 Pro+ 5G (256GB, Aurora Purple)', brand: 'Redmi', currentPrice: 31404, originalPrice: 35999, discount: 13, stores: 3, emoji: '📱', rating: 4.3, reviews: '5.8k', badge: null },
      { id: 'sg-a55', name: 'Samsung Galaxy A55 5G (128GB, Awesome Navy)', brand: 'Samsung', currentPrice: 22994, originalPrice: 27999, discount: 18, stores: 4, emoji: '📱', rating: 4.2, reviews: '3.4k', badge: null },
      { id: 'vivo-v40', name: 'vivo V40 5G (256GB, Ganges Blue)', brand: 'vivo', currentPrice: 22994, originalPrice: 28999, discount: 21, stores: 3, emoji: '📱', rating: 4.1, reviews: '1.9k', badge: 'Hot Deal' },
      { id: 'sg-a34', name: 'Samsung Galaxy A34 5G (128GB, Awesome Silver)', brand: 'Samsung', currentPrice: 11290, originalPrice: 13999, discount: 19, stores: 5, emoji: '📱', rating: 4.0, reviews: '7.2k', badge: null },
      { id: 'rm-note13', name: 'Redmi Note 13 5G (128GB, Midnight Black)', brand: 'Redmi', currentPrice: 15894, originalPrice: 19999, discount: 21, stores: 4, emoji: '📱', rating: 4.3, reviews: '9.1k', badge: 'Best Seller' },
    ]
  },
  {
    id: 'headphones',
    name: 'Headphones & Earbuds',
    icon: '🎧',
    maxDiscount: 31,
    color: '#8b5cf6',
    products: [
      { id: 'jbl-t510', name: 'JBL Tune 510BT Wireless On-Ear Headphones', brand: 'JBL', currentPrice: 1400, originalPrice: 2199, discount: 36, stores: 5, emoji: '🎧', rating: 4.3, reviews: '12.4k', badge: 'Best Seller' },
      { id: 'anker-mini3', name: 'Soundcore Mini 3 Pro Portable Bluetooth Speaker', brand: 'Anker', currentPrice: 2559, originalPrice: 3599, discount: 29, stores: 3, emoji: '🔊', rating: 4.4, reviews: '3.2k', badge: null },
      { id: 'boat-nirvana', name: 'boAt Nirvana 751 ANC Bluetooth Headphones', brand: 'boAt', currentPrice: 3999, originalPrice: 5990, discount: 33, stores: 4, emoji: '🎧', rating: 4.2, reviews: '8.7k', badge: 'Hot Deal' },
      { id: 'jbl-tune720', name: 'JBL Tune 720BT Wireless Over-Ear Headphones', brand: 'JBL', currentPrice: 943, originalPrice: 1199, discount: 21, stores: 3, emoji: '🎧', rating: 4.1, reviews: '4.5k', badge: null },
      { id: 'jc-airdome', name: 'JC Airdome Sleep Headphones Wireless Headband', brand: 'JC', currentPrice: 1449, originalPrice: 2099, discount: 31, stores: 2, emoji: '🎧', rating: 3.9, reviews: '1.1k', badge: null },
      { id: 'ptron-bass', name: 'pTron Bassbuds Ultima In-Ear Earbuds (Black)', brand: 'pTron', currentPrice: 499, originalPrice: 699, discount: 29, stores: 5, emoji: '🎵', rating: 4.0, reviews: '6.8k', badge: 'Budget Pick' },
    ]
  },
  {
    id: 'airfryers',
    name: 'Top Rated Air Fryers',
    icon: '🍳',
    maxDiscount: 19,
    color: '#f59e0b',
    products: [
      { id: 'inalsa-35', name: 'INALSA Air Fryer 3.5L with 1400W (Vista Plus)', brand: 'INALSA', currentPrice: 2394, originalPrice: 2999, discount: 20, stores: 4, emoji: '🍳', rating: 4.2, reviews: '3.4k', badge: null },
      { id: 'lifelong-af', name: 'Lifelong Air Fryer 5.5L Digital 1700W (LLHFD)', brand: 'Lifelong', currentPrice: 5999, originalPrice: 7500, discount: 20, stores: 3, emoji: '🍳', rating: 4.1, reviews: '2.1k', badge: 'Trending' },
      { id: 'inalsa-dbl', name: 'INALSA 8.5L Double Basket Air Fryer Vizion Duo', brand: 'INALSA', currentPrice: 8999, originalPrice: 10999, discount: 18, stores: 3, emoji: '🍳', rating: 4.3, reviews: '987', badge: null },
      { id: 'inalsa-dig', name: 'INALSA 6L Digital Air Fryer XL with 10 Presets', brand: 'INALSA', currentPrice: 7750, originalPrice: 9499, discount: 18, stores: 4, emoji: '🍳', rating: 4.2, reviews: '1.8k', badge: null },
      { id: 'bd-airfry', name: 'Black+Decker 5L Air Fryer Oven with 7 Presets', brand: 'Black+Decker', currentPrice: 5269, originalPrice: 6499, discount: 19, stores: 3, emoji: '🍳', rating: 4.0, reviews: '2.3k', badge: null },
      { id: 'inalsa-arina', name: 'INALSA 4L Arina Air Fryer with 1200W (Black)', brand: 'INALSA', currentPrice: 3302, originalPrice: 3999, discount: 17, stores: 4, emoji: '🍳', rating: 4.1, reviews: '4.5k', badge: 'Best Value' },
    ]
  },
  {
    id: 'washing-machines',
    name: 'Washing Machines',
    icon: '🫧',
    maxDiscount: 11,
    color: '#06b6d4',
    products: [
      { id: 'ifb-65', name: 'IFB 6.5 kg Fully-Automatic Top Load (TL-REGS)', brand: 'IFB', currentPrice: 22332, originalPrice: 26490, discount: 16, stores: 5, emoji: '🫧', rating: 4.4, reviews: '8.2k', badge: 'Best Seller' },
      { id: 'sg-cw', name: 'Samsung 7 kg Ecobubble Fully-Automatic Top Load', brand: 'Samsung', currentPrice: 17533, originalPrice: 19490, discount: 10, stores: 4, emoji: '🫧', rating: 4.3, reviews: '5.6k', badge: null },
      { id: 'lg-65', name: 'LG 6.5 kg Fully-Automatic Top Load (T65SNSF1Z)', brand: 'LG', currentPrice: 24729, originalPrice: 27490, discount: 10, stores: 4, emoji: '🫧', rating: 4.2, reviews: '3.9k', badge: null },
      { id: 'sg-fl', name: 'Samsung 8 kg 5 Star Inverter Fully-Automatic Front Load', brand: 'Samsung', currentPrice: 24660, originalPrice: 28490, discount: 13, stores: 3, emoji: '🫧', rating: 4.4, reviews: '4.1k', badge: 'Trending' },
      { id: 'ifb-9', name: 'IFB 9 kg Fully-Automatic Top Load Washing Machine', brand: 'IFB', currentPrice: 25259, originalPrice: 28490, discount: 11, stores: 4, emoji: '🫧', rating: 4.3, reviews: '2.7k', badge: null },
      { id: 'haier-fa', name: 'Haier 7 kg Fully-Automatic Top Load (HWM70-H678NZP)', brand: 'Haier', currentPrice: 23232, originalPrice: 25490, discount: 9, stores: 3, emoji: '🫧', rating: 4.1, reviews: '1.9k', badge: null },
    ]
  },
  {
    id: 'laptops',
    name: 'Top Laptops',
    icon: '💻',
    maxDiscount: 18,
    color: '#10b981',
    products: [
      { id: 'lenovo-ideapad', name: 'Lenovo IdeaPad Slim 3 (Intel i3, 8GB, 512GB SSD)', brand: 'Lenovo', currentPrice: 31495, originalPrice: 38990, discount: 19, stores: 4, emoji: '💻', rating: 4.2, reviews: '6.4k', badge: 'Best Seller' },
      { id: 'asus-vb14', name: 'ASUS Vivobook 14 (AMD Ryzen 5, 16GB, 512GB SSD)', brand: 'ASUS', currentPrice: 46686, originalPrice: 55990, discount: 17, stores: 3, emoji: '💻', rating: 4.3, reviews: '3.8k', badge: null },
      { id: 'dell-cb', name: 'Dell Inspiron 15 (Intel i5, 16GB, 512GB SSD, FHD)', brand: 'Dell', currentPrice: 57729, originalPrice: 69990, discount: 18, stores: 3, emoji: '💻', rating: 4.4, reviews: '2.1k', badge: 'Hot Deal' },
      { id: 'asus-cm14', name: 'ASUS Chromebook CM14 (MediaTek, 4GB, 64GB eMMC)', brand: 'ASUS', currentPrice: 28660, originalPrice: 34990, discount: 18, stores: 4, emoji: '💻', rating: 4.0, reviews: '1.7k', badge: null },
      { id: 'acer-a315', name: 'Acer Aspire 3 (Intel i3-N305, 8GB, 512GB SSD)', brand: 'Acer', currentPrice: 37560, originalPrice: 44990, discount: 17, stores: 4, emoji: '💻', rating: 4.1, reviews: '4.3k', badge: null },
      { id: 'asus-intel', name: 'ASUS Intel Core i5 13th Gen Laptop (8GB, 512GB)', brand: 'ASUS', currentPrice: 61469, originalPrice: 74990, discount: 18, stores: 3, emoji: '💻', rating: 4.2, reviews: '2.9k', badge: null },
    ]
  },
  {
    id: 'refrigerators',
    name: 'Refrigerators',
    icon: '❄️',
    maxDiscount: 17,
    color: '#0ea5e9',
    products: [
      { id: 'godrej-200', name: 'Godrej 210 L 5 Star Direct-Cool Single Door Ref.', brand: 'Godrej', currentPrice: 16161, originalPrice: 18990, discount: 15, stores: 4, emoji: '❄️', rating: 4.3, reviews: '4.2k', badge: 'Best Value' },
      { id: 'dios-2star', name: 'LG 242L 2-Star Double Door Refrigerator (GL-I282RPZL)', brand: 'LG', currentPrice: 24491, originalPrice: 29490, discount: 17, stores: 4, emoji: '❄️', rating: 4.2, reviews: '3.1k', badge: null },
      { id: 'haier-320', name: 'Haier 320L 3-Star Double Door Refrigerator (HRB-3404PKG)', brand: 'Haier', currentPrice: 24549, originalPrice: 29990, discount: 18, stores: 3, emoji: '❄️', rating: 4.1, reviews: '2.8k', badge: null },
      { id: 'whirl-dc', name: 'Whirlpool 184L 4-Star Direct-Cool Single Door Ref.', brand: 'Whirlpool', currentPrice: 12262, originalPrice: 15490, discount: 21, stores: 5, emoji: '❄️', rating: 4.0, reviews: '5.9k', badge: 'Trending' },
      { id: 'lg-437', name: 'LG 437L 3-Star Smart Inverter Side-by-Side (GL-B49PZGB)', brand: 'LG', currentPrice: 53590, originalPrice: 63990, discount: 16, stores: 3, emoji: '❄️', rating: 4.4, reviews: '1.4k', badge: null },
      { id: 'samsung-345', name: 'Samsung 345L 3-Star Convertible 5-in-1 Double Door', brand: 'Samsung', currentPrice: 31499, originalPrice: 37990, discount: 17, stores: 4, emoji: '❄️', rating: 4.3, reviews: '3.3k', badge: null },
    ]
  },
  {
    id: 'smartwatches',
    name: 'Smartwatches',
    icon: '⌚',
    maxDiscount: 38,
    color: '#f43f5e',
    products: [
      { id: 'noise-aura', name: 'Noise ColorFit Ultra 3 Aura 1.96" AMOLED Smartwatch', brand: 'Noise', currentPrice: 1496, originalPrice: 4999, discount: 70, stores: 4, emoji: '⌚', rating: 4.1, reviews: '8.7k', badge: 'Huge Savings' },
      { id: 'fb-mix', name: 'Fire-Boltt Phoenix Ultra Smartwatch 1.43" AMOLED', brand: 'Fire-Boltt', currentPrice: 1208, originalPrice: 3499, discount: 65, stores: 5, emoji: '⌚', rating: 4.0, reviews: '12.4k', badge: 'Best Seller' },
      { id: 'noise-aura2', name: 'Noise ColorFit Icon Buzz 1.69" TFT Display Watch', brand: 'Noise', currentPrice: 1490, originalPrice: 3999, discount: 63, stores: 4, emoji: '⌚', rating: 3.9, reviews: '5.2k', badge: null },
      { id: 'titan-smart', name: 'Titan Smart Pro 1.96" AMOLED Smartwatch', brand: 'Titan', currentPrice: 9880, originalPrice: 13995, discount: 29, stores: 3, emoji: '⌚', rating: 4.4, reviews: '2.1k', badge: 'Premium' },
      { id: 'garmin-frunr', name: 'Garmin Forerunner 165 GPS Running Smartwatch', brand: 'Garmin', currentPrice: 22756, originalPrice: 27990, discount: 19, stores: 3, emoji: '⌚', rating: 4.6, reviews: '876', badge: null },
      { id: 'apple-se', name: 'Apple Watch SE 2nd Gen (40mm, Midnight Aluminium)', brand: 'Apple', currentPrice: 28990, originalPrice: 35900, discount: 19, stores: 4, emoji: '⌚', rating: 4.7, reviews: '3.4k', badge: 'Hot Deal' },
    ]
  },
  {
    id: 'tvs',
    name: 'Smart TVs',
    icon: '📺',
    maxDiscount: 46,
    color: '#6366f1',
    products: [
      { id: 'mi-32', name: 'Xiaomi Smart TV 5A 32" (HD Ready, 60Hz)', brand: 'Xiaomi', currentPrice: 11999, originalPrice: 18999, discount: 37, stores: 4, emoji: '📺', rating: 4.2, reviews: '18.4k', badge: 'Best Value' },
      { id: 'lg-43', name: 'LG 43" 4K Ultra HD Smart TV (43UQ7500PSF)', brand: 'LG', currentPrice: 29490, originalPrice: 43990, discount: 33, stores: 3, emoji: '📺', rating: 4.4, reviews: '7.1k', badge: 'Trending' },
      { id: 'sony-55', name: 'Sony BRAVIA 55" 4K Google TV (KD-55X74L)', brand: 'Sony', currentPrice: 52990, originalPrice: 74990, discount: 29, stores: 3, emoji: '📺', rating: 4.5, reviews: '4.2k', badge: null },
      { id: 'sg-65qled', name: 'Samsung 65" QLED 4K Smart TV (QA65QE1CAKLXL)', brand: 'Samsung', currentPrice: 89990, originalPrice: 149990, discount: 40, stores: 3, emoji: '📺', rating: 4.6, reviews: '1.8k', badge: 'Hot Deal' },
      { id: 'iffalcon-50', name: 'iFFALCON by TCL 50" 4K Ultra HD Smart Android TV', brand: 'iFFALCON', currentPrice: 23990, originalPrice: 38990, discount: 38, stores: 4, emoji: '📺', rating: 4.0, reviews: '5.6k', badge: null },
      { id: 'vu-43', name: 'Vu 43" Cinema TV 43QMP (4K, 120Hz, Dolby Atmos)', brand: 'Vu', currentPrice: 21999, originalPrice: 34999, discount: 37, stores: 3, emoji: '📺', rating: 4.3, reviews: '3.2k', badge: 'Editor\'s Pick' },
    ]
  },
];

export const TRENDING_PRODUCTS = DEAL_CATEGORIES.flatMap(c =>
  c.products.filter(p => p.badge).map(p => ({ ...p, category: c.name }))
).slice(0, 8);
