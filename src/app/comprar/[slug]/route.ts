import { NextResponse, type NextRequest } from 'next/server';
import { buildCheckoutUrl, findKit } from '@/data/kits';

/** Link curto de compra (/comprar/kit-whatsapp): leva à Kiwify com as UTMs da visita. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
    const kit = findKit((await params).slug);
    if (!kit) return new NextResponse(null, { status: 302, headers: { Location: '/kits' } });
    return NextResponse.redirect(buildCheckoutUrl(kit, request.nextUrl.searchParams), 302);
}
