const mql = window.matchMedia('(prefers-reduced-motion: reduce)');

export const motionState = {
  reduced: mql.matches,
};

mql.addEventListener('change', (event) => {
  motionState.reduced = event.matches;
});
