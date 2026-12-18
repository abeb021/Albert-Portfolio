import { useState } from 'react';
import type { SwarmTweaks } from '../hooks/useCursorSwarm';

type ToggleKey = {
  key: keyof Pick<
    SwarmTweaks,
    'sparks' | 'caret' | 'guides' | 'marquee' | 'labels' | 'frames' | 'adaptiveSpeed' | 'calm'
  >;
  label: string;
  hint: string;
};

const TOGGLES: ToggleKey[] = [
  { key: 'sparks', label: 'sparks', hint: 'particles on finish' },
  { key: 'caret', label: 'caret', hint: 'blinking typing caret' },
  { key: 'guides', label: 'guides', hint: 'crosshair guide lines' },
  { key: 'marquee', label: 'marquee', hint: 'measuring box + label' },
  { key: 'labels', label: 'labels', hint: 'agent name tags' },
  { key: 'frames', label: 'frames', hint: 'frame reveal outlines' },
  { key: 'adaptiveSpeed', label: 'adaptive speed', hint: 'boost on backlog' },
  { key: 'calm', label: 'calm styles', hint: 'dim outlines/tags/glow' },
];

interface DevSwarmPanelProps {
  tweaks: SwarmTweaks;
  onChange: (next: SwarmTweaks) => void;
  onRebuild: () => void;
  onReset: () => void;
}

function DevSwarmPanel({ tweaks, onChange, onRebuild, onReset }: DevSwarmPanelProps) {
  const [open, setOpen] = useState(true);

  const toggle = (key: ToggleKey['key']) => {
    onChange({ ...tweaks, [key]: !tweaks[key] });
  };

  return (
    <aside className="dev-panel" data-cs-ignore="true" aria-label="Development swarm switches">
      <div className="dev-panel-head">
        <span>dev · swarm</span>
        <button
          type="button"
          className="dev-panel-collapse"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? '–' : '+'}
        </button>
      </div>
      {open && (
        <div className="dev-panel-body">
          <div className="dev-toggles">
            {TOGGLES.map(({ key, label, hint }) => (
              <label className="dev-toggle" key={key} title={hint}>
                <input type="checkbox" checked={tweaks[key]} onChange={() => toggle(key)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <label className="dev-range">
            <span>base speed</span>
            <b>{tweaks.speed.toFixed(2)}</b>
            <input
              type="range"
              min={0.25}
              max={2}
              step={0.05}
              value={tweaks.speed}
              onChange={(event) => onChange({ ...tweaks, speed: Number(event.target.value) })}
            />
          </label>
          <label className="dev-range">
            <span>max boost</span>
            <b>×{tweaks.maxSpeed.toFixed(1)}</b>
            <input
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={tweaks.maxSpeed}
              onChange={(event) => onChange({ ...tweaks, maxSpeed: Number(event.target.value) })}
            />
          </label>
          <div className="dev-actions">
            <button type="button" onClick={onRebuild}>
              rebuild
            </button>
            <button type="button" onClick={onReset}>
              reset
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

export default DevSwarmPanel;
