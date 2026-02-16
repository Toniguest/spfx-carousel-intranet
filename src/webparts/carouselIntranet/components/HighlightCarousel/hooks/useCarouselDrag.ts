import * as React from "react";

export interface UseCarouselDragOptions {
  enabled: boolean;
  getWidth: () => number;
  onSwipe: (direction: -1 | 1) => void; // -1 = prev, +1 = next
  thresholdRatio?: number; // default 0.18
  isInteractiveTarget?: (t: Element | undefined) => boolean;
}

export interface UseCarouselDragResult {
  isDragging: boolean;
  dragPx: number;
  bind: {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void;
  };
}

export function useCarouselDrag(
  opts: UseCarouselDragOptions,
): UseCarouselDragResult {
  const {
    enabled,
    getWidth,
    onSwipe,
    thresholdRatio = 0.18,
    isInteractiveTarget,
  } = opts;

  const [isDragging, setIsDragging] = React.useState(false);
  const [dragPx, setDragPx] = React.useState(0);

  const ref = React.useRef({
    pointerId: -1,
    startX: 0,
  });

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled) return;
      if (e.button !== 0) return; // solo tasto sinistro
      const targetEl = e.target instanceof Element ? e.target : undefined;
      if (isInteractiveTarget?.(targetEl)) return;

      ref.current.pointerId = e.pointerId;
      ref.current.startX = e.clientX;

      setIsDragging(true);
      setDragPx(0);

      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [enabled, isInteractiveTarget],
  );

  const onPointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!isDragging) return;
      if (e.pointerId !== ref.current.pointerId) return;

      setDragPx(e.clientX - ref.current.startX);
    },
    [isDragging],
  );

  const end = React.useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!isDragging) return;
      if (e.pointerId !== ref.current.pointerId) return;

      setIsDragging(false);

      const w = getWidth();
      const dx = dragPx;
      const threshold = w * thresholdRatio;

      if (Math.abs(dx) >= threshold) {
        onSwipe(dx < 0 ? +1 : -1);
      }

      setDragPx(0);

      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {
        // ignore errors
      }
    },
    [isDragging, dragPx, getWidth, thresholdRatio, onSwipe],
  );

  return {
    isDragging,
    dragPx,
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
