import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = fileURLToPath(new URL('../assets/brand/uncle-apple-wood.jpeg', import.meta.url));
const brand = fileURLToPath(new URL('../public/brand/', import.meta.url));
const icons = fileURLToPath(new URL('../public/icons/', import.meta.url));
const sizes = [16, 32, 48, 72, 96, 128, 144, 152, 180, 192, 384, 512];
await mkdir(brand, { recursive: true });
await mkdir(icons, { recursive: true });

// Extend the photograph's outer wall pixels. The lettering and wood remain
// in their original proportions; only the surrounding wall fills the canvas.
async function frame(width, height, photoWidth) {
  const { data, info } = await sharp(source).resize({ width: photoWidth }).png().toBuffer({ resolveWithObject: true });
  const left = Math.floor((width - info.width) / 2);
  const top = Math.floor((height - info.height) / 2);
  const background = await sharp(data).extend({
    top, bottom: height - info.height - top, left, right: width - info.width - left,
    extendWith: 'copy',
  }).png().toBuffer();
  return sharp(background).blur(16).composite([{ input: data, left, top }]).png().toBuffer();
}

await sharp(source).resize(560).webp({ quality: 87 }).toFile(brand + 'wood-logo.webp');
await sharp(await frame(1200, 630, 968)).jpeg({ quality: 87, mozjpeg: true }).toFile(brand + 'wood-social.jpg');

const square = await frame(1024, 1024, 1024);
const maskable = await frame(1024, 1024, 870);
for (const size of sizes) {
  await sharp(square).resize(size).png({ palette: true, effort: 8 }).toFile(icons + `wood-${size}.png`);
}
for (const size of [192, 512]) {
  await sharp(maskable).resize(size).png({ palette: true, effort: 8 }).toFile(icons + `wood-maskable-${size}.png`);
}
// Old bookmarked pages and cached documents may still request these names.
await sharp(source).resize(560).jpeg({ quality: 85, mozjpeg: true }).toFile(brand + '../logo.jpeg');
for (const [file, size] of [['favicon.svg', 32], ['app-icon.svg', 192]]) {
  const png = await readFile(icons + `wood-${size}.png`);
  await writeFile(brand + '../' + file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><image width="${size}" height="${size}" href="data:image/png;base64,${png.toString('base64')}"/></svg>\n`);
}
// Existing installations can still request the paths in their cached manifest.
for (const size of [180, 192, 512]) {
  const variant = size === 180 ? 'wood' : 'wood-maskable';
  await copyFile(icons + `${variant}-${size}.png`, icons + `icon-${size}.png`);
}
