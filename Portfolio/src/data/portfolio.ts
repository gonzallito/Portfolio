export interface ProjectMetric {
  label: string;
  value: string;
  context: string;
}

export interface ProjectArchitectureNode {
  id: string;
  label: string;
  role: string;
  layer: 'ingest' | 'compute' | 'storage' | 'client';
}

export interface ProjectCaseStudy {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  summary: string;
  image: string;
  techStack: string[];
  githubUrl: string;
  demoUrl?: string;
  featuredLabel?: string;
  problem: string;
  architectureSummary: string;
  architectureNodes: ProjectArchitectureNode[];
  tradeoffs: { decision: string; rationale: string }[];
  results: string[];
  metrics: ProjectMetric[];
}

export interface ToolkitGroup {
  id: string;
  title: string;
  subtitle: string;
  tools: string[];
  projectContext: string;
  appliedProjects: string[];
}

export interface LifeMemory {
  id: string;
  title: string;
  date: string;
  location: string;
  caption: string;
  theme: 'porto' | 'feup' | 'music' | 'football' | 'trail' | 'poker' | 'cinema';
  palette: [string, string, string];
  imageUrl?: string;
}

export interface InterestCheckpoint {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  side: 'left' | 'right';
  highlights: string[];
}

/**
 * Single configuration point for swapping procedural 3D meshes / textures
 * with custom .glb LEGO poses, personal portrait, and gallery photos.
 */
export const ASSET_CONFIG = {
  portraitImage: '/src/assets/images/goncalo_portrait_1796142654001.jpg',
  customModels: {
    // Optional .glb paths (falls back cleanly to procedural multi-part LEGO rig when null)
    standingGlb: null as string | null,
    seatedGlb: null as string | null,
    slidingGlb: null as string | null,
  },
  textures: {
    // Optional overrides for procedural CanvasTextures
    legoFaceUrl: null as string | null,
    legoTorsoUrl: null as string | null,
  },
};

export const PROFILE = {
  name: 'Gonçalo Ferreira',
  shortMark: 'GF',
  roleStatus: 'M.Sc. in Informatics & Computing Engineering (FEUP) · Open to SWE & Data Engineering Roles',
  headline: "Hi, I'm Gonçalo Ferreira.",
  subheadline:
    'I engineer reliable backend systems, high-throughput data pipelines, and multi-agent optimization models. Recently graduated from FEUP, I turn ambiguous technical problems into clean, measurable software products.',
  email: 'goncalo.ferreira.dev@gmail.com',
  location: 'Porto, Portugal',
  githubUrl: 'https://github.com/goncaloferreira',
  linkedinUrl: 'https://linkedin.com/in/goncalo-ferreira-feup',
};

export const PROJECTS: ProjectCaseStudy[] = [
  {
    slug: 'masters-thesis-multi-agent-rl-transport',
    title: "Master's Thesis: Multi-Agent RL for Integrated People-and-Goods Transport",
    shortTitle: 'Multi-Agent Urban Logistics RL',
    category: 'ML & Optimization',
    year: '2026',
    featuredLabel: 'M.Sc. Thesis · FEUP',
    summary:
      'Coordinated fleet dispatch engine combining PPO multi-agent reinforcement learning with OR-Tools routing to unify passenger transit and last-mile parcel delivery.',
    image: '/src/assets/images/project_thesis_transport_1796142653862.jpg',
    techStack: ['Python', 'PyTorch', 'Gymnasium', 'Stable Baselines3', 'OR-Tools'],
    githubUrl: 'https://github.com/goncaloferreira/integrated-marl-transport',
    problem:
      'Urban mobility and parcel logistics typically operate separate vehicle fleets, increasing congestion and empty deadhead kilometers. Designing a joint real-time dispatcher requires balancing strict passenger wait-time SLAs against dynamic parcel pickup windows under stochastic demand.',
    architectureSummary:
      'Built a custom multi-agent Gymnasium simulation environment backed by real Porto demand traces, pairing centralized-training decentralized-execution PPO policies with an OR-Tools feasibility filter for hard capacity and time-window constraints.',
    architectureNodes: [
      { id: 'demand', label: 'Demand & GTFS Stream', role: 'Synthetic + historical trip & parcel events', layer: 'ingest' },
      { id: 'env', label: 'Gymnasium MARL Sim', role: 'Discrete-event vehicle & hub state engine', layer: 'compute' },
      { id: 'ppo', label: 'SB3 PPO Policy + OR-Tools', role: 'Action masking & constrained dispatch', layer: 'compute' },
      { id: 'eval', label: 'Benchmark Telemetry Store', role: 'Episode KPIs, wait times & fleet utilization', layer: 'storage' },
    ],
    tradeoffs: [
      {
        decision: 'Hybrid PPO + OR-Tools Action Masking vs. Pure End-to-End RL',
        rationale:
          'Pure RL wasted millions of steps learning basic vehicle capacity invariants. Masking infeasible stop sequences with OR-Tools cut convergence time by 3.4x while preserving learned anticipatory repositioning.',
      },
      {
        decision: 'Shared Parameter Critic with Agent-Local Observations',
        rationale:
          'Allowed scaling from 6 to 24 heterogeneous shuttles without retraining from scratch while avoiding full state-space explosion.',
      },
    ],
    results: [
      'Reduced total fleet kilometers driven by 18.7% compared to separate passenger/freight baselines.',
      'Maintained 96.4% on-time passenger pickups under peak-hour surge scenarios.',
      'Authored reproducible benchmark suite with deterministic seeds and automated ablation reports.',
    ],
    metrics: [
      { label: 'Fleet VKT Reduction', value: '-18.7%', context: 'vs. decoupled fleet baseline' },
      { label: 'On-Time Pickup SLA', value: '96.4%', context: 'across 50-seed peak demand tests' },
      { label: 'Policy Training Speedup', value: '3.4x', context: 'with OR-Tools constraint masking' },
      { label: 'Max Simulated Fleet', value: '24', context: 'concurrent dual-purpose vehicles' },
    ],
  },
  {
    slug: 'pokerland-realtime-texas-holdem',
    title: "PokerLand: Full-Stack Real-Time Texas Hold'em Platform",
    shortTitle: 'PokerLand Real-Time Engine',
    category: 'Distributed Systems',
    year: '2025',
    featuredLabel: 'Full-Stack Systems',
    summary:
      'Low-latency multiplayer Texas Hold’em engine with deterministic server-side game state, Redis pub/sub table rooms, and sub-50ms WebSocket turn synchronization.',
    image: '/src/assets/images/project_pokerland_1796142656033.jpg',
    techStack: ['Go', 'TypeScript', 'Next.js', 'PostgreSQL', 'Redis', 'Docker'],
    githubUrl: 'https://github.com/goncaloferreira/pokerland',
    demoUrl: 'https://pokerland.example.dev',
    problem:
      'Browser poker apps often suffer from race conditions on concurrent disconnects, pot-splitting edge cases (all-in side pots), and stale client UI states during fast multi-table action.',
    architectureSummary:
      'Implemented an authoritative finite-state machine in Go per table room, using Redis for ephemeral turn timers and pub/sub fanout, backed by PostgreSQL ledger transactions for chip integrity.',
    architectureNodes: [
      { id: 'ws', label: 'Next.js WebSocket Client', role: 'Optimistic UI + server state reconciliation', layer: 'client' },
      { id: 'fsm', label: 'Go Table FSM Workers', role: 'Authoritative street, side-pot & showdown logic', layer: 'compute' },
      { id: 'redis', label: 'Redis Pub/Sub & Timers', role: 'Sub-50ms broadcast & turn clock expiry', layer: 'storage' },
      { id: 'pg', label: 'PostgreSQL Hand Ledger', role: 'ACID chip balances & hand history replay', layer: 'storage' },
    ],
    tradeoffs: [
      {
        decision: 'Single-Goroutine Actor per Table vs. Distributed Locking',
        rationale:
          'Serializing player actions through a per-table channel eliminated deadlocks and race conditions on split-pot resolution without lock contention.',
      },
      {
        decision: '7-Card Bitmask Hand Evaluator',
        rationale:
          'Precomputed lookup tables evaluate 7-card showdowns in nanoseconds with zero heap allocations.',
      },
    ],
    results: [
      'Sustained 1,200+ concurrent simulated players across 150 tables on a single 2-vCPU container.',
      '100% unit-test coverage on complex multi-way all-in and odd-chip side-pot distributions.',
      'Zero client desync incidents across reconnect stress tests.',
    ],
    metrics: [
      { label: 'Median Turn Latency', value: '28 ms', context: 'WebSocket round-trip p50' },
      { label: 'Concurrent Simulated Tables', value: '150+', context: 'on 2-vCPU Docker deployment' },
      { label: 'Showdown Eval Time', value: '< 120 ns', context: 'bitmask lookup evaluator' },
      { label: 'Side-Pot Test Suite', value: '140 cases', context: 'deterministic FSM invariants' },
    ],
  },
  {
    slug: 'automated-physical-poker-table',
    title: 'Automated Physical Poker Table Architecture',
    shortTitle: 'Automated Poker Table HW/SW',
    category: 'Embedded & Systems',
    year: '2025',
    summary:
      'Hardware-software architecture integrating optical/RFID card recognition, embedded microcontroller polling, and live broadcast overlay telemetry for physical tables.',
    image: '/src/assets/images/project_poker_hardware_1796142656599.jpg',
    techStack: ['C++', 'Python', 'FastAPI', 'SQLite', 'Docker'],
    githubUrl: 'https://github.com/goncaloferreira/smart-poker-table',
    problem:
      'Live home games and club broadcasts lack automated pot tracking and hole-card equity overlays without expensive proprietary casino table hardware.',
    architectureSummary:
      'Designed an edge ingestion pipeline reading seat-level RFID/NFC antenna events over serial bus, debouncing noisy reads in C++, and streaming validated hand events via FastAPI Server-Sent Events.',
    architectureNodes: [
      { id: 'rfid', label: 'Seat RFID/NFC Array', role: '13.56MHz card UID polling per seat', layer: 'ingest' },
      { id: 'edge', label: 'C++ Debounce Daemon', role: 'Noise filtering & dealer button state sync', layer: 'compute' },
      { id: 'api', label: 'FastAPI Telemetry Bridge', role: 'Equity calculation & SSE broadcast stream', layer: 'compute' },
      { id: 'db', label: 'SQLite Session Store', role: 'Local zero-ops hand archive & export', layer: 'storage' },
    ],
    tradeoffs: [
      {
        decision: 'SQLite in WAL Mode vs. External DB Server',
        rationale:
          'Physical table controllers must work offline at venues. WAL-mode SQLite gave concurrent read/write throughput for live overlays with single-file portability.',
      },
      {
        decision: 'Sliding-Window Vote Debouncing in C++',
        rationale:
          'Prevented phantom card misreads when players peek or stack cards near antenna edges.',
      },
    ],
    results: [
      'Achieved 99.3% card read accuracy under rapid dealing tests.',
      'End-to-end delay from card placement to broadcast equity update under 180ms.',
      'Modular JSON event schema decoupled hardware adapters from broadcast graphics.',
    ],
    metrics: [
      { label: 'Card Read Accuracy', value: '99.3%', context: 'across 1,000 test deals' },
      { label: 'Overlay Update Delay', value: '175 ms', context: 'RFID scan to live HUD' },
      { label: 'Offline Reliability', value: '100%', context: 'zero cloud dependency at table' },
      { label: 'Power Footprint', value: '14 W', context: 'single-board edge controller' },
    ],
  },
  {
    slug: 'cozy-rpg-paint-by-number',
    title: 'Cozy RPG Paint-by-Number Mobile App',
    shortTitle: 'Cozy RPG Paint-by-Number',
    category: 'Product & Mobile',
    year: '2024',
    summary:
      'Cross-platform mobile relaxation game blending color-by-number puzzle progression with lightweight RPG town-building and smooth 60fps canvas flood-fill.',
    image: '/src/assets/images/project_cozy_rpg_1796142659495.jpg',
    techStack: ['Dart', 'Flutter', 'SQLite', 'Git'],
    githubUrl: 'https://github.com/goncaloferreira/cozy-paint-rpg',
    problem:
      'Standard paint-by-number mobile apps feel repetitive and suffer from frame drops when zooming and flood-filling high-density vector or pixel grids on mid-range phones.',
    architectureSummary:
      'Built a custom Flutter CustomPainter tile renderer using spatial region indexing for O(1) tap hit-testing and progressive off-screen raster caching, paired with local SQLite quest persistence.',
    architectureNodes: [
      { id: 'input', label: 'Gesture & Zoom Canvas', role: 'Pinch/pan matrix & tap coordinate projection', layer: 'client' },
      { id: 'index', label: 'Spatial Region Index', role: 'Pre-baked cell ID lookup & flood cache', layer: 'compute' },
      { id: 'rpg', label: 'Town Progression Loop', role: 'Completed artwork unlocks cottage upgrades', layer: 'compute' },
      { id: 'sqlite', label: 'SQLite Save State', role: 'Incremental stroke log & offline sync', layer: 'storage' },
    ],
    tradeoffs: [
      {
        decision: 'Precomputed Region Lookup Grid vs. Runtime Flood-Fill',
        rationale:
          'Runtime BFS flood-fill stalled on 2048x2048 canvases. Precomputing region IDs at asset build time made every tap instant (< 2ms).',
      },
      {
        decision: 'Incremental Stroke Persistence',
        rationale:
          'Saving only newly painted region IDs reduced disk writes by 95% on battery-powered devices.',
      },
    ],
    results: [
      'Locked 60fps pan, pinch-zoom, and paint transitions across Android and iOS test devices.',
      '12 handcrafted storybook chapters with progressive audio-visual town rewards.',
      'Zero external backend required for full offline play.',
    ],
    metrics: [
      { label: 'Canvas Frame Rate', value: '60 fps', context: 'on 2048px layered artwork' },
      { label: 'Tap Hit-Test Time', value: '< 2 ms', context: 'O(1) spatial region lookup' },
      { label: 'Save Payload Size', value: '-95%', context: 'delta-encoded region strokes' },
      { label: 'Storybook Chapters', value: '12', context: 'custom tileable RPG scenes' },
    ],
  },
  {
    slug: 'mtt-bankroll-analytics-dashboard',
    title: 'MTT Bankroll & Analytics Dashboard',
    shortTitle: 'MTT Bankroll Analytics',
    category: 'Data Engineering',
    year: '2025',
    summary:
      'Automated ETL pipeline and interactive variance analytics dashboard tracking ROI, ICM equity, buy-in tiers, and Monte Carlo downswing probabilities across tournaments.',
    image: '/src/assets/images/project_mtt_analytics_1796142657757.jpg',
    techStack: ['Python', 'SQL', 'PostgreSQL', 'Data Pipelines', 'React', 'Tailwind CSS'],
    githubUrl: 'https://github.com/goncaloferreira/mtt-bankroll-analytics',
    problem:
      'Multi-table poker tournament players struggle to separate genuine skill edge from extreme payout variance when raw hand histories and site CSV exports use inconsistent formats.',
    architectureSummary:
      'Created an idempotent Python ETL ingestion pipeline normalizing multi-site tournament summaries into a star-schema PostgreSQL warehouse, driving a React dashboard with Monte Carlo variance bands.',
    architectureNodes: [
      { id: 'csv', label: 'Multi-Site Export Parser', role: 'Schema validation & currency normalization', layer: 'ingest' },
      { id: 'etl', label: 'Idempotent Python ETL', role: 'Deduplication, bounty accounting & ICM tags', layer: 'compute' },
      { id: 'dw', label: 'PostgreSQL Star Schema', role: 'Fact tournaments + stake/format dimensions', layer: 'storage' },
      { id: 'ui', label: 'React Analytics UI', role: 'Bankroll curves & Monte Carlo risk bands', layer: 'client' },
    ],
    tradeoffs: [
      {
        decision: 'Deterministic Hash Keys for Idempotent Re-Ingestion',
        rationale:
          'Users often upload overlapping date exports. Hashing (site, tournament_id, start_timestamp) prevented duplicate profit inflation.',
      },
      {
        decision: 'Materialized Stake-Tier Aggregates',
        rationale:
          'Kept filter queries under 15ms even across 10,000+ historical tournament entries.',
      },
    ],
    results: [
      'Processed 10,000+ tournament records in under 1.8 seconds with full schema validation.',
      'Quantified bankroll risk-of-ruin via 5,000-iteration vectorized NumPy Monte Carlo simulation.',
      'Eliminated manual spreadsheet reconciliation across four tournament networks.',
    ],
    metrics: [
      { label: 'Batch ETL Throughput', value: '5,500 rows/s', context: 'validated + deduplicated' },
      { label: 'Dashboard Query p95', value: '14 ms', context: 'indexed PostgreSQL aggregates' },
      { label: 'Monte Carlo Runs', value: '5,000', context: 'real-time variance bands' },
      { label: 'Duplicate Rate', value: '0%', context: 'deterministic composite keys' },
    ],
  },
];

export const TOOLKIT_GROUPS: ToolkitGroup[] = [
  {
    id: 'languages',
    title: 'Languages',
    subtitle: 'Systems, backend services, data processing & cross-platform UI',
    tools: ['Python', 'SQL', 'C++', 'Go', 'TypeScript', 'JavaScript', 'Dart'],
    projectContext:
      'Used Python & C++ for MARL simulation and embedded RFID debouncing, Go & TypeScript for low-latency PokerLand services, SQL for analytical warehousing, and Dart for cross-platform Flutter apps.',
    appliedProjects: ['Multi-Agent Urban Logistics RL', 'PokerLand Real-Time Engine', 'Cozy RPG Paint-by-Number'],
  },
  {
    id: 'backend-data',
    title: 'Backend & Data',
    subtitle: 'Transactional storage, caching, APIs & idempotent ETL pipelines',
    tools: ['PostgreSQL', 'Redis', 'FastAPI', 'SQLite', 'Data Pipelines'],
    projectContext:
      'Engineered ACID chip ledgers and star-schema analytics in PostgreSQL, real-time room fanout in Redis, SSE hardware telemetry in FastAPI, and offline-first WAL storage in SQLite.',
    appliedProjects: ['PokerLand Real-Time Engine', 'MTT Bankroll Analytics', 'Automated Poker Table HW/SW'],
  },
  {
    id: 'ml-optimization',
    title: 'ML & Optimization',
    subtitle: 'Reinforcement learning, combinatorial routing & simulation',
    tools: ['PyTorch / Gymnasium', 'Stable Baselines3 (PPO)', 'Google OR-Tools'],
    projectContext:
      'Combined Stable Baselines3 PPO policies in custom Gymnasium environments with Google OR-Tools constraint masking for my FEUP Master’s Thesis on integrated urban transport.',
    appliedProjects: ['Multi-Agent Urban Logistics RL', 'MTT Bankroll Analytics'],
  },
  {
    id: 'frontend-infra',
    title: 'Frontend & Infra',
    subtitle: 'Modern reactive interfaces, containerized services & tooling',
    tools: ['React', 'Next.js', 'Tailwind CSS', 'Flutter', 'Docker', 'Git'],
    projectContext:
      'Built responsive TypeScript web interfaces with React, Next.js, and Tailwind CSS, 60fps mobile canvases in Flutter, and reproducible multi-service deployments with Docker and Git.',
    appliedProjects: ['PokerLand Real-Time Engine', 'MTT Bankroll Analytics', 'Cozy RPG Paint-by-Number'],
  },
];

export const LIFE_MEMORIES: LifeMemory[] = [
  {
    id: 'mem-feup-thesis',
    title: 'FEUP Thesis Defense Day',
    date: 'June 2026',
    location: 'Porto · FEUP Campus',
    caption: 'Wrapping up five years of Informatics and Computing Engineering—delivering the final multi-agent transport defense after months of simulation runs.',
    theme: 'feup',
    palette: ['#0D3B3E', '#D4A843', '#FAFAFB'],
  },
  {
    id: 'mem-ribeira-dusk',
    title: 'Golden Hour at Ribeira',
    date: 'September 2025',
    location: 'Porto · Douro River',
    caption: 'Evening walk across Dom Luís I bridge watching the terracotta rooftops catch late Atlantic light before a late dinner with friends.',
    theme: 'porto',
    palette: ['#0F2544', '#D4A843', '#B03A5B'],
  },
  {
    id: 'mem-piano-session',
    title: 'Late-Night Keys & Chords',
    date: 'November 2025',
    location: 'Home Studio · Porto',
    caption: 'Decompressing from debugging sessions by transcribing film scores on piano and working through acoustic fingerstyle guitar arrangements.',
    theme: 'music',
    palette: ['#1A2327', '#D4A843', '#E8E3D9'],
  },
  {
    id: 'mem-matchday-north',
    title: 'Champions Night Under Floodlights',
    date: 'February 2025',
    location: 'Estádio do Dragão',
    caption: 'Nothing beats European floodlights, tactical mid-block shifts seen live from the upper tier, and post-match xG breakdowns on the metro home.',
    theme: 'football',
    palette: ['#0F2544', '#FAFAFB', '#0D3B3E'],
  },
  {
    id: 'mem-geres-ridge',
    title: 'Peneda-Gerês Ridge Trail',
    date: 'May 2025',
    location: 'Gerês National Park',
    caption: 'A crisp 18km granite trail hike through northern Portugal—zero cell reception, clear mountain streams, and granite horizons.',
    theme: 'trail',
    palette: ['#0D3B3E', '#7A9A8B', '#F4EFE6'],
  },
  {
    id: 'mem-sunday-mtt',
    title: 'Sunday Grind & Study Group',
    date: 'October 2024',
    location: 'Porto',
    caption: 'Deep-stack Sunday tournament session reviewing ICM spots, range asymmetries, and solver node-locks over espresso.',
    theme: 'poker',
    palette: ['#0D3B3E', '#B03A5B', '#D4A843'],
  },
  {
    id: 'mem-cinema-festival',
    title: 'Classic Cinema & Kindle Reads',
    date: 'January 2026',
    location: 'Cinema Trindade · Porto',
    caption: 'Double-feature retrospective screening followed by chapters on a train ride up the Douro Valley.',
    theme: 'cinema',
    palette: ['#B03A5B', '#0F2544', '#F5F0E8'],
  },
];

export const INTEREST_CHECKPOINTS: InterestCheckpoint[] = [
  {
    id: 'strategy-game-theory',
    index: '01',
    title: 'Strategy & Game Theory',
    subtitle: 'Texas Hold’em MTTs, GTO Study & Decision-Making',
    description:
      'I study multi-table tournament poker through a probabilistic lens: balancing range construction, ICM pressure, and expected-value decisions under incomplete information.',
    side: 'left',
    highlights: ['MTT Deep-Run Strategy', 'Solver & Range Study', 'EV Under Uncertainty'],
  },
  {
    id: 'music',
    index: '02',
    title: 'Music',
    subtitle: 'Piano & Acoustic Guitar',
    description:
      'Playing piano and guitar gives my week a tactile, analog rhythm—learning jazz voicings, film soundtracks, and acoustic arrangements outside the terminal.',
    side: 'right',
    highlights: ['Piano Improvisation', 'Acoustic Fingerstyle', 'Ear Training'],
  },
  {
    id: 'daily-puzzles',
    index: '03',
    title: 'Daily Puzzles',
    subtitle: 'Wordle, Contexto, Travle & Spatial Logic',
    description:
      'Every morning starts with a short sprint through Wordle, semantic proximity games like Contexto, geography routing in Travle, and deductive spatial grids.',
    side: 'left',
    highlights: ['Wordle & Contexto', 'Travle Geography', 'Logic & Deduction'],
  },
  {
    id: 'books-cinema',
    index: '04',
    title: 'Books & Cinema',
    subtitle: 'Kindle Reading & Visual Storytelling',
    description:
      'My Kindle travels everywhere—rotating between systems engineering classics, sci-fi worldbuilding, and narrative non-fiction paired with a love for tight editorial cinema.',
    side: 'right',
    highlights: ['Kindle Library', 'Sci-Fi & Systems Reads', 'Director Retrospectives'],
  },
  {
    id: 'football-analytics',
    index: '05',
    title: 'Football & Analytics',
    subtitle: 'European & Portuguese Football Tactics & Data',
    description:
      'Following Liga Portugal and European competitions with an eye for pressing triggers, expected-threat models, and how subtle law-of-the-game edge cases play out.',
    side: 'left',
    highlights: ['Liga Portugal & UCL', 'xG & Passing Networks', 'Tactical Analysis'],
  },
];
