// scenes.jsx - Microeconomics: The Firm & Market Structures
// Monochrome, Helvetica, diagrammatic motion

const HELV = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const INK = '#0a0a0a';
const PAPER = '#f4f2ec';
const GRAY_90 = '#1a1a1a';
const GRAY_60 = '#666';
const GRAY_40 = '#999';
const GRAY_20 = '#cfcdc6';
const GRAY_10 = '#e6e3db';

// ─── Shared UI chrome ─────────────────────────────────────────────────────
function ChapterChrome({ chapter, title, subtitle }) {
  return (
    <>
      <div style={{
        position: 'absolute', top: 40, left: 60,
        fontFamily: MONO, fontSize: 13, letterSpacing: '0.18em',
        textTransform: 'uppercase', color: GRAY_60,
      }}>
        {chapter}
      </div>
      <div style={{
        position: 'absolute', top: 40, right: 60,
        fontFamily: MONO, fontSize: 13, letterSpacing: '0.18em',
        textTransform: 'uppercase', color: GRAY_60,
      }}>
        The Firm · Market Structures
      </div>
      <div style={{
        position: 'absolute', bottom: 40, left: 60, right: 60,
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        fontFamily: MONO, fontSize: 12, letterSpacing: '0.14em',
        textTransform: 'uppercase', color: GRAY_40,
      }}>
        <span>{title}</span>
        <span>{subtitle}</span>
      </div>
    </>
  );
}

function StrokeLine({ x1, y1, x2, y2, color = INK, width = 1.2, dash }) {
  return (
    <line x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={color} strokeWidth={width}
      strokeDasharray={dash} strokeLinecap="square" />
  );
}

// Animated path reveal: draws `d` progressively based on `p` in [0,1]
function AnimPath({ d, length, p, color = INK, width = 1.6, dash }) {
  const dashOffset = length * (1 - clamp(p, 0, 1));
  return (
    <path d={d} fill="none" stroke={color} strokeWidth={width}
      strokeDasharray={dash || length} strokeDashoffset={dashOffset}
      strokeLinecap="round" strokeLinejoin="round" />
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 0 — Title
// ═══════════════════════════════════════════════════════════════════════════
function SceneTitle({ start, end }) {
  return (
    <Sprite start={start} end={end}>
      {({ localTime, duration }) => {
        const lineP = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));
        const n1 = localTime > 0.5 ? Easing.easeOutCubic(clamp((localTime - 0.5) / 0.7, 0, 1)) : 0;
        const n2 = localTime > 1.0 ? Easing.easeOutCubic(clamp((localTime - 1.0) / 0.7, 0, 1)) : 0;
        const n3 = localTime > 1.5 ? Easing.easeOutCubic(clamp((localTime - 1.5) / 0.7, 0, 1)) : 0;
        const exitT = localTime > duration - 0.6 ? (localTime - (duration - 0.6)) / 0.6 : 0;
        const fade = 1 - Easing.easeInCubic(clamp(exitT, 0, 1));

        return (
          <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
            <div style={{
              position: 'absolute', top: 60, left: 80,
              fontFamily: MONO, fontSize: 13, letterSpacing: '0.22em',
              textTransform: 'uppercase', color: GRAY_60,
            }}>
              A Short Lesson · 05 Chapters
            </div>

            <div style={{
              position: 'absolute', top: 220, left: 80, right: 80,
              fontFamily: HELV, fontWeight: 700, fontSize: 128,
              letterSpacing: '-0.04em', lineHeight: 0.95, color: INK,
            }}>
              The Firm<br/>
              <span style={{ color: GRAY_40 }}>&amp; Market</span><br/>
              Structures.
            </div>

            <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <line x1={80} y1={680} x2={80 + 1760 * lineP} y2={680}
                stroke={INK} strokeWidth={2} />
            </svg>

            <div style={{ position: 'absolute', top: 720, left: 80, display: 'flex', gap: 80 }}>
              {[
                ['01', 'Breakeven · Shutdown'],
                ['02', 'Market Structures'],
                ['03', 'Monopolistic Comp.'],
                ['04', 'Oligopoly'],
                ['05', 'Concentration'],
              ].map(([num, label], i) => {
                const p = [0, n1, n2, n3, localTime > 2.0 ? 1 : 0][i] || 0;
                return (
                  <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
                    <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY_60, letterSpacing: '0.12em' }}>{num}</div>
                    <div style={{ fontFamily: HELV, fontSize: 18, fontWeight: 500, color: INK, marginTop: 8, letterSpacing: '-0.01em' }}>{label}</div>
                  </div>
                );
              })}
            </div>

            <div style={{
              position: 'absolute', bottom: 60, right: 80,
              fontFamily: MONO, fontSize: 12, letterSpacing: '0.16em',
              textTransform: 'uppercase', color: GRAY_40,
            }}>
              Introductory Microeconomics
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — Breakeven, Shutdown, Scale Effects
// ═══════════════════════════════════════════════════════════════════════════

// A reusable animated cost-curve chart
function CostChart({ p, highlight }) {
  // chart box in local coords
  const W = 900, H = 560;
  const ox = 80, oy = H - 80;
  const gx = W - 80;
  const gy = 80;

  // U-shaped ATC: y = a(x-c)^2 + min
  // Coordinate mapping: x in [0, 10] units of quantity, y in [0, 10] cost units
  const toX = (q) => ox + (q / 10) * (gx - ox);
  const toY = (c) => oy - (c / 10) * (oy - gy);

  // ATC: min at q=5, y=3 ; AVC: min at q=4, y=2 ; MC crosses both at mins
  const atc = (q) => 0.2 * (q - 5) ** 2 + 3;
  const avc = (q) => 0.25 * (q - 4) ** 2 + 2;
  const mc  = (q) => 0.6 * q + 0.5; // increasing marginal cost

  // Build SVG paths
  const buildPath = (fn, qStart = 0.5, qEnd = 9.5, step = 0.2) => {
    let d = '';
    for (let q = qStart; q <= qEnd + 0.001; q += step) {
      const x = toX(q), y = toY(fn(q));
      d += (d === '' ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    }
    return d;
  };

  const atcD = buildPath(atc);
  const avcD = buildPath(avc);
  const mcD  = buildPath(mc, 0.5, 9.2);

  // Price line (horizontal) — animates up/down
  // phase A: price high (profit) -> down to breakeven (ATC min) -> down to shutdown (AVC min)
  const priceLevel = interpolate(
    [0, 0.25, 0.5, 0.75, 1],
    [7, 7, 3, 2, 2]
  )(clamp(p, 0, 1));
  const priceY = toY(priceLevel);

  // Progressive draw
  const revealP = clamp(p * 2.2, 0, 1);
  const priceP = p > 0.22 ? clamp((p - 0.22) / 0.08, 0, 1) : 0;

  // Breakeven/shutdown markers
  const breakevenQ = 5, breakevenC = 3;
  const shutdownQ = 4, shutdownC = 2;

  return (
    <svg width={W} height={H} style={{ display: 'block' }}>
      {/* Axes */}
      <StrokeLine x1={ox} y1={oy} x2={gx} y2={oy} color={INK} width={1.5} />
      <StrokeLine x1={ox} y1={oy} x2={ox} y2={gy} color={INK} width={1.5} />

      {/* Grid ticks */}
      {[2, 4, 6, 8, 10].map((c, i) => (
        <StrokeLine key={i} x1={ox - 4} y1={toY(c)} x2={ox} y2={toY(c)} color={INK} width={1} />
      ))}

      {/* Axis labels */}
      <text x={ox - 14} y={gy - 14} fontFamily={MONO} fontSize={12} fill={GRAY_60} textAnchor="start">$ / unit</text>
      <text x={gx + 8} y={oy + 4} fontFamily={MONO} fontSize={12} fill={GRAY_60}>Q</text>

      {/* Curves */}
      <AnimPath d={atcD} length={1600} p={revealP} color={INK} width={2} />
      <AnimPath d={avcD} length={1500} p={Math.max(0, revealP - 0.15)} color={GRAY_60} width={1.6} dash="6 4" />
      <AnimPath d={mcD}  length={1100} p={Math.max(0, revealP - 0.25)} color={INK} width={1.2} />

      {/* Labels on curves */}
      {revealP > 0.8 && (
        <>
          <text x={toX(9.2)} y={toY(atc(9.2)) - 6} fontFamily={HELV} fontSize={16} fontWeight={600} fill={INK}>ATC</text>
          <text x={toX(9.2)} y={toY(avc(9.2)) + 20} fontFamily={HELV} fontSize={16} fontWeight={600} fill={GRAY_60}>AVC</text>
          <text x={toX(9.2) + 6} y={toY(mc(9.2)) + 4} fontFamily={HELV} fontSize={16} fontWeight={600} fill={INK}>MC</text>
        </>
      )}

      {/* Price line (P = MR = AR in perfect comp.) */}
      {priceP > 0 && (
        <g opacity={priceP}>
          <StrokeLine x1={ox} y1={priceY} x2={gx} y2={priceY} color={INK} width={1.4} dash="2 5" />
          <text x={gx - 110} y={priceY - 8} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>P = MR = AR</text>
        </g>
      )}

      {/* Breakeven marker */}
      {highlight === 'breakeven' && (
        <g>
          <circle cx={toX(breakevenQ)} cy={toY(breakevenC)} r={7} fill={INK} />
          <circle cx={toX(breakevenQ)} cy={toY(breakevenC)} r={14} fill="none" stroke={INK} strokeWidth={1} opacity={0.3} />
          <StrokeLine x1={toX(breakevenQ)} y1={toY(breakevenC)} x2={toX(breakevenQ)} y2={oy} color={INK} width={1} dash="2 4" />
          <text x={toX(breakevenQ) + 14} y={toY(breakevenC) - 10} fontFamily={HELV} fontSize={16} fontWeight={600} fill={INK}>
            Breakeven
          </text>
          <text x={toX(breakevenQ) + 14} y={toY(breakevenC) + 8} fontFamily={MONO} fontSize={12} fill={GRAY_60}>
            P = min ATC
          </text>
        </g>
      )}

      {/* Shutdown marker */}
      {highlight === 'shutdown' && (
        <g>
          <circle cx={toX(shutdownQ)} cy={toY(shutdownC)} r={7} fill={INK} />
          <circle cx={toX(shutdownQ)} cy={toY(shutdownC)} r={14} fill="none" stroke={INK} strokeWidth={1} opacity={0.3} />
          <StrokeLine x1={toX(shutdownQ)} y1={toY(shutdownC)} x2={toX(shutdownQ)} y2={oy} color={INK} width={1} dash="2 4" />
          <text x={toX(shutdownQ) + 14} y={toY(shutdownC) - 10} fontFamily={HELV} fontSize={16} fontWeight={600} fill={INK}>
            Shutdown
          </text>
          <text x={toX(shutdownQ) + 14} y={toY(shutdownC) + 8} fontFamily={MONO} fontSize={12} fill={GRAY_60}>
            P = min AVC
          </text>
        </g>
      )}
    </svg>
  );
}

function Scene1_Breakeven({ start, end }) {
  const dur = end - start;
  return (
    <Sprite start={start} end={end}>
      {({ localTime }) => {
        // local phase timing inside scene (0..dur)
        // 0-1.5: title in
        // 1.5-5.5: curves reveal
        // 5.5-8: breakeven
        // 8-10.5: shutdown
        // 10.5-end: scale effects shown
        const phase =
          localTime < 1.5 ? 'intro' :
          localTime < 5.5 ? 'curves' :
          localTime < 8.0 ? 'breakeven' :
          localTime < 10.5 ? 'shutdown' : 'scale';

        // price animation progress across phases
        let priceP;
        if (localTime < 5.5) priceP = clamp((localTime - 1.5) / 4, 0, 1) * 0.2; // curves only
        else if (localTime < 8.0) priceP = 0.28; // breakeven level
        else if (localTime < 10.5) priceP = 0.55; // shutdown level
        else priceP = 0.7;

        const highlight = phase === 'breakeven' ? 'breakeven' : phase === 'shutdown' ? 'shutdown' : null;

        const introP = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));
        const exitP = localTime > dur - 0.5 ? 1 - (localTime - (dur - 0.5)) / 0.5 : 1;

        return (
          <div style={{ position: 'absolute', inset: 0, opacity: exitP }}>
            <ChapterChrome chapter="01 / 05" title="Fig. 1.1 — Firm Cost Structure" subtitle="ATC · AVC · MC · P" />

            <div style={{
              position: 'absolute', top: 110, left: 60, width: 800,
              opacity: introP, transform: `translateY(${(1 - introP) * 10}px)`,
            }}>
              <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 64, color: INK, letterSpacing: '-0.03em', lineHeight: 1 }}>
                Breakeven &<br/>Shutdown.
              </div>
              <div style={{ fontFamily: HELV, fontSize: 20, color: GRAY_60, marginTop: 20, maxWidth: 560, lineHeight: 1.4 }}>
                When does a firm cover its costs — and when does it turn off the lights?
              </div>
            </div>

            {/* Chart */}
            <div style={{ position: 'absolute', top: 360, left: 60 }}>
              <CostChart p={clamp((localTime - 1.5) / (dur - 1.5), 0, 1) * 1.0} highlight={highlight} />
            </div>

            {/* Side panel: definitions, changes by phase */}
            <SidePanel phase={phase} localTime={localTime} />
          </div>
        );
      }}
    </Sprite>
  );
}

function SidePanel({ phase, localTime }) {
  const defs = {
    curves: {
      head: 'The cost stack.',
      lines: [
        ['ATC', 'average total cost — U-shaped'],
        ['AVC', 'average variable cost — below ATC'],
        ['MC', 'marginal cost — rises through both minimums'],
        ['P, MR, AR', 'price = marginal = average revenue (perfect comp.)'],
      ],
    },
    breakeven: {
      head: 'Breakeven.',
      lines: [
        ['P = min ATC', 'economic profit is zero'],
        ['Q*', 'output where MC crosses ATC minimum'],
        ['Above this line', 'the firm earns positive economic profit'],
      ],
    },
    shutdown: {
      head: 'Shutdown.',
      lines: [
        ['P < min AVC', 'firm cannot cover variable costs'],
        ['Exit the market', 'continuing operations worsens losses'],
        ['Between min AVC & min ATC', 'produce short-run, exit long-run'],
      ],
    },
    scale: {
      head: 'Scale effects.',
      lines: [
        ['Economies of scale', 'LRAC falls as Q rises (spreading fixed costs)'],
        ['Diseconomies of scale', 'LRAC rises past MES — coordination costs'],
        ['Perfect comp.', 'price-takers produce at LRAC minimum'],
        ['Imperfect comp.', 'firms may produce below MES, with markup'],
      ],
    },
    intro: null,
  };

  const entry = defs[phase];
  if (!entry) return null;

  return (
    <div style={{
      position: 'absolute', top: 340, right: 60, width: 600,
      padding: '44px 48px', background: 'rgba(0,0,0,0.02)',
      borderLeft: `3px solid ${INK}`,
    }}>
      <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: '0.18em', textTransform: 'uppercase', color: GRAY_60, marginBottom: 12 }}>
        Concept
      </div>
      <div key={entry.head} style={{ fontFamily: HELV, fontWeight: 700, fontSize: 48, color: INK, letterSpacing: '-0.02em', marginBottom: 28, animation: 'econ-fade-up 400ms ease-out' }}>
        {entry.head}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {entry.lines.map(([k, v], i) => (
          <div key={i} style={{
            display: 'flex', gap: 20, alignItems: 'baseline',
            animation: `econ-fade-up 500ms ease-out ${i * 80}ms backwards`,
          }}>
            <div style={{ fontFamily: MONO, fontSize: 16, color: INK, width: 132, flexShrink: 0, fontWeight: 600 }}>
              {k}
            </div>
            <div style={{ fontFamily: HELV, fontSize: 21, color: GRAY_60, lineHeight: 1.4 }}>
              {v}
            </div>
          </div>
        ))}
      </div>

      {phase === 'scale' && <LRACMini />}
    </div>
  );
}

// Small long-run average cost inset showing economies / diseconomies
function LRACMini() {
  return (
    <div style={{ marginTop: 28 }}>
      <svg width={356} height={150}>
        <StrokeLine x1={30} y1={120} x2={340} y2={120} color={INK} width={1} />
        <StrokeLine x1={30} y1={120} x2={30} y2={20} color={INK} width={1} />
        <path d="M 40 40 Q 140 135 200 100 Q 260 65 330 50" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
        <text x={60} y={38} fontFamily={HELV} fontSize={11} fill={GRAY_60}>Economies</text>
        <text x={260} y={38} fontFamily={HELV} fontSize={11} fill={GRAY_60}>Diseconomies</text>
        <StrokeLine x1={200} y1={100} x2={200} y2={120} color={INK} width={1} dash="2 3" />
        <text x={190} y={138} fontFamily={MONO} fontSize={10} fill={GRAY_60}>MES</text>
        <text x={38} y={16} fontFamily={MONO} fontSize={10} fill={GRAY_60}>LRAC</text>
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — Market Structures overview (circle clusters)
// ═══════════════════════════════════════════════════════════════════════════

function FirmCluster({ kind, cx, cy, p, size = 240 }) {
  // p: 0..1 animation progress
  // kind: 'perfect' | 'monopolistic' | 'oligopoly' | 'monopoly'
  const R = size / 2;
  const circles = [];

  const rng = (i) => {
    // deterministic pseudorandom
    const x = Math.sin(i * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };

  if (kind === 'perfect') {
    // Many small, uniform circles in a grid-ish cluster
    const N = 28;
    for (let i = 0; i < N; i++) {
      const a = rng(i) * Math.PI * 2;
      const r = Math.sqrt(rng(i + 100)) * (R - 12);
      circles.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 10, i });
    }
  } else if (kind === 'monopolistic') {
    // Fewer, varied sizes, still plural
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a = rng(i) * Math.PI * 2;
      const r = Math.sqrt(rng(i + 200)) * (R - 20);
      const s = 12 + rng(i + 300) * 16;
      circles.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s, i });
    }
  } else if (kind === 'oligopoly') {
    // 4 large, evenly placed
    const N = 4;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + Math.PI / 4;
      const r = R * 0.5;
      circles.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 34, i });
    }
  } else if (kind === 'monopoly') {
    circles.push({ x: 0, y: 0, s: R - 20, i: 0 });
  }

  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* Bounding circle (market boundary) */}
      <circle r={R} fill="none" stroke={GRAY_20} strokeWidth={1} strokeDasharray="3 4" opacity={p} />

      {circles.map((c, i) => {
        const delay = (i / circles.length) * 0.4;
        const localP = clamp((p - delay) / (1 - delay), 0, 1);
        const ep = Easing.easeOutBack(localP);
        const isMono = kind === 'monopoly';
        return (
          <circle key={i}
            cx={c.x} cy={c.y} r={c.s * ep}
            fill={isMono ? INK : (kind === 'oligopoly' ? INK : INK)}
            opacity={localP}
          />
        );
      })}
    </g>
  );
}

function Scene2_Structures({ start, end }) {
  const dur = end - start;
  return (
    <Sprite start={start} end={end}>
      {({ localTime }) => {
        const introP = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));
        const exitP = localTime > dur - 0.5 ? 1 - (localTime - (dur - 0.5)) / 0.5 : 1;

        // Stagger the four clusters
        const tiles = [
          { kind: 'perfect', label: 'Perfect Competition', num: '01', t: 0.6 },
          { kind: 'monopolistic', label: 'Monopolistic Competition', num: '02', t: 1.4 },
          { kind: 'oligopoly', label: 'Oligopoly', num: '03', t: 2.2 },
          { kind: 'monopoly', label: 'Pure Monopoly', num: '04', t: 3.0 },
        ];

        // Row comparison appears later
        const rowP = clamp((localTime - 4.5) / 1.0, 0, 1);

        return (
          <div style={{ position: 'absolute', inset: 0, opacity: exitP }}>
            <ChapterChrome chapter="02 / 05" title="Fig. 2 — Four Market Structures" subtitle="N · Differentiation · Barriers · Power" />

            <div style={{
              position: 'absolute', top: 110, left: 60, right: 60,
              opacity: introP, transform: `translateY(${(1 - introP) * 10}px)`,
            }}>
              <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 64, color: INK, letterSpacing: '-0.03em', lineHeight: 1 }}>
                Four structures,<br/>ranked by power.
              </div>
            </div>

            {/* Four tiles */}
            <div style={{ position: 'absolute', top: 340, left: 60, right: 60, display: 'flex', justifyContent: 'space-between' }}>
              {tiles.map((t, i) => {
                const p = clamp((localTime - t.t) / 1.0, 0, 1);
                return (
                  <div key={i} style={{ width: 380, opacity: p > 0 ? 1 : 0 }}>
                    <svg width={380} height={300}>
                      <FirmCluster kind={t.kind} cx={190} cy={150} p={p} size={260} />
                    </svg>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontFamily: MONO, fontSize: 12, color: GRAY_60, letterSpacing: '0.14em' }}>{t.num}</div>
                      <div style={{ fontFamily: HELV, fontWeight: 600, fontSize: 22, color: INK, marginTop: 4, letterSpacing: '-0.01em' }}>{t.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Comparison row */}
            {rowP > 0 && (
              <div style={{
                position: 'absolute', top: 720, left: 60, right: 60,
                opacity: rowP, transform: `translateY(${(1 - rowP) * 12}px)`,
              }}>
                <StructuresTable p={rowP} localTime={localTime - 4.5} />
              </div>
            )}
          </div>
        );
      }}
    </Sprite>
  );
}

function StructuresTable({ p, localTime }) {
  const rows = [
    ['Number of firms',      'Very many',     'Many',        'Few',               'One'],
    ['Differentiation',      'Identical',     'Differentiated', 'Similar or diff.', 'Unique'],
    ['Barriers to entry',    'None',          'Low',         'High',              'Very high'],
    ['Pricing power',        'Price-taker',   'Some',        'Considerable',      'Significant'],
    ['LR economic profit',   'Zero',          'Zero',        'Possible',          'Possible'],
  ];

  const headers = ['Perfect Comp.', 'Monopolistic', 'Oligopoly', 'Monopoly'];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '260px repeat(4, 1fr)', gap: 0, borderTop: `1px solid ${INK}` }}>
        <div style={{ padding: '14px 12px', fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.14em', textTransform: 'uppercase' }}></div>
        {headers.map((h, i) => (
          <div key={i} style={{ padding: '14px 12px', fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{h}</div>
        ))}
        {rows.map((r, ri) => {
          const rowDelay = 0.1 + ri * 0.18;
          const rp = clamp((localTime - rowDelay) / 0.5, 0, 1);
          return (
            <React.Fragment key={ri}>
              <div style={{ padding: '14px 12px', fontFamily: HELV, fontSize: 15, fontWeight: 600, color: INK, borderTop: `1px solid ${GRAY_10}`, opacity: rp }}>{r[0]}</div>
              {r.slice(1).map((v, ci) => (
                <div key={ci} style={{
                  padding: '14px 12px', fontFamily: HELV, fontSize: 15, color: GRAY_90,
                  borderTop: `1px solid ${GRAY_10}`,
                  opacity: clamp((localTime - rowDelay - ci * 0.05) / 0.4, 0, 1),
                }}>{v}</div>
              ))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — Monopolistic Competition: demand/MR/cost diagram
// ═══════════════════════════════════════════════════════════════════════════

function MonoCompChart({ p, phase }) {
  const W = 980, H = 580;
  const ox = 80, oy = H - 80, gx = W - 80, gy = 80;
  const toX = (q) => ox + (q / 10) * (gx - ox);
  const toY = (c) => oy - (c / 10) * (oy - gy);

  // Short run vs long run shifts: demand curve slides left/right and becomes tangent to ATC in LR
  // Short-run: demand D(q) = 9 - 0.6q ; MR = 9 - 1.2q
  // Long-run: demand tangent to ATC at its descending portion

  const shift = phase === 'longrun' ? Easing.easeInOutCubic(clamp((p - 0.55) / 0.25, 0, 1)) : 0;
  // shift 0..1 moves demand intercept from 9 to 6.2

  const dIntercept = 9 - 2.8 * shift;
  const dSlope = -(0.6 - 0.05 * shift);
  const demand = (q) => dIntercept + dSlope * q;
  const mrSlope = 2 * dSlope;
  const mr = (q) => dIntercept + mrSlope * q;

  const atc = (q) => 0.2 * (q - 5) ** 2 + 3;
  const mc  = (q) => 0.6 * q + 0.5;

  const buildLine = (fn, qStart = 0.2, qEnd = 9.5) => {
    let d = '';
    for (let q = qStart; q <= qEnd + 0.01; q += 0.2) {
      const x = toX(q), y = toY(Math.max(0, fn(q)));
      if (y >= gy && y <= oy) d += (d === '' ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    }
    return d;
  };

  // Profit-maximizing q: MR = MC -> dIntercept + mrSlope q = 0.6q + 0.5
  const qStar = (dIntercept - 0.5) / (0.6 - mrSlope);
  const qCl = clamp(qStar, 1, 9);
  const pStar = demand(qCl);
  const atcAtQ = atc(qCl);

  const revealP = clamp(p * 2, 0, 1);
  const profitP = phase === 'shortrun' ? clamp((p - 0.25) / 0.2, 0, 1) : 0;

  return (
    <svg width={W} height={H}>
      <StrokeLine x1={ox} y1={oy} x2={gx} y2={oy} color={INK} width={1.5} />
      <StrokeLine x1={ox} y1={oy} x2={ox} y2={gy} color={INK} width={1.5} />
      <text x={ox - 14} y={gy - 14} fontFamily={MONO} fontSize={12} fill={GRAY_60}>$ / unit</text>
      <text x={gx + 8} y={oy + 4} fontFamily={MONO} fontSize={12} fill={GRAY_60}>Q</text>

      {/* Profit rectangle (short run positive) */}
      {profitP > 0 && pStar > atcAtQ && (
        <rect
          x={ox} y={toY(pStar)}
          width={toX(qCl) - ox} height={toY(atcAtQ) - toY(pStar)}
          fill={INK} opacity={0.08 * profitP}
        />
      )}

      {/* Curves */}
      <AnimPath d={buildLine(atc)} length={1600} p={revealP} color={INK} width={2} />
      <AnimPath d={buildLine(mc, 0.5, 9.2)} length={1100} p={Math.max(0, revealP - 0.15)} color={INK} width={1.2} />
      <AnimPath d={buildLine(demand)} length={1200} p={Math.max(0, revealP - 0.3)} color={INK} width={2} />
      <AnimPath d={buildLine(mr)} length={1100} p={Math.max(0, revealP - 0.45)} color={GRAY_60} width={1.5} dash="5 5" />

      {/* Labels */}
      {revealP > 0.7 && (
        <>
          <text x={toX(9) + 6} y={toY(atc(9)) + 4} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>ATC</text>
          <text x={toX(9.2) + 4} y={toY(mc(9.2)) + 4} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>MC</text>
          <text x={toX(8.5)} y={toY(demand(8.5)) - 10} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>D</text>
          <text x={toX(4.5)} y={toY(mr(4.5)) - 6} fontFamily={HELV} fontSize={14} fontWeight={600} fill={GRAY_60}>MR</text>
        </>
      )}

      {/* Profit-max point */}
      {revealP > 0.9 && (
        <g>
          <StrokeLine x1={toX(qCl)} y1={toY(pStar)} x2={toX(qCl)} y2={oy} color={INK} width={1} dash="2 4" />
          <StrokeLine x1={ox} y1={toY(pStar)} x2={toX(qCl)} y2={toY(pStar)} color={INK} width={1} dash="2 4" />
          <circle cx={toX(qCl)} cy={toY(pStar)} r={6} fill={INK} />
          <text x={toX(qCl) + 10} y={toY(pStar) - 10} fontFamily={HELV} fontSize={14} fontWeight={700} fill={INK}>P*</text>
          <text x={toX(qCl) + 6} y={oy + 22} fontFamily={HELV} fontSize={14} fontWeight={700} fill={INK}>Q*</text>
        </g>
      )}
    </svg>
  );
}

function Scene3_Monopolistic({ start, end }) {
  const dur = end - start;
  return (
    <Sprite start={start} end={end}>
      {({ localTime }) => {
        const introP = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));
        const exitP = localTime > dur - 0.5 ? 1 - (localTime - (dur - 0.5)) / 0.5 : 1;

        // Phases:
        // 0-4s: diagram reveal + profit rect (short run)
        // 4-7s: long-run adjustment
        // 7s-end: pricing strategy callouts
        const phase = localTime < 4.5 ? 'shortrun' : 'longrun';
        const chartP = clamp((localTime - 1.2) / (dur - 2), 0, 1);

        const stratP = clamp((localTime - 6.0) / 1.2, 0, 1);

        return (
          <div style={{ position: 'absolute', inset: 0, opacity: exitP }}>
            <ChapterChrome chapter="03 / 05" title="Fig. 3 — Monopolistic Competition" subtitle="Downward demand · MR below D" />

            <div style={{
              position: 'absolute', top: 110, left: 60, width: 900,
              opacity: introP, transform: `translateY(${(1 - introP) * 10}px)`,
            }}>
              <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 64, color: INK, letterSpacing: '-0.03em', lineHeight: 1 }}>
                Many firms,<br/>a little power.
              </div>
              <div style={{ fontFamily: HELV, fontSize: 20, color: GRAY_60, marginTop: 16, maxWidth: 640, lineHeight: 1.4 }}>
                Differentiation lets each firm face its own downward-sloping demand — but free entry erodes profits over time.
              </div>
            </div>

            <div style={{ position: 'absolute', top: 400, left: 30 }}>
              <MonoCompChart p={chartP} phase={phase} />
            </div>

            {/* Phase label */}
            <div style={{
              position: 'absolute', top: 420, right: 60,
              fontFamily: MONO, fontSize: 13, letterSpacing: '0.18em', color: INK,
              textTransform: 'uppercase', padding: '6px 12px',
              border: `1.5px solid ${INK}`,
            }}>
              {phase === 'shortrun' ? 'Short Run · Positive Profit' : 'Long Run · Zero Profit'}
            </div>

            {/* Pricing strategy callouts */}
            {stratP > 0 && (
              <div style={{
                position: 'absolute', top: 500, right: 60, width: 360,
                opacity: stratP, transform: `translateY(${(1 - stratP) * 10}px)`,
              }}>
                <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: '0.16em', color: GRAY_60, textTransform: 'uppercase', marginBottom: 12 }}>
                  Pricing Strategies
                </div>
                {[
                  ['Differentiate', 'Create perceived uniqueness to steepen demand.'],
                  ['Brand', 'Reduce elasticity; defend margin in the long run.'],
                  ['Innovate', 'Outpace entrants before imitation closes the gap.'],
                ].map(([k, v], i) => (
                  <div key={i} style={{
                    marginBottom: 14, paddingLeft: 14, borderLeft: `2px solid ${INK}`,
                    animation: `econ-fade-up 500ms ease-out ${i * 120}ms backwards`,
                  }}>
                    <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 16, color: INK }}>{k}</div>
                    <div style={{ fontFamily: HELV, fontSize: 14, color: GRAY_60, lineHeight: 1.35 }}>{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </Sprite>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 4 — Oligopoly: kinked demand + interacting firms
// ═══════════════════════════════════════════════════════════════════════════

function KinkedDemand({ p }) {
  const W = 760, H = 520;
  const ox = 70, oy = H - 70, gx = W - 70, gy = 60;
  const toX = (q) => ox + (q / 10) * (gx - ox);
  const toY = (c) => oy - (c / 10) * (oy - gy);

  // Kink at (Q=5, P=5)
  // Above price: elastic (flatter); Below price: inelastic (steeper)
  const kinkQ = 5, kinkP = 5;

  const topD = `M ${toX(0.3)} ${toY(9)} L ${toX(kinkQ)} ${toY(kinkP)}`;
  const botD = `M ${toX(kinkQ)} ${toY(kinkP)} L ${toX(9.5)} ${toY(1.2)}`;

  // MR has a discontinuous jump at Q=kinkQ
  // Use two segments with a vertical gap
  const mrTop = `M ${toX(0.3)} ${toY(9)} L ${toX(kinkQ)} ${toY(3.5)}`;
  const mrBot = `M ${toX(kinkQ)} ${toY(0.5)} L ${toX(9.5)} ${toY(-2.4 > 0 ? -2.4 : 0.2)}`;

  const mc = (q) => 0.3 * q + 1.5;
  let mcD = '';
  for (let q = 0.5; q <= 9.3; q += 0.2) {
    mcD += (mcD === '' ? 'M' : 'L') + toX(q).toFixed(1) + ' ' + toY(mc(q)).toFixed(1) + ' ';
  }

  const rp = clamp(p, 0, 1);

  return (
    <svg width={W} height={H}>
      <StrokeLine x1={ox} y1={oy} x2={gx} y2={oy} color={INK} width={1.5} />
      <StrokeLine x1={ox} y1={oy} x2={ox} y2={gy} color={INK} width={1.5} />
      <text x={ox - 14} y={gy - 10} fontFamily={MONO} fontSize={12} fill={GRAY_60}>P</text>
      <text x={gx + 8} y={oy + 4} fontFamily={MONO} fontSize={12} fill={GRAY_60}>Q</text>

      <AnimPath d={topD} length={400} p={rp} color={INK} width={2.2} />
      <AnimPath d={botD} length={500} p={Math.max(0, rp - 0.15)} color={INK} width={2.2} />
      <AnimPath d={mrTop} length={400} p={Math.max(0, rp - 0.3)} color={GRAY_60} width={1.4} dash="5 5" />
      <AnimPath d={mrBot} length={500} p={Math.max(0, rp - 0.45)} color={GRAY_60} width={1.4} dash="5 5" />
      <AnimPath d={mcD} length={1000} p={Math.max(0, rp - 0.55)} color={INK} width={1.3} />

      {/* Kink emphasis */}
      {rp > 0.6 && (
        <g>
          <circle cx={toX(kinkQ)} cy={toY(kinkP)} r={7} fill={INK} />
          <circle cx={toX(kinkQ)} cy={toY(kinkP)} r={18} fill="none" stroke={INK} strokeWidth={1} opacity={0.35} />
          <StrokeLine x1={toX(kinkQ)} y1={toY(kinkP)} x2={toX(kinkQ)} y2={oy} color={INK} width={1} dash="2 4" />
          <StrokeLine x1={ox} y1={toY(kinkP)} x2={toX(kinkQ)} y2={toY(kinkP)} color={INK} width={1} dash="2 4" />
          <text x={toX(kinkQ) + 14} y={toY(kinkP) - 10} fontFamily={HELV} fontWeight={700} fontSize={15} fill={INK}>Kink</text>
        </g>
      )}

      {rp > 0.8 && (
        <>
          <text x={toX(2)} y={toY(7) - 8} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>D (elastic)</text>
          <text x={toX(7.5)} y={toY(2.8) - 8} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>D (inelastic)</text>
          <text x={toX(7)} y={toY(0.2)} fontFamily={HELV} fontSize={14} fill={GRAY_60}>MR</text>
          <text x={toX(8) + 6} y={toY(mc(8)) - 6} fontFamily={HELV} fontSize={15} fontWeight={600} fill={INK}>MC</text>
        </>
      )}
    </svg>
  );
}

function OligopolyCircles({ t }) {
  // 3 firms interacting: circles with connecting arcs that pulse
  const firms = [
    { x: 160, y: 200, r: 70, label: 'A' },
    { x: 380, y: 120, r: 62, label: 'B' },
    { x: 380, y: 300, r: 58, label: 'C' },
  ];

  const pulse = (phase) => 0.5 + 0.5 * Math.sin(t * 2 + phase);

  return (
    <svg width={560} height={420}>
      {/* Interaction lines */}
      {[[0, 1], [0, 2], [1, 2]].map(([a, b], i) => {
        const A = firms[a], B = firms[b];
        const pu = pulse(i * 1.7);
        return (
          <g key={i}>
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y}
              stroke={INK} strokeWidth={1}
              strokeDasharray="6 6"
              strokeDashoffset={-t * 30}
              opacity={0.4 + 0.4 * pu} />
          </g>
        );
      })}
      {firms.map((f, i) => {
        const pu = pulse(i);
        return (
          <g key={i}>
            <circle cx={f.x} cy={f.y} r={f.r + 8 * pu} fill="none" stroke={INK} strokeWidth={1} opacity={0.3} />
            <circle cx={f.x} cy={f.y} r={f.r} fill={INK} />
            <text x={f.x} y={f.y + 10} fontFamily={HELV} fontWeight={700} fontSize={30} fill={PAPER} textAnchor="middle">{f.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Scene4_Oligopoly({ start, end }) {
  const dur = end - start;
  return (
    <Sprite start={start} end={end}>
      {({ localTime }) => {
        const introP = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));
        const exitP = localTime > dur - 0.5 ? 1 - (localTime - (dur - 0.5)) / 0.5 : 1;
        const chartP = clamp((localTime - 1.0) / 4, 0, 1);
        const stratP = clamp((localTime - 5.5) / 1.2, 0, 1);

        return (
          <div style={{ position: 'absolute', inset: 0, opacity: exitP }}>
            <ChapterChrome chapter="04 / 05" title="Fig. 4 — Oligopoly" subtitle="Kinked demand · Interdependence" />

            <div style={{
              position: 'absolute', top: 110, left: 60, width: 900,
              opacity: introP, transform: `translateY(${(1 - introP) * 10}px)`,
            }}>
              <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 64, color: INK, letterSpacing: '-0.03em', lineHeight: 1 }}>
                Few firms,<br/>everyone watches.
              </div>
              <div style={{ fontFamily: HELV, fontSize: 20, color: GRAY_60, marginTop: 16, maxWidth: 640, lineHeight: 1.4 }}>
                Each firm's best move depends on rivals' moves — a game, not a calculation.
              </div>
            </div>

            {/* Kinked demand diagram */}
            <div style={{ position: 'absolute', top: 380, left: 30 }}>
              <KinkedDemand p={chartP} />
            </div>

            {/* Interacting firms */}
            <div style={{ position: 'absolute', top: 380, right: 60 }}>
              <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 6 }}>
                Strategic Interdependence
              </div>
              <OligopolyCircles t={localTime} />
            </div>

            {/* Concepts strip */}
            {stratP > 0 && (
              <div style={{
                position: 'absolute', bottom: 110, left: 60, right: 60,
                display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32,
                opacity: stratP, transform: `translateY(${(1 - stratP) * 10}px)`,
              }}>
                {[
                  ['Kinked demand', 'Rivals match price cuts, ignore hikes.'],
                  ['Collusion', 'Coordinated pricing — fragile, often illegal.'],
                  ['Price rigidity', 'Prices stick even when costs shift.'],
                  ['Game theory', 'Best response depends on the other firm.'],
                ].map(([k, v], i) => (
                  <div key={i} style={{
                    paddingLeft: 16, borderLeft: `2px solid ${INK}`,
                    animation: `econ-fade-up 500ms ease-out ${i * 100}ms backwards`,
                  }}>
                    <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 18, color: INK, letterSpacing: '-0.01em' }}>{k}</div>
                    <div style={{ fontFamily: HELV, fontSize: 14, color: GRAY_60, lineHeight: 1.4, marginTop: 4 }}>{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </Sprite>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 5 — Concentration: changing relative circle sizes
// ═══════════════════════════════════════════════════════════════════════════

function MarketShareViz({ shares, p, w = 820, h = 300 }) {
  // Render circles whose areas sum proportionally to shares
  // Shares: array of percentages summing to ~100
  // Animate from equal distribution (perfect comp) to given shares

  const total = shares.reduce((a, b) => a + b, 0);
  const maxShare = Math.max(...shares);

  // Target radii: area ∝ share. scale s.t. max radius fits
  const maxR = 85;
  const totalArea = Math.PI * maxR * maxR * (total / maxShare);

  let xCursor = 20;
  const layout = shares.map((s, i) => {
    const r = Math.sqrt((s / maxShare)) * maxR;
    const cx = xCursor + r;
    xCursor = cx + r + 8;
    return { r, cx };
  });

  // Equal start state
  const equalR = Math.sqrt(1 / shares.length) * maxR;
  const equalSpacing = (w - 40) / shares.length;

  return (
    <svg width={w} height={h}>
      {shares.map((s, i) => {
        const target = layout[i];
        const equalCx = 20 + equalSpacing * i + equalSpacing / 2;
        const cx = equalCx + (target.cx - equalCx) * p;
        const r = equalR + (target.r - equalR) * p;
        return (
          <g key={i}>
            <circle cx={cx} cy={h / 2} r={r} fill={INK} />
            <text x={cx} y={h - 30} fontFamily={MONO} fontSize={12} fill={INK} textAnchor="middle" fontWeight={600}>
              {s.toFixed(0)}%
            </text>
            <text x={cx} y={h - 12} fontFamily={MONO} fontSize={10} fill={GRAY_60} textAnchor="middle">
              F{i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Scene5_Concentration({ start, end }) {
  const dur = end - start;
  return (
    <Sprite start={start} end={end}>
      {({ localTime }) => {
        const introP = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));
        const exitP = localTime > dur - 0.5 ? 1 - (localTime - (dur - 0.5)) / 0.5 : 1;

        // Three scenarios morph in sequence: dispersed → moderate → concentrated
        const stage =
          localTime < 3 ? 0 :
          localTime < 6 ? 1 :
          localTime < 9 ? 2 : 3;

        const scenarios = [
          { name: 'Dispersed', shares: [10, 9, 9, 9, 8, 8, 8, 7, 7, 7, 6, 6, 6], cr4: 37, hhi: 790 },
          { name: 'Moderate',  shares: [22, 18, 14, 12, 10, 8, 8, 8],              cr4: 66, hhi: 1420 },
          { name: 'Concentrated', shares: [40, 28, 18, 10, 4],                     cr4: 96, hhi: 2844 },
        ];

        const s0 = scenarios[0], s1 = scenarios[1], s2 = scenarios[2];

        // Animation fragment: which scenario is primary?
        let primaryIdx, pWithin;
        if (localTime < 3) {
          primaryIdx = 0;
          pWithin = clamp((localTime - 1) / 1.5, 0, 1);
        } else if (localTime < 6) {
          primaryIdx = 1;
          pWithin = clamp((localTime - 3.3) / 1.5, 0, 1);
        } else {
          primaryIdx = 2;
          pWithin = clamp((localTime - 6.3) / 1.5, 0, 1);
        }

        const active = scenarios[primaryIdx];

        return (
          <div style={{ position: 'absolute', inset: 0, opacity: exitP }}>
            <ChapterChrome chapter="05 / 05" title="Fig. 5 — Market Concentration" subtitle="CR₄ · HHI · Structure ID" />

            <div style={{
              position: 'absolute', top: 110, left: 60, width: 900,
              opacity: introP, transform: `translateY(${(1 - introP) * 10}px)`,
            }}>
              <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 64, color: INK, letterSpacing: '-0.03em', lineHeight: 1 }}>
                How concentrated<br/>is the market?
              </div>
              <div style={{ fontFamily: HELV, fontSize: 20, color: GRAY_60, marginTop: 16, maxWidth: 680, lineHeight: 1.4 }}>
                Concentration ratios measure how much share a few large firms command.
              </div>
            </div>

            {/* Active viz */}
            <div style={{ position: 'absolute', top: 400, left: 60 }}>
              <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 10 }}>
                Scenario {primaryIdx + 1} / 3 — {active.name}
              </div>
              <MarketShareViz shares={active.shares} p={pWithin} />
            </div>

            {/* Metrics */}
            <div style={{
              position: 'absolute', top: 400, right: 60, width: 340,
              borderLeft: `2px solid ${INK}`, paddingLeft: 24,
            }}>
              <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 18 }}>
                Metrics
              </div>
              <MetricRow label="CR₄" value={Math.round(active.cr4)} suffix="%" p={pWithin} note="Top-4 share of market." />
              <MetricRow label="HHI" value={Math.round(active.hhi)} p={pWithin} note="Sum of squared %-shares." delay={0.15} />
              <div style={{
                marginTop: 24, padding: '12px 14px',
                border: `1.5px solid ${INK}`,
                animation: `econ-fade-up 500ms ease-out 400ms backwards`,
              }}>
                <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Read as</div>
                <div style={{ fontFamily: HELV, fontSize: 18, color: INK, fontWeight: 700, marginTop: 4 }}>
                  {primaryIdx === 0 && 'Near perfect competition'}
                  {primaryIdx === 1 && 'Oligopoly emerging'}
                  {primaryIdx === 2 && 'Dominant-firm market'}
                </div>
              </div>
            </div>

            {/* Limitations strip */}
            {localTime > 9 && (
              <div style={{
                position: 'absolute', bottom: 110, left: 60, right: 60,
                display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40,
                animation: `econ-fade-up 600ms ease-out`,
              }}>
                <div>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Use</div>
                  <div style={{ fontFamily: HELV, fontSize: 18, fontWeight: 600, color: INK, marginTop: 6, lineHeight: 1.35 }}>
                    Fast, intuitive read of market power.
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Limit</div>
                  <div style={{ fontFamily: HELV, fontSize: 18, fontWeight: 600, color: INK, marginTop: 6, lineHeight: 1.35 }}>
                    Ignores barriers, substitutes, geography.
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: GRAY_60, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Caveat</div>
                  <div style={{ fontFamily: HELV, fontSize: 18, fontWeight: 600, color: INK, marginTop: 6, lineHeight: 1.35 }}>
                    High CR ≠ uncompetitive behavior.
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </Sprite>
  );
}

function MetricRow({ label, value, suffix = '', p, note, delay = 0 }) {
  const ap = clamp(p - delay, 0, 1);
  const displayed = Math.round(value * Easing.easeOutCubic(ap));
  return (
    <div style={{ marginBottom: 18, opacity: ap }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <div style={{ fontFamily: MONO, fontSize: 13, color: GRAY_60, width: 44 }}>{label}</div>
        <div style={{ fontFamily: HELV, fontWeight: 700, fontSize: 44, color: INK, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
          {displayed}{suffix}
        </div>
      </div>
      <div style={{ fontFamily: HELV, fontSize: 13, color: GRAY_60, marginLeft: 56, lineHeight: 1.4 }}>{note}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// OUTRO
// ═══════════════════════════════════════════════════════════════════════════

function SceneOutro({ start, end }) {
  const dur = end - start;
  return (
    <Sprite start={start} end={end}>
      {({ localTime }) => {
        const p = Easing.easeOutCubic(clamp(localTime / 1.2, 0, 1));
        const fade = localTime > dur - 0.5 ? 1 - (localTime - (dur - 0.5)) / 0.5 : 1;
        return (
          <div style={{ position: 'absolute', inset: 0, opacity: fade, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <div style={{
              fontFamily: MONO, fontSize: 13, letterSpacing: '0.22em',
              textTransform: 'uppercase', color: GRAY_60,
              opacity: p,
            }}>
              End of Lesson
            </div>
            <div style={{
              fontFamily: HELV, fontSize: 96, fontWeight: 700, color: INK,
              letterSpacing: '-0.04em', marginTop: 20, lineHeight: 1,
              opacity: p, textAlign: 'center',
            }}>
              Structure shapes<br/>behavior.
            </div>
            <div style={{
              width: 1760 * p, height: 2, background: INK, marginTop: 48,
            }}/>
            <div style={{
              marginTop: 28, fontFamily: MONO, fontSize: 13, letterSpacing: '0.18em',
              color: GRAY_60, textTransform: 'uppercase',
              opacity: p,
            }}>
              Cost → Competition → Concentration
            </div>
          </div>
        );
      }}
    </Sprite>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Timeline map (exported)
// ═══════════════════════════════════════════════════════════════════════════

const SCENE_MAP = [
  { name: 'Title',            start: 0,    end: 4.0 },
  { name: 'Breakeven',        start: 4.0,  end: 18.0 },
  { name: 'Structures',       start: 18.0, end: 30.0 },
  { name: 'Monopolistic',     start: 30.0, end: 40.0 },
  { name: 'Oligopoly',        start: 40.0, end: 50.0 },
  { name: 'Concentration',    start: 50.0, end: 62.0 },
  { name: 'Outro',            start: 62.0, end: 66.0 },
];

function ChapterIndicator() {
  const { time } = useTimeline();
  const current = SCENE_MAP.find((s) => time >= s.start && time < s.end) || SCENE_MAP[0];
  const idx = SCENE_MAP.indexOf(current);
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
      display: 'flex', gap: 2, padding: '0 60px',
      pointerEvents: 'none',
    }}>
      {SCENE_MAP.map((s, i) => {
        const dur = s.end - s.start;
        const inScene = time >= s.start && time < s.end;
        const done = time >= s.end;
        const fillP = done ? 1 : inScene ? (time - s.start) / dur : 0;
        return (
          <div key={i} style={{ flex: dur, height: 3, background: GRAY_10, position: 'relative' }}>
            <div style={{
              position: 'absolute', inset: 0, width: `${fillP * 100}%`,
              background: INK,
            }} />
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════

Object.assign(window, {
  SceneTitle, Scene1_Breakeven, Scene2_Structures,
  Scene3_Monopolistic, Scene4_Oligopoly, Scene5_Concentration,
  SceneOutro, ChapterIndicator, SCENE_MAP,
});
