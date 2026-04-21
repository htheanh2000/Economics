// slide-engine.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Bridge between <deck-stage> (nav + scaling) and animation scenes that use
// `useTime()` from animations.jsx. Adds a fragment/step-advance system: each
// slide declares `steps: [t1, t2, ...]` — Space/→ animates playhead to the
// next step; only after the last step does navigation move to the next slide.
// Matches reveal.js "fragment" semantics.
//
// Slides that should cinematically auto-play (title/outro cards) pass
// `autoplay: true` instead of steps — animation runs 0 → duration on enter,
// Space/→ jumps straight to next slide.
//
// Usage:
//   <DeckApp slides={[
//     { Comp: SceneTitle,    duration: 4,  autoplay: true, label: 'Title' },
//     { Comp: Scene1_Break,  duration: 14, steps: [4, 8, 11, 14], label: '...' },
//   ]} />

(function () {
  // ── SlideStage ────────────────────────────────────────────────────────────
  // Lightweight alternative to the full <Stage> component. Provides just
  // TimelineContext — no player chrome, no letterbox (deck-stage handles
  // scaling). Drives `time` toward a target beat; children render off
  // `useTime()` exactly as they would inside <Stage>.
  function SlideStage({ duration, active, steps, autoplay, background = '#f4f2ec', children }) {
    const effectiveSteps = (steps && steps.length) ? steps : [duration];

    const [time, setTime] = React.useState(0);
    // stepIndex = -1 means "before any step played" — scene sits at t=0 paused
    const [stepIndex, setStepIndex] = React.useState(-1);

    const targetRef = React.useRef(0);
    const stepIdxRef = React.useRef(-1);
    const rafRef = React.useRef(null);
    const lastTsRef = React.useRef(null);

    // Keep refs in sync with state (avoid stale closures in key handler)
    stepIdxRef.current = stepIndex;

    // Reset when slide becomes active
    React.useEffect(() => {
      if (!active) return;
      lastTsRef.current = null;
      if (autoplay) {
        setTime(0);
        setStepIndex(0);
        stepIdxRef.current = 0;
        targetRef.current = duration;
      } else {
        setTime(0);
        setStepIndex(-1);
        stepIdxRef.current = -1;
        targetRef.current = 0;
      }
    }, [active, autoplay, duration]);

    // RAF loop: animate `time` toward `targetRef.current` while active
    React.useEffect(() => {
      if (!active) return;
      const step = (ts) => {
        if (lastTsRef.current == null) lastTsRef.current = ts;
        const dt = (ts - lastTsRef.current) / 1000;
        lastTsRef.current = ts;
        setTime((t) => {
          const target = targetRef.current;
          if (t >= target) return t;                  // parked — no re-render
          const next = t + dt;
          return next >= target ? target : next;
        });
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      };
    }, [active]);

    // Keyboard: capture-phase so we intercept BEFORE deck-stage decides to
    // advance slides. We consume the event only if we actually have a next
    // beat; otherwise let deck-stage handle slide navigation.
    React.useEffect(() => {
      if (!active || autoplay) return;
      const handler = (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;

        const forward = e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Spacebar' || e.key === 'PageDown';
        const back = e.key === 'ArrowLeft' || e.key === 'PageUp';

        if (forward) {
          const idx = stepIdxRef.current;
          if (idx < effectiveSteps.length - 1) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const nextIdx = idx + 1;
            stepIdxRef.current = nextIdx;
            setStepIndex(nextIdx);
            targetRef.current = effectiveSteps[nextIdx];
          }
          // else: fall through to deck-stage → next slide
        } else if (back) {
          const idx = stepIdxRef.current;
          if (idx >= 0) {
            e.preventDefault();
            e.stopImmediatePropagation();
            const prevIdx = idx - 1;
            stepIdxRef.current = prevIdx;
            setStepIndex(prevIdx);
            const targetT = prevIdx < 0 ? 0 : effectiveSteps[prevIdx];
            targetRef.current = targetT;
            // Step back: jump time immediately — natural "undo" feel, no reverse animation
            setTime(targetT);
          }
          // else: fall through → prev slide
        }
      };
      window.addEventListener('keydown', handler, true);
      return () => window.removeEventListener('keydown', handler, true);
    }, [active, autoplay, effectiveSteps]);

    const ctx = React.useMemo(
      () => ({ time, duration, playing: active, setTime, setPlaying: () => {} }),
      [time, duration, active]
    );

    return React.createElement(
      'div',
      { style: { position: 'absolute', inset: 0, background, overflow: 'hidden' } },
      React.createElement(TimelineContext.Provider, { value: ctx }, children),
      // Subtle step indicator — bottom-left dots showing fragment progress.
      !autoplay && effectiveSteps.length > 1 && React.createElement(StepDots, {
        total: effectiveSteps.length,
        current: stepIndex,
      })
    );
  }

  // Minimal step progress indicator — paper-safe, monochrome, bottom-left
  function StepDots({ total, current }) {
    return React.createElement(
      'div',
      {
        style: {
          position: 'absolute', left: 60, bottom: 20,
          display: 'flex', gap: 6, alignItems: 'center',
          pointerEvents: 'none', zIndex: 10,
        },
      },
      Array.from({ length: total }, (_, i) =>
        React.createElement('div', {
          key: i,
          style: {
            width: 18, height: 2,
            background: i <= current ? '#0a0a0a' : '#cfcdc6',
            transition: 'background 180ms ease',
          },
        })
      )
    );
  }

  // ── DeckApp ───────────────────────────────────────────────────────────────
  // Top-level React component: renders one <section class="slide"> per slide,
  // listens to deck-stage's slidechange event to know which slide is active.
  function DeckApp({ slides }) {
    const [idx, setIdx] = React.useState(0);

    React.useEffect(() => {
      const deck = document.querySelector('deck-stage');
      if (!deck) return;
      const onChange = (e) => setIdx(e.detail.index);
      deck.addEventListener('slidechange', onChange);
      return () => deck.removeEventListener('slidechange', onChange);
    }, []);

    return slides.map(({ Comp, duration, steps, autoplay, label, background }, i) =>
      React.createElement(
        'section',
        { key: i, className: 'slide', 'data-label': label || `Slide ${i + 1}` },
        React.createElement(
          SlideStage,
          { duration, active: idx === i, steps, autoplay, background },
          React.createElement(Comp, { start: 0, end: duration })
        )
      )
    );
  }

  // Expose on window so inline <script type="text/babel"> blocks can use them.
  Object.assign(window, { SlideStage, DeckApp, StepDots });
})();
