import { NextResponse } from 'next/server';
import { ResumeData } from '@/lib/resume';

export async function POST(request: Request) {
  const resume = (await request.json()) as ResumeData;
  const words = resume.basics.summary.split(/\s+/).length;
  const experienceCount = resume.experience.length;
  const score = Math.min(100, 60 + experienceCount * 6 + (words > 60 ? 12 : 0));

  const highlights = [
    {
      focus: 'Clarity',
      suggestion:
        words > 120
          ? 'Consider trimming your summary to keep it skimmable.'
          : 'Summary length is on point—clear and concise.'
    },
    {
      focus: 'Experience Coverage',
      suggestion:
        experienceCount < 3
          ? 'Add more examples or freelance work to show breadth.'
          : 'Great depth across roles. Keep showcasing measurable impact.'
    }
  ];

  return NextResponse.json({ score: { overall: score, highlights } });
}
