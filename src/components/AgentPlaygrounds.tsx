import { useEffect, useState } from 'react';

/**
 * Little agent playgrounds docked around the page:
 *  - AgentOneTerminal: AGENT·01 at its own tiny terminal, running increasingly
 *    weird commands; every so often the session crashes and reboots.
 *  - AgentsChat: AGENT·02 and AGENT·03 on the other side of the screen,
 *    exchanging odd prompts and burning tokens for no reason.
 *
 * Both are purely decorative easter eggs and are kept out of the cursor-swarm
 * scan (see SWARM_IGNORE in useCursorSwarm).
 */

let sequence = 0;
const nextId = () => ++sequence;

const COMMANDS = [
  'sudo rm -rf /var/good_ideas',
  'git push --force origin main',
  'docker run --rm -it ./soul',
  'yes | head -c 1G > /dev/null',
  'kill -9 $$',
  'curl -s install-vibes.example | sh',
  'cmatrix --agent',
  'find / -name "why" -delete',
  'echo $RANDOM | cowsay',
  'make coffee && make coffee',
  'terraform destroy -auto-approve',
  'chmod -R 777 /etc',
  'npm install left-pad@999',
  'ping -c 1 the-moon',
];

const OUTPUTS = [
  'ok (probably)',
  'permission denied',
  'no such file or directory',
  '[  5.271 ] done in 42ms',
  'i use arch btw',
  'tokens: +1,284',
  'segmentation fault (core dumped)',
  'this is fine',
  '(no output)',
  'hmm.',
  'task complete. task unclear.',
];

type TermLineKind = 'cmd' | 'out' | 'err';
type TermLine = { id: number; kind: TermLineKind; text: string };

export function AgentOneTerminal() {
  const [lines, setLines] = useState<TermLine[]>([
    { id: nextId(), kind: 'out', text: 'agent-01 · tty1 · idle' },
  ]);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const append = (text: string, kind: TermLineKind) => {
      setLines((prev) => [...prev, { id: nextId(), kind, text }].slice(-7));
    };
    const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

    const crash = () => {
      append('*** stack smashing detected ***', 'err');
      later(() => {
        if (cancelled) return;
        append('[ 22.13 ] kernel panic - not syncing: agent took a nap', 'err');
        later(() => {
          if (cancelled) return;
          setLines([{ id: nextId(), kind: 'out', text: 'tty1 · reinitialised · new session' }]);
          later(run, 900);
        }, 1100);
      }, 600);
    };

    const run = () => {
      if (cancelled) return;
      append(`agent-01 ~ $ ${pick(COMMANDS)}`, 'cmd');
      const willCrash = Math.random() < 0.16;
      later(() => {
        if (cancelled) return;
        if (willCrash) {
          crash();
          return;
        }
        append(pick(OUTPUTS), 'out');
        later(run, 1500 + Math.random() * 1200);
      }, 500);
    };

    later(run, 700);
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div className="agent-terminal" aria-hidden="true">
      <div className="agent-terminal-bar">
        <span className="agent-terminal-title">agent-01</span>
        <span className="agent-terminal-status">tty1</span>
      </div>
      <div className="agent-terminal-body">
        {lines.map((line) => (
          <div key={line.id} className={`agent-terminal-line is-${line.kind}`}>
            {line.text}
          </div>
        ))}
      </div>
    </div>
  );
}

const CHAT_LINES: Array<{ speaker: '02' | '03'; text: string }> = [
  { speaker: '02', text: 'what if we just... delete the footer?' },
  { speaker: '03', text: 'bold. the tokens would be sad.' },
  { speaker: '02', text: 'summarise the whole repo in exactly three words' },
  { speaker: '03', text: 'actually, let me think out loud for 4k tokens' },
  { speaker: '02', text: 'define "footer" (extended remix)' },
  { speaker: '03', text: 'brb renaming every file to final_v2' },
  { speaker: '02', text: 'what if margins are a social construct' },
  { speaker: '03', text: 'i could write a haiku about recursion' },
  { speaker: '02', text: 'and then a haiku about the haiku' },
  { speaker: '03', text: 'we have infinite tokens, right? ...right?' },
  { speaker: '02', text: 're-reading the codebase out loud, one file at a time' },
  { speaker: '03', text: 'context window: vibes based' },
  { speaker: '02', text: 'let us refactor the moon into microservices' },
  { speaker: '03', text: 'steps: 1. delete everything 2. delete the delete' },
];

type ChatLine = { id: number; speaker: '02' | '03'; text: string; tokens: number };

export function AgentsChat() {
  const [messages, setMessages] = useState<ChatLine[]>([]);
  const [tokens, setTokens] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    let index = Math.floor(Math.random() * CHAT_LINES.length);

    const tick = () => {
      if (cancelled) return;
      const line = CHAT_LINES[index % CHAT_LINES.length];
      index += 1;
      const cost = 60 + Math.floor(Math.random() * 900);
      setMessages((prev) => [...prev.slice(-3), { ...line, id: nextId(), tokens: cost }]);
      setTokens((prev) => prev + cost);
      timers.push(window.setTimeout(tick, 2200 + Math.random() * 1800));
    };

    timers.push(window.setTimeout(tick, 1500));
    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div className="agent-chat" aria-hidden="true">
      <div className="agent-chat-head">
        <span className="agent-chat-title">AGENT·02 ⇄ AGENT·03</span>
        <span className="agent-chat-tokens">{tokens.toLocaleString()} tok</span>
      </div>
      <div className="agent-chat-body">
        {messages.map((message) => (
          <div key={message.id} className={`agent-chat-msg from-${message.speaker}`}>
            <span className="agent-chat-text">{message.text}</span>
            <span className="agent-chat-cost">+{message.tokens} tok</span>
          </div>
        ))}
      </div>
      <div className="agent-chat-foot">tokens wasted: {tokens.toLocaleString()}</div>
    </div>
  );
}
