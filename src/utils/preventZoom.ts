let isZoomLockInitialized = false;

/**
 * Prevents pinch-zoom, Safari gesture zoom, trackpad Ctrl/Meta+wheel zoom,
 * and keyboard zoom shortcuts across desktop and mobile devices while keeping
 * single-finger scrolling and rapid calculator button taps responsive.
 */
export function initPreventZoom(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || isZoomLockInitialized) {
    return;
  }
  isZoomLockInitialized = true;

  const preventDefault = (event: Event) => {
    event.preventDefault();
  };

  const handleMultiTouch = (event: TouchEvent) => {
    if (event.touches.length > 1) {
      event.preventDefault();
    }
  };

  const handleWheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      (event.key === '+' ||
        event.key === '-' ||
        event.key === '=' ||
        event.key === '_' ||
        event.key === '0')
    ) {
      event.preventDefault();
    }
  };

  document.addEventListener('gesturestart', preventDefault, { passive: false });
  document.addEventListener('gesturechange', preventDefault, { passive: false });
  document.addEventListener('gestureend', preventDefault, { passive: false });
  document.addEventListener('touchstart', handleMultiTouch, { passive: false });
  document.addEventListener('touchmove', handleMultiTouch, { passive: false });
  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('keydown', handleKeyDown, { passive: false });
}
