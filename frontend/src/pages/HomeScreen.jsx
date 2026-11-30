import { Icon } from '../components/Icons';

export function HomeScreen({ onNavigate, onRandomStart, player, dailyChallenge, dailyCompleted }) {
  const modes = [
    {
      id: 'expedition',
      icon: 'map',
      title: 'Language Expedition',
      desc: 'Journey through one language with structured questions and increasing difficulty.',
      color: 'var(--clr-primary-light)',
      action: () => onNavigate('language-select'),
    },
    {
      id: 'random',
      icon: 'shuffle',
      title: 'Random Challenge',
      desc: 'Surprise questions drawn from across all languages you have unlocked.',
      color: 'var(--clr-accent)',
      action: () => (onRandomStart ? onRandomStart() : onNavigate('game-mode')),
    },
    {
      id: 'daily',
      icon: 'calendar',
      title: 'Daily Challenge',
      desc: 'One curated question shared by all players today.',
      color: 'var(--clr-gold)',
      action: () => onNavigate('daily'),
    },
  ];

  const stats = [
    { label: 'Level',     value: `Lv.${player.level}`,                 icon: 'star',       color: 'var(--clr-gold)' },
    { label: 'Score',     value: player.totalScore.toLocaleString(),   icon: 'trophy',     color: 'var(--clr-primary-light)' },
    { label: 'Questions', value: player.questionsCompleted,            icon: 'helpCircle', color: 'var(--clr-accent)' },
    { label: 'Accuracy',  value: `${player.accuracyRate}%`,            icon: 'target',     color: 'var(--clr-success)' },
    { label: 'Words',     value: player.wordsDiscovered,               icon: 'book',       color: 'var(--clr-warning)' },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      <div className="container">
        {/* Hero */}
        <section className="text-center animate-fadeIn" style={{ marginBottom: '48px' }}>
          <div
            className="badge badge-gold"
            style={{ padding: '6px 14px', marginBottom: '20px' }}
          >
            <Icon name="flame" size={14} />
            <span>{player.streak}-Day Streak</span>
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
              fontWeight: 900,
              letterSpacing: '0.12em',
              color: 'var(--clr-gold)',
              marginBottom: '14px',
              lineHeight: 1.05,
            }}
          >
            BABEL
          </h1>
          <p style={{ fontSize: 'clamp(0.98rem, 2vw, 1.1rem)', color: 'var(--clr-text-secondary)', maxWidth: '520px', margin: '0 auto 28px' }}>
            Decode questions written in foreign languages. Unravel their meaning — then answer with your knowledge.
          </p>

          <div className="flex justify-center flex-wrap gap-3">
            <button
              type="button"
              id="btn-play-now"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('game-mode')}
            >
              <Icon name="swords" size={18} />
              <span>Play Now</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              onClick={() => onNavigate('dashboard')}
            >
              <Icon name="barChart" size={18} />
              <span>My Progress</span>
            </button>
          </div>
        </section>

        {/* Player Stats Banner */}
        <section aria-label="Player summary statistics" style={{ marginBottom: '40px' }}>
          <div className="stats-banner">
            {stats.map((stat, i) => (
              <div key={i} className="stats-banner-item">
                <div style={{ color: stat.color, marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                  <Icon name={stat.icon} size={18} />
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Game Mode Cards */}
        <section aria-labelledby="heading-choose-challenge" style={{ marginBottom: '40px' }}>
          <h2 id="heading-choose-challenge" style={{ marginBottom: '18px', fontSize: '1.35rem' }}>
            Choose Your Challenge
          </h2>
          <div className="grid-3">
            {modes.map(mode => (
              <button
                key={mode.id}
                type="button"
                id={`mode-card-${mode.id}`}
                className="card-interactive"
                onClick={mode.action}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderTopWidth: '3px',
                  borderTopColor: mode.color,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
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
                  <Icon name={mode.icon} size={24} />
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: '6px', color: 'var(--clr-text-primary)' }}>
                  {mode.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--clr-text-muted)', lineHeight: 1.5 }}>
                  {mode.desc}
                </p>
                {mode.id === 'daily' && (
                  <div style={{ marginTop: '14px', fontSize: '0.78rem', color: 'var(--clr-gold)', fontWeight: 600 }}>
                    {dailyCompleted
                      ? 'Completed today'
                      : `${dailyChallenge.completedBy.toLocaleString()} players completed today`}
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Daily Challenge Preview */}
        <section
          className="card"
          aria-labelledby="heading-daily-preview"
          style={{ borderColor: 'rgba(229, 184, 66, 0.35)' }}
        >
          <div className="flex items-center justify-between stack-mobile gap-4">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="flex items-center gap-3" style={{ marginBottom: '10px' }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--clr-gold-muted)',
                    color: 'var(--clr-gold)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name="calendar" size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--clr-gold)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                    Daily Challenge · {dailyChallenge.date}
                  </div>
                  <h3 id="heading-daily-preview" style={{ fontSize: '1rem' }}>
                    Today's Mystery Language
                  </h3>
                </div>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'clamp(0.95rem, 2.2vw, 1.08rem)',
                  color: 'var(--clr-accent)',
                  padding: '12px 14px',
                  background: 'var(--clr-bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--clr-border)',
                  overflowWrap: 'anywhere',
                }}
              >
                "{dailyChallenge.question.translatedContent}"
              </div>
            </div>

            <div className="stack-mobile-right" style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-muted)', marginBottom: '10px' }}>
                {dailyChallenge.completedBy.toLocaleString()} completed · avg {dailyChallenge.avgScore} pts
              </div>
              <button
                type="button"
                id="btn-daily-challenge"
                className="btn btn-gold"
                onClick={() => onNavigate('daily')}
              >
                <Icon name="target" size={16} />
                <span>{dailyCompleted ? 'View Daily Summary' : 'Take Challenge'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
