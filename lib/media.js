/** Shared media helpers for images and videos */

export const ASPECT_RATIOS = {
  '1:1': { width: 512, height: 512 },
  '16:9': { width: 640, height: 360 },
  '9:16': { width: 360, height: 640 },
  '4:3': { width: 512, height: 384 },
};

export function getAspectDimensions(ratio = '1:1') {
  return ASPECT_RATIOS[ratio] || ASPECT_RATIOS['1:1'];
}

export function isVideoItem(item) {
  return item?.type === 'video';
}

export function getDisplayUrl(item) {
  if (!item) return '';
  if (isVideoItem(item)) return item.posterUrl || item.thumbUrl || item.url;
  return item.url || '';
}

export function getThumbUrl(item) {
  if (!item) return '';
  if (item.thumbUrl) return item.thumbUrl;
  if (isVideoItem(item)) return item.posterUrl || '';
  const raw = item.url || '';
  if (/\/\d+\/\d+$/.test(raw)) return raw.replace(/\/\d+\/\d+$/, '/120/120');
  return raw;
}

export function normalizeMediaItem(item) {
  if (!item) return null;
  const thumbUrl = getThumbUrl(item);
  let url = item.url || '';
  if (!isVideoItem(item) && url && !item.posterUrl) {
    const isThumb = /\/120\/120/.test(url);
    url = isThumb ? url.replace('/120/120', '/400/520') : url;
  }
  return {
    ...item,
    type: item.type || 'image',
    url,
    thumbUrl,
    posterUrl: item.posterUrl || (isVideoItem(item) ? thumbUrl : undefined),
    label: item.prompt || item.label || item.style || 'Untitled',
  };
}
