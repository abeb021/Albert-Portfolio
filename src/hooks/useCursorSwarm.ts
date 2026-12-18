import { useEffect, useRef } from 'react';
import type { CursorSwarmInstance, CursorSwarmOptions } from '../types/cursor-swarm';

/** Elements animated by the site itself (hero caret, shell typewriter) or fixed chrome. */
const SWARM_IGNORE = [
  '.topbar',          // fixed header + controls: render immediately
  '.contents-sheet',  // contents navigation sheet
  '.command-prompt',  // static terminal prompt in the hero
  '.hero-role-line',  // typewriter role line + animated caret
  '.wave-field',      // canvas wave background in the hero
  '.dev-panel',       // dev-only tweak switches
  '.chill-stack',     // agents room: always waiting for the agents
].join(', ');

/** Live switches for the swarm's build effects (wired up in dev builds). */
export type SwarmTweaks = {
  sparks: boolean;
  caret: boolean;
  guides: boolean;
  marquee: boolean;
  labels: boolean;
  frames: boolean;
  adaptiveSpeed: boolean;
  speed: number;
  maxSpeed: number;
  /** CSS-only: toned-down outlines/tags/scan glow vs the raw library look. */
  calm: boolean;
};

/** Fast enough that elements near the reading line are ready before the visitor gets there. */
const BASE_SPEED = 1;
/** Faster pace once the visitor reaches the bottom of the page (can't scroll further). */
const END_SPEED = 2.4;
/** Multiplier cap the library's adaptive boost may apply to BASE_SPEED. */
const MAX_BOOST = 8;

export const DEFAULT_SWARM_TWEAKS: SwarmTweaks = {
  sparks: false,
  caret: false,
  guides: false,
  marquee: false,
  labels: true,
  frames: true,
  adaptiveSpeed: true,
  speed: BASE_SPEED,
  maxSpeed: MAX_BOOST,
  calm: true,
};

/** Per-frame easing while gliding into the chill room (before sticking). */
const PARK_EASE = 0.14;
/** Upper bound for the glide: after this the agents stick, no trailing. */
const PARK_MAX_GLIDE_MS = 700;

/** The sticker finishes a touch before its full loop, then the TTY takes over. */
const RM_PLAY_MS = 4170;
/** How long the agent visibly grows before the rmrf sticker starts, ms. */
const RM_GROW_MS = 900;
/** How long the first agent takes to fly to the middle of the screen, ms. */
const DELETE_FLIGHT_MS = 800;

/** Where the sprite's visual centre sits relative to the cursor anchor. */
const CLAUDE_OFFSET = { x: 17, y: 18 };

/**
 * Clawd (the little Claude character) moods, taken from the clawd-stickers
 * pack (CC BY-NC-SA 4.0, public/clawd-*.gif).
 */
const CLAWD_SPRITES = {
  ultrathink: 'clawd-ultrathink.gif',
  todo: 'clawd-todo.gif',
  thinking: 'clawd-thinking.gif',
  rmrf: 'clawd-rmrf.gif',
  passed: 'clawd-passed.gif',
  sleep: 'clawd-sleep.gif',
  overtime: 'clawd-overtime.gif',
} as const;

type ClawdMood = keyof typeof CLAWD_SPRITES;

/** Moods cycled while the swarm is building the page. */
const WORK_MOODS: ClawdMood[] = ['ultrathink', 'todo', 'thinking'];
/** Each agent re-rolls its mood on its own rhythm. */
const WORK_MOOD_MIN_MS = 5000;
const WORK_MOOD_MAX_MS = 10000;
/** How long the page stays "passed" before the agents fall asleep. */
const PASSED_TO_SLEEP_MS = 3500;

const spriteUrl = (mood: ClawdMood) =>
  `${process.env.PUBLIC_URL ?? ''}/${CLAWD_SPRITES[mood]}`;

/** Swap the library's pointer arrow for the Clawd character sprite. */
const applyClaudeCursors = (instance: CursorSwarmInstance | null) => {
  if (!instance) return;
  instance.agents.forEach((agent) => {
    const svg = agent.cur.querySelector('svg');
    if (!svg) return;
    const glyph = document.createElement('img');
    glyph.className = 'cs-claude';
    glyph.src = spriteUrl('thinking');
    glyph.alt = '';
    glyph.draggable = false;
    glyph.setAttribute('aria-hidden', 'true');
    svg.replaceWith(glyph);
  });
};

/** Swap the character's mood on one agent. */
const setAgentMood = (instance: CursorSwarmInstance | null, index: number, mood: ClawdMood) => {
  const glyph = instance?.agents[index]?.cur.querySelector<HTMLImageElement>('img.cs-claude');
  if (!glyph) return;
  const src = spriteUrl(mood);
  if (glyph.getAttribute('src') !== src) glyph.setAttribute('src', src);
};

/** Swap the character's mood on every agent (used for passed/sleep). */
const setClawdMood = (instance: CursorSwarmInstance | null, mood: ClawdMood) => {
  if (!instance) return;
  instance.agents.forEach((_, index) => setAgentMood(instance, index, mood));
};

export interface CursorSwarmApi {
  /** Tear the swarm down, jump to the top and let the agents build it again. */
  rebuild: () => void;
  /** Send one agent to the middle of the screen to type "sudo rm -rf", then show a TTY login. */
  deleteEverything: () => void;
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
export function useCursorSwarm(
  accent: string,
  tweaks: SwarmTweaks = DEFAULT_SWARM_TWEAKS,
): CursorSwarmApi {
  const swarmRef = useRef<CursorSwarmInstance | null>(null);
  const rebuildRef = useRef<() => void>(() => {});
  const deleteRef = useRef<() => void>(() => {});
  const accentRef = useRef(accent);

  useEffect(() => {
    const Ctor = window.CursorSwarm;
    if (!Ctor) {
      document.documentElement.classList.remove('cs-cloak');
      return;
    }

    const options: CursorSwarmOptions = {
      cursors: 3,
      startPosition: 'corners',
      palette: accentRef.current,
      root: '#root',
      ignore: SWARM_IGNORE,
      // Once an element is built it stays built: scrolling back up must not
      // make the agents take the page apart again.
      deconstruct: false,
      speed: tweaks.speed,
      adaptiveSpeed: tweaks.adaptiveSpeed,
      maxSpeed: tweaks.maxSpeed,
      // Build every element visible in the viewport, all the way to its bottom edge.
      trigger: 1,
      sparks: tweaks.sparks,
      caret: tweaks.caret,
      guides: tweaks.guides,
      marquee: tweaks.marquee,
      labels: tweaks.labels,
      frames: tweaks.frames,
      hud: true,
      hudPosition: 'bottom-left',
      respectReducedMotion: true,
    };

    let swarm: CursorSwarmInstance | null = null;
    let rafId = 0;
    let parked = false;

    // ── parking: glide the agents into the chill room ──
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
          // the sparkle's visual centre lands on the seat
          const targetX = rect.left + rect.width / 2 - CLAUDE_OFFSET.x;
          const targetY = rect.top + rect.height / 2 - CLAUDE_OFFSET.y;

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

    // ── Clawd's moods: each agent re-rolls ultrathink › todo › thinking
    //    on its own random rhythm, and never copies the others ──
    let moodTimers: number[] = [];
    let currentMoods: ClawdMood[] = [];
    let sleepTimer = 0;

    const stopMoodTimers = () => {
      moodTimers.forEach((id) => window.clearTimeout(id));
      moodTimers = [];
      currentMoods = [];
      if (sleepTimer) window.clearTimeout(sleepTimer);
      sleepTimer = 0;
    };

    const pickMood = (avoid: ClawdMood[]): ClawdMood => {
      const pool = WORK_MOODS.filter((mood) => !avoid.includes(mood));
      const options = pool.length ? pool : WORK_MOODS;
      return options[Math.floor(Math.random() * options.length)];
    };

    const startWorkMoods = () => {
      stopMoodTimers();
      if (!swarm) return;
      const count = swarm.agents.length;

      // distinct starting moods, one per agent
      currentMoods = Array.from({ length: count }, (_, i) => WORK_MOODS[i % WORK_MOODS.length]);
      currentMoods.forEach((mood, i) => setAgentMood(swarm, i, mood));

      // each agent gets its own random schedule
      moodTimers = currentMoods.map((_, i) => {
        const loop = () => {
          if (!swarm) return;
          // independent random switch: any mood except the one it shows now
          const next = pickMood([currentMoods[i]]);
          currentMoods[i] = next;
          setAgentMood(swarm, i, next);
          moodTimers[i] = window.setTimeout(loop, WORK_MOOD_MIN_MS + Math.random() * (WORK_MOOD_MAX_MS - WORK_MOOD_MIN_MS));
        };
        return window.setTimeout(loop, WORK_MOOD_MIN_MS + Math.random() * (WORK_MOOD_MAX_MS - WORK_MOOD_MIN_MS));
      });
    };

    const handleDone = () => {
      stopMoodTimers();
      parkAgents();
      setClawdMood(swarm, 'passed');
      sleepTimer = window.setTimeout(() => {
        if (!swarm) return;
        // rested agents either doze off or quietly pull overtime — each one
        // rolls its own, and we never leave the whole swarm on one mood
        const rest = swarm.agents.map(() => (Math.random() < 0.5 ? 'sleep' : 'overtime'));
        if (rest.length > 1 && rest.every((mood) => mood === rest[0])) {
          rest[0] = rest[0] === 'sleep' ? 'overtime' : 'sleep';
        }
        rest.forEach((mood, index) => setAgentMood(swarm, index, mood));
      }, PASSED_TO_SLEEP_MS);
    };

    // ── the TTY the site is left on after "sudo rm -rf" ──
    const TTY_USER = 'abeb021';
    const TTY_PASSWORD = 's3cr3t_v4lu3';

    let tty: HTMLDivElement | null = null;
    let ttyCleanup: (() => void) | null = null;
    let ttyTimers: number[] = [];
    let ttyCancelDonut: (() => void) | null = null;

    const hideLoginScreen = () => {
      if (ttyCancelDonut) {
        ttyCancelDonut();
        ttyCancelDonut = null;
      }
      if (ttyCleanup) ttyCleanup();
      ttyCleanup = null;
      ttyTimers.forEach((id) => window.clearTimeout(id));
      ttyTimers = [];
      if (tty) {
        tty.remove();
        tty = null;
      }
    };

    const showLoginScreen = () => {
      hideLoginScreen();
      const screen = document.createElement('div');
      screen.className = 'chill-tty';

      const makeLine = (text = '') => {
        const line = document.createElement('div');
        line.className = 'chill-tty-line';
        line.textContent = text;
        screen.appendChild(line);
        screen.scrollTop = screen.scrollHeight;
        return line;
      };

      makeLine('NixOS 26.05 (tty1)');
      makeLine(' ');

      // username is already entered — the cursor sits on the password prompt
      makeLine(`nixos login: ${TTY_USER}`);

      let promptLine: HTMLDivElement | null = null;
      let label: HTMLSpanElement;
      let typed: HTMLSpanElement;
      let buffer = '';

      const renderPrompt = () => {
        label.textContent = 'Password: ';
        typed.textContent = '';
      };

      const mountPrompt = () => {
        promptLine?.remove();
        promptLine = document.createElement('div');
        promptLine.className = 'chill-tty-line';
        label = document.createElement('span');
        label.className = 'chill-tty-label';
        typed = document.createElement('span');
        typed.className = 'chill-tty-input';
        const caret = document.createElement('span');
        caret.className = 'chill-tty-caret';
        promptLine.append(label, typed, caret);
        screen.appendChild(promptLine);
        screen.scrollTop = screen.scrollHeight;
        renderPrompt();
      };

      const freeze = (text: string) => {
        promptLine?.remove();
        promptLine = null;
        makeLine(text);
      };

      // ── spinning donut: the classic donut.c torus (Andy Sloane, a1k0n.net) ──
      const DONUT_CHARS = '.,-~:;=!*#$@';
      const DONUT_COLS = 80;
      const DONUT_ROWS = 24;

      const renderDonut = (rotationA: number, rotationB: number): string => {
        const pixels: string[] = new Array(DONUT_COLS * DONUT_ROWS).fill(' ');
        const zbuf: number[] = new Array(DONUT_COLS * DONUT_ROWS).fill(0);
        for (let j = 0; j < 6.283; j += 0.07) {
          for (let i = 0; i < 6.283; i += 0.02) {
            const c = Math.sin(i);
            const d = Math.cos(j);
            const e = Math.sin(rotationA);
            const f = Math.sin(j);
            const g = Math.cos(rotationA);
            const h = d + 2;
            const D = 1 / (c * h * e + f * g + 5);
            const l = Math.cos(i);
            const m = Math.cos(rotationB);
            const n = Math.sin(rotationB);
            const t = c * h * g - f * e;
            const x = Math.floor(40 + 30 * D * (l * h * m - t * n));
            const y = Math.floor(12 + 15 * D * (l * h * n + t * m));
            const o = x + DONUT_COLS * y;
            const N = 8 * ((f * e - c * d * g) * m - c * d * e - f * g - l * d * n);
            if (x >= 0 && y >= 0 && x < DONUT_COLS && y < DONUT_ROWS && D > zbuf[o]) {
              zbuf[o] = D;
              pixels[o] = DONUT_CHARS[Math.max(0, Math.min(DONUT_CHARS.length - 1, Math.round(N)))];
            }
          }
        }
        let text = '';
        for (let row = 0; row < DONUT_ROWS; row++) {
          text += pixels.slice(row * DONUT_COLS, (row + 1) * DONUT_COLS).join('') + '\n';
        }
        return text;
      };

      let donutRaf = 0;
      let donutActive = false;
      let skipDonut: (() => void) | null = null;

      const startDonut = () => {
        if (donutActive) return;
        donutActive = true;
        const pre = document.createElement('pre');
        pre.className = 'chill-tty-donut';
        screen.appendChild(pre);
        screen.scrollTop = screen.scrollHeight;

        const finish = () => {
          if (!donutActive) return;
          donutActive = false;
          skipDonut = null;
          if (donutRaf) window.cancelAnimationFrame(donutRaf);
          donutRaf = 0;
          pre.remove();
          // a terminal stays a terminal: back to the login prompt
          makeLine(`nixos login: ${TTY_USER}`);
          mountPrompt();
        };

        const startedAt = performance.now();
        const tick = (now: number) => {
          const seconds = (now - startedAt) / 1000;
          pre.textContent = renderDonut(seconds * 0.9, seconds * 0.45);
          // spins forever — only a key press ends it
          donutRaf = window.requestAnimationFrame(tick);
        };
        donutRaf = window.requestAnimationFrame(tick);

        skipDonut = finish;
        ttyCancelDonut = () => {
          donutActive = false;
          skipDonut = null;
          if (donutRaf) window.cancelAnimationFrame(donutRaf);
          donutRaf = 0;
        };
      };

      const fail = () => {
        freeze('Password: ');
        makeLine('Login incorrect');
        makeLine(`nixos login: ${TTY_USER}`);
        buffer = '';
        mountPrompt();
      };

      const succeed = () => {
        freeze('Password: ');
        makeLine(`Last login: ${new Date().toDateString()} from tty1`);
        startDonut();
      };

      // a hidden input keeps the page focusable so Ctrl+V / Ctrl+Shift+V
      // dispatch a real paste event (and brings the keyboard up on mobile)
      const probe = document.createElement('input');
      probe.type = 'text';
      probe.className = 'chill-tty-probe';
      probe.autocomplete = 'off';
      probe.spellcheck = false;
      probe.setAttribute('aria-hidden', 'true');
      screen.appendChild(probe);

      const appendPasted = (text: string) => {
        const clean = text.replace(/\s+/g, '');
        if (clean) buffer = (buffer + clean).slice(0, 64);
      };

      const submit = () => {
        const value = buffer.trim();
        buffer = '';
        if (value === TTY_PASSWORD) succeed();
        else fail();
      };

      const onKeyDown = (event: KeyboardEvent) => {
        if (donutActive) {
          event.preventDefault();
          skipDonut?.();
          return;
        }
        // let the browser handle paste shortcuts; they fire a paste event
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          submit();
          return;
        }
        if (event.key === 'Backspace') {
          event.preventDefault(); // secrets are not echoed, like a real prompt
          return;
        }
        if (event.key.length === 1 && buffer.length < 64) {
          event.preventDefault();
          buffer += event.key;
        }
      };

      const onPaste = (event: ClipboardEvent) => {
        event.preventDefault();
        if (donutActive) {
          skipDonut?.();
          return;
        }
        appendPasted(event.clipboardData?.getData('text') ?? '');
      };

      const onClick = () => {
        // clicks must not stop the donut; only keep the hidden input focused
        if (donutActive) return;
        probe.focus({ preventScroll: true });
      };

      const detachInput = () => {
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('paste', onPaste);
        screen.removeEventListener('click', onClick);
      };

      document.body.appendChild(screen);
      tty = screen;
      mountPrompt();
      probe.focus({ preventScroll: true });

      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('paste', onPaste);
      screen.addEventListener('click', onClick);
      ttyCleanup = detachInput;
    };

    // ── speed: boost at the bottom of the page so the last elements finish quickly ──
    let endBoosted = false;
    const isAtEnd = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 16;

    const syncEndSpeed = () => {
      if (!swarm) return;
      const atEnd = isAtEnd();
      if (atEnd === endBoosted) return;
      endBoosted = atEnd;
      swarm.setSpeed(atEnd ? Math.max(END_SPEED, tweaks.speed) : tweaks.speed);
    };
    const onScrollOrResize = () => syncEndSpeed();

    const mountHudInAgentsRoom = () => {
      const slot = document.getElementById('agents-hud-slot');
      const hud = document.querySelector<HTMLElement>('.cs-hud');
      if (!slot || !hud) return;
      hud.style.top = '';
      hud.style.bottom = '';
      hud.style.left = '';
      hud.style.right = '';
      hud.style.zIndex = '';
      slot.appendChild(hud);
    };

    // ── lifecycle ──
    const start = () => {
      const CtorFn = window.CursorSwarm;
      if (!CtorFn) return;
      endBoosted = false;
      swarm = new CtorFn(options);
      swarmRef.current = swarm;
      swarm.init();
      mountHudInAgentsRoom();
      applyClaudeCursors(swarm);
      startWorkMoods();
      swarm.on('done', handleDone);
      if (swarm.progress >= 1) handleDone();
      syncEndSpeed();
    };

    const jumpToTop = () => {
      // 'instant' beats the site's CSS `scroll-behavior: smooth`; without it the
      // rebuilt swarm would sweep the page while it is still scrolled down and
      // "finish" everything before the animation starts.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as unknown as ScrollBehavior });
    };

    // ── delete everything: the sudo rm -rf gag ──
    let deleting = false;
    let deleteRaf = 0;
    let deleteTimers: number[] = [];

    const stopDelete = () => {
      deleting = false;
      deleteTimers.forEach((id) => window.clearTimeout(id));
      deleteTimers = [];
      if (deleteRaf) window.cancelAnimationFrame(deleteRaf);
      deleteRaf = 0;
    };

    const later = (fn: () => void, ms: number) => {
      deleteTimers.push(window.setTimeout(fn, ms));
    };

    const teardown = () => {
      stopDelete();
      stopParking();
      stopMoodTimers();
      hideLoginScreen();
      if (!swarm) return;
      swarm.off('done', handleDone);
      swarm.destroy();
      swarm = null;
      swarmRef.current = null;
    };

    const rebuild = () => {
      if (deleting) return;
      teardown();
      jumpToTop();
      start();
    };

    const deleteEverything = () => {
      const instance = swarm;
      if (!instance || deleting) return;
      if (instance.state !== 'running' && instance.state !== 'paused') return;
      const agent = instance.agents[0];
      if (!agent || !agent.cur) return;

      deleting = true;
      stopParking();
      stopMoodTimers();

      // agent 1 wakes up: thinking while it flies to the middle of the screen
      setAgentMood(instance, 0, 'thinking');
      agent.cur.classList.remove('cs-dim');

      const centerX = window.innerWidth / 2 - CLAUDE_OFFSET.x;
      const centerY = window.innerHeight / 2 - CLAUDE_OFFSET.y;
      const startX = agent.x;
      const startY = agent.y;
      const flightStart = performance.now();

      // the sticker finishes and the server login screen is up straight away
      const wipe = () => {
        if (!deleting) return;
        teardown();
        jumpToTop();
        showLoginScreen();
      };

      // arrived: visibly grow, then let the rmrf sticker do the damage
      const playRmrf = () => {
        const glyph = agent.cur.querySelector<HTMLImageElement>('img.cs-claude');
        if (glyph) {
          glyph.style.animation = 'none';
          glyph.style.transition = 'none';
          glyph.style.transformOrigin = '50% 50%';
          glyph.style.transform = 'scale(1)';
        }

        const growStart = performance.now();
        const grow = () => {
          if (!deleting) return;
          const progress = Math.min(1, (performance.now() - growStart) / RM_GROW_MS);
          const eased = 1 - Math.pow(1 - progress, 3);
          if (glyph) glyph.style.transform = `scale(${1 + 2 * eased})`;
          if (progress < 1) {
            deleteRaf = requestAnimationFrame(grow);
          } else {
            deleteRaf = 0;
            setAgentMood(instance, 0, 'rmrf');
            later(wipe, RM_PLAY_MS);
          }
        };
        deleteRaf = requestAnimationFrame(grow);
      };

      const fly = () => {
        if (!deleting) return;
        const progress = Math.min(1, (performance.now() - flightStart) / DELETE_FLIGHT_MS);
        const eased = 1 - Math.pow(1 - progress, 3);
        agent.x = startX + (centerX - startX) * eased;
        agent.y = startY + (centerY - startY) * eased;
        agent.cur.style.transform = `translate(${agent.x - 3}px,${agent.y - 2}px)`;
        agent.cur.classList.remove('cs-dim');
        if (progress < 1) {
          deleteRaf = requestAnimationFrame(fly);
        } else {
          deleteRaf = 0;
          playRmrf();
        }
      };
      deleteRaf = requestAnimationFrame(fly);
    };

    rebuildRef.current = rebuild;
    deleteRef.current = deleteEverything;

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    start();

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      rebuildRef.current = () => {};
      deleteRef.current = () => {};
      teardown();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    tweaks.sparks,
    tweaks.caret,
    tweaks.guides,
    tweaks.marquee,
    tweaks.labels,
    tweaks.frames,
    tweaks.adaptiveSpeed,
    tweaks.speed,
    tweaks.maxSpeed,
  ]);

  // Keep the swarm in sync with the accent swatches.
  useEffect(() => {
    accentRef.current = accent;
    swarmRef.current?.setPalette(accent);
  }, [accent]);

  return {
    rebuild: () => rebuildRef.current(),
    deleteEverything: () => deleteRef.current(),
  };
}
