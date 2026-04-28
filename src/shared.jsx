/* global React */
const { useState, useEffect, useRef, useCallback } = React;

// Shared icons ---------------------------------------------------------------
window.Icon = function Icon({ name, className='icon' }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.2-1.6-.3-.9.2-1.9 1.1-2.2l1.4-.4c2.3-.7 3.9-2.8 3.9-5.3A8.5 8.5 0 0 0 12 3Z" /><circle cx="7.5" cy="10.5" r="1" fill="currentColor" /><circle cx="11" cy="7" r="1" fill="currentColor" /><circle cx="15.5" cy="8.5" r="1" fill="currentColor" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <><path d="M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    arrowL: <><path d="M19 12H5M11 6l-6 6 6 6" /></>,
    close: <><path d="M6 6l12 12M18 6L6 18" /></>,
    play: <><path d="M7 4v16l14-8z" fill="currentColor" stroke="none" /></>,
    pause: <><path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor" stroke="none" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
    list: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    thread: <><path d="M4 6c4 0 4 4 8 4s4-4 8-4M4 14c4 0 4 4 8 4s4-4 8-4" /></>,
    sparkle: <><path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z" /></>,
    tweak: <><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h14M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  };
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
};

// NGA mark (original — small stacked monogram, not the real institution's logo)
window.NGAMark = function NGAMark({ label='Unified Search' }) {
  return (
    <div className="nga-mark">
      <div className="mark-box">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="8" cy="8" r="6"/>
          <circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/>
        </svg>
      </div>
      <span className="mark-txt">Unified Search · a Pratt × NGA study</span>
    </div>
  );
};

// Horizontal slider with pill container
window.RangeSlider = function RangeSlider({ value, onChange, leftLabel, rightLabel, onLight=false, width=520 }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);

  const pct = Math.max(0, Math.min(1, value));

  const handleFromEvent = useCallback((e) => {
    const rect = ref.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = clientX - rect.left;
    onChange(Math.max(0, Math.min(1, x / rect.width)));
  }, [onChange]);

  useEffect(() => {
    if (!drag) return;
    const move = (e) => handleFromEvent(e);
    const up = () => setDrag(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move);
    window.addEventListener('touchend', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };
  }, [drag, handleFromEvent]);

  return (
    <div className={`range-pill ${onLight ? 'on-light' : ''}`} style={{ minWidth: width }}>
      <div
        className="range-track"
        ref={ref}
        onMouseDown={(e) => { setDrag(true); handleFromEvent(e); }}
        onTouchStart={(e) => { setDrag(true); handleFromEvent(e); }}
        role="slider"
        aria-valuemin="0" aria-valuemax="100"
        aria-valuenow={Math.round(pct * 100)}
        aria-label={`${leftLabel} to ${rightLabel}`}
        tabIndex="0"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') onChange(Math.min(1, value + 0.05));
          if (e.key === 'ArrowLeft')  onChange(Math.max(0, value - 0.05));
        }}
      >
        <div
          className="range-thumb"
          style={{ left: `${pct * 100}%` }}
          onMouseDown={(e) => { setDrag(true); e.stopPropagation(); }}
          onTouchStart={(e) => { setDrag(true); e.stopPropagation(); }}
        />
      </div>
      <div className="range-labels">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
};

Object.assign(window, { /* exports handled above via window.* assignments */ });
