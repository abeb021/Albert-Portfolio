// Minimal type surface for the vendored CursorSwarm build.
// Source: https://github.com/ZhengLinLei/cursor-swarm.js (MIT) — public/cursor-swarm.js.
// The library is a UMD bundle that exposes `window.CursorSwarm`.

export type CursorSwarmPosition =
  | 'center'
  | 'random'
  | 'corners'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'outside'
  | { x: number | string; y: number | string }
  | Array<{ x: number | string; y: number | string }>
  | ((index: number, total: number) => { x: number | string; y: number | string });

export type CursorSwarmPalette =
  | string
  | string[]
  | {
      colors?: string[];
      mono?: string;
      hud?: { background: string; color: string; mute: string; border: string };
    };

export type CursorSwarmOptions = {
  cursors?: number;
  agents?: Array<{
    name?: string;
    color?: string;
    role?: string | string[];
    x?: number;
    y?: number;
  }> | null;
  names?: string[] | ((index: number) => string) | null;
  palette?: CursorSwarmPalette;
  colors?: string[] | null;
  startPosition?: CursorSwarmPosition;
  root?: string | Element | null;
  targets?: string | null;
  ignore?: string | null;
  frames?: boolean;
  deconstruct?: boolean;
  exitAfterBuild?: boolean | 'edge' | 'home';
  idle?: 'dim' | 'stay' | 'hide';
  spawn?: boolean;
  speed?: number;
  adaptiveSpeed?: boolean;
  maxSpeed?: number;
  trigger?: number;
  typeDuration?: number;
  hud?: boolean;
  hudPosition?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  labels?: boolean;
  marquee?: boolean;
  guides?: boolean;
  sparks?: boolean;
  caret?: boolean;
  copyPaste?: boolean | number;
  relocation?: boolean | number;
  zIndex?: number;
  respectReducedMotion?: boolean;
  onBuild?: (el: Element, type: string, agentName: string | null) => void;
  onUnbuild?: (el: Element, type: string, agentName: string | null) => void;
  onIdle?: (agent: unknown) => void;
  onDone?: () => void;
};

/** The live cursor of one swarm agent (internal record the library keeps). */
export interface CursorSwarmAgent {
  readonly name: string;
  readonly color: string;
  /** Viewport coordinates the cursor is positioned at right now. */
  x: number;
  y: number;
  /** The cursor element (`.cs-cur`) and its siblings (guides, marquee, caret…). */
  readonly cur: HTMLElement;
  readonly els: HTMLElement[];
}

export interface CursorSwarmInstance {
  readonly state: 'idle' | 'running' | 'paused' | 'stopped' | 'destroyed';
  readonly progress: number;
  readonly colors: string[];
  readonly agents: CursorSwarmAgent[];
  /** Resolved options; the adaptive boost cap is read live from here. */
  opts: CursorSwarmOptions;
  init(): this;
  pause(): this;
  resume(): this;
  toggle(): this;
  stop(options?: { reveal?: boolean }): this;
  destroy(): void;
  buildAll(): this;
  refresh(): this;
  add(el: Element | string, type?: string): this;
  setSpeed(speed: number): this;
  setPalette(palette: CursorSwarmPalette, options?: { keepColors?: boolean }): this;
  on(event: string, handler: (...args: unknown[]) => void): this;
  off(event: string, handler: (...args: unknown[]) => void): this;
}

declare global {
  interface Window {
    CursorSwarm?: new (options?: CursorSwarmOptions) => CursorSwarmInstance;
  }
}

export {};
