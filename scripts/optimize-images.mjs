import { mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { projectsData, personalInfo } from '../src/data/knowledgeBase.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicPath = source => path.join(root, 'public', source);
const outputFolder = path.join(root, 'public/projects/optimized');
await mkdir(outputFolder, { recursive: true });
const assets = {};
let originalBytes = 0;
let previewBytes = 0;
let thumbnailBytes = 0;

// Preserve the source captures. Only gallery previews and thumbnails are resized.
for (const screenshot of projectsData.flatMap(project => project.screenshots || [])) {
    const source = publicPath(screenshot.src);
    const name = screenshot.src.replace(/^\/projects\//, '').replace(/\.[^.]+$/, '').replaceAll('/', '-');
    const preview = `/projects/optimized/${name}-preview.webp`;
    const thumbnail = `/projects/optimized/${name}-thumb.webp`;
    await sharp(source).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 88 }).toFile(publicPath(preview));
    await sharp(source).resize({ width: 160, height: 100, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(publicPath(thumbnail));
    assets[screenshot.src] = { preview, thumbnail };
    originalBytes += (await stat(source)).size;
    previewBytes += (await stat(publicPath(preview))).size;
    thumbnailBytes += (await stat(publicPath(thumbnail))).size;
}
await writeFile(path.join(root, 'src/data/imageAssets.json'), JSON.stringify(assets, null, 2) + '\n');
await sharp(publicPath(personalInfo.profileImage)).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 90 }).toFile(publicPath('/pictures/ahmadalnazer.webp'));
await sharp(publicPath('/favicon.png')).resize(64, 64).png().toFile(publicPath('/favicon-64.png'));
console.log(JSON.stringify({ images: Object.keys(assets).length, originalBytes, previewBytes, thumbnailBytes, previewReductionPercent: Math.round((1 - previewBytes / originalBytes) * 100) }, null, 2));
