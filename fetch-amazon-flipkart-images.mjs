import fs from 'fs';
import path from 'path';

const CATALOG = [
  // SMARTPHONES
  { id: 'sm-s24u',  query: 'Samsung Galaxy S24 Ultra 256GB' },
  { id: 'sm-ip15',  query: 'Apple iPhone 15 128GB Black' },
  { id: 'sm-op12',  query: 'OnePlus 12 256GB Flowy Emerald' },
  { id: 'sm-px8p',  query: 'Google Pixel 8 Pro 128GB Obsidian' },
  { id: 'sm-vx100', query: 'Vivo X100 Pro 5G 256GB' },
  { id: 'sm-iq12',  query: 'iQOO 12 5G 256GB Legend' },
  { id: 'sm-rm13',  query: 'Xiaomi Redmi Note 13 Pro+ 256GB' },
  { id: 'sm-rl12',  query: 'Realme GT 6T 5G 256GB' },

  // HEADPHONES
  { id: 'hp-swh5',  query: 'Sony WH-1000XM5 Wireless Headphone' },
  { id: 'hp-app2',  query: 'Apple AirPods Pro 2nd Gen USB-C' },
  { id: 'hp-bqc',   query: 'Bose QuietComfort 45 Wireless' },
  { id: 'hp-jbl77', query: 'JBL Live 770NC Wireless' },
  { id: 'hp-ne2',   query: 'Nothing Ear 2 TWS Earbuds' },
  { id: 'hp-boat',  query: 'boAt Rockerz 550 Bluetooth Headphone' },

  // LAPTOPS
  { id: 'lp-mba',   query: 'Apple MacBook Air M2 8GB 256GB' },
  { id: 'lp-dxps',  query: 'Dell XPS 15 laptop Core i7' },
  { id: 'lp-hp15',  query: 'HP Pavilion 15 Intel i5 laptop' },
  { id: 'lp-rog',   query: 'ASUS ROG Strix G15 laptop' },
  { id: 'lp-len',   query: 'Lenovo IdeaPad Slim 5 Ryzen 7' },
  { id: 'lp-ace',   query: 'Acer Aspire Lite Ryzen 5' },

  // SMART WATCHES
  { id: 'sw-aw9',   query: 'Apple Watch Series 9 GPS' },
  { id: 'sw-sgw6',  query: 'Samsung Galaxy Watch 6 Classic' },
  { id: 'sw-gtr4',  query: 'Amazfit GTR 4 Smartwatch' },
  { id: 'sw-noi',   query: 'Noise ColorFit Caliber Smartwatch' },

  // SMART TVs
  { id: 'tv-sg55',  query: 'Samsung 55 inch Crystal 4K UHD Smart TV' },
  { id: 'tv-lg43',  query: 'LG 43 inch 4K Ultra HD Smart TV' },
  { id: 'tv-son55', query: 'Sony BRAVIA 55 inch 4K Google TV' },
  { id: 'tv-mi32',  query: 'Xiaomi Smart TV 5A 32 inch' },

  // AIR CONDITIONERS
  { id: 'ac-dkn',   query: 'Daikin 1.5 Ton 5 Star Inverter Split AC' },
  { id: 'ac-vol',   query: 'Voltas 1.5 Ton 3 Star Inverter Split AC' },
  { id: 'ac-lg',    query: 'LG 1 Ton 5 Star Inverter Split AC' },

  // GAMING
  { id: 'gm-ps5',   query: 'Sony PlayStation 5 Console' },
  { id: 'gm-xbox',  query: 'Xbox Series X Console' },
  { id: 'gm-rog',   query: 'ASUS ROG Ally Gaming Handheld' },

  // CAMERAS
  { id: 'cam-canon', query: 'Canon EOS R50 Mirrorless Camera' },
  { id: 'cam-sony',  query: 'Sony Alpha ZV-E10 Mirrorless Camera' },
  { id: 'cam-nikon', query: 'Nikon Z30 Mirrorless Camera' },

  // KITCHEN
  { id: 'kt-philips', query: 'Philips HD9252 Air Fryer' },
  { id: 'kt-ipot',    query: 'Instant Pot Duo 7 in 1 Pressure Cooker' },
];

async function findAmazonOrFlipkartImage(query) {
  try {
    const q = query + ' amazon flipkart product';
    const vqdRes = await fetch('https://duckduckgo.com/?q=' + encodeURIComponent(q));
    const vqdHtml = await vqdRes.text();
    const vqdMatch = vqdHtml.match(/vqd=([0-9-]+)/);
    if (!vqdMatch) return null;

    const imgRes = await fetch('https://duckduckgo.com/i.js?l=us-en&o=json&q=' + encodeURIComponent(q) + '&vqd=' + vqdMatch[1]);
    const data = await imgRes.json();
    if (!data.results || !data.results.length) return null;

    // Prioritize direct Amazon or Flipkart image CDN URLs
    const amz = data.results.find(r => r.image && r.image.includes('media-amazon.com'));
    if (amz) return amz.image;

    const fk = data.results.find(r => r.image && (r.image.includes('flixcart.com') || r.image.includes('flipkart.com')));
    if (fk) return fk.image;

    // Otherwise first high quality result
    return data.results[0].image;
  } catch (err) {
    console.error(`Error searching for ${query}:`, err.message);
    return null;
  }
}

async function download(url, dest) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });
    if (!res.ok) {
      console.log(`Failed download HTTP ${res.status}: ${url}`);
      return false;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) {
      console.log(`Image too small (${buf.length} bytes): ${url}`);
      return false;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    console.log(`✓ [${(buf.length / 1024).toFixed(1)} KB] Saved -> ${path.basename(dest)}`);
    return true;
  } catch (err) {
    console.error(`Error downloading ${url}:`, err.message);
    return false;
  }
}

async function main() {
  console.log('=== Downloading Official Amazon & Flipkart Product Images for All 39 Items ===\n');

  for (const item of CATALOG) {
    const dest = `D:/smartcart-ai/web/public/products/${item.id}.jpg`;
    console.log(`Searching: ${item.query}...`);
    const imgUrl = await findAmazonOrFlipkartImage(item.query);
    if (imgUrl) {
      console.log(`Found: ${imgUrl}`);
      const ok = await download(imgUrl, dest);
      if (ok) {
        // Also copy to .png if png exists or needed
        const pngDest = `D:/smartcart-ai/web/public/products/${item.id}.png`;
        if (fs.existsSync(pngDest)) {
          fs.copyFileSync(dest, pngDest);
        }
      }
    } else {
      console.log(`⚠️ No image found for ${item.query}`);
    }
    // Small delay to be polite
    await new Promise(r => setTimeout(r, 600));
  }

  console.log('\n=== Finished downloading Amazon & Flipkart images ===');
}

main();
