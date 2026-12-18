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
    '.nuhuh-overlay{position:fixed;top:50%;left:50%;font-family:"OpenMono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:3.5rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#C5F037;text-shadow:2px 0 rgba(0,229,255,.3),-2px 0 rgba(255,59,82,.3);pointer-events:none;z-index:999999;opacity:0;white-space:nowrap;transform:translate(-50%,-50%);}' +
    '.nuhuh-text{display:block;}' +
    '.nuhuh-slice{position:absolute;inset:0;display:block;pointer-events:none;opacity:0;white-space:inherit;text-align:inherit;line-height:inherit;letter-spacing:inherit;}' +
    '.nuhuh-slice-a{color:#00e5ff;}' +
    '.nuhuh-slice-b{color:#ff3b52;}' +
    '@media (max-width:600px){.nuhuh-overlay{font-size:clamp(1.6rem,9vw,3rem);white-space:normal;width:max-content;max-width:12ch;text-align:center;line-height:1;}}';
  document.head.appendChild(_kf);
  var _el = document.createElement('div');
  _el.className = 'nuhuh-overlay';
  var _text = document.createElement('span');
  _text.className = 'nuhuh-text';
  _el.appendChild(_text);
  var _slices = ['a', 'b'].map(function (side) {
    var slice = document.createElement('span');
    slice.className = 'nuhuh-slice nuhuh-slice-' + side;
    slice.setAttribute('aria-hidden', 'true');
    _el.appendChild(slice);
    return slice;
  });
  document.body.appendChild(_el);
  var _anims = [];

  function _rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function _hiddenSliceFrame(offset) {
    return {
      opacity: 0,
      transform: 'translate(0px, 0px)',
      clipPath: 'inset(0 0 100% 0)',
      offset: offset,
      easing: 'steps(1, end)',
    };
  }

  function _block() {
    var phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    _text.textContent = phrase;
    _slices[0].textContent = phrase;
    _slices[1].textContent = phrase;
    _el.style.color = _accent();
    _el.style.animation = 'none';
    _anims.forEach(function (anim) { anim.cancel(); });
    _anims = [];
    void _el.offsetWidth;
    _el.style.animation = '_nuhuh 1.4s cubic-bezier(0.22,1,0.36,1) forwards';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof _text.animate !== 'function') return;

    // Randomized glitch: every blocked attempt gets its own bursts, offsets
    // and slice bands, so repeated blocks never look identical.
    var bursts = 3 + Math.floor(Math.random() * 3);
    var jitter = [{ transform: 'translate(0px, 0px)', offset: 0 }];
    var gap = 0.62 / bursts;
    for (var i = 0; i < bursts; i += 1) {
      var at = 0.08 + gap * i + _rand(0.01, Math.max(0.02, gap - 0.08));
      var jx = _rand(-3.5, 3.5);
      var jy = _rand(-1.6, 1.6);
      jitter.push({
        transform: 'translate(' + jx.toFixed(1) + 'px, ' + jy.toFixed(1) + 'px)',
        offset: Math.min(0.74, at),
        easing: 'steps(1, end)',
      });
      jitter.push({
        transform: 'translate(0px, 0px)',
        offset: Math.min(0.78, at + _rand(0.025, 0.045)),
        easing: 'steps(1, end)',
      });
    }
    jitter.push({ transform: 'translate(0px, 0px)', offset: 1 });
    _anims.push(_text.animate(jitter, { duration: 1400, easing: 'linear' }));

    for (var s = 0; s < _slices.length; s += 1) {
      var frames = [_hiddenSliceFrame(0)];
      var events = 1 + (Math.random() < 0.65 ? 1 : 0);
      var slots = events === 2
        ? [[0.06, 0.3], [0.4, 0.68]]
        : [[0.08, 0.68]];
      for (var e = 0; e < events; e += 1) {
        var t = _rand(slots[e][0], slots[e][1]);
        var life = _rand(0.035, 0.06);
        var top = _rand(4, 74);
        var height = _rand(10, Math.min(42, 92 - top));
        var dx = _rand(-6, 6);
        var dy = _rand(-1.5, 1.5);
        frames.push({
          opacity: Number(_rand(0.7, 0.92).toFixed(2)),
          transform: 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)',
          clipPath:
            'inset(' + top.toFixed(1) + '% 0 ' + (100 - top - height).toFixed(1) + '% 0)',
          offset: t,
          easing: 'steps(1, end)',
        });
        frames.push(_hiddenSliceFrame(t + life));
      }
      frames.push(_hiddenSliceFrame(1));
      _anims.push(_slices[s].animate(frames, { duration: 1400, easing: 'linear' }));
    }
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
