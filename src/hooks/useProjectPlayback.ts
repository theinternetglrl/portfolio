import {useEffect, useRef, useState, type RefObject} from 'react';

export function useProjectVisibility<T extends HTMLElement>(target: RefObject<T | null>, windowVisible: boolean, minimumRatio = 0) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = target.current;
    if (!element || !windowVisible) {
      setVisible(false);
      return;
    }

    let intersection: IntersectionObserverEntry | undefined;
    let timer: number | undefined;
    function check() {
      if (!element || document.hidden || !intersection) {
        setVisible(false);
        return;
      }

      const rect = element.getBoundingClientRect();
      const {boundingClientRect: observed, intersectionRect: clipped} = intersection;
      const left = Math.max(0, rect.left + clipped.left - observed.left);
      const right = Math.min(document.documentElement.clientWidth, rect.right + clipped.right - observed.right);
      const top = Math.max(0, rect.top + clipped.top - observed.top);
      const bottom = Math.min(document.documentElement.clientHeight, rect.bottom + clipped.bottom - observed.bottom);
      const visible = right > left && bottom > top && [[.5, .5], [.1, .1], [.9, .1], [.1, .9], [.9, .9]].some(([x, y]) =>
        element.contains(document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y)));
      setVisible(visible);
    }

    const observer = new IntersectionObserver(([entry]) => {
      intersection = entry.isIntersecting && entry.intersectionRatio >= minimumRatio ? entry : undefined;
      window.clearInterval(timer);
      check();
      // Overlapping desktop windows can cover a video without changing its intersection.
      if (intersection) timer = window.setInterval(check, 250);
    }, {threshold: [0, .25, .5, .75, 1]});
    observer.observe(element);
    document.addEventListener('visibilitychange', check);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [target, windowVisible, minimumRatio]);

  return windowVisible && visible;
}

export function useProjectPlayback(video: RefObject<HTMLVideoElement | null>, playing: boolean, source?: string) {
  const active = useRef(false);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    active.current = playing;
    player.muted = true;
    if (!playing) {
      player.pause();
      return;
    }

    void player.play().catch(() => {});
    return () => {
      active.current = false;
      player.pause();
    };
  }, [video, playing, source]);

  function keepSilent(event: React.SyntheticEvent<HTMLVideoElement>) {
    if (!event.currentTarget.muted) event.currentTarget.muted = true;
  }

  function preventHiddenPlayback(event: React.SyntheticEvent<HTMLVideoElement>) {
    if (!active.current) event.currentTarget.pause();
  }

  return {keepSilent, preventHiddenPlayback};
}
