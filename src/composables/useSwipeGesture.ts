// Drag/swipe handling for the flashcard: horizontal swipes change card, while
// vertical drags inside a scrollable area are left to native scrolling.
import { ref, computed, onScopeDispose } from 'vue';

const SWIPE_THRESHOLD = 120;
const AXIS_LOCK_DISTANCE = 10;
const FLY_OUT_DISTANCE = 800;
const RESET_DELAY_MS = 500;
const TRANSITION_RESTORE_MS = 50;
const TRANSITION = 'transform 0.6s ease-out';

interface SwipeCallbacks {
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
}

export function useSwipeGesture({ onSwipeRight, onSwipeLeft }: SwipeCallbacks) {
  const isDragging = ref(false);
  const isScrolling = ref(false);
  const isAxisLocked = ref(false);
  const canScrollUp = ref(false);
  const canScrollDown = ref(false);

  const startX = ref(0);
  const startY = ref(0);
  const currentX = ref(0);
  const currentY = ref(0);
  const distanceX = computed(() => currentX.value - startX.value);
  const distanceY = computed(() => currentY.value - startY.value);

  const swipeStyle = computed(() => {
    const isIdle = !isDragging.value && distanceX.value === 0 && distanceY.value === 0;
    if (isIdle) return { transition: TRANSITION };

    return {
      transform: `translate(${distanceX.value}px, ${distanceY.value}px) rotate(${distanceX.value * 0.05}deg)`,
      transition: isDragging.value ? 'none' : TRANSITION
    };
  });

  // Pending timers are cancelled when the owning scope is disposed.
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };
  onScopeDispose(() => { timers.forEach(clearTimeout); timers.clear(); });

  const resetPosition = () => {
    startX.value = currentX.value = startY.value = currentY.value = 0;
  };

  // Finds the nearest scrollable ancestor and records which directions it can still scroll.
  const detectScrollableAncestor = (target: EventTarget | null) => {
    let el = target as HTMLElement | null;
    while (el && el !== document.body) {
      const isScrollable = el.scrollHeight > el.clientHeight
        && ['auto', 'scroll'].includes(window.getComputedStyle(el).overflowY);
      if (isScrollable) {
        canScrollUp.value = el.scrollTop > 0;
        canScrollDown.value = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        return;
      }
      el = el.parentElement;
    }
  };

  const startDrag = (x: number, y: number, e?: Event) => {
    isDragging.value = true;
    isScrolling.value = false;
    isAxisLocked.value = false;
    canScrollUp.value = false;
    canScrollDown.value = false;

    startX.value = currentX.value = x;
    startY.value = currentY.value = y;
    if (e) detectScrollableAncestor(e.target);
  };

  const moveDrag = (x: number, y: number, e?: Event) => {
    if (!isDragging.value || isScrolling.value) return;

    if (!isAxisLocked.value) {
      const dx = x - startX.value;
      const dy = y - startY.value;
      if (Math.abs(dx) > AXIS_LOCK_DISTANCE || Math.abs(dy) > AXIS_LOCK_DISTANCE) {
        const isVertical = Math.abs(dy) > Math.abs(dx);
        const contentCanScroll = (dy > 0 && canScrollUp.value) || (dy < 0 && canScrollDown.value);
        if (isVertical && contentCanScroll) {
          // Let the content scroll natively and cancel the swipe.
          isScrolling.value = true;
          isDragging.value = false;
          currentX.value = startX.value;
          currentY.value = startY.value;
          return;
        }
        isAxisLocked.value = true;
      }
    }

    if (isAxisLocked.value && e?.cancelable) e.preventDefault();
    currentX.value = x;
    currentY.value = y;
  };

  // Snaps back to the start with the transition temporarily disabled.
  const resetAfterFlyOut = () => {
    isDragging.value = true;
    resetPosition();
    later(() => { isDragging.value = false; }, TRANSITION_RESTORE_MS);
  };

  const endDrag = () => {
    if (isScrolling.value) {
      isScrolling.value = false;
      return;
    }
    if (!isDragging.value) return;
    isDragging.value = false;

    if (distanceX.value > SWIPE_THRESHOLD) {
      currentX.value = startX.value + FLY_OUT_DISTANCE;
      onSwipeRight();
      later(resetAfterFlyOut, RESET_DELAY_MS);
    } else if (distanceX.value < -SWIPE_THRESHOLD) {
      currentX.value = startX.value - FLY_OUT_DISTANCE;
      onSwipeLeft();
      later(resetAfterFlyOut, RESET_DELAY_MS);
    } else {
      resetPosition();
    }
  };

  return {
    swipeStyle,
    handleTouchStart: (e: TouchEvent) => startDrag(e.touches[0].clientX, e.touches[0].clientY, e),
    handleTouchMove: (e: TouchEvent) => moveDrag(e.touches[0].clientX, e.touches[0].clientY, e),
    handleTouchEnd: endDrag,
    handleMouseDown: (e: MouseEvent) => startDrag(e.clientX, e.clientY, e),
    handleMouseMove: (e: MouseEvent) => moveDrag(e.clientX, e.clientY, e),
    handleMouseUp: endDrag,
    handleMouseLeave: () => { if (isDragging.value) endDrag(); }
  };
}
