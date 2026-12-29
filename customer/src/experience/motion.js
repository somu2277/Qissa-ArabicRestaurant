import { useEffect, useState } from 'react';

export const clamp = x => Math.max(0, Math.min(1, x));
export const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const motionQuery = '(prefers-reduced-motion: reduce)';
export const light = () => matchMedia(motionQuery).matches || navigator.connection?.saveData ||
  navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;

export function useLight() {
  const [value, set] = useState(light);
  useEffect(() => {
    const query = matchMedia(motionQuery);
    const change = () => set(light());
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return value;
}

// Read geometry once per frame, only while the scene intersects the viewport.
export function observeScene(element, draw) {
  let frame;
  const update = () => {
    frame = 0;
    const rect = element.getBoundingClientRect();
    draw((innerHeight - rect.top) / (rect.height + innerHeight), rect);
  };
  const schedule = () => { frame ||= requestAnimationFrame(update); };
  const stop = () => {
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    cancelAnimationFrame(frame);
    frame = 0;
    element.classList.remove('in-frame');
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return stop();
    element.classList.add('in-frame');
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    schedule();
  });
  observer.observe(element);
  return () => { observer.disconnect(); stop(); };
}

export function jump(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: light() ? 'instant' : 'smooth' });
}

export function tilt(event) {
  if (event.pointerType !== 'mouse' || light()) return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty('--x', ((event.clientX - box.left) / box.width - .5) * 2);
  el.style.setProperty('--y', ((event.clientY - box.top) / box.height - .5) * 2);
}

export function resetTilt(event) {
  event.currentTarget.style.removeProperty('--x');
  event.currentTarget.style.removeProperty('--y');
}
