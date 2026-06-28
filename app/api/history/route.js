import { buildHistorySeed } from '@/lib/gallery';

export async function GET() {
  return Response.json({ success: true, history: buildHistorySeed() });
}
