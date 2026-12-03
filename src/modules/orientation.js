export function initOrientationGuard() {
  const overlay = document.getElementById('orientation-overlay');
  if (!overlay) return;

  const mql = window.matchMedia('(max-width: 926px) and (orientation: landscape)');

  const update = () => {
    overlay.classList.toggle('is-visible', mql.matches);
  };

  mql.addEventListener('change', update);
  window.addEventListener('resize', update);
  update();
}
