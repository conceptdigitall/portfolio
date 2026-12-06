import { NextResponse } from 'next/server';
import { projects } from '@/data/portfolio';
import { SITE_URL } from '@/lib/site';

export const revalidate = 300;

function toAbsoluteUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export async function GET() {
  const items = projects.map((p) => ({
    id: p.id,
    name: p.name,
    title: p.title,
    niche: p.niche,
    category: p.category,
    client: Boolean(p.client),
    summary: p.summary,
    url: p.demo_link || null,
    cover_url: toAbsoluteUrl(p.image_url),
    status: p.demo_link ? (p.client ? 'live' : 'demo') : 'building',
  }));

  return NextResponse.json(
    { projects: items, updatedAt: new Date().toISOString() },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    },
  );
}
