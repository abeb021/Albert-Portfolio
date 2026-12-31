import { useEffect, useRef, useState } from 'react';
import './style.css';
import { techStack, contact } from './config';
import { siteContent, type Locale } from './content';
import { useCursorSwarm } from './hooks/useCursorSwarm';
import WaveField from './components/WaveField';

const ACCENTS = ['#C5F037', '#00E5FF', '#4F8BFF', '#FF8C42', '#FF3B52', '#B668FF', '#FFD100'];
const CHILL_SEATS = ['seat-1', 'seat-2', 'seat-3'];

const PROJECT_META: Record<string, { born: string; role: string; kind: string; language: string }> = {
  InnoAgent: { born: '2026', role: 'Backend · DevOps', kind: 'AI platform', language: 'Go' },
  'Wave Connect': { born: '2026', role: 'Backend', kind: 'Social backend', language: 'Go' },
  'Weather Alert Service': { born: '2026', role: 'Backend', kind: 'Microservices', language: 'Go' },
  ScoutOSINT: { born: '2026', role: 'Backend · Frontend', kind: 'OSINT harness', language: 'Python' },
};

const PLATE_SUBTITLES = ['Specimen', 'Construction', 'Passports', 'Institution', 'Primers', 'Links'];

const STAR_FALLBACK: Record<string, number> = {
  'inno-agent/inno-agent': 3,
  'abeb021/Wave-Connect': 5,
  'abeb021/Weather-Alert-Service': 2,
  'abeb021/ScoutOSINT': 1,
};

const repoFromUrl = (url: string): string | null => {
  const match = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/#?]+)/);
  return match ? `${match[1]}/${match[2]}` : null;
};

const pad2 = (n: number) => String(n).padStart(2, '0');
const pad3 = (n: number) => String(n).padStart(3, '0');

function App() {
  const roleRef = useRef<HTMLSpanElement>(null);
  const clawdButtonRef = useRef<HTMLButtonElement>(null);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [clawdOpen, setClawdOpen] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [chillOpen, setChillOpen] = useState(() => !window.matchMedia('(max-width: 768px)').matches);
  const [activeSection, setActiveSection] = useState('top');
  const [accentColor, setAccentColor] = useState(
    () => localStorage.getItem('accent') ?? '#4F8BFF',
  );
  const [locale, setLocale] = useState<Locale>(() =>
    localStorage.getItem('locale') === 'ru' ? 'ru' : 'en',
  );
  const [stars, setStars] = useState<Record<string, number>>(STAR_FALLBACK);
  const c = siteContent[locale];
  const { rebuild, deleteEverything } = useCursorSwarm(accentColor);

  const reposKey = c.projects
    .map((project) => repoFromUrl(project.url))
    .filter((repo): repo is string => Boolean(repo))
    .join(',');

  // Sync accent color (used as --link throughout the OpenCode /font style)
  useEffect(() => {
    document.documentElement.style.setProperty('--link', accentColor);
    localStorage.setItem('accent', accentColor);
  }, [accentColor]);

  // Keep <html lang> and persisted language in sync
  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem('locale', locale);
    setFactIndex(0);
  }, [locale]);

  // Clawd chat: Escape closes the dialogue and returns focus to Clawd.
  useEffect(() => {
    if (!clawdOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClawdOpen(false);
        clawdButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [clawdOpen]);

  // Accent picker popover: Escape closes it.
  useEffect(() => {
    if (!pickerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [pickerOpen]);

  // Contents sheet: body scroll lock + Escape to close
  useEffect(() => {
    document.body.classList.toggle('sheet-open', contentsOpen);
    if (!contentsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setContentsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('sheet-open');
    };
  }, [contentsOpen]);

  // Active section for the contents list
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const ids = ['top', 'about', 'stack', 'projects', 'education', 'books', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  // Live GitHub star counts (cached + static fallback)
  useEffect(() => {
    const repos = reposKey.split(',').filter(Boolean);
    if (!repos.length) return;
    const cacheKey = 'gh-stars-v1';

    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.ts < 1000 * 60 * 60 * 12 && cached.stars) {
        setStars((prev) => ({ ...prev, ...cached.stars }));
      }
    } catch {
      // ignore malformed cache
    }

    let cancelled = false;
    const load = async () => {
      const results = await Promise.all(
        repos.map(async (repo) => {
          try {
            const res = await fetch(`https://api.github.com/repos/${repo}`, {
              headers: { Accept: 'application/vnd.github+json' },
            });
            if (!res.ok) return null;
            const data = await res.json();
            return typeof data.stargazers_count === 'number'
              ? ([repo, data.stargazers_count] as const)
              : null;
          } catch {
            return null;
          }
        }),
      );
      if (cancelled) return;
      const next: Record<string, number> = {};
      results.forEach((result) => {
        if (result) next[result[0]] = result[1];
      });
      if (!Object.keys(next).length) return;
      setStars((prev) => ({ ...prev, ...next }));
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), stars: next }));
      } catch {
        // storage unavailable
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [reposKey]);

  // Hero role typewriter: type → pause → backspace → next role, looping.
  useEffect(() => {
    const el = roleRef.current;
    if (!el) return;
    const roles = c.heroRoles;
    if (!roles.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = 0;
    let mode: 'typing' | 'deleting' = 'typing';
    let timer = 0;

    const tick = () => {
      const current = roles[roleIndex];

      if (mode === 'typing') {
        charIndex += 1;
        el.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          timer = window.setTimeout(() => {
            mode = 'deleting';
            tick();
          }, 1500);
        } else {
          timer = window.setTimeout(tick, 68 + Math.random() * 32);
        }
        return;
      }

      charIndex -= 1;
      el.textContent = current.slice(0, Math.max(0, charIndex));
      if (charIndex <= 0) {
        timer = window.setTimeout(() => {
          roleIndex = (roleIndex + 1) % roles.length;
          mode = 'typing';
          tick();
        }, 280);
      } else {
        timer = window.setTimeout(tick, 36);
      }
    };

    el.textContent = '';
    timer = window.setTimeout(tick, 420);
    return () => window.clearTimeout(timer);
  }, [c.heroRoles]);

  const closeSheet = () => setContentsOpen(false);
  const closeClawd = () => {
    setClawdOpen(false);
    clawdButtonRef.current?.focus();
  };
  const currentFact = c.funFacts[factIndex % Math.max(1, c.funFacts.length)] ?? '';
  const nextFact = () => setFactIndex((index) => (index + 1) % Math.max(1, c.funFacts.length));

  return (
    <>
      <header className="topbar">
        <div className="top-left">
          <button
            type="button"
            className="top-lang"
            onClick={() => setLocale(locale === 'en' ? 'ru' : 'en')}
            aria-label={locale === 'en' ? 'Switch to Russian' : 'Switch to English'}
            title={locale === 'en' ? 'Перевести на русский' : 'Switch to English'}
          >
            {locale.toUpperCase()}
          </button>
          <a className="top-logo" href="#top" aria-label={`${c.name} home`}>
            <span className="top-logo-word">{c.name.toLowerCase()}</span>
          </a>
        </div>
        <div className="top-right">
          <div className="color-picker" role="group" aria-label="Accent color">
            {ACCENTS.map((color) => (
              <button
                key={color}
                type="button"
                className={`color-swatch${accentColor === color ? ' active' : ''}`}
                style={{ background: color }}
                onClick={() => setAccentColor(color)}
                aria-label={`Accent ${color}`}
                aria-pressed={accentColor === color}
              />
            ))}
          </div>
          <button
            type="button"
            className="top-picker-btn"
            aria-label="Accent color"
            aria-expanded={pickerOpen}
            aria-controls="top-picker-pop"
            onClick={() => setPickerOpen((open) => !open)}
          >
            <span
              className="top-picker-dot"
              style={{ background: accentColor }}
              aria-hidden="true"
            />
            <span aria-hidden="true">color</span>
          </button>
          {pickerOpen && (
            <div className="top-picker-pop" id="top-picker-pop" role="group" aria-label="Accent color">
              {ACCENTS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`color-swatch${accentColor === color ? ' active' : ''}`}
                  style={{ background: color }}
                  onClick={() => {
                    setAccentColor(color);
                    setPickerOpen(false);
                  }}
                  aria-label={`Accent ${color}`}
                  aria-pressed={accentColor === color}
                />
              ))}
            </div>
          )}
          <a
            className="top-github"
            href="https://github.com/abeb021"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
          <button
            type="button"
            className="contents-btn"
            id="contents-btn"
            aria-label={c.contentsLabel}
            aria-expanded={contentsOpen}
            aria-controls="contents-sheet"
            onClick={() => setContentsOpen((open) => !open)}
          >
            <span className="contents-btn-icon" aria-hidden="true">
              <i></i>
              <i></i>
            </span>
          </button>
        </div>
      </header>

      <div
        className={`contents-sheet${contentsOpen ? ' open' : ''}`}
        id="contents-sheet"
        aria-hidden={!contentsOpen}
      >
        <div className="contents-sheet-inner">
          <div className="anno anno-weak">
            {c.contentsLabel} · 01 — 06
          </div>
          <nav className="contents-list" aria-label={c.contentsLabel}>
            <a
              href="#top"
              className={activeSection === 'top' ? 'is-active' : ''}
              onClick={closeSheet}
            >
              <span className="n">[ 00 ]</span>
              <span>{c.coverLabel}</span>
              <span className="d">Type specimen</span>
            </a>
            {c.nav.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                className={activeSection === link.href.slice(1) ? 'is-active' : ''}
                onClick={closeSheet}
              >
                <span className="n">[ {pad2(index + 1)} ]</span>
                <span>{link.label}</span>
                <span className="d">{PLATE_SUBTITLES[index]}</span>
              </a>
            ))}
            <a
              href="https://github.com/abeb021"
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeSheet}
            >
              <span className="n">[ ↗ ]</span>
              <span>GitHub</span>
              <span className="d">@abeb021</span>
            </a>
          </nav>
        </div>
      </div>

      <main>
        {/* Pl. 00 — Cover / Hero */}
        <section className="plate hero-plate" data-tone="base" data-plate="00" id="top">
          <WaveField accent={accentColor} />
          <div className="hero-wave-shade" aria-hidden="true" />
          <div className="hero-canvas">
            <div className="command-prompt" aria-hidden="true">
              <div>
                <span className="u">abeb@nixos</span> <span className="p">~/portfolio</span>
              </div>
              <div>
                <span className="u">❯</span> <span className="c">whoami</span>
              </div>
            </div>
            <h1 className="hero-name">{c.name}</h1>
            <div className="hero-role-line" aria-label="backend roles">
              <span ref={roleRef}></span>
              <span className="hero-caret" aria-hidden="true"></span>
            </div>
            <p className="hero-lede">{c.heroLede}</p>
            <div className="hero-actions">
              <a className="btn btn-ink" href="#projects">
                {c.sections.projects}
              </a>
              <a className="btn btn-ghost" href="#books">
                {c.sections.books}
              </a>
              <a className="btn btn-ghost" href="#contact">
                {c.sections.contact}
              </a>
            </div>
          </div>
          <div className="clawd-dock">
            <button
              ref={clawdButtonRef}
              type="button"
              className="clawd-btn"
              onClick={() => setClawdOpen((open) => !open)}
              aria-expanded={clawdOpen}
              aria-controls="clawd-chat"
              aria-label={clawdOpen ? c.clawd.close : c.clawd.open}
              title={clawdOpen ? c.clawd.close : c.clawd.open}
            >
              {!clawdOpen && (
                <span className="clawd-hint" aria-hidden="true">
                  {c.clawd.hint}
                </span>
              )}
              <img
                src={`${process.env.PUBLIC_URL ?? ''}/clawd-thinking.gif`}
                alt=""
                draggable={false}
              />
            </button>
            {clawdOpen && (
              <aside
                className="clawd-bubble"
                id="clawd-chat"
                aria-label={`${c.clawd.tag} — clawd`}
              >
                <div className="clawd-bubble-head">
                  <span className="clawd-who">
                    <span className="clawd-dot" aria-hidden="true" />
                    <b>clawd</b> · {c.clawd.who}
                  </span>
                  <button
                    type="button"
                    className="clawd-close"
                    onClick={closeClawd}
                    aria-label={c.clawd.close}
                    title={c.clawd.close}
                  >
                    ×
                  </button>
                </div>
                <p className="clawd-fact" aria-live="polite">
                  <span className="clawd-fact-tag">{c.clawd.tag}{' //'}</span>{' '}
                  <span className="clawd-fact-text" key={`${locale}-${factIndex}`}>
                    {currentFact}
                  </span>
                </p>
                <div className="clawd-bubble-foot">
                  <button type="button" className="clawd-more" onClick={nextFact}>
                    {c.clawd.more} <span aria-hidden="true">↻</span>
                  </button>
                  {c.funFacts.length > 1 && (
                    <span className="clawd-count">
                      {pad2((factIndex % c.funFacts.length) + 1)}/{pad2(c.funFacts.length)}
                    </span>
                  )}
                </div>
              </aside>
            )}
          </div>
        </section>

        {/* Pl. 01 — About */}
        <section className="plate" data-tone="ink" data-plate="01" id="about">
          <header className="plate-head">
            <div className="plate-id">
              <span className="num">Pl. 01/06</span>
              <span className="name">{c.sections.about}</span>
            </div>
          </header>
          <div className="plate-body split-2">
            <div className="about-side">
              <h2 className="display">{c.aboutHeadline}</h2>
            </div>
            <div className="about-main">
              <p className="lead">{c.about[0]}</p>
              <table className="meta-table">
                <tbody>
                  <tr>
                    <td>{c.aboutLabels.role}</td>
                    <td>
                      <strong>Backend developer</strong>
                    </td>
                    <td>Microservices · Go</td>
                  </tr>
                  <tr>
                    <td>{c.aboutLabels.focus}</td>
                    <td>Kafka · PostgreSQL · Docker</td>
                    <td>Event-driven systems</td>
                  </tr>
                  <tr>
                    <td>{c.aboutLabels.system}</td>
                    <td>NixOS · Linux</td>
                    <td>Under the hood</td>
                  </tr>
                  <tr>
                    <td>{c.aboutLabels.education}</td>
                    <td>{c.education.university}</td>
                    <td>Computer Science</td>
                  </tr>
                  <tr>
                    <td>{c.aboutLabels.status}</td>
                    <td>
                      <a href="#contact">
                        <strong>{c.statusOpen}</strong>
                      </a>
                    </td>
                    <td>
                      <a href="https://t.me/abeb021" target="_blank" rel="noopener noreferrer">
                        Telegram
                      </a>{' '}
                      ·{' '}
                      <a href="https://github.com/abeb021" target="_blank" rel="noopener noreferrer">
                        GitHub
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Pl. 02 — Stack */}
        <section className="plate" data-tone="base" data-plate="02" id="stack">
          <header className="plate-head">
            <div className="plate-id">
              <span className="num">Pl. 02/06</span>
              <span className="name">{c.sections.stack}</span>
            </div>
          </header>
          <div className="plate-body stack-body">
            <div className="stack-intro">
              <p className="lead" style={{ maxWidth: '32em' }}>
                {c.stackLede}
              </p>
            </div>
            <div className="spec-table">
              {Object.entries(techStack).map(([category, items], index) => (
                <div className="spec-row" key={category}>
                  <div className="spec-idx">{pad2(index + 1)}</div>
                  <div className="spec-key">{c.categoryLabels[category] ?? category}</div>
                  <div className="spec-val">{items.map((item) => item.name).join(' · ')}</div>
                  <div className="spec-meter">
                    <i style={{ width: `${Math.min(100, (items.length / 5) * 100)}%` }}></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pl. 03 — Projects / Passports */}
        <section className="plate" data-tone="ink" data-plate="03" id="projects">
          <header className="plate-head">
            <div className="plate-id">
              <span className="num">Pl. 03/06</span>
              <span className="name">{c.sections.projects}</span>
            </div>
          </header>
          <div className="plate-body">
            <div className="passports">
              {c.projects.map((project, index) => {
                const repo = repoFromUrl(project.url);
                const starCount = repo ? stars[repo] : undefined;
                const meta = PROJECT_META[project.title];
                return (
                  <article className="passport" key={project.title}>
                    <div className="passport-top">
                      <span className="passport-no">Passport No. {pad3(index + 1)}</span>
                      <a
                        className="passport-star"
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Star ${project.title} on GitHub`}
                      >
                        <span aria-hidden="true">★</span>
                        {starCount ?? '—'}
                      </a>
                    </div>
                    <div className="passport-title-row">
                      {project.image && (
                        <div className="passport-photo">
                          <img src={project.image} alt={`${project.title} logo`} loading="lazy" />
                        </div>
                      )}
                      <h3>{project.title}</h3>
                    </div>
                    <p className="passport-desc">{project.description}</p>
                    <div className="passport-meta">
                      <div>
                        <span className="k">Born</span>
                        <span className="v">{meta?.born ?? '—'}</span>
                      </div>
                      <div>
                        <span className="k">Role</span>
                        <span className="v">{meta?.role ?? '—'}</span>
                      </div>
                      <div>
                        <span className="k">Type</span>
                        <span className="v">{meta?.kind ?? '—'}</span>
                      </div>
                      <div>
                        <span className="k">Language</span>
                        <span className="v">{meta?.language ?? 'Go'}</span>
                      </div>
                    </div>
                    <div className="passport-tags">
                      {project.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                    <div className="passport-foot">
                      <a
                        className="text-link"
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Repository ↗
                      </a>
                      <span className="anno anno-weak">
                        {pad3(index + 1)} / {pad3(c.projects.length)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pl. 04 — Education */}
        <section className="plate" data-tone="night" data-plate="04" id="education">
          <header className="plate-head">
            <div className="plate-id">
              <span className="num">Pl. 04/06</span>
              <span className="name">{c.sections.education}</span>
            </div>
          </header>
          <div className="plate-body edu-grid">
            <div className="edu-main">
              <div className="edu-head">
                <div className="edu-logo">
                  <img src={c.education.logo} alt={`${c.education.university} logo`} loading="lazy" />
                </div>
                <div>
                  <h2>{c.education.university}</h2>
                  <div className="edu-program">{c.education.program}</div>
                </div>
              </div>
              <p className="edu-desc">{c.education.description}</p>
            </div>
          </div>
        </section>

        {/* Pl. 05 — Study books */}
        <section className="plate" data-tone="base" data-plate="05" id="books">
          <header className="plate-head">
            <div className="plate-id">
              <span className="num">Pl. 05/06</span>
              <span className="name">{c.sections.books}</span>
            </div>
            <span className="anno anno-weak plate-meta">Scroll to read · animated code · labs</span>
          </header>
          <div className="plate-body books-body">
            <p className="lead books-lede">{c.books.lede}</p>
            <div className="book-grid">
              {c.books.items.map((book, index) => (
                <a
                  className={`book-card${book.title === 'Blood' ? ' is-blood' : ''}`}
                  href={book.href}
                  key={book.title}
                >
                  <div className="book-card-top">
                    <span className="anno anno-weak">
                      Book {pad2(index + 1)} / {pad2(c.books.items.length)}
                    </span>
                    <span className="anno anno-weak">{book.href}</span>
                  </div>
                  <h3>{book.title}</h3>
                  <div className="book-kicker">{book.kicker}</div>
                  <p className="book-desc">{book.description}</p>
                  <div className="book-stats">
                    {book.stats.map((stat) => (
                      <div className="book-stat" key={stat.label}>
                        <strong>{stat.value}</strong>
                        <span className="anno anno-weak">{stat.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="passport-tags book-tags">
                    {book.stack.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="book-card-foot">
                    <span className="book-open">{c.books.openLabel}</span>
                    <span className="book-arrow" aria-hidden="true">↗</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Pl. 06 — Connect */}
        <section className="plate" data-tone="blue" data-plate="06" id="contact">
          <header className="plate-head">
            <div className="plate-id">
              <span className="num">Pl. 06/06</span>
              <span className="name">{c.sections.contact}</span>
            </div>
          </header>
          <div className="plate-body connect-body">
            <h2 className="display connect-title">{c.connectTitle}</h2>
            <div className="connect-links">
              {contact.map((item) => (
                <a key={item.platform} href={item.url} target="_blank" rel="noopener noreferrer">
                  <span>{item.platform}</span>
                  <span className="handle">{item.username}</span>
                  <span className="arrow">↗</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      {!chillOpen && (
        <button
          type="button"
          className="chill-tab"
          aria-expanded={chillOpen}
          aria-controls="chill"
          aria-label="Open agents room"
          onClick={() => setChillOpen(true)}
        >
          <span className="chill-tab-label">agents</span>
        </button>
      )}
      <div className={`chill-stack${chillOpen ? ' is-open' : ''}`}>
        <section id="chill" className="chill-section" aria-label="Agents room">
          <div className="chill-term">
            <div className="chill-term-bar">
              <span className="chill-term-dot" aria-hidden="true"></span>
              <span className="chill-term-title">agents room</span>
              <button
                type="button"
                className="chill-close"
                aria-label="Close agents room"
                onClick={() => setChillOpen(false)}
              >
                –
              </button>
            </div>
            <div className="chill-term-body">
              <div className="chill-cmd-line">
                <span className="chill-prompt" aria-hidden="true">❯</span>
                <button type="button" className="chill-cmd" onClick={rebuild}>
                  rebuild everything
                </button>
              </div>
              <div className="chill-cmd-line">
                <span className="chill-prompt" aria-hidden="true">❯</span>
                <button type="button" className="chill-cmd" onClick={deleteEverything}>
                  delete everything
                </button>
              </div>
              <ul className="chill-seats">
                {CHILL_SEATS.map((seat) => (
                  <li className="chill-seat" key={seat} aria-hidden="true" />
                ))}
              </ul>
              <div className="chill-hud-slot" id="agents-hud-slot" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default App;
