import fs from 'fs';
import path from 'path';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

async function downloadFile(url, dest) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      }
    });
    if (!res.ok) {
      console.error(`FAILED ${res.status}: ${url}`);
      return false;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    console.log(`SAVED (${(buf.length / 1024).toFixed(1)} KB) -> ${path.basename(dest)}`);
    return true;
  } catch (err) {
    console.error(`ERROR on ${url}:`, err.message);
    return false;
  }
}

async function main() {
  console.log('=== Downloading Official Brand Logos & Verified Product Photos ===');

  const logos = [
    // Flipkart official logo
    { url: 'https://upload.wikimedia.org/wikipedia/commons/7/71/The_Flipkart_Logo_-_from_Official_Website.png', dest: 'D:/smartcart-ai/web/public/logos/flipkart.png' },
    // Zomato official logo
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Zomato_logo.png/500px-Zomato_logo.png', dest: 'D:/smartcart-ai/web/public/logos/zomato.png' },
    // Myntra official vector logo
    { url: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/65c5da9f878952603e370d03_Myntra-Logo_1.svg', dest: 'D:/smartcart-ai/web/public/logos/myntra.svg' },
    // Domino's Pizza official SVG
    { url: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Domino%27s_pizza_logo.svg', dest: 'D:/smartcart-ai/web/public/logos/dominos.svg' },
    // KFC official SVG
    { url: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/KFC_logo.svg', dest: 'D:/smartcart-ai/web/public/logos/kfc.svg' },
    // McDonald's official SVG
    { url: 'https://upload.wikimedia.org/wikipedia/commons/3/36/McDonald%27s_Golden_Arches.svg', dest: 'D:/smartcart-ai/web/public/logos/mcdonalds.svg' },
    // Subway official SVG
    { url: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Subway_2016_logo.svg', dest: 'D:/smartcart-ai/web/public/logos/subway.svg' },
    // Pizza Hut official SVG
    { url: 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Pizza_Hut_classic_logo.svg', dest: 'D:/smartcart-ai/web/public/logos/pizzahut.svg' },
    // Starbucks official SVG
    { url: 'https://upload.wikimedia.org/wikipedia/en/d/d3/Starbucks_Corporation_Logo_2011.svg', dest: 'D:/smartcart-ai/web/public/logos/starbucks.svg' },
    // BookMyShow
    { url: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Bookmyshow_logo.svg', dest: 'D:/smartcart-ai/web/public/logos/bookmyshow.svg' },
    // MakeMyTrip
    { url: 'https://upload.wikimedia.org/wikipedia/commons/7/71/MakeMyTrip_Logo.png', dest: 'D:/smartcart-ai/web/public/logos/makemytrip.png' },
  ];

  for (const item of logos) {
    await downloadFile(item.url, item.dest);
  }

  const products = [
    // Samsung S24 Ultra
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/SAMSUNG_Galaxy_S24_Ultra.jpg/960px-SAMSUNG_Galaxy_S24_Ultra.jpg', dest: 'D:/smartcart-ai/web/public/products/sm-s24u.jpg' },
    // iPhone 15
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/IPhone_15_Vector.svg/960px-IPhone_15_Vector.svg.png', dest: 'D:/smartcart-ai/web/public/products/sm-ip15.jpg' },
    // Vivo X100 Pro
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/VIVO_X100_and_X100_Pro%2C_January_28%2C_2024.jpg/960px-VIVO_X100_and_X100_Pro%2C_January_28%2C_2024.jpg', dest: 'D:/smartcart-ai/web/public/products/sm-vx100.jpg' },
    // iQOO
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Vivo_iQOO_15_%22Lingyun%22_Back_Panel.jpg/960px-Vivo_iQOO_15_%22Lingyun%22_Back_Panel.jpg', dest: 'D:/smartcart-ai/web/public/products/sm-iq12.jpg' },
    // Dell XPS 15
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/DELL_XPS_13_and_15_%2837080596413%29.jpg/960px-DELL_XPS_13_and_15_%2837080596413%29.jpg', dest: 'D:/smartcart-ai/web/public/products/lp-dxps.jpg' },
    // MacBook Air M2
    { url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/MacBook_Air_%28A2681%29_front.jpg/960px-MacBook_Air_%28A2681%29_front.jpg', dest: 'D:/smartcart-ai/web/public/products/lp-mba.jpg' },
  ];

  for (const item of products) {
    await downloadFile(item.url, item.dest);
  }

  console.log('=== Finished asset download ===');
}

main();
