import { useEffect, useRef } from 'react';
import type { CursorSwarmInstance, CursorSwarmOptions } from '../types/cursor-swarm';

/** Elements animated by the site itself (hero caret, shell typewriter) or fixed chrome. */
const SWARM_IGNORE = [
  '.navbar',        // fixed nav: let it render immediately
  '#canvas-container', // three.js background
  '.tagline',       // the site has its own typewriter
  '.prompt-body',   // the site has its own shell typewriter
  '.chill-section', // break-room easter egg: never built, always waiting
].join(', ');

/** Deliberate, readable pace while the visitor is just looking at the page. */
const BASE_SPEED = 0.45;
/** Multiplier cap the library's adaptive boost may apply to BASE_SPEED. */
const MAX_BOOST = 7;

/** Where a parked agent sits inside its break-room seat, px from the card's top-left. */
const PARK_OFFSET = { x: 24, y: 22 };
/** Per-frame easing while gliding into the chill zone (before sticking). */
const PARK_EASE = 0.14;
/** Upper bound for the glide: after this the agents stick, no trailing. */
const PARK_MAX_GLIDE_MS = 700;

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
 * When every element on the page is built, the real cursors glide down into
 * the "#chill" section and hang out on their off-duty cards, following the
 * zone as the page scrolls.
 */
export function useCursorSwarm(accent: string) {
  const swarmRef = useRef<CursorSwarmInstance | null>(null);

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

    const swarm = new Ctor(options);
    swarmRef.current = swarm;
    swarm.init();

    // ── clocking out: glide the agents into the chill zone ──
    let rafId = 0;
    let parked = false;

    const glideToChillZone = () => {
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>('#chill .chill-agent'),
      );
      if (!cards.length) return;

      const targets = swarm.agents.map((_, index) => cards[index % cards.length]);
      // Per-agent: once it has arrived it is glued to its card, so scrolling
      // drags it along exactly — no trailing wave, no delayed catch-up.
      const stuck = swarm.agents.map(() => false);
      const startedAt = performance.now();

      const frame = () => {
        if (swarm.state !== 'running' && swarm.state !== 'paused') {
          rafId = 0;
          return;
        }
        const gliding = performance.now() - startedAt < PARK_MAX_GLIDE_MS;
        swarm.agents.forEach((agent, index) => {
          const card = targets[index];
          if (!card || !agent.cur) return;
          const rect = card.getBoundingClientRect();
          const targetX = rect.left + PARK_OFFSET.x;
          const targetY = rect.top + PARK_OFFSET.y;

          if (gliding && !stuck[index]) {
            agent.x += (targetX - agent.x) * PARK_EASE;
            agent.y += (targetY - agent.y) * PARK_EASE;
            if (Math.abs(targetX - agent.x) < 2 && Math.abs(targetY - agent.y) < 2) {
              stuck[index] = true;
            }
          } else {
            // arrived (or out of glide time): stick to the card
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
      glideToChillZone();
    };

    swarm.on('done', parkAgents);
    if (swarm.progress >= 1) parkAgents();

    return () => {
      swarm.off('done', parkAgents);
      if (rafId) cancelAnimationFrame(rafId);
      swarm.destroy();
      swarmRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the swarm in sync with the accent swatches.
  useEffect(() => {
    swarmRef.current?.setPalette(accent);
  }, [accent]);
}
