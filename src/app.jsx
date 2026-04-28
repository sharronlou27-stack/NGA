/* global React, ReactDOM, Landing, Canvas, Detail, AccessibleView */
const { useState: useStateA, useEffect: useEffectA, useRef: useRefA } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "gradientPalette": "warm",
  "density": "normal",
  "reducedMotion": false
}/*EDITMODE-END*/;

function App() {
  const [route, setRoute] = useStateA(() => {
    try { return localStorage.getItem('nga_route') || 'landing'; } catch (e) { return 'landing'; }
  });
  const [query, setQuery] = useStateA('');
  const [intent, setIntent] = useStateA(() => {
    try { return parseFloat(localStorage.getItem('nga_intent') || '0.35'); } catch (e) { return 0.35; }
  });
  const [detailId, setDetailId] = useStateA(null);
  const [tweaks, setTweaks] = useStateA(TWEAK_DEFAULTS);
  const [tweaksOpen, setTweaksOpen] = useStateA(false);
  const [loading, setLoading] = useStateA(false);

  // Persist route & intent
  useEffectA(() => { try { localStorage.setItem('nga_route', route); } catch (e) {} }, [route]);
  useEffectA(() => { try { localStorage.setItem('nga_intent', String(intent)); } catch (e) {} }, [intent]);

  // Tweaks protocol
  useEffectA(() => {
    const handler = (e) => {
      const msg = e.data;
      if (!msg) return;
      if (msg.type === '__activate_edit_mode') setTweaksOpen(true);
      if (msg.type === '__deactivate_edit_mode') setTweaksOpen(false);
    };
    window.addEventListener('message', handler);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', handler);
  }, []);

  const setTweak = (k, v) => {
    setTweaks(t => {
      const nt = { ...t, [k]: v };
      window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [k]: v } }, '*');
      return nt;
    });
  };

  const goCanvas = (q, newIntent, entry) => {
    setQuery(q);
    if (newIntent != null) setIntent(newIntent);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setRoute(entry === 'a11y' ? 'a11y' : 'canvas');
    }, 900);
  };

  const selectArt = (id) => { setDetailId(id); };
  const continueThread = (art) => {
    setDetailId(null);
    setQuery(`more like ${art.title.toLowerCase()}`);
    setLoading(true);
    setTimeout(() => setLoading(false), 700);
  };

  return (
    <>
      {route === 'landing' && (
        <Landing
          intent={intent}
          setIntent={setIntent}
          onSubmit={goCanvas}
          gradientPalette={tweaks.gradientPalette}
        />
      )}

      {route === 'canvas' && (
        <Canvas
          query={query}
          intent={intent}
          setIntent={setIntent}
          onSelect={selectArt}
          density={tweaks.density}
          reducedMotion={tweaks.reducedMotion}
          onBack={() => setRoute('landing')}
        />
      )}

      {route === 'a11y' && (
        <AccessibleView
          onBack={() => setRoute('canvas')}
          onSelect={(id) => { setRoute('canvas'); setDetailId(id); }}
        />
      )}

      {/* Global nav to jump to Accessible mode */}
      {route === 'canvas' && (
        <button
          className="pill ghost-dark sm"
          onClick={() => setRoute('a11y')}
          style={{
            position:'fixed', bottom: 26, right: 90, zIndex: 51,
            background:'rgba(255,255,255,0.88)', backdropFilter:'blur(16px)',
            border: '1px solid rgba(14,14,14,0.06)',
          }}
          aria-label="Switch to Accessible Multimodal Guide"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>
          </svg>
          Accessible mode
        </button>
      )}

      {/* Detail overlay */}
      {detailId && (
        <Detail
          id={detailId}
          onClose={() => setDetailId(null)}
          onSelect={(id) => setDetailId(id)}
          onContinueThread={continueThread}
        />
      )}

      {/* Loading overlay */}
      <div className={`loader ${loading ? 'visible' : ''}`}>
        <div className="loader-dots"><span/><span/><span/></div>
        <div className="small" style={{color:'var(--ink-60)'}}>Listening…</div>
      </div>

      {/* Tweaks */}
      <div className={`tweaks ${tweaksOpen ? 'open' : ''}`}>
        <h4>TWEAKS</h4>

        <div className="tweak-row">
          <label>Gradient palette</label>
          <div className="tweak-swatches">
            {[
              { k: 'warm',  bg: 'radial-gradient(circle at 30% 30%, #FFD08A, #E85A5A 50%, #3B1F5C)' },
              { k: 'cool',  bg: 'radial-gradient(circle at 30% 30%, #8ED0FF, #5A8AE8 50%, #1F2A5C)' },
              { k: 'mono',  bg: 'radial-gradient(circle at 30% 30%, #b9b9b9, #5e5e5e 50%, #1e1e1e)' },
            ].map(({k,bg}) => (
              <div
                key={k}
                className={`sw ${tweaks.gradientPalette === k ? 'active' : ''}`}
                style={{ background: bg }}
                onClick={() => setTweak('gradientPalette', k)}
                title={k}
              />
            ))}
          </div>
        </div>

        <div className="tweak-row">
          <label>Canvas density</label>
          <div className="tweak-seg">
            {['sparse','normal','packed'].map(k => (
              <button key={k} className={tweaks.density === k ? 'active' : ''} onClick={() => setTweak('density', k)}>{k}</button>
            ))}
          </div>
        </div>

        <div className="tweak-row">
          <label>Motion</label>
          <div className="tweak-seg">
            <button className={!tweaks.reducedMotion ? 'active' : ''} onClick={() => setTweak('reducedMotion', false)}>Full</button>
            <button className={tweaks.reducedMotion ? 'active' : ''} onClick={() => setTweak('reducedMotion', true)}>Reduced</button>
          </div>
        </div>
      </div>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
