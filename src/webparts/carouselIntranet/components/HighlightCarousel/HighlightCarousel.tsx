import * as React from "react";
import styles from "./HighlightCarousel.module.scss";
import { SidePreview } from "./SidePreview/SidePreview";
import { useCarouselDrag } from "./hooks/useCarouselDrag";
import { mockItems } from "./types/mockItems";
import { ReactElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CarouselViewport } from "./CarouselViewport/CarouselViewport";


export function HighlightCarousel(): ReactElement {
  const [selectedTag, setSelectedTag] = useState("Tutte");
  const [index, setIndex] = useState(0);
  const autoPlayMs = 10000;
  const viewportRef = useRef<HTMLDivElement | undefined>(null);

  const tags = useMemo(() => {
    const s = new Set<string>();
    mockItems.forEach(i => (i.tags || []).forEach(t => s.add(t)));
    return ["Tutte", ...Array.from(s).sort((a, b) => a.localeCompare(b))];
  }, [mockItems]);

  const filtered = useMemo(() => {
    if (selectedTag === "Tutte") return mockItems;
    return mockItems.filter(i => (i.tags || []).findIndex(t => t === selectedTag) !== -1);
  }, [mockItems, selectedTag]);

  const clamp = useCallback((n: number) => {
    if (filtered.length === 0) return 0;
    return ((n % filtered.length) + filtered.length) % filtered.length;
  }, [filtered.length]);

  useEffect(() => {
    if (index > filtered.length - 1) setIndex(0);
  }, [filtered.length, index]);

  // likes state
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<number, number>>(() => {
    const m: Record<number, number> = {};
    mockItems.forEach(it => (m[it.id] = it.likeCount ?? 0));
    return m;
  });

  const toggleFav = (id: number): void => {
    setFavorites(prevFav => {
      const nextFav = !prevFav[id];
      setLikeCounts(prev => {
        const current = prev[id] ?? 0;
        return { ...prev, [id]: nextFav ? current + 1 : Math.max(0, current - 1) };
      });
      return { ...prevFav, [id]: nextFav };
    });
  };

  // autoplay (pausato mentre draggiamo)
  const getWidth = (): number => viewportRef.current?.getBoundingClientRect().width ?? 0;

  const drag = useCarouselDrag({
    enabled: filtered.length > 1,
    getWidth,
    onSwipe: (dir: number) => setIndex(i => clamp(i + dir)),
    isInteractiveTarget: (t: Element | undefined) =>
      !!t?.closest?.('button, a, input, textarea, select, [role="button"], .ms-Button')
  });

  useEffect(() => {
    if (drag.isDragging) return;
    if (!autoPlayMs || autoPlayMs < 1000) return;
    if (filtered.length <= 1) return;
    const t = window.setInterval(() => setIndex(i => clamp(i + 1)), autoPlayMs);
    return () => window.clearInterval(t);
  }, [autoPlayMs, filtered.length, clamp, drag.isDragging]);

  const n = filtered.length;
  const prevItem = n ? filtered[clamp(index - 1)] : undefined;
  const nextItem = n ? filtered[clamp(index + 1)] : undefined;

  const showLeft = n >= 3;
  const showRight = n >= 2;

  const frameClass =
    showLeft && showRight ? `${styles.frame} ${styles.frameBoth}` :
      showRight ? `${styles.frame} ${styles.frameRightOnly}` :
        `${styles.frame} ${styles.frameNone}`;

  return (
    <div className={styles.root}>
      <div className={frameClass}>
        <SidePreview side="left" likeCount={prevItem ? likeCounts[prevItem.id] : 0} item={prevItem} visible={showLeft} onClick={() => setIndex(i => clamp(i - 1))} />

        <CarouselViewport
          viewportRef={viewportRef as React.RefObject<HTMLDivElement>}
          items={filtered}
          tags={tags}
          selectedTag={selectedTag}
          onSelectTag={(t: React.SetStateAction<string>) => { setSelectedTag(t); setIndex(0); }}
          index={index}
          setIndex={setIndex}
          clamp={clamp}
          favorites={favorites}
          likeCounts={likeCounts}
          onToggleFav={toggleFav}
          drag={drag}
        />

        <SidePreview side="right" likeCount={nextItem ? likeCounts[nextItem.id] : 0} item={nextItem} visible={showRight} onClick={() => setIndex(i => clamp(i + 1))} />
      </div>
    </div>
  );
}
