import { useEffect, useRef, useState } from 'react';
import { Icon, BabelMark } from './Icons';
import { isWordDue } from '../utils/gameUtils';

// ── Language Code Badge ──────────────────────────────────────────
export function LanguageBadge({ code, color = 'var(--clr-accent)', size = 'md' }) {
  const sizes = {
    sm: { fontSize: '0.68rem', padding: '2px 6px', minWidth: '28px' },
    md: { fontSize: '0.78rem', padding: '4px 9px', minWidth: '34px' },
    lg: { fontSize: '0.95rem', padding: '6px 12px', minWidth: '42px' },
  };
  const s = sizes[size] || sizes.md;
  return (
    <span
      className="lang-code-pill"
      style={{
        ...s,
        color,
        background: 'var(--clr-bg-surface)',
        border: `1px solid ${color}`,
      }}
    >
      {code}
    </span>
  );
}

// ── Avatar Badge ─────────────────────────────────────────────────
export function AvatarBadge({ icon = 'compass', size = 36, borderColor = 'var(--clr-border-bright)', color = 'var(--clr-gold)' }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--clr-bg-elevated)',
        border: `1.5px solid ${borderColor}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color,
        flexShrink: 0,
      }}
    >
      <Icon name={icon} size={Math.round(size * 0.5)} />
    </div>
  );
}

// ── Navbar ───────────────────────────────────────────────────────
export function Navbar({ currentScreen, onNavigate, player, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  const navItems = [
    { id: 'home',        icon: 'home',     label: 'Home' },
    { id: 'game-mode',   icon: 'swords',   label: 'Play' },
    { id: 'notebook',    icon: 'book',     label: 'Notebook' },
    { id: 'dashboard',   icon: 'barChart', label: 'Progress' },
    { id: 'leaderboard', icon: 'trophy',   label: 'Ranks' },
  ];

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  const handleNav = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header ref={headerRef}>
      <nav className="navbar" aria-label="Primary navigation">
        <button
          type="button"
          className="navbar-logo"
          onClick={() => handleNav('home')}
          aria-label="BABEL Home"
        >
          <BabelMark size={26} />
          <span>BABEL</span>
        </button>

        <div className="navbar-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              type="button"
              id={`nav-${item.id}`}
              className={`nav-item ${currentScreen === item.id ? 'active' : ''}`}
              aria-current={currentScreen === item.id ? 'page' : undefined}
              onClick={() => handleNav(item.id)}
            >
              <Icon name={item.icon} size={16} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="navbar-right">
          <div className="flex items-center gap-2">
            <AvatarBadge icon={player?.avatar || 'compass'} size={34} />
            <div className="navbar-user-meta">
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-primary)', lineHeight: 1.2 }}>
                {player?.username}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--clr-gold)', lineHeight: 1.2 }}>
                Lv.{player?.level} {player?.rank}
              </div>
            </div>
          </div>

          <div
            className="flex items-center gap-2 navbar-streak"
            title="Current daily streak"
            style={{
              padding: '4px 10px',
              background: 'var(--clr-gold-muted)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(229, 184, 66, 0.35)',
            }}
          >
            <Icon name="flame" size={14} color="var(--clr-gold)" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--clr-gold)', fontFamily: 'var(--font-mono)' }}>
              {player?.streak}
            </span>
          </div>

          {onLogout && (
            <button
              type="button"
              className="btn btn-ghost btn-sm navbar-desktop-only"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              style={{ padding: '6px 8px' }}
            >
              <Icon name="logOut" size={16} />
            </button>
          )}

          <button
            type="button"
            className="navbar-mobile-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen(o => !o)}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={20} />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          {navItems.map(item => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${currentScreen === item.id ? 'active' : ''}`}
              aria-current={currentScreen === item.id ? 'page' : undefined}
              onClick={() => handleNav(item.id)}
              style={{ width: '100%', justifyContent: 'flex-start', padding: '10px 14px' }}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
          {onLogout && (
            <>
              <div className="divider" style={{ margin: '6px 0' }} />
              <button
                type="button"
                className="nav-item"
                onClick={() => { setMenuOpen(false); onLogout(); }}
                style={{ width: '100%', justifyContent: 'flex-start', padding: '10px 14px', color: 'var(--clr-danger)' }}
              >
                <Icon name="logOut" size={18} />
                <span>Sign Out ({player?.username})</span>
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}

// ── Progress Circle ──────────────────────────────────────────────
export function ProgressCircle({ value, max, label, color = 'var(--clr-primary)', size = 64 }) {
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
      role="img"
      aria-label={`${label || 'Progress'}: ${Math.round(pct * 100)}%`}
    >
      <div style={{ position: 'relative', width: size, height: size }} aria-hidden="true">
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--clr-bg-elevated)" strokeWidth={6} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: size < 64 ? '0.7rem' : '0.82rem',
            fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            color: 'var(--clr-text-primary)',
          }}
        >
          {Math.round(pct * 100)}%
        </div>
      </div>
      {label && (
        <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)', textAlign: 'center' }}>
          {label}
        </div>
      )}
    </div>
  );
}

// ── Language Card ────────────────────────────────────────────────
export function LanguageCard({ language, onClick, compact = false }) {
  const pct = language.unlocked
    ? Math.round((language.proficiency.vocabulary + language.proficiency.grammar + language.proficiency.comprehension) / 3)
    : 0;

  return (
    <button
      type="button"
      id={`lang-card-${language.id}`}
      className="card-interactive"
      disabled={!language.unlocked}
      onClick={() => language.unlocked && onClick && onClick(language)}
      style={{
        borderLeftWidth: '3px',
        borderLeftColor: language.unlocked ? language.color : 'var(--clr-border)',
        position: 'relative',
      }}
    >
      <div className="flex items-center gap-3" style={{ marginBottom: compact ? 0 : '14px' }}>
        <LanguageBadge code={language.flag} color={language.color} size={compact ? 'md' : 'lg'} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: compact ? '1rem' : '1.15rem', color: 'var(--clr-text-primary)' }}>
            {language.name}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
            {language.nativeName} · {language.family}
          </div>
        </div>
        {language.unlocked ? (
          <span
            className="badge"
            style={{
              background: 'var(--clr-bg-surface)',
              border: `1px solid ${language.color}`,
              color: language.color,
            }}
          >
            Lv.{language.expeditionLevel}
          </span>
        ) : (
          <span className="badge badge-neutral">
            <Icon name="lock" size={12} /> Locked
          </span>
        )}
      </div>

      {!compact && language.unlocked && (
        <>
          <div className="progress-bar" style={{ marginBottom: '10px' }}>
            <div className="progress-fill" style={{ width: `${pct}%`, background: language.color }} />
          </div>
          <div className="flex justify-between flex-wrap gap-2" style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
            <span className="flex items-center gap-2">
              <Icon name="book" size={13} /> {language.wordsDiscovered} words
            </span>
            <span className="flex items-center gap-2">
              <Icon name="checkCircle" size={13} /> {language.questionsCompleted} questions
            </span>
            <span style={{ color: language.color, fontWeight: 600 }}>{pct}% mastery</span>
          </div>
        </>
      )}
    </button>
  );
}

// ── Power-up Button ──────────────────────────────────────────────
export function PowerUpButton({ powerup, onClick, used, disabled }) {
  const penalty = Math.abs(powerup.scoreImpact);
  return (
    <button
      type="button"
      id={`powerup-${powerup.id}`}
      className={`powerup-btn ${powerup.color} ${used ? 'is-used' : ''}`}
      onClick={() => !disabled && !used && onClick && onClick(powerup)}
      disabled={disabled || used}
      title={`${powerup.name}: ${powerup.description} (-${penalty} pts)`}
      aria-label={`${powerup.name} hint (${used ? 'already used' : `costs ${penalty} points`})`}
    >
      <Icon
        name={used ? 'check' : powerup.icon}
        size={18}
        color={used ? 'var(--clr-text-muted)' : 'var(--pu-color)'}
      />
      <span
        style={{
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.03em',
          color: used ? 'var(--clr-text-muted)' : 'var(--clr-text-primary)',
          textTransform: 'uppercase',
        }}
      >
        {powerup.name}
      </span>
      <span
        style={{
          fontSize: '0.65rem',
          color: 'var(--clr-text-muted)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {used ? 'Used' : `-${penalty}`}
      </span>
    </button>
  );
}

// ── Timer Circle ─────────────────────────────────────────────────
export function TimerCircle({ timeLeft, totalTime }) {
  const pct = totalTime > 0 ? timeLeft / totalTime : 0;
  const color = pct > 0.5 ? 'var(--clr-success)' : pct > 0.25 ? 'var(--clr-warning)' : 'var(--clr-danger)';
  const size = 64;
  const r = 25;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div
      style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}
      role="timer"
      aria-label={`${timeLeft} seconds remaining`}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--clr-bg-elevated)" strokeWidth={5} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s ease' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-mono)',
          fontWeight: 700,
          fontSize: '1rem',
          color,
        }}
      >
        {timeLeft}
      </div>
    </div>
  );
}

// ── Answer Button ────────────────────────────────────────────────
export function AnswerButton({ answer, onClick, state, index, disabled = false }) {
  const letters = ['A', 'B', 'C', 'D'];
  const stateStyles = {
    correct: { background: 'var(--clr-success-muted)', borderColor: 'var(--clr-success)', color: 'var(--clr-success)' },
    wrong:   { background: 'var(--clr-danger-muted)',  borderColor: 'var(--clr-danger)',  color: 'var(--clr-danger)' },
    default: { background: 'var(--clr-bg-surface)',    borderColor: 'var(--clr-border)',  color: 'var(--clr-text-primary)' },
  };
  const s = stateStyles[state] || stateStyles.default;

  return (
    <button
      type="button"
      id={`answer-${answer.id}`}
      onClick={() => !state && !disabled && onClick && onClick(answer)}
      disabled={Boolean(state) || disabled}
      style={{
        width: '100%',
        minHeight: '52px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        background: s.background,
        border: `1px solid ${s.borderColor}`,
        borderRadius: 'var(--radius-md)',
        cursor: state || disabled ? 'default' : 'pointer',
        opacity: disabled && !state ? 0.6 : 1,
        transition: 'border-color var(--transition-fast), background-color var(--transition-fast)',
        textAlign: 'left',
        color: s.color,
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: state ? 'transparent' : 'var(--clr-bg-elevated)',
          border: `1px solid ${s.borderColor}`,
          fontFamily: 'var(--font-mono)',
          fontWeight: 700,
          fontSize: '0.82rem',
          color: s.color,
          flexShrink: 0,
        }}
      >
        {state === 'correct' ? (
          <Icon name="check" size={15} />
        ) : state === 'wrong' ? (
          <Icon name="x" size={15} />
        ) : (
          letters[index]
        )}
      </div>
      <span style={{ fontSize: '0.96rem', color: s.color, fontWeight: state ? 600 : 400 }}>
        {answer.content}
      </span>
    </button>
  );
}

// ── Toast ────────────────────────────────────────────────────────
export function Toast({ message, type = 'info', onDismiss }) {
  // Keep the latest callback in a ref so a parent re-render (e.g. the game
  // clock ticking every second) cannot restart the dismiss timer.
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    const timer = setTimeout(() => dismissRef.current(), 3000);
    return () => clearTimeout(timer);
  }, []);

  const iconName = type === 'success' ? 'checkCircle' : type === 'error' ? 'xCircle' : 'info';

  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <Icon name={iconName} size={17} />
      <span style={{ flex: 1 }}>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 2, display: 'inline-flex' }}
      >
        <Icon name="x" size={14} />
      </button>
    </div>
  );
}

// ── Vocabulary Row ───────────────────────────────────────────────
export function VocabRow({ word, todayISO }) {
  const dueToday = isWordDue(word.nextReview, todayISO);
  const memPct = Math.round(word.memoryScore * 100);
  const memColor = memPct >= 70 ? 'var(--clr-success)' : memPct >= 40 ? 'var(--clr-warning)' : 'var(--clr-danger)';

  return (
    <div className="card" style={{ padding: '14px 18px', marginBottom: '8px' }}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3" style={{ minWidth: 0, flex: '1 1 240px' }}>
          <LanguageBadge code={word.flag} color="var(--clr-accent)" size="sm" />
          <div style={{ minWidth: 0 }}>
            <div className="flex items-center flex-wrap gap-2">
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem', color: 'var(--clr-accent)' }}>
                {word.word}
              </span>
              <span style={{ color: 'var(--clr-text-secondary)', fontSize: '0.9rem' }}>
                — <em>{word.meaning}</em>
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
              {word.lemma !== word.word ? `Base: ${word.lemma} · ` : ''}{word.pos} · {word.languageName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Memory
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', fontWeight: 700, color: memColor }}>
              {memPct}%
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Seen
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', fontWeight: 700 }}>
              {word.encounters}×
            </div>
          </div>
          {dueToday && <span className="badge badge-primary">Review Due</span>}
        </div>
      </div>

      {word.example && (
        <div
          style={{
            marginTop: '10px',
            paddingTop: '8px',
            borderTop: '1px solid var(--clr-border)',
            fontSize: '0.8rem',
            color: 'var(--clr-text-muted)',
            fontStyle: 'italic',
          }}
        >
          "{word.example}"
        </div>
      )}
    </div>
  );
}

// ── Shared Session Grade Header ──────────────────────────────────
export function SessionGradeHeader({ grade, title, subtitle, color }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: '28px' }}>
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: '50%',
          background: 'var(--clr-bg-card)',
          border: `3px solid ${color}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 14px',
        }}
      >
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '2.8rem', fontWeight: 900, color }}>
          {grade}
        </span>
      </div>
      <h1 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2rem)', marginBottom: '6px' }}>{title}</h1>
      <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.95rem' }}>{subtitle}</p>
    </div>
  );
}

// ── Shared Empty State ───────────────────────────────────────────
export function EmptyState({ icon = 'inbox', title, description, actionLabel, onAction }) {
  return (
    <div className="card text-center" style={{ padding: '48px 24px' }}>
      <div style={{ display: 'inline-flex', padding: '14px', borderRadius: '50%', background: 'var(--clr-bg-surface)', border: '1px solid var(--clr-border)', color: 'var(--clr-text-muted)', marginBottom: '16px' }}>
        <Icon name={icon} size={28} />
      </div>
      <h3 style={{ marginBottom: '6px' }}>{title}</h3>
      <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem', maxWidth: '380px', margin: '0 auto 20px' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// ── Shared Modal ─────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, titleId, children }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" ref={dialogRef}>
        <div className="flex items-center justify-between" style={{ marginBottom: '20px' }}>
          <h3 id={titleId} style={{ fontSize: '1.2rem', margin: 0 }}>{title}</h3>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn btn-ghost btn-sm"
            style={{ padding: '6px' }}
          >
            <Icon name="x" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Achievement Toast ────────────────────────────────────────────
export function AchievementToast({ achievement, onDismiss }) {
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    const timer = setTimeout(() => dismissRef.current(), 5000);
    return () => clearTimeout(timer);
  }, []);

  const rarityColors = {
    Common:    'var(--clr-text-secondary)',
    Uncommon:  'var(--clr-success)',
    Rare:      'var(--clr-accent)',
    Epic:      'var(--clr-primary-light)',
    Legendary: 'var(--clr-gold)',
  };
  const color = rarityColors[achievement.rarity] || 'var(--clr-gold)';

  return (
    <button
      type="button"
      className="achievement-toast"
      style={{ '--ach-color': color }}
      onClick={onDismiss}
      aria-label={`Achievement unlocked: ${achievement.name}. Click to dismiss.`}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-md)',
          background: 'var(--clr-bg-elevated)',
          border: `1px solid ${color}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color,
          flexShrink: 0,
        }}
      >
        <Icon name={achievement.icon} size={22} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-text-muted)', fontWeight: 700, marginBottom: '2px' }}>
          Achievement Unlocked
        </div>
        <div style={{ fontSize: '0.96rem', fontWeight: 700, color }}>{achievement.name}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-secondary)', lineHeight: 1.35 }}>
          {achievement.description}
        </div>
        <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color, marginTop: '4px' }}>
          +{achievement.xpReward} XP bonus
        </div>
      </div>
    </button>
  );
}

// ── Achievement Toast Overlay ────────────────────────────────────
export function AchievementToastOverlay({ queue, onDismiss }) {
  if (!queue || queue.length === 0) return null;

  // Show a single badge at a time. Stacking every unlock covered most of a
  // phone screen the moment a session ended.
  const achievement = queue[0];
  return (
    <div className="achievement-overlay" aria-live="polite">
      <div style={{ pointerEvents: 'auto', width: '100%' }}>
        <AchievementToast
          key={achievement.id}
          achievement={achievement}
          onDismiss={() => onDismiss(achievement.id)}
        />
        {queue.length > 1 && (
          <div
            style={{
              marginTop: 6,
              textAlign: 'center',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              color: 'var(--clr-text-muted)',
            }}
          >
            {queue.length - 1} more badge{queue.length - 1 === 1 ? '' : 's'} unlocked
          </div>
        )}
      </div>
    </div>
  );
}
