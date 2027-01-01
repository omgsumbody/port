const FOR = 260; // milliseconds until it has lost about two thirds of its speed

/** Something runs on for a moment after a hand has let go of it, at pixels per millisecond. Gives back how to stop it. */
export function glide(speedX: number, speedY: number, by: (x: number, y: number) => void) {
  let last = performance.now();
  let frame = requestAnimationFrame(function on(now) {
    const passed = now - last;
    last = now;
    by(speedX * passed, speedY * passed);
    speedX *= Math.exp(-passed / FOR);
    speedY *= Math.exp(-passed / FOR);
    if (Math.hypot(speedX, speedY) > 0.02) frame = requestAnimationFrame(on);
  });
  return () => cancelAnimationFrame(frame);
}
