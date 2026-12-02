import { useEffect, useRef, useState } from 'react';
import './style.css';
import StackIcon from 'tech-stack-icons';
import { techStack, contact, animationSettings } from './config';
import { siteContent, type Locale } from './content';
import { useBGPTopology } from './hooks/useBGPTopology';
import { useCursorSwarm } from './hooks/useCursorSwarm';

const supportedStackIcons = new Set([
  'go', 'python', 'c++', 'java', 'grpc', 'apachekafka',
  'postgresql', 'redis', 'mongodb', 'docker', 'kubernetes', 'githubactions',
  'linux', 'git', 'bash', 'jwt',
]);

const ACCENTS = ['#C5F037', '#00E5FF', '#FF8C42', '#FF3B52', '#B668FF', '#FFD100'];


// ── Agent chill room: a dim easter egg where the build agents cool off ──
const CHILL_SEATS = ['seat-1', 'seat-2', 'seat-3'];

function App() {
  const canvasRef       = useRef<HTMLDivElement>(null);
  const hasTypedShell   = useRef(false);
  const [showOsLine, setShowOsLine] = useState(false);
  const [chillOpen, setChillOpen] = useState(() => !window.matchMedia('(max-width: 768px)').matches);
  const [accentColor, setAccentColor]   = useState(() => localStorage.getItem('accent') ?? '#C5F037');
  const [locale, setLocale] = useState<Locale>(() =>
    localStorage.getItem('locale') === 'ru' ? 'ru' : 'en',
  );
  const c = siteContent[locale];

  useBGPTopology(canvasRef, accentColor);
  const { rebuild, deleteEverything } = useCursorSwarm(accentColor);

  // Sync CSS accent variable + persist
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accentColor);
    localStorage.setItem('accent', accentColor);
  }, [accentColor]);

  // Keep <html lang> and the persisted language in sync
  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem('locale', locale);
  }, [locale]);

  // Tagline typewriter (re-types when the language changes)
  useEffect(() => {
    const el = document.querySelector('.tagline');
    if (!el) return;
    const text = c.tagline;
    el.textContent = '';
    el.classList.add('typing');
    let i = 0;
    let timer = 0;
    const type = () => {
      if (i < text.length && el) {
        el.textContent += text.charAt(i++);
        timer = window.setTimeout(type, animationSettings.typewriterSpeed);
      }
    };
    type();
    return () => window.clearTimeout(timer);
  }, [c.tagline]);

  // Fade-in sections
  useEffect(() => {
    setTimeout(() => {
      document.querySelector('.header')?.classList.add('visible');
      document.querySelectorAll('section').forEach((s, idx) => {
        setTimeout(() => s.classList.add('visible'), animationSettings.sectionDelayStep * (idx + 1));
      });
      document.querySelector('.footer')?.classList.add('visible');
    }, animationSettings.fadeDelay);
  }, []);

  // Shell typewriter
  useEffect(() => {
    if (hasTypedShell.current) return;
    hasTypedShell.current = true;

    const line2 = document.querySelector('.shell-line-2') as HTMLElement | null;
    const line3 = document.querySelector('.shell-line-3') as HTMLElement | null;
    const line4 = document.querySelector('.shell-line-4') as HTMLElement | null;
    const line5 = document.querySelector('.shell-line-5') as HTMLElement | null;
    const cmd1  = document.querySelector('.typed-cmd-1');
    const cmd2  = document.querySelector('.typed-cmd-2');
    if (!cmd1 || !cmd2 || !line2 || !line3 || !line4 || !line5) return;

    const commandOne = 'whoami';
    const commandTwo = 'stack --focus';
    cmd1.textContent = '';
    cmd2.textContent = '';
    line2.style.display = 'none';
    line3.style.display = 'none';
    line4.style.display = 'none';
    line5.style.display = 'none';

    let i = 0, j = 0;

    const typeFirst = () => {
      if (i < commandOne.length) {
        cmd1.textContent += commandOne.charAt(i++);
        setTimeout(typeFirst, 110);
      } else {
        setTimeout(() => {
          line2.style.display = 'block';
          line3.style.display = 'block';
          cmd1.classList.remove('typing-cursor');
          cmd2.classList.add('typing-cursor');
          typeSecond();
        }, 220);
      }
    };

    const typeSecond = () => {
      if (j < commandTwo.length) {
        line4.style.display = 'block';
        cmd2.textContent += commandTwo.charAt(j++);
        setTimeout(typeSecond, 110);
      } else {
        setTimeout(() => {
          cmd2.classList.remove('typing-cursor');
          line5.style.display = 'block';
        }, 220);
      }
    };

    cmd1.classList.add('typing-cursor');
    setTimeout(typeFirst, 350);
  }, []);

  return (
    <>
      <div id="canvas-container" ref={canvasRef}></div>

      <nav className="navbar">
        <ul className="nav-list">
          {c.nav.slice(0, -1).map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
          <li className="nav-swatches">
            {ACCENTS.map((c) => (
              <button
                key={c}
                className={`accent-swatch${accentColor === c ? ' active' : ''}`}
                style={{ background: c }}
                onClick={() => setAccentColor(c)}
                aria-label={`Accent ${c}`}
              />
            ))}
          </li>
          <li className="nav-lang">
            <button
              type="button"
              className="lang-btn"
              onClick={() => setLocale(locale === 'en' ? 'ru' : 'en')}
              aria-label={locale === 'en' ? 'Switch to Russian' : 'Switch to English'}
              title={locale === 'en' ? 'Перевести на русский' : 'Switch to English'}
            >
              {locale.toUpperCase()}
            </button>
          </li>
          <li key={c.nav[c.nav.length - 1].href}>
            <a href={c.nav[c.nav.length - 1].href}>
              {c.nav[c.nav.length - 1].label}
            </a>
          </li>
        </ul>
      </nav>

      <div className="app-container">
        <header className="header">
          <div className="header-content">
            <div className="hero-left">
              <h1 className="name-title">{c.name}</h1>
              <p className="tagline">{c.tagline}</p>
            </div>

            <div className="prompt-window" aria-label="command prompt">
              <div className="prompt-title">
                <img
                  src="/nixos-logo.svg"
                  alt="NixOS"
                  className="prompt-os-logo"
                  onMouseEnter={() => setShowOsLine(true)}
                  onMouseLeave={() => setShowOsLine(false)}
                />
                <span className={`prompt-title-text ${showOsLine ? 'is-hidden' : 'is-visible'}`}>{c.promptTitle}</span>
                <span className={`prompt-title-text prompt-title-os ${showOsLine ? 'is-visible' : 'is-hidden'}`}>i use NixOS btw</span>
              </div>
              <pre className="prompt-body">
                <code>
                  <span className="shell-line shell-line-1"><span className="prompt-user">abeb</span> <span className="prompt-path">~/portfolio</span></span>
                  <span className="shell-line shell-line-1"><span className="prompt-sign">❯</span> <span className="typed-cmd-1"></span></span>
                  <span className="shell-line shell-line-2"><span className="prompt-output">{c.heroRole}</span></span>
                  <span className="shell-line shell-line-3"><span className="prompt-user">abeb</span> <span className="prompt-path">~/portfolio</span></span>
                  <span className="shell-line shell-line-4"><span className="prompt-sign">❯</span> <span className="typed-cmd-2"></span></span>
                  <span className="shell-line shell-line-5"><span className="prompt-tech">go</span> <span className="prompt-tech">kafka</span> <span className="prompt-tech">postgresql</span></span>
                </code>
              </pre>
            </div>
          </div>
        </header>

        <main>
          <section id="about" className="about-section">
            <h2>{c.sections.about}</h2>
            <div className="about-text">
              {c.about.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section id="stack" className="stack-section">
            <h2>{c.sections.stack}</h2>
            <div className="stack-grid">
              {Object.entries(techStack).map(([category, items]) => (
                <div className="stack-category" key={category}>
                  <h3>{c.categoryLabels[category] ?? category}</h3>
                  <p className="stack-category-description">{c.categoryDescriptions[category] ?? ''}</p>
                  <div className="stack-icons">
                    {items.map((tech) => (
                      <div key={tech.name} className="stack-icon-item">
                        {tech.customIcon ? (
                          <img src={tech.customIcon} alt={tech.name} width={44} height={44} />
                        ) : supportedStackIcons.has(tech.icon) ? (
                          <StackIcon name={tech.icon} style={{ width: 44, height: 44 }} />
                        ) : (
                          <div className="stack-icon-fallback">{tech.name.slice(0, 3).toUpperCase()}</div>
                        )}
                        <span>{tech.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="projects" className="projects-section">
            <h2>{c.sections.projects}</h2>
            {c.projects.length === 0 ? (
              <div className="projects-empty">
                <p>No projects yet. Add them in <code>src/config.ts</code> → <code>projects</code> array.</p>
                <p style={{ marginTop: '12px', opacity: 0.5 }}>
                  Each entry takes <code>title</code>, <code>description</code>, <code>stack</code>, <code>url</code>, and an optional <code>image</code>.
                </p>
              </div>
            ) : (
              <div className="projects-list">
                {c.projects.map((project) => (
                  <a
                    key={project.title}
                    href={project.url}
                    className={`project-card${project.image ? ' has-image' : ''}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="project-image-wrap">
                      {project.image
                        ? <img src={project.image} alt={project.title} className="project-image" />
                        : 'no preview'}
                    </div>
                    <div className="project-body">
                      <div className="project-header">
                        <div className="project-title">{project.title}</div>
                        <div className="project-arrow">↗</div>
                      </div>
                      <p className="project-description">{project.description}</p>
                      <div className="project-stack">
                        {project.stack.map((tech) => (
                          <span key={tech} className="project-stack-tag">{tech}</span>
                        ))}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>

          <section id="education" className="education-section">
            <h2>{c.sections.education}</h2>
            <div className="education-card">
              <div className="university-logo">
                <img
                  src={c.education.logo}
                  alt={`${c.education.university} logo`}
                  className="university-logo-img"
                  width={64}
                  height={64}
                  loading="lazy"
                />
              </div>
              <div className="education-details">
                <h3>{c.education.university}</h3>
                <p className="education-program">{c.education.program}</p>
                <p>{c.education.description}</p>
              </div>
            </div>
          </section>

          <section id="contact" className="contact-section">
            <h2>{c.sections.contact}</h2>
            <div className="contact-methods">
              {contact.map((item) => (
                <a
                  key={item.platform}
                  href={item.url}
                  className="contact-card"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="contact-icon">
                    {item.iconType === 'image'
                      ? <img src={item.iconSrc} alt={item.platform} />
                      : <StackIcon name={item.iconName} />}
                  </div>
                  <div className="contact-info">
                    <h3>{item.platform}</h3>
                    <p className="contact-value">{item.username}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {!chillOpen && (
            <button
              type="button"
              className="chill-tab"
              aria-expanded={chillOpen}
              aria-controls="chill"
              aria-label="Open chill room"
              onClick={() => setChillOpen(true)}
            >
              <span className="chill-tab-label">agents</span>
            </button>
          )}
          <div className={`chill-stack${chillOpen ? ' is-open' : ''}`}>
            <section id="chill" className="chill-section" aria-label="Chill room">
              <div className="chill-term">
                <div className="chill-term-bar">
                  <span className="chill-term-title">chill room</span>
                  <span className="chill-term-sub">chilling</span>
                  <button
                    type="button"
                    className="chill-close"
                    aria-label="Close chill room"
                    onClick={() => setChillOpen(false)}
                  >
                    ×
                  </button>
                </div>
                <div className="chill-term-body">
                  <div className="chill-cmd-line">
                    <span className="chill-prompt" aria-hidden="true">$</span>
                    <button
                      type="button"
                      className="chill-cmd"
                      onClick={rebuild}
                    >
                      rebuild everything
                    </button>
                  </div>
                  <div className="chill-cmd-line">
                    <span className="chill-prompt" aria-hidden="true">$</span>
                    <button
                      type="button"
                      className="chill-cmd"
                      onClick={deleteEverything}
                    >
                      delete everything
                    </button>
                  </div>
                  <ul className="chill-seats">
                    {CHILL_SEATS.map((seat) => (
                      <li className="chill-seat" key={seat} aria-hidden="true" />
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        </main>

        <footer className="footer">
          <p>&copy; {new Date().getFullYear()} · {c.footerName}</p>
        </footer>
      </div>
    </>
  );
}

export default App;
