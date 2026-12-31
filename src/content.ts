import type { Project } from './config';

export type Locale = 'en' | 'ru';

export type NavLink = { label: string; href: string };

export type StudyBook = {
  title: string;
  kicker: string;
  description: string;
  href: string;
  stats: { value: string; label: string }[];
  stack: string[];
};

export type ClawdCopy = {
  open: string;
  close: string;
  hint: string;
  who: string;
  tag: string;
  more: string;
};

export type SiteContent = {
  name: string;
  nav: NavLink[];
  sections: {
    about: string;
    stack: string;
    books: string;
    projects: string;
    education: string;
    contact: string;
  };
  heroRoles: string[];
  heroLede: string;
  aboutHeadline: string;
  aboutLabels: {
    role: string;
    focus: string;
    system: string;
    education: string;
    status: string;
  };
  statusOpen: string;
  clawd: ClawdCopy;
  funFacts: string[];
  stackLede: string;
  books: {
    lede: string;
    openLabel: string;
    items: StudyBook[];
  };
  connectTitle: string;
  coverLabel: string;
  contentsLabel: string;
  about: string[];
  categoryLabels: Record<string, string>;
  categoryDescriptions: Record<string, string>;
  projects: Project[];
  education: {
    university: string;
    program: string;
    description: string;
    logo: string;
  };
  footerName: string;
};

const STACKS = {
  wave: ['Go', 'PostgreSQL', 'Kafka', 'Docker', 'Kubernetes', 'WebSocket', 'JWT'],
  weather: ['Go', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'JWT'],
  innoagent: [
    'Go', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'Nginx',
    'Prometheus', 'Grafana', 'Loki', 'OpenTelemetry', 'GitHub Actions',
  ],
  scout: [
    'Python', 'FastAPI', 'MCP', 'SQLite', 'SQLCipher', 'Docker',
    'GitHub Actions', 'vanilla JS',
  ],
};

export const siteContent: Record<Locale, SiteContent> = {
  en: {
    name: 'Albert',
    nav: [
      { label: 'About', href: '#about' },
      { label: 'Stack', href: '#stack' },
      { label: 'Projects', href: '#projects' },
      { label: 'Education', href: '#education' },
      { label: 'Books', href: '#books' },
      { label: 'Connect', href: '#contact' },
    ],
    sections: {
      about: 'About',
      stack: 'Stack',
      books: 'Study books',
      projects: 'Projects',
      education: 'Education',
      contact: 'Connect',
    },
    heroRoles: ['Backend', 'DevOps', 'Linux nerd'],
    heroLede:
      'I build microservices and event-driven backends with Go, Kafka and PostgreSQL — and I like understanding how things work under the hood, from networks to the OS.',
    aboutHeadline: 'Backend developer.',
    aboutLabels: {
      role: 'Role',
      focus: 'Focus',
      system: 'System',
      education: 'Education',
      status: 'Status',
    },
    statusOpen: 'Open to opportunities',
    clawd: {
      open: 'Ask Clawd for a fun fact',
      close: 'Close dialogue',
      hint: 'fun fact?',
      who: 'agent says',
      tag: 'fun fact',
      more: 'ask for more',
    },
    funFacts: [
      'This site is built on a 4 GiB Haier laptop running NixOS — a headless, disposable box for coding agents.',
      'The little agents drawing this page are a CursorSwarm with Claude stickers — they re-roll moods while the page builds.',
      'Tailscale gives this machine its own LAN, so I can task the agent remotely.',
    ],
    stackLede:
      'Tools I reach for when building and running backend systems — from language primitives to observability.',
    books: {
      lede:
        'Three interactive books I built from scratch — short, human transcripts paired with code that evolves as you scroll, plus embedded live labs and checkpoints. No voiceover: quiet reading, gentle motion and a few synth cues. Read them right here on abeb.tech.',
      openLabel: 'Open book',
      items: [
        {
          title: 'Kubernetes',
          kicker: 'Interactive study book',
          description:
            'From cluster anatomy and core objects to workloads, networking, RBAC, observability, high availability and GitOps. Short guided chapters pair a plain-spoken transcript with synchronized YAML, diagrams and live labs — scroll to read and watch each mechanism click into place.',
          href: '/study/kubernetes/',
          stats: [
            { value: '17', label: 'chapters' },
            { value: '3', label: 'levels' },
            { value: '6', label: 'labs' },
            { value: '156', label: 'sections' },
          ],
          stack: ['Kubernetes', 'Guided chapters', 'Embedded labs', 'Checkpoints'],
        },
        {
          title: 'Go',
          kicker: 'Interactive study book',
          description:
            'From the toolchain, slices, interfaces and errors to the GMP scheduler, channels, context, escape analysis and GC, production HTTP and builds. Real Go code animates line by line as you read, and seven embedded labs let you break slices, defers, goroutines and memory yourself.',
          href: '/study/go/',
          stats: [
            { value: '16', label: 'chapters' },
            { value: '3', label: 'levels' },
            { value: '7', label: 'labs' },
            { value: '110', label: 'sections' },
          ],
          stack: ['Go', 'Runtime internals', 'Live labs', 'Scroll to read'],
        },
        {
          title: 'Blood',
          kicker: 'Interactive study book',
          description:
            'From Go to Blood: namespaces, ownership, views, typed failures, services, generics, linear values and structured concurrency, then derives, model checking and native/Wasm builds. Short Go → Blood translations, runnable browser examples, six embedded labs and a Playground — targeting Blood 0.0.25.',
          href: '/study/blood/',
          stats: [
            { value: '16', label: 'chapters' },
            { value: '3', label: 'levels' },
            { value: '6', label: 'labs' },
            { value: '87', label: 'sections' },
          ],
          stack: ['Blood', 'Go → Blood', 'Runnable examples', 'Playground'],
        },
      ],
    },
    connectTitle: "Let's connect.",
    coverLabel: 'Cover',
    contentsLabel: 'Contents',
    about: [
      "I'm Albert, a Go backend developer who builds microservices and works with Kafka, PostgreSQL, and Docker. I care about how things work under the hood — not just using tools, but understanding them. I run NixOS as my main system and enjoy exploring how operating systems and networks function.",
    ],
    categoryLabels: {
      languages: 'languages',
      backend: 'backend',
      databases: 'databases',
      devopsAndTools: 'devops',
    },
    categoryDescriptions: {
      languages: 'Primary and supporting languages for backend development.',
      backend: 'APIs, communication patterns, and service architecture.',
      databases: 'Storage engines for transactional and cache-driven workloads.',
      devopsAndTools: 'Containerization, automation, and daily dev environment.',
    },
    projects: [
      {
        title: 'InnoAgent',
        description:
          'Multi-module AI platform: Go microservices for LLM chat over SSE, OIDC identity, PR review through GitFlame, and issue-driven code generation with Redpanda/Kafka consumers. My scope was backend and DevOps — context-aware structured logging, OpenTelemetry tracing, Prometheus metrics and a self-hosted observability stack (Prometheus, Alertmanager with Telegram alerts, Loki/Promtail, Grafana, Jaeger) behind a TLS Nginx that streams SSE. CI builds every service to GHCR, CD deploys it from a self-hosted runner.',
        image: '/projects/innoagent_logo.svg',
        stack: STACKS.innoagent,
        url: 'https://github.com/inno-agent/inno-agent',
      },
      {
        title: 'Wave Connect',
        description:
          'Containerized social backend: API gateway with JWT auth reverse-proxying to Auth, Feed, Profile, and Chat services. Each domain owns its own Postgres DB; profile events propagate through Kafka. Real-time chat via WebSocket. Deployed on Kubernetes (Postgres StatefulSets with PVCs, Envoy Gateway) with canary, blue-green and shadow release strategies.',
        image: '/projects/wave_connect_logo.svg',
        stack: STACKS.wave,
        url: 'https://github.com/abeb021/Wave-Connect',
      },
      {
        title: 'Weather Alert Service',
        description:
          'Microservices weather alert system with NGINX gateway and auth_request validation. Background worker polls conditions every 15 min, publishes alert.triggered to Kafka, and delivers email via SMTP notification service.',
        image: '/projects/weather_alert_logo.svg',
        stack: STACKS.weather,
        url: 'https://github.com/abeb021/Weather-Alert-Service',
      },
      {
        title: 'ScoutOSINT',
        description:
          'Local-first, MCP-native OSINT harness that lets analysts bring their own AI provider while Scout supplies the investigation plumbing: a planner-executor-verifier-reporter loop, schema- and policy-checked MCP tools with approval gates, retained evidence, an evidence-linked research map, signal-weighted identity resolution and link chart, dossiers/reports, replay and benchmarks. Built-in web, DNS, OSINT and extended-intel MCP servers cover passive-by-default searches, public records, sanctions screening, on-chain lookups and more, with optional SQLCipher database encryption, local watchlists and a zero-build web UI.',
        image: '/projects/scoutosint_logo.svg',
        stack: STACKS.scout,
        url: 'https://github.com/abeb021/ScoutOSINT',
      },
    ],
    education: {
      university: 'Innopolis University',
      program: 'Computer Science Program',
      description:
        "Studying at one of Russia's most innovative technical universities, focusing on cutting-edge technology and computer science.",
      logo: '/innopolis-logo.png',
    },
    footerName: 'Albert',
  },

  ru: {
    name: 'Albert',
    nav: [
      { label: 'Обо мне', href: '#about' },
      { label: 'Стек', href: '#stack' },
      { label: 'Проекты', href: '#projects' },
      { label: 'Образование', href: '#education' },
      { label: 'Книги', href: '#books' },
      { label: 'Контакты', href: '#contact' },
    ],
    sections: {
      about: 'Обо мне',
      stack: 'Стек',
      books: 'Учебники',
      projects: 'Проекты',
      education: 'Образование',
      contact: 'Контакты',
    },
    heroRoles: ['Backend', 'DevOps', 'Linux nerd'],
    heroLede:
      'Строю микросервисы и event-driven бэкенды на Go, Kafka и PostgreSQL — и люблю понимать, как всё устроено под капотом: от сетей до ОС.',
    aboutHeadline: 'Backend-разработчик.',
    aboutLabels: {
      role: 'Роль',
      focus: 'Фокус',
      system: 'Система',
      education: 'Образование',
      status: 'Статус',
    },
    statusOpen: 'Открыт к предложениям',
    clawd: {
      open: 'Спросить Clawd про забавный факт',
      close: 'Закрыть диалог',
      hint: 'факт?',
      who: 'агент говорит',
      tag: 'факт',
      more: 'ещё факт',
    },
    funFacts: [
      'Этот сайт собирается на ноутбуке Haier с 4 ГБ ОЗУ под NixOS — одноразовом headless-боксе для кодинг-агентов.',
      'Маленькие агенты, рисующие эту страницу, — это CursorSwarm со стикерами Claude: пока страница собирается, они меняют настроение.',
      'Tailscale создаёт этой машине собственный LAN, так что я могу ставить задачи агенту удалённо.',
    ],
    stackLede:
      'Инструменты, к которым я тянусь при разработке и эксплуатации бэкенда — от языков до наблюдаемости.',
    books: {
      lede:
        'Три интерактивных учебника, написанных с нуля: короткие человечные тексты, код, который меняется по мере прокрутки, встроенные живые лаборатории и проверочные вопросы. Без озвучки: тихое чтение, плавные анимации и немного синтезированных звуков. Читать прямо здесь, на abeb.tech.',
      openLabel: 'Открыть книгу',
      items: [
        {
          title: 'Kubernetes',
          kicker: 'Интерактивный учебник',
          description:
            'От устройства кластера и базовых объектов до workloads, сетей, RBAC, наблюдаемости, отказоустойчивости и GitOps. Короткие главы сочетают простой текст с синхронным YAML, схемами и живыми лабораториями — прокручивайте и смотрите, как механика складывается в целое.',
          href: '/study/kubernetes/',
          stats: [
            { value: '17', label: 'глав' },
            { value: '3', label: 'уровня' },
            { value: '6', label: 'лабораторий' },
            { value: '156', label: 'разделов' },
          ],
          stack: ['Kubernetes', 'Пошаговые главы', 'Живые лаборатории', 'Чекпоинты'],
        },
        {
          title: 'Go',
          kicker: 'Интерактивный учебник',
          description:
            'От тулчейна, слайсов, интерфейсов и ошибок до GMP-планировщика, каналов, контекста, escape-анализа и GC, production HTTP и сборки. Код на Go анимируется строка за строкой по мере чтения, а семь встроенных лабораторий позволяют самим сломать слайсы, defer, горутины и память.',
          href: '/study/go/',
          stats: [
            { value: '16', label: 'глав' },
            { value: '3', label: 'уровня' },
            { value: '7', label: 'лабораторий' },
            { value: '110', label: 'разделов' },
          ],
          stack: ['Go', 'Runtime internals', 'Живые лаборатории', 'Чтение прокруткой'],
        },
        {
          title: 'Blood',
          kicker: 'Интерактивный учебник',
          description:
            'От Go к Blood: пространства имён, владение, view, типизированные ошибки, сервисы, дженерики, линейные значения и структурная конкурентность, затем derive, model checking и сборка в native/Wasm. Короткие переводы Go → Blood, запускаемые примеры в браузере, шесть встроенных лабораторий и Playground — под Blood 0.0.25.',
          href: '/study/blood/',
          stats: [
            { value: '16', label: 'глав' },
            { value: '3', label: 'уровня' },
            { value: '6', label: 'лабораторий' },
            { value: '87', label: 'разделов' },
          ],
          stack: ['Blood', 'Go → Blood', 'Запуск в браузере', 'Playground'],
        },
      ],
    },
    connectTitle: 'Связаться со мной.',
    coverLabel: 'Обложка',
    contentsLabel: 'Содержание',
    about: [
      'Я Альберт, Go-бэкенд-разработчик: строю микросервисы и работаю с Kafka, PostgreSQL и Docker. Мне важно понимать, как всё устроено под капотом — не просто пользоваться инструментами, а разбираться в них. Основная система — NixOS; люблю копаться в том, как работают операционные системы и сети.',
    ],
    categoryLabels: {
      languages: 'языки',
      backend: 'бэкенд',
      databases: 'базы данных',
      devopsAndTools: 'devops',
    },
    categoryDescriptions: {
      languages: 'Основные и вспомогательные языки для бэкенд-разработки.',
      backend: 'API, протоколы взаимодействия и архитектура сервисов.',
      databases: 'Хранилища для транзакционных и кешируемых нагрузок.',
      devopsAndTools: 'Контейнеризация, автоматизация и ежедневное окружение разработки.',
    },
    projects: [
      {
        title: 'InnoAgent',
        description:
          'Мультимодульная AI-платформа: Go-микросервисы для чата с LLM по SSE, OIDC-идентификация, ревью PR через GitFlame и генерация кода по issue с консьюмерами Redpanda/Kafka. Моя зона — бэкенд и DevOps: structured logging с контекстом, трейсинг OpenTelemetry, метрики Prometheus и self-hosted observability-стек (Prometheus, Alertmanager с алертами в Telegram, Loki/Promtail, Grafana, Jaeger) за TLS-nginx, который корректно стримит SSE. CI собирает все сервисы в GHCR, CD выкатывает с self-hosted раннера.',
        image: '/projects/innoagent_logo.svg',
        stack: STACKS.innoagent,
        url: 'https://github.com/inno-agent/inno-agent',
      },
      {
        title: 'Wave Connect',
        description:
          'Контейнеризованный социальный бэкенд: API-шлюз с JWT-авторизацией и реверс-проксированием в сервисы Auth, Feed, Profile и Chat. У каждого домена своя база PostgreSQL; события профиля ходят через Kafka. Чат в реальном времени по WebSocket. Развёрнут в Kubernetes (StatefulSets Postgres с PVC, Envoy Gateway) со стратегиями canary, blue-green и shadow.',
        image: '/projects/wave_connect_logo.svg',
        stack: STACKS.wave,
        url: 'https://github.com/abeb021/Wave-Connect',
      },
      {
        title: 'Weather Alert Service',
        description:
          'Система микросервисных погодных оповещений с шлюзом NGINX и проверкой auth_request. Фоновый воркер опрашивает условия каждые 15 минут, публикует alert.triggered в Kafka и отправляет email через SMTP-сервис уведомлений.',
        image: '/projects/weather_alert_logo.svg',
        stack: STACKS.weather,
        url: 'https://github.com/abeb021/Weather-Alert-Service',
      },
      {
        title: 'ScoutOSINT',
        description:
          'Local-first OSINT-харнесс с нативной поддержкой MCP: аналитик приносит свою AI-модель, а Scout даёт инженерную обвязку — цикл planner-executor-verifier-reporter, MCP-инструменты со схемами, политиками и подтверждениями, сохранённые доказательства, исследовательскую карту и граф личностей со взвешенными сигналами, досье/отчёты, replay и бенчмарки. Встроенные MCP-серверы web, DNS, OSINT и extended-intel покрывают пассивный поиск, публичные реестры, санкционный скрининг, on-chain проверки и другое; опционально — SQLCipher-шифрование баз, локальные watchlists и веб-интерфейс без сборки.',
        image: '/projects/scoutosint_logo.svg',
        stack: STACKS.scout,
        url: 'https://github.com/abeb021/ScoutOSINT',
      },
    ],
    education: {
      university: 'Университет Иннополис',
      program: 'Программа Computer Science',
      description:
        'Учусь в одном из самых инновационных технических вузов России; фокус — передовые технологии и компьютерные науки.',
      logo: '/innopolis-logo.png',
    },
    footerName: 'Альберт',
  },
};
