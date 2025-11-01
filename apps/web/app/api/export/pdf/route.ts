import { NextResponse } from 'next/server';
import { ResumeData } from '@/lib/resume';
import { TemplateKey } from '@/components/templates/types';

interface ExportPayload {
  resume: ResumeData;
  template: TemplateKey;
}

export async function POST(request: Request) {
  const payload = (await request.json()) as ExportPayload;

  if (!payload.resume || !payload.template) {
    return NextResponse.json(
      { message: 'Missing resume or template selection.' },
      { status: 400 }
    );
  }

  const fakeDownloadUrl = `https://example.com/resume/${payload.template}-${Date.now()}.pdf`;

  return NextResponse.json({ downloadUrl: fakeDownloadUrl });
}
