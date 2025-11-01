import { NextResponse } from 'next/server';
import { sampleResume } from '@/lib/sample-resume';

type ImportPayload = {
  text?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as ImportPayload;
  const content = body.text?.trim();

  if (!content) {
    return NextResponse.json(
      { message: 'Please provide resume text to import.' },
      { status: 400 }
    );
  }

  const lines = content.split('\n').map((line) => line.trim()).filter(Boolean);
  const summary = lines.slice(0, 3).join(' ');

  const imported = {
    ...sampleResume,
    basics: {
      ...sampleResume.basics,
      summary: summary || sampleResume.basics.summary
    }
  };

  return NextResponse.json({ resume: imported });
}
