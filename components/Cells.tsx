'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { startCells } from '@/lib/cells/engine';

/** The one canvas behind every drawing on the site. It lives in the layout, so squares fly from page to page. */
export function Cells() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => (canvas.current ? startCells(canvas.current) : undefined), []);

  useEffect(() => {
    // A new page has new stages: ask the engine to look again.
    window.dispatchEvent(new Event('scroll'));
  }, [pathname]);

  return <canvas ref={canvas} className="cells" aria-hidden="true" />;
}
