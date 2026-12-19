/** A pause this long (ms) means the next event is a new scroll. */
const PAUSE = 150;
/** The least time (ms) between two steps of one scroll that keeps going. */
const HOLD = 400;
/** The least distance (px) that counts, so a finger resting on a trackpad does nothing. */
const START = 30;
/** How quickly (ms) the measured speed forgets older events. */
const FADE = 60;

/**
 * Turns wheel events into steps: one notch of a mouse wheel, or one swipe on a trackpad, is one step,
 * however far it scrolls. Distance can't decide this, because it differs several times over between
 * mice, trackpads and browsers.
 *
 * A trackpad keeps sending events after the fingers lift, slower and slower. So a scroll only gets
 * another step while it's still at full speed (a wheel kept turning), or when it clearly speeds up
 * again (a new swipe before the last one died down).
 *
 * @returns a function that takes each event and gives 1 (down), -1 (up) or 0 (stay).
 */
export function wheelStepper() {
  let last = -Infinity, stepped = -Infinity, dir = 0, sum = 0, speed = 0, top = 0, low = Infinity, fresh = true;
  return (e: WheelEvent) => {
    const d = e.deltaY * (e.deltaMode ? 33 : 1); // Firefox can count in lines
    if (!d) return 0;
    const way = Math.sign(d), size = Math.abs(d), gap = e.timeStamp - last;
    if (gap > PAUSE || way !== dir) {
      fresh = true;
      sum = speed = top = 0;
      low = Infinity;
      dir = way;
    }
    last = e.timeStamp;
    sum += size;
    speed = speed * Math.exp(-gap / FADE) + size;
    top = Math.max(top, speed);
    if (fresh) {
      if (sum < START) return 0;
    } else {
      if (last - stepped < HOLD) return 0;
      low = Math.min(low, speed);
      if (speed < top * 0.95 && speed < low * 1.8) return 0;
    }
    fresh = false;
    stepped = last;
    low = Infinity;
    return way;
  };
}
