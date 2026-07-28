import sharp from "sharp";

const source = "scripts/assets/aradea-hero.png";
const widths = [384, 768];

await Promise.all(
  widths.flatMap((width) => [
    sharp(source)
      .resize({ width, withoutEnlargement: true })
      .avif({ effort: 5, quality: 58 })
      .toFile(`public/images/aradea-hero-${width}.avif`),
    sharp(source)
      .resize({ width, withoutEnlargement: true })
      .webp({ effort: 5, quality: 82 })
      .toFile(`public/images/aradea-hero-${width}.webp`),
  ]),
);
