'use client';

import { ReactElement, useEffect, useState } from 'react';

type PDFRendererModule = typeof import('@react-pdf/renderer');

interface TemplatePreviewFrameProps {
  document: ReactElement;
}

export const TemplatePreviewFrame = ({ document }: TemplatePreviewFrameProps) => {
  const [renderer, setRenderer] = useState<PDFRendererModule | null>(null);

  useEffect(() => {
    let mounted = true;
    import('@react-pdf/renderer').then((mod) => {
      if (mounted) {
        setRenderer(mod);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (!renderer) {
    return (
      <div className="flex h-[480px] w-full items-center justify-center bg-gray-100 text-sm text-gray-500">
        Loading PDF preview…
      </div>
    );
  }

  const Viewer = renderer.PDFViewer;

  return (
    <div className="h-[480px] w-full overflow-hidden rounded-lg border border-gray-200">
      <Viewer width="100%" height="100%" showToolbar={false}>
        {document}
      </Viewer>
    </div>
  );
};
