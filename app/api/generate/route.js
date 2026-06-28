import { pickForGeneration, pickVideoForGeneration } from '@/lib/gallery';

const DELAY_MS = 2000;

function buildItem(index, body, mode) {
  const pick = mode === 'video'
    ? pickVideoForGeneration(index, body)
    : pickForGeneration(index, body);

  return {
    id: `gen-${Date.now()}-${index}`,
    type: pick.type,
    url: pick.url,
    thumbUrl: pick.thumbUrl,
    posterUrl: pick.posterUrl,
    prompt: body.prompt || pick.prompt,
    style: body.style || pick.style,
    aspectRatio: body.aspectRatio || '1:1',
    model: body.model,
    createdAt: new Date().toISOString(),
  };
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const count = Math.min(Math.max(body.count || 4, 1), 8);
  const mode = body.mode === 'video' ? 'video' : 'image';

  await new Promise((resolve) => { setTimeout(resolve, DELAY_MS); });

  const items = Array.from({ length: count }, (_, i) => buildItem(i, body, mode));

  return Response.json({
    success: true,
    mode,
    items,
    images: items,
  });
}
