import { NextResponse } from 'next/server';
import { sampleResume } from '@/lib/sample-resume';

export async function GET() {
  return NextResponse.json({ resume: sampleResume });
}
