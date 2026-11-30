import { useState } from 'react';
import { Icon } from '../components/Icons';

const MODES = [
  {
    id: 'expedition',
    icon: 'map',
    title: 'Language Expedition',
    subtitle: 'Structured Journey',
    desc: 'Journey through one language with 5–10 progressively harder questions. Build vocabulary stage by stage.',
    stages: ['Discovery', 'Recognition', 'Comprehension', 'Independence', 'Mastery'],
    color: 'var(--clr-primary-light)',
    badge: 'Recommended',
    badgeClass: 'badge-primary',
    ctaLabel: 'Select Language',
    navigateTo: 'language-select',
  },
  {
    id: 'random',
    icon: 'shuffle',
    title: 'Random Challenge',
    subtitle: 'Wild Card Mode',
    desc: 'Surprise questions drawn from all unlocked languages. Test adaptability across Finnish, Spanish, French, and German.',
    stages: null,
    color: 'var(--clr-accent)',
    badge: 'Unlocked',
    badgeClass: 'badge-accent',
    ctaLabel: 'Start Random',
    navigateTo: 'random-start',
  },
  {
    id: 'daily',
    icon: 'calendar',
    title: 'Daily Challenge',
    subtitle: 'One Per Day',
    desc: 'A single curated question shared by all players today. Return every day to maintain your streak.',
    stages: null,
    color: 'var(--clr-gold)',
    badge: 'New Today',
    badgeClass: 'badge-gold',
    ctaLabel: 'Take Challenge',
    navigateTo: 'daily',
  },
];

export function GameModeScreen({ onNavigate, onRandomStart, dailyChallenge }) {
  const [selectedId, setSelectedId] = useState(null);

  const handleSelect = (mode) => {
    setSelectedId(mode.id);
    if (mode.id === 'random' && onRandomStart) {
      onRandomStart();
    } else {
      onNavigate(mode.navigateTo);
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      <div className="container container-medium">
        {/* Header */}
        <header className="text-center animate-fadeIn" style={{ marginBottom: '40px' }}>
          <div className="badge badge-primary" style={{ padding: '5px 14px', marginBottom: '16px' }}>
            <Icon name="swords" size={13} />
            <span>Choose Your Mode</span>
          </div>
          <h1 style={{ marginBottom: '10px' }}>Select Challenge Mode</h1>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.98rem', maxWidth: '480px', margin: '0 auto' }}>
            Each mode offers a different way to decode, discover, and conquer foreign languages.
          </p>
        </header>

        {/* Mode Cards */}
        <section className="grid-3" aria-label="Game modes" style={{ marginBottom: '36px' }}>
          {MODES.map((mode) => {
            const isSelected = selectedId === mode.id;
            return (
              <article
                key={mode.id}
                id={`mode-card-${mode.id}`}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderColor: isSelected ? mode.color : 'var(--clr-border)',
                  borderTopWidth: '3px',
                  borderTopColor: mode.color,
                }}
              >
                <div style={{ alignSelf: 'flex-end', marginBottom: '12px' }}>
                  <span className={`badge ${mode.badgeClass}`}>{mode.badge}</span>
                </div>

                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--clr-bg-surface)',
                    border: `1px solid ${mode.color}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: mode.color,
                    marginBottom: '14px',
                  }}
                >
                  <Icon name={mode.icon} size={26} />
                </div>

                <h2 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>{mode.title}</h2>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: mode.color,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    fontWeight: 600,
                    marginBottom: '12px',
                  }}
                >
                  {mode.subtitle}
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--clr-text-muted)', lineHeight: 1.55, marginBottom: '16px', flexGrow: 1 }}>
                  {mode.desc}
                </p>

                {mode.stages && (
                  <div style={{ width: '100%', marginBottom: '16px' }}>
                    <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      Expedition Stages
                    </div>
                    <div className="flex justify-center flex-wrap gap-2">
                      {mode.stages.map((stage, i) => (
                        <span key={i} className="badge badge-neutral" style={{ textTransform: 'none', fontSize: '0.7rem' }}>
                          {stage}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {mode.id === 'daily' && dailyChallenge && (
                  <div
                    className="surface-row flex items-center justify-center gap-2"
                    style={{ width: '100%', fontSize: '0.75rem', color: 'var(--clr-gold)', marginBottom: '14px' }}
                  >
                    <Icon name="trophy" size={14} />
                    <span>{dailyChallenge.completedBy.toLocaleString()} completed · avg {dailyChallenge.avgScore} pts</span>
                  </div>
                )}

                <button
                  type="button"
                  id={`btn-select-${mode.id}`}
                  className="btn btn-outline"
                  style={{ width: '100%', borderColor: mode.color, color: mode.color, marginTop: 'auto' }}
                  onClick={() => handleSelect(mode)}
                >
                  <span>{mode.ctaLabel}</span>
                  <Icon name="arrowRight" size={16} />
                </button>
              </article>
            );
          })}
        </section>

        <div className="text-center">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('home')}>
            <Icon name="arrowLeft" size={15} />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </main>
  );
}
