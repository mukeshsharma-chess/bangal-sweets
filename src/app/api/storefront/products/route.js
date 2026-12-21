import { NextResponse } from 'next/server';
import { getAllLiveProducts } from '@/bhavana/lib/live-catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ data: await getAllLiveProducts() }, { headers: { 'Cache-Control': 'no-store' } });
}
