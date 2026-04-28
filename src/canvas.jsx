/* global React, Icon, RangeSlider, NGAMark, ARTWORKS, THREADS */
const { useState: useStateC, useEffect: useEffectC, useRef: useRefC, useMemo: useMemoC, useCallback: useCallbackC } = React;

// Canvas world coords: 0..1 on both axes, mapped to a large virtual world
const WORLD_W = 2400;
const WORLD_H = 1600;

window.Canvas = function Canvas({ query, intent, setIntent, onSelect, density, reducedMotion, onBack }) {
  const [transform, setTransform] = useStateC({ x: 0, y: 0, k: 1 });
  const [drag, setDrag] = useStateC(null);
  const stageRef = useRefC(null);
  const [hoverId, setHoverId] = useStateC(null);

  // Re-layout positions based on intent (cluster tight vs spread wide)
  // At intent=0, everything collapses toward center of viewport by factor 0.3
  // At intent=1, everything spreads to full 0..1 range, with slight jitter
  const jitters = useMemoC(() => {
    // deterministic jitter per item
    return ARTWORKS.map((a, i) => ({
      jx: (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.06 - 0.03,
      jy: (Math.cos(i * 78.233) * 43758.5453 % 1) * 0.06 - 0.03,
    }));
  }, []);

  const positioned = useMemoC(() => {
    const cx = 0.5, cy = 0.5;
    // clamp curve: focus compresses toward center
    const spread = 0.2 + intent * 0.8; // 0.2..1.0
    return ARTWORKS.map((a, i) => {
      const tx = cx + (a.x - cx) * spread + jitters[i].jx * intent;
      const ty = cy + (a.y - cy) * spread + jitters[i].jy * intent;
      return { ...a, _x: tx, _y: ty };
    });
  }, [intent, jitters]);

  // Center on first mount
  useEffectC(() => {
    if (!stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    // Fit world into viewport
    const k = Math.min(r.width / WORLD_W, r.height / WORLD_H) * 0.9;
    setTransform({
      x: (r.width - WORLD_W * k) / 2,
      y: (r.height - WORLD_H * k) / 2,
      k,
    });
  }, []);

  // Pan
  const onPointerDown = (e) => {
    if (e.target.closest('.art-thumb') || e.target.closest('.no-drag')) return;
    setDrag({ x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y });
  };
  useEffectC(() => {
    if (!drag) return;
    const move = (e) => {
      setTransform((t) => ({ ...t, x: drag.tx + (e.clientX - drag.x), y: drag.ty + (e.clientY - drag.y) }));
    };
    const up = () => setDrag(null);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [drag]);

  // Wheel zoom
  const onWheel = (e) => {
    e.preventDefault();
    const r = stageRef.current.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    const nk = Math.max(0.3, Math.min(3, transform.k * (1 - e.deltaY * 0.0015)));
    // Zoom toward cursor
    const kRatio = nk / transform.k;
    setTransform({
      k: nk,
      x: mx - (mx - transform.x) * kRatio,
      y: my - (my - transform.y) * kRatio,
    });
  };

  const zoomBy = (factor) => {
    const r = stageRef.current.getBoundingClientRect();
    const mx = r.width / 2;
    const my = r.height / 2;
    const nk = Math.max(0.3, Math.min(3, transform.k * factor));
    const kRatio = nk / transform.k;
    setTransform({
      k: nk,
      x: mx - (mx - transform.x) * kRatio,
      y: my - (my - transform.y) * kRatio,
    });
  };

  const tileSize = density === 'sparse' ? 104 : density === 'packed' ? 72 : 88;

  return (
    <div className="stage">
      <div
        className={`canvas-stage ${drag ? 'dragging' : ''} ${reducedMotion ? 'reduced-motion' : ''}`}
        ref={stageRef}
        onMouseDown={onPointerDown}
        onWheel={onWheel}
      >
        <div
          className="canvas-inner"
          style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`, width: WORLD_W, height: WORLD_H }}
        >
          {/* Faint crosshair axes */}
          <div className="axis-line" style={{ left: 0, top: WORLD_H/2, width: WORLD_W, height: 1 }} />
          <div className="axis-line" style={{ left: WORLD_W/2, top: 0, width: 1, height: WORLD_H }} />

          {/* Axis labels positioned on the canvas in world coords */}
          <div className="axis-label" style={{ left: 24, top: WORLD_H/2, transform: 'translateY(-50%) rotate(-90deg)', transformOrigin:'left center' }}>
            Semantic
          </div>
          <div className="axis-label" style={{ right: -40, top: WORLD_H/2, transform: 'translateY(-50%) rotate(-90deg)', transformOrigin:'right center' }}>
            Sensory
          </div>
          <div className="axis-label" style={{ left: WORLD_W/2, top: 18, transform: 'translateX(-50%)' }}>
            Familiar
          </div>
          <div className="axis-label" style={{ left: WORLD_W/2, bottom: 18, transform: 'translateX(-50%)' }}>
            Novel
          </div>

          {/* Thumbs */}
          {positioned.map((a) => (
            <button
              key={a.id}
              className={`art-thumb ${reducedMotion ? '' : 'drift-in'}`}
              data-type={a.type}
              style={{
                left: `${a._x * WORLD_W}px`,
                top:  `${a._y * WORLD_H}px`,
                '--tile-size': `${tileSize}px`,
                background: `radial-gradient(circle at 30% 30%, ${(a.palette||['#333'])[0]}, ${(a.palette||['#333','#888'])[1]} 55%, ${(a.palette||['#333','#888','#ccc'])[2] || (a.palette||['#333','#888'])[1]})`,
              }}
              onMouseEnter={() => setHoverId(a.id)}
              onMouseLeave={() => setHoverId(null)}
              onClick={() => onSelect(a.id)}
              aria-label={`${a.title} by ${a.artist}`}
            >
              <img
                src={a.img}
                alt={a.title}
                loading="lazy"
                style={{opacity: 0, transition: 'opacity 400ms'}}
                onLoad={(e) => { e.target.style.opacity = 1; }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <span className="type-dot" aria-hidden="true" />
            </button>
          ))}

          {/* Floating label on hover */}
          {hoverId && (() => {
            const a = positioned.find(x => x.id === hoverId);
            if (!a) return null;
            return (
              <div style={{
                position:'absolute',
                left: `${a._x * WORLD_W}px`,
                top:  `${a._y * WORLD_H + tileSize/2 + 10}px`,
                transform: 'translateX(-50%)',
                background: 'rgba(14,14,14,0.92)',
                color: '#fff', padding: '6px 12px', borderRadius: 8,
                fontSize: 11, whiteSpace: 'nowrap', pointerEvents:'none',
                fontWeight: 400, letterSpacing: 0.2,
              }}>
                <strong style={{ fontWeight: 500 }}>{a.title}</strong> · <span style={{ opacity: 0.7 }}>{a.artist}, {a.year}</span>
              </div>
            );
          })()}
        </div>

        {/* Topbar */}
        <div className="canvas-topbar no-drag">
          <button className="pill ghost-dark sm" onClick={onBack} style={{background:'rgba(255,255,255,0.88)', border:'1px solid rgba(14,14,14,0.06)'}}>
            <Icon name="arrowL" /> Start over
          </button>
          <div className="topbar-pill">
            <Icon name="search" />
            <input defaultValue={query} placeholder='Search by word, feeling, or idea (e.g. lonely, flowers, memory)' aria-label="Refine your search" />
            <button className="pill sm" style={{ background: '#0E0E0E', color: '#fff', padding:'7px 12px' }} aria-label="Palette search">
              <Icon name="palette" />
            </button>
          </div>
          <div className="topbar-pill" style={{ flex: 'none', minWidth: 0 }}>
            <span className="tiny mono" style={{ color:'var(--ink-60)' }}>
              {ARTWORKS.length} results · <span>Artwork · Library · Archive</span>
            </span>
          </div>
        </div>

        {/* Zoom column */}
        <div className="zoom-col no-drag">
          <button className="zoom-btn" onClick={() => zoomBy(1.2)} aria-label="Zoom in"><Icon name="plus" /></button>
          <div className="zoom-rail">
            <div className="zoom-level" style={{ top: `${(1 - Math.min(1, Math.max(0, (transform.k - 0.3) / 2.7))) * 70}px` }} />
          </div>
          <span className="zoom-readout">{Math.round(transform.k * 100)}%</span>
          <button className="zoom-btn" onClick={() => zoomBy(1/1.2)} aria-label="Zoom out"><Icon name="minus" /></button>
        </div>

        {/* Bottom slider */}
        <div className="canvas-bottom no-drag">
          <RangeSlider
            value={intent}
            onChange={setIntent}
            leftLabel="Focused"
            rightLabel="Exploratory"
            onLight
            width={560}
          />
        </div>
      </div>
    </div>
  );
};
