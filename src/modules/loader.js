export function runLoader({ onProgress, minDuration = 1800 } = {}) {
  return new Promise((resolve) => {
    const start = performance.now();
    let displayed = 0;

    function tick(now) {
      const elapsed = now - start;
      const target = Math.min(100, (elapsed / minDuration) * 100);
      displayed += (target - displayed) * 0.18 + Math.random() * 0.5;
      displayed = Math.min(displayed, 100);
      onProgress?.(Math.floor(displayed));

      if (displayed < 100 || elapsed < minDuration) {
        requestAnimationFrame(tick);
      } else {
        onProgress?.(100);
        setTimeout(resolve, 250);
      }
    }

    requestAnimationFrame(tick);
  });
}
