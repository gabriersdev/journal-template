import fs from 'fs';
import path from 'path';
import https from 'https';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const postsDir = path.join(__dirname, '..', 'app', 'posts');
const publicImgDir = path.join(__dirname, '..', 'public', 'image-grid');

function isProductionOrCiEnvironment() {
  return (
    process.env.NODE_ENV === 'production' ||
    process.env.CI === 'true' ||
    process.env.VERCEL === '1'
  );
}

async function downloadImage(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${res.statusCode})`));
        return;
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
      file.on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

async function processFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const regex = /<ImageGrid[\s\S]*?\/>/g;

  let match;
  while ((match = regex.exec(content)) !== null) {
    const gridBlock = match[0];
    const baseUrlMatch = gridBlock.match(/baseUrl="([^"]+)"/);
    const fileNameMatch = gridBlock.match(/fileName="([^"]+)"/);
    const rangeMatch = gridBlock.match(/range="([^"]+)"/);
    const padLengthMatch = gridBlock.match(/padLength=["{]?(\d+)["}]?/);

    if (baseUrlMatch && fileNameMatch && rangeMatch) {
      const baseUrl = baseUrlMatch[1];
      const fileName = fileNameMatch[1];
      const rangeStr = rangeMatch[1];
      const padLength = padLengthMatch ? parseInt(padLengthMatch[1], 10) : 0;

      if (baseUrl.startsWith('http')) {
        const folderName = baseUrl.replace(/\/+$/, '').split('/').pop();
        const localFolder = path.join(publicImgDir, folderName);

        if (!fs.existsSync(localFolder)) {
          fs.mkdirSync(localFolder, {recursive: true});
        }

        let range;
        try {
          range = JSON.parse(rangeStr);
        } catch {
          range = rangeStr.split(',').map((n) => parseInt(n.trim(), 10));
        }

        let start;
        let end;
        if (range.length === 2) {
          start = range[0];
          end = range[1];
        } else {
          start = range[0];
          end = range[range.length - 1];
        }

        console.log(`Downloading images for ${folderName} (${start} to ${end})...`);
        for (let i = start; i <= end; i++) {
          const formattedIndex = padLength > 0 ? i.toString().padStart(padLength, '0') : i.toString();
          const imgName = fileName.replace('[]', formattedIndex);
          const imgUrl = `${baseUrl.replace(/\/+$/, '')}/${imgName}`;
          const destPath = path.join(localFolder, imgName);

          if (!fs.existsSync(destPath)) {
            console.log(`  Downloading ${imgUrl}`);
            await downloadImage(imgUrl, destPath);
          }
        }
      }
    }
  }
}

async function main() {
  if (isProductionOrCiEnvironment()) {
    console.log('Skipping image download in production/CI environment.');
    return;
  }

  if (!fs.existsSync(publicImgDir)) {
    fs.mkdirSync(publicImgDir, {recursive: true});
  }

  if (!fs.existsSync(postsDir)) {
    console.log('Posts directory not found.');
    return;
  }

  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.mdx'));
  for (const file of files) {
    await processFile(path.join(postsDir, file));
  }
  console.log('Image download complete.');
}

main().catch(console.error);
