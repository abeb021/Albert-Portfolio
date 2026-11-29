import { useEffect, useRef } from 'react';
import type { CursorSwarmInstance, CursorSwarmOptions } from '../types/cursor-swarm';

/** Elements animated by the site itself (hero caret, shell typewriter) or fixed chrome. */
const SWARM_IGNORE = [
  '.navbar',        // fixed nav: let it render immediately
  '#canvas-container', // three.js background
  '.tagline',       // the site has its own typewriter
  '.prompt-body',   // the site has its own shell typewriter
  '.chill-section', // chill room: never built, always waiting for the agents
].join(', ');

/** Deliberate, readable pace while the visitor is just looking at the page. */
const BASE_SPEED = 0.45;
/** Multiplier cap the library's adaptive boost may apply to BASE_SPEED. */
const MAX_BOOST = 7;

/** Per-frame easing while gliding into the chill room (before sticking). */
const PARK_EASE = 0.14;
/** Upper bound for the glide: after this the agents stick, no trailing. */
const PARK_MAX_GLIDE_MS = 700;

export interface CursorSwarmApi {
  /** Tear the swarm down, jump to the top and let the agents build it again. */
  rebuild: () => void;
}

/**
 * Boots the vendored CursorSwarm library (public/cursor-swarm.js) once the
 * React tree is in the DOM, and recolors the agents whenever the accent
 * swatch changes. No-ops gracefully when the library is missing
 * (e.g. reduced motion visitors, or a failed script load).
 *
 * Pace is handed to the library's own adaptive speed control: agents work
 * slowly by default and speed up on their own when a backlog piles up
 * (fast scrolling), then settle back down once the queue drains.
 *
 * When every element on the page is built, the real cursors glide into the
 * "#chill" room and stick to its empty seats, following them on scroll.
 */
export function useCursorSwarm(accent: string): CursorSwarmApi {
  const swarmRef = useRef<CursorSwarmInstance | null>(null);
  const rebuildRef = useRef<() => void>(() => {});

  useEffect(() => {
    const Ctor = window.CursorSwarm;
    if (!Ctor) {
      document.documentElement.classList.remove('cs-cloak');
      return;
    }

    const options: CursorSwarmOptions = {
      cursors: 3,
      startPosition: 'corners',
      palette: accent,
      root: '#root',
      ignore: SWARM_IGNORE,
      // Once an element is built it stays built: scrolling back up must not
      // make the agents take the page apart again.
      deconstruct: false,
      speed: BASE_SPEED,
      adaptiveSpeed: true,
      maxSpeed: MAX_BOOST,
      trigger: 0.88,
      hud: true,
      hudPosition: 'bottom-left',
      respectReducedMotion: true,
    };

    let swarm: CursorSwarmInstance | null = null;
    let rafId = 0;
    let parked = false;

    // ── clocking out: glide the agents into the chill room ──
    const stopParking = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      parked = false;
    };

    const glideToChillRoom = () => {
      const instance = swarm;
      if (!instance) return;
      const seats = Array.from(
        document.querySelectorAll<HTMLElement>('#chill .chill-seat'),
      );
      if (!seats.length) return;

      const targets = instance.agents.map((_, index) => seats[index % seats.length]);
      // Per-agent: once it has arrived it is glued to its seat, so scrolling
      // drags it along exactly — no trailing wave, no delayed catch-up.
      const stuck = instance.agents.map(() => false);
      const startedAt = performance.now();

      const frame = () => {
        if (instance.state !== 'running' && instance.state !== 'paused') {
          rafId = 0;
          return;
        }
        const gliding = performance.now() - startedAt < PARK_MAX_GLIDE_MS;
        instance.agents.forEach((agent, index) => {
          const seat = targets[index];
          if (!seat || !agent.cur) return;
          const rect = seat.getBoundingClientRect();
          // arrow tip lands in the middle of the empty seat
          const targetX = rect.left + rect.width / 2;
          const targetY = rect.top + rect.height / 2;

          if (gliding && !stuck[index]) {
            agent.x += (targetX - agent.x) * PARK_EASE;
            agent.y += (targetY - agent.y) * PARK_EASE;
            if (Math.abs(targetX - agent.x) < 2 && Math.abs(targetY - agent.y) < 2) {
              stuck[index] = true;
            }
          } else {
            // arrived (or out of glide time): stick to the seat
            stuck[index] = true;
            agent.x = targetX;
            agent.y = targetY;
          }

          agent.cur.style.transform = `translate(${agent.x - 3}px,${agent.y - 2}px)`;
          agent.cur.classList.toggle('cs-flip', agent.x > window.innerWidth - 110);
          // no work left — keep the name tag readable instead of the dim look
          agent.cur.classList.remove('cs-dim');
        });
        rafId = requestAnimationFrame(frame);
      };
      frame();
    };

    const parkAgents = () => {
      if (parked || rafId) return;
      parked = true;
      glideToChillRoom();
    };

    const start = () => {
      const CtorFn = window.CursorSwarm;
      if (!CtorFn) return;
      swarm = new CtorFn(options);
      swarmRef.current = swarm;
      swarm.init();
      swarm.on('done', parkAgents);
      if (swarm.progress >= 1) parkAgents();
    };

    const teardown = () => {
      stopParking();
      if (!swarm) return;
      swarm.off('done', parkAgents);
      swarm.destroy();
      swarm = null;
      swarmRef.current = null;
    };

    const rebuild = () => {
      teardown();
      // back to the start, so the whole page gets built again in front of you.
      // The site uses CSS smooth scrolling, so bypass it for the jump.
      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      root.style.scrollBehavior = previousBehavior;
      start();
    };
    rebuildRef.current = rebuild;

    start();

    return () => {
      rebuildRef.current = () => {};
      teardown();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the swarm in sync with the accent swatches.
  useEffect(() => {
    swarmRef.current?.setPalette(accent);
  }, [accent]);

  return { rebuild: () => rebuildRef.current() };
}
