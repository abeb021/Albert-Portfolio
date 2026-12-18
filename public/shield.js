(function () {
  'use strict';

  // ── Random phrases for blocked attempts ──
  var PHRASES = [
    'nuh uh',
    'nice try',
    'not today',
    'access denied',
    'i use nixos btw',
    '403',
    'permission denied',
    'try harder',
    'no.',
    'really?',
    'blocked',
    'bruh',
  ];

  function _accent() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C5F037';
  }

  // ── Overlay ──
  var _kf = document.createElement('style');
  _kf.textContent =
    '@keyframes _nuhuh{0%{opacity:0;transform:translate(-50%,-52%) scale(0.88)}12%{opacity:1;transform:translate(-50%,-50%) scale(1)}78%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.04)}}' +
    '@keyframes _nuhuh-jitter{0%,100%{translate:0 0}6%{translate:-3px 1px}10%{translate:2px -1px}14%{translate:-1px 0}18%{translate:1px 1px}22%{translate:0 0}37%{translate:-2px 0}41%{translate:2px 0}45%{translate:0 0}61%{translate:-1px 1px}65%{translate:1px -1px}69%{translate:0 0}83%{translate:-2px 0}87%{translate:1px 0}91%{translate:0 0}}' +
    '@keyframes _nuhuh-slice-a{0%,7%,17%,47%,79%,100%{opacity:0;transform:translate(0,0);clip-path:inset(0 0 100% 0)}8%{opacity:.9;transform:translate(-5px,0);clip-path:inset(12% 0 58% 0)}12%{opacity:.75;transform:translate(4px,1px);clip-path:inset(46% 0 30% 0)}39%{opacity:.85;transform:translate(5px,0);clip-path:inset(64% 0 16% 0)}43%{opacity:.7;transform:translate(-3px,-1px);clip-path:inset(26% 0 52% 0)}73%{opacity:.85;transform:translate(-4px,1px);clip-path:inset(76% 0 8% 0)}}' +
    '@keyframes _nuhuh-slice-b{0%,19%,29%,57%,89%,100%{opacity:0;transform:translate(0,0);clip-path:inset(0 0 100% 0)}20%{opacity:.85;transform:translate(4px,-1px);clip-path:inset(22% 0 48% 0)}24%{opacity:.7;transform:translate(-3px,1px);clip-path:inset(70% 0 12% 0)}51%{opacity:.8;transform:translate(-5px,0);clip-path:inset(56% 0 22% 0)}84%{opacity:.85;transform:translate(3px,1px);clip-path:inset(8% 0 72% 0)}}' +
    '.nuhuh-overlay{position:fixed;top:50%;left:50%;font-family:"OpenMono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:3.5rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#C5F037;text-shadow:2px 0 rgba(0,229,255,.3),-2px 0 rgba(255,59,82,.3);pointer-events:none;z-index:999999;opacity:0;white-space:nowrap;transform:translate(-50%,-50%);}' +
    '.nuhuh-overlay::before,.nuhuh-overlay::after{content:attr(data-text);position:absolute;inset:0;pointer-events:none;opacity:0;white-space:inherit;text-align:inherit;line-height:inherit;letter-spacing:inherit;}' +
    '.nuhuh-overlay::before{color:#00e5ff;}' +
    '.nuhuh-overlay::after{color:#ff3b52;}' +
    '.nuhuh-overlay._glitch::before{animation:_nuhuh-slice-a 1.4s steps(1) forwards;}' +
    '.nuhuh-overlay._glitch::after{animation:_nuhuh-slice-b 1.4s steps(1) forwards;}' +
    '@media (max-width:600px){.nuhuh-overlay{font-size:clamp(1.6rem,9vw,3rem);white-space:normal;width:max-content;max-width:12ch;text-align:center;line-height:1;}}' +
    '@media (prefers-reduced-motion:reduce){.nuhuh-overlay._glitch::before,.nuhuh-overlay._glitch::after{animation:none;}}';
  document.head.appendChild(_kf);
  var _el = document.createElement('div');
  _el.className = 'nuhuh-overlay';
  document.body.appendChild(_el);

  function _block() {
    var phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    _el.textContent = phrase;
    _el.setAttribute('data-text', phrase);
    _el.style.color = _accent();
    _el.style.animation = 'none';
    _el.classList.remove('_glitch');
    void _el.offsetWidth;
    _el.style.animation =
      '_nuhuh 1.4s cubic-bezier(0.22,1,0.36,1) forwards, _nuhuh-jitter 1.4s steps(1) forwards';
    _el.classList.add('_glitch');
  }

  // ── Block devtools shortcuts (desktop only: long-press on mobile is text selection) ──
  function _isTouch() {
    return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  }
  document.addEventListener('contextmenu', function (e) {
    if (_isTouch()) return;
    e.preventDefault();
    _block();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'F12') { e.preventDefault(); _block(); return; }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && 'IJKC'.includes(e.key.toUpperCase())) { e.preventDefault(); _block(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toUpperCase() === 'U') { e.preventDefault(); _block(); return; }
  });

  // ── Console easter egg ──
  var shown = false;
  function showEgg() {
    if (shown) return;
    shown = true;

    console.log(
      '%c' +
      '\n' +
      ' ██╗  ██╗███████╗██╗     ██╗      ██████╗ \n' +
      ' ██║  ██║██╔════╝██║     ██║     ██╔═══██╗\n' +
      ' ███████║█████╗  ██║     ██║     ██║   ██║\n' +
      ' ██╔══██║██╔══╝  ██║     ██║     ██║   ██║\n' +
      ' ██║  ██║███████╗███████╗███████╗╚██████╔╝\n' +
      ' ╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝ ╚═════╝ \n' +
      '\n' +
      ' ████████╗██╗  ██╗███████╗██████╗ ███████╗\n' +
      ' ╚══██╔══╝██║  ██║██╔════╝██╔══██╗██╔════╝\n' +
      '    ██║   ███████║█████╗  ██████╔╝█████╗  \n' +
      '    ██║   ██╔══██║██╔══╝  ██╔══██╗██╔══╝  \n' +
      '    ██║   ██║  ██║███████╗██║  ██║███████╗\n' +
      '    ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚══════╝\n' +
      '\n',
      'color: ' + _accent() + '; font-family: monospace; font-size: 11px; line-height: 1.1;'
    );

    console.log(
      '%cNICE WORK GETTING HERE\n',
      'color: #f0f0f0; font-size: 20px; font-weight: bold; letter-spacing: 2px;'
    );

    console.log(
      '%c' +
      ' If you\'re reading this — let\'s talk.\n\n' +
      ' → github.com/abeb021\n' +
      ' → t.me/abeb021\n',
      'color: #888; font-size: 13px; line-height: 1.7;'
    );

    console.log(
      '%c┌──────────────────────────────────────────────┐\n' +
      '│  Go · Kafka · PostgreSQL · Docker · NixOS    │\n' +
      '│  Backend dev. Runs NixOS. Reads source code. │\n' +
      '└──────────────────────────────────────────────┘',
      'color: #444; font-family: monospace; font-size: 11px; line-height: 1.5;'
    );

    // ── hidden note: the break-room key, for whoever reads the console ──
    console.log(
      '%c' +
      '  psst — the agents left a spare key under the rug:\n' +
      '    login:    abeb021\n' +
      '    password: s3cr3t_v4lu3\n' +
      '\n' +
      '  (find the break room at the bottom of the page, then try sudo rm -rf)\n',
      'color: #3d3d3d; font-family: monospace; font-size: 11px; line-height: 1.6;'
    );
  }

  showEgg();

  // ── Devtools size detection ──
  var THRESHOLD = 160;
  var dtOpen = false;
  setInterval(function () {
    var w = window.outerWidth  - window.innerWidth  > THRESHOLD;
    var h = window.outerHeight - window.innerHeight > THRESHOLD;
    if ((w || h) && !dtOpen) { dtOpen = true; shown = false; showEgg(); }
    else if (!w && !h)       { dtOpen = false; }
  }, 1000);

  // ── Image ID trick (Chrome undocked) ──
  var img = new Image();
  Object.defineProperty(img, 'id', { get: function () { shown = false; showEgg(); } });
  setInterval(function () { console.log('%c', img); }, 2000);

})();
