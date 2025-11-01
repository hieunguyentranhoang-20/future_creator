import { NextResponse } from 'next/server';
import { templatesMeta } from '@/lib/templates';

export async function GET() {
  return NextResponse.json({ templates: templatesMeta });
}
