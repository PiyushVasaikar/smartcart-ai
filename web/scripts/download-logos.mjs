import fs from 'fs';
import path from 'path';

const outDir = path.resolve('public/logos');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const downloads = {
  'steam.svg': 'https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg',
  'playstation.svg': 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Playstation_logo_colour.svg',
  'bgmi.webp': 'https://upload.wikimedia.org/wikipedia/en/6/63/Battleground_Mobile_India.webp',
  'valorant.svg': 'https://upload.wikimedia.org/wikipedia/commons/f/fc/Valorant_logo_-_pink_color_version.svg',
  'roblox.svg': 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Roblox_logo.svg',
  'ikea.svg': 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Ikea_logo.svg',
};

async function run() {
  for (const [filename, url] of Object.entries(downloads)) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'SmartCartAI/1.0 (dev@smartcart.ai)' }
      });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        const filePath = path.join(outDir, filename);
        fs.writeFileSync(filePath, buf);
        console.log(`Saved ${filename} (${buf.length} bytes)`);
      } else {
        console.error(`Failed ${filename}: ${res.status}`);
      }
    } catch (e) {
      console.error(`Error ${filename}:`, e.message);
    }
  }
}

run();
