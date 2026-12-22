import { useRef, type TouchEvent } from "react";

/** Vuốt ngang tối thiểu (px) để tính là chuyển ảnh. */
const SWIPE_MIN_PX = 48;

/**
 * Vuốt trái/phải để chuyển ảnh: trải kết quả vào khung ảnh, kèm class "touch-pan-y touch-pinch-zoom".
 * onSwipe(1) = vuốt sang trái (ảnh kế), onSwipe(-1) = vuốt sang phải (ảnh trước).
 */
export function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const startRef = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (event: TouchEvent) => {
      // Hai ngón, hoặc trang đang được chụm phóng to: khách đang xem chi tiết, không phải chuyển ảnh.
      const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
      const touch = event.touches[0];
      startRef.current = event.touches.length === 1 && !zoomed ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd: (event: TouchEvent) => {
      const start = startRef.current;
      startRef.current = null;
      if (!start) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      onSwipe(dx < 0 ? 1 : -1);
    },
    onTouchCancel: () => {
      startRef.current = null;
    },
  };
}
