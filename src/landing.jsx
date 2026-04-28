/* global React, Icon, NGAMark, RangeSlider, SUGGESTED_PROMPTS */
const { useState: useStateL, useEffect: useEffectL, useRef: useRefL } = React;

window.Landing = function Landing({ onSubmit, intent, setIntent, gradientPalette='warm' }) {
  const [value, setValue] = useStateL('');
  const [focused, setFocused] = useStateL(false);
  const inputRef = useRefL(null);

  // Gradient opacity follows intent (0 dark → 1 full gradient)
  const gradOp = Math.pow(intent, 0.6);
  const placeholderWords = ['something vibrant','quiet longing','a memory of summer','something lonely','color that hums'];
  const [phIndex, setPhIndex] = useStateL(0);
  useEffectL(() => {
    if (focused || value) return;
    const t = setInterval(() => setPhIndex((i) => (i + 1) % placeholderWords.length), 3200);
    return () => clearInterval(t);
  }, [focused, value]);

  const submit = (val) => {
    const v = (val ?? value).trim() || 'something vibrant';
    onSubmit(v, intent);
  };

  return (
    <div className="stage">
      <div className="mood-bg" />
      <div
        className={`mood-gradient ${gradientPalette}`}
        style={{ opacity: gradOp }}
      />
      <div className="grain" />

      {/* Top nav */}
      <div className="nav-pill">
        <NGAMark />
      </div>
      <div className="mode-ribbon">
        <span className="dot"></span>
        <span>LANDING · {intent < 0.33 ? 'FOCUS' : intent < 0.66 ? 'BALANCED' : 'INSPIRE'}</span>
      </div>

      {/* Three concept entry points in corner */}
      <div style={{
        position:'absolute', top: 24, right: 24, display:'flex', gap: 8, alignItems:'center',
        marginTop: 32
      }}>
      </div>

      {/* Main center stack */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '0 24px', gap: 36,
      }}>
        <div style={{ textAlign:'center', maxWidth: 720 }}>
          <div className="tiny mono" style={{ color: 'var(--paper-60)', marginBottom: 18, letterSpacing: '0.2em' }}>
            START ANYWHERE
          </div>
          <h1 className="title-xl" style={{ color: 'var(--paper)', fontFeatureSettings:'"ss01"' }}>
            A word, a mood,<br/>
            <em style={{ fontStyle:'italic', opacity: 0.72, fontWeight: 300 }}>a memory.</em>
          </h1>
          <p className="body" style={{ color: 'var(--paper-60)', marginTop: 20, maxWidth: 520, marginInline: 'auto' }}>
            Tell us how you feel. We'll find artworks, letters, and archives across the collection that feel the same way.
          </p>
        </div>

        {/* Prompt field */}
        <div className="prompt-field" onClick={() => inputRef.current?.focus()}>
          <Icon name="search" />
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder={`Show me ${placeholderWords[phIndex]}…`}
            aria-label="Search by word, feeling, or idea"
          />
          <button className="pill sm" onClick={() => submit()} style={{ marginLeft: 8 }} aria-label="Find">
            Find <Icon name="arrow" />
          </button>
        </div>

        {/* Suggested prompts */}
        <div style={{ display:'flex', flexWrap:'wrap', gap: 10, justifyContent:'center', maxWidth: 780 }}>
          {SUGGESTED_PROMPTS.map(p => (
            <button key={p} className="chip" onClick={() => { setValue(p); submit(p); }}>
              {p}
            </button>
          ))}
        </div>

        {/* Intent slider, big and centered */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap: 28, marginTop: 20 }}>
          <div className="tiny mono" style={{ color:'var(--paper-60)', letterSpacing:'0.18em' }}>
            INTENT · HOW WIDE SHOULD WE LOOK?
          </div>
          <RangeSlider
            value={intent}
            onChange={setIntent}
            leftLabel="Focused"
            rightLabel="Exploratory"
            width={560}
          />
        </div>

        {/* Concept directions */}
        <div style={{
          marginTop: 24,
          display:'flex', gap: 10, flexWrap:'wrap', justifyContent:'center',
        }}>
          <div className="tiny mono" style={{ width:'100%', textAlign:'center', color:'var(--paper-60)', letterSpacing:'0.2em', marginBottom: 4 }}>
            OR ENTER THROUGH A LENS
          </div>
          <button className="pill ghost" onClick={() => onSubmit('joy', 0.6, 'story')}>
            <Icon name="sparkle" /> Storytelling
          </button>
          <button className="pill ghost" onClick={() => onSubmit('provenance', 0.2, 'research')}>
            <Icon name="list" /> Researcher's Assistant
          </button>
          <button className="pill ghost" onClick={() => onSubmit('light and water', 0.4, 'a11y')}>
            <Icon name="eye" /> Accessible Guide
          </button>
        </div>
      </div>
    </div>
  );
};
