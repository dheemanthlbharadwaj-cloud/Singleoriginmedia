import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ScrollableTemplateRowProps {
  children: ReactNode;
  itemCount: number;
}

export function ScrollableTemplateRow({ children, itemCount }: ScrollableTemplateRowProps) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateBounds = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateBounds();
    const timer = window.setTimeout(updateBounds, 250);
    window.addEventListener('resize', updateBounds);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateBounds);
    };
  }, [itemCount, updateBounds]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = rowRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.tpl-card');
    const step = card ? card.offsetWidth + 16 : Math.max(300, el.clientWidth * 0.85);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="scroll-row-shell">
      <button
        type="button"
        className={`row-nav-btn left ${canLeft ? 'visible' : ''}`}
        onClick={() => scrollByCard(-1)}
        disabled={!canLeft}
        aria-label="Previous post"
      >
        <ChevronLeft size={22} strokeWidth={2.6} />
      </button>

      <div
        ref={rowRef}
        className="template-scroll-row"
        onScroll={updateBounds}
      >
        {children}
      </div>

      <button
        type="button"
        className={`row-nav-btn right ${canRight ? 'visible' : ''}`}
        onClick={() => scrollByCard(1)}
        disabled={!canRight}
        aria-label="Next post"
      >
        <ChevronRight size={22} strokeWidth={2.6} />
      </button>
    </div>
  );
}
