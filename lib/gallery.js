/** Mock gallery data — images and videos for dummy API */

import { getAspectDimensions } from './media';

export const LOCAL_PORTRAITS = [
  { id: 'portrait-1', seed: 201, label: 'Warm smile portrait', prompt: 'Warm smile portrait' },
  { id: 'portrait-2', seed: 202, label: 'Soft studio portrait', prompt: 'Soft studio portrait' },
  { id: 'portrait-3', seed: 203, label: 'Over-shoulder glance', prompt: 'Over-shoulder glance' },
  { id: 'portrait-4', seed: 204, label: 'Natural light close-up', prompt: 'Natural light close-up' },
];

export const STOCK_ITEMS = [
  { seed: 411, prompt: 'Moss-covered forest at dawn', label: 'Forest dawn' },
  { seed: 512, prompt: 'Ferris wheel against clear sky', label: 'Ferris wheel' },
  { seed: 623, prompt: 'Misty river valley landscape', label: 'River valley' },
  { seed: 734, prompt: 'Golden hills at sunset', label: 'Golden hills' },
  { seed: 845, prompt: 'Lone figure on mountain peak', label: 'Mountain peak' },
  { seed: 956, prompt: 'Neon cityscape after rain', label: 'Neon city' },
  { seed: 167, prompt: 'Abstract fluid gradients', label: 'Fluid abstract' },
  { seed: 278, prompt: 'Minimalist architecture', label: 'Architecture' },
  { seed: 389, prompt: 'Ocean waves at twilight', label: 'Ocean twilight' },
  { seed: 490, prompt: 'Cherry blossoms in spring', label: 'Cherry blossom' },
  { seed: 591, prompt: 'Desert dunes at golden hour', label: 'Desert dunes' },
  { seed: 692, prompt: 'Vintage film still', label: 'Vintage film' },
];

export const VIDEO_ITEMS = [
  {
    id: 'video-blazes',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterSeed: 801,
    prompt: 'Cinematic fire and motion study',
    label: 'Fire motion',
    style: 'Cinematic',
  },
  {
    id: 'video-escapes',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterSeed: 802,
    prompt: 'Epic landscape escape sequence',
    label: 'Epic escape',
    style: 'Cinematic',
  },
  {
    id: 'video-joy',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    posterSeed: 803,
    prompt: 'Dynamic joyride through open roads',
    label: 'Joyride',
    style: 'General',
  },
  {
    id: 'video-meltdown',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    posterSeed: 804,
    prompt: 'Abstract meltdown visual effects',
    label: 'Meltdown FX',
    style: 'Surreal',
  },
  {
    id: 'video-fun',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    posterSeed: 805,
    prompt: 'Playful motion graphics loop',
    label: 'Playful loop',
    style: 'Anime',
  },
  {
    id: 'video-bunny',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    posterSeed: 806,
    prompt: 'Animated forest adventure scene',
    label: 'Forest adventure',
    style: 'Fantasy',
  },
];

export function stockUrl(seed, width = 512, height = 520) {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

export function stockThumb(seed) {
  return stockUrl(seed, 120, 120);
}

export function toStockItem(item, index = 0) {
  return {
    id: `stock-${item.seed}`,
    type: 'image',
    url: stockUrl(item.seed),
    thumbUrl: stockThumb(item.seed),
    label: item.label,
    prompt: item.prompt,
    style: 'Photorealistic',
    createdAt: new Date(Date.now() - index * 3600000).toISOString(),
  };
}

export function toLocalItem(item, index = 0) {
  return {
    id: item.id,
    type: 'image',
    url: stockUrl(item.seed),
    thumbUrl: stockThumb(item.seed),
    label: item.label,
    prompt: item.prompt,
    style: 'Photorealistic',
    createdAt: new Date(Date.now() - index * 3600000).toISOString(),
  };
}

export function toVideoItem(item, index = 0) {
  return {
    id: item.id,
    type: 'video',
    url: item.url,
    posterUrl: stockUrl(item.posterSeed, 512, 288),
    thumbUrl: stockThumb(item.posterSeed),
    label: item.label,
    prompt: item.prompt,
    style: item.style,
    createdAt: new Date(Date.now() - index * 3600000).toISOString(),
  };
}

export const PRESET_CARDS = [
  ...LOCAL_PORTRAITS.slice(0, 2).map((p) => ({
    id: `preset-${p.id}`,
    type: 'image',
    label: p.label,
    url: stockUrl(p.seed),
  })),
  ...STOCK_ITEMS.slice(0, 2).map((s) => ({
    id: `preset-stock-${s.seed}`,
    type: 'image',
    label: s.label,
    url: stockUrl(s.seed),
  })),
];

export function buildHistorySeed() {
  const items = [];
  const maxLen = Math.max(LOCAL_PORTRAITS.length, STOCK_ITEMS.length, VIDEO_ITEMS.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < LOCAL_PORTRAITS.length) items.push(toLocalItem(LOCAL_PORTRAITS[i], items.length));
    if (i < STOCK_ITEMS.length) items.push(toStockItem(STOCK_ITEMS[i], items.length));
    if (i < VIDEO_ITEMS.length && i % 3 === 0) {
      items.push(toVideoItem(VIDEO_ITEMS[i % VIDEO_ITEMS.length], items.length));
    }
  }
  return items;
}

export function pickForGeneration(index, { aspectRatio = '1:1', style } = {}) {
  const { width, height } = getAspectDimensions(aspectRatio);
  const useLocal = index % 3 === 0 && index < LOCAL_PORTRAITS.length * 2;
  if (useLocal) {
    const portrait = LOCAL_PORTRAITS[index % LOCAL_PORTRAITS.length];
    return {
      type: 'image',
      url: stockUrl(portrait.seed, width, height),
      thumbUrl: stockThumb(portrait.seed),
      prompt: portrait.prompt,
      style: style || 'Photorealistic',
    };
  }
  const stock = STOCK_ITEMS[Math.floor(Math.random() * STOCK_ITEMS.length)];
  return {
    type: 'image',
    url: stockUrl(stock.seed, width, height),
    thumbUrl: stockThumb(stock.seed),
    prompt: stock.prompt,
    style: style || 'Photorealistic',
  };
}

export function pickVideoForGeneration(index, { style } = {}) {
  const video = VIDEO_ITEMS[index % VIDEO_ITEMS.length];
  return {
    type: 'video',
    url: video.url,
    posterUrl: stockUrl(video.posterSeed, 640, 360),
    thumbUrl: stockThumb(video.posterSeed),
    prompt: video.prompt,
    style: style || video.style,
  };
}
