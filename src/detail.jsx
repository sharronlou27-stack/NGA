/* global React, Icon, ARTWORKS, THREADS */
const { useState: useStateD, useEffect: useEffectD } = React;

window.Detail = function Detail({ id, onClose, onSelect, onContinueThread }) {
  const art = ARTWORKS.find(a => a.id === id);
  const [open, setOpen] = useStateD(false);
  useEffectD(() => {
    if (!id) { setOpen(false); return; }
    const t = setTimeout(() => setOpen(true), 10);
    return () => clearTimeout(t);
  }, [id]);

  if (!art) return <div className="detail-overlay" />;

  const related = (THREADS[id] || []).map(rid => ARTWORKS.find(a => a.id === rid)).filter(Boolean);
  const typeLabel = art.type === 'library' ? 'Library' : art.type === 'archive' ? 'Archive' : 'Artwork';

  return (
    <div
      className={`detail-overlay ${open ? 'open' : ''}`}
      onClick={(e) => { if (e.target.classList.contains('detail-overlay')) onClose(); }}
      role="dialog" aria-modal="true" aria-labelledby="detail-title"
    >
      <div className="detail-sheet">
        <div className="detail-hero" style={{
          background: `radial-gradient(circle at 30% 30%, ${(art.palette||['#333'])[0]}, ${(art.palette||['#333','#888'])[1]} 55%, ${(art.palette||['#333','#888','#ccc'])[2] || (art.palette||['#333','#888'])[1]})`,
        }}>
          <img src={art.img} alt={`${art.title} by ${art.artist}`}
            style={{opacity: 0, transition: 'opacity 400ms'}}
            onLoad={(e) => { e.target.style.opacity = 1; }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <button className="detail-close" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="detail-body">
          <div>
            <span className={`type-indicator ${art.type}`}>
              <span className="dot" />
              {typeLabel}
            </span>
          </div>
          <div>
            <h2 id="detail-title">{art.title}</h2>
            <div className="detail-meta" style={{ marginTop: 6 }}>{art.artist} · {art.year}</div>
          </div>

          <div className="rationale">
            <div className="kicker"><span className="dot"></span> WHY THIS SURFACED</div>
            {art.why}
          </div>

          <div>
            <div className="tiny mono" style={{ color:'var(--ink-60)', letterSpacing:'0.14em', marginBottom: 10 }}>
              RELATED · VISUAL & THEMATIC
            </div>
            <div className="related-row">
              {related.map(r => (
                <div key={r.id} className="related-card" onClick={() => onSelect(r.id)}
                  style={{ background: `radial-gradient(circle at 30% 30%, ${(r.palette||['#333'])[0]}, ${(r.palette||['#333','#888'])[1]} 55%, ${(r.palette||['#333','#888','#ccc'])[2] || (r.palette||['#333','#888'])[1]})` }}>
                  <img src={r.img} alt={r.title}
                    style={{opacity: 0, transition: 'opacity 300ms'}}
                    onLoad={(e) => { e.target.style.opacity = 1; }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div className="cap">
                    <strong style={{fontWeight:500}}>{r.title}</strong><br/>
                    <em>{r.artist}</em>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display:'flex', gap: 10, flexWrap:'wrap', marginTop:'auto', paddingTop: 12, borderTop:'1px solid rgba(14,14,14,0.06)' }}>
            <button className="pill" onClick={() => onContinueThread(art)}>
              <Icon name="thread" /> Continue the thread
            </button>
            <button className="pill ghost-dark">
              <Icon name="eye" /> More from {art.artist.split(',')[0].split(' ').slice(-1)[0]}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

window.AccessibleView = function AccessibleView({ onBack, onSelect }) {
  const [playingId, setPlayingId] = useStateD(null);
  const list = ARTWORKS.slice(0, 10);

  useEffectD(() => {
    if (!playingId) return;
    const t = setTimeout(() => setPlayingId(null), 6500);
    return () => clearTimeout(t);
  }, [playingId]);

  return (
    <div className="stage a11y-mode" style={{ background:'#fff' }}>
      <a href="#a11y-main" className="skip">Skip to results</a>

      <div style={{
        position:'sticky', top: 0, background:'#fff',
        borderBottom: '2px solid #000', padding: '16px 20px',
        display:'flex', alignItems:'center', gap: 14, zIndex: 10,
      }}>
        <button className="pill ghost-dark" onClick={onBack} style={{ border:'2px solid #000' }}>
          <Icon name="arrowL" /> Back to canvas
        </button>
        <div style={{ flex:1 }}>
          <label htmlFor="a11y-search" style={{ fontSize: 14, fontWeight:500, color:'#000', display:'block' }}>
            Search by word, feeling, or idea
          </label>
          <input
            id="a11y-search"
            type="search"
            defaultValue="light and water"
            style={{
              width:'100%', padding:'12px 16px', border:'2px solid #000', borderRadius: 8,
              fontSize: 18, fontFamily:'inherit', marginTop: 6, background:'#fff', color:'#000',
            }}
          />
        </div>
        <div style={{ fontSize: 14, color:'#000', fontWeight: 500 }}>
          <span aria-live="polite">{list.length} results</span>
        </div>
      </div>

      <div style={{
        padding: '14px 20px', borderBottom:'2px solid #000',
        display:'flex', gap: 12, alignItems:'center', flexWrap:'wrap', background:'#FFFBEA'
      }}>
        <strong style={{ fontSize: 14 }}>Accessible Multimodal Guide:</strong>
        <span style={{ fontSize: 14 }}>High contrast · Large type · Linear list · Audio description · Keyboard-first</span>
      </div>

      <main id="a11y-main" className="scrollable" style={{ position:'absolute', inset: '154px 0 0', overflowY:'auto', background:'#fff' }}>
        <div className="a11y-list">
          {list.map((art, i) => (
            <article
              key={art.id}
              className="a11y-card"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') onSelect(art.id); }}
              aria-labelledby={`a11y-t-${art.id}`}
            >
              <img src={art.img} alt={`${art.title} by ${art.artist}`}
                style={{opacity: 0, transition: 'opacity 300ms'}}
                onLoad={(e) => { e.target.style.opacity = 1; }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div>
                <h3 id={`a11y-t-${art.id}`}>{art.title}</h3>
                <div className="meta">{art.artist} · {art.year}</div>
                <p className="alt">
                  <strong>Described:</strong> {art.why}
                </p>
                <div className="tags">
                  <span className="tag">Result {i + 1} of {list.length}</span>
                  <span className="tag">{art.type === 'library' ? 'Library record' : art.type === 'archive' ? 'Archival document' : 'Artwork'}</span>
                  <span className="tag">Keyboard: Enter to open</span>
                </div>
              </div>
              <button
                className="a11y-audio"
                aria-label={playingId === art.id ? `Stop audio description of ${art.title}` : `Play audio description of ${art.title}`}
                aria-pressed={playingId === art.id}
                onClick={() => setPlayingId(playingId === art.id ? null : art.id)}
              >
                <Icon name={playingId === art.id ? 'pause' : 'play'} className="icon" />
              </button>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
};
