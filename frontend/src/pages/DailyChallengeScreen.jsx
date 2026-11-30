import { useEffect, useRef, useState } from 'react';
import { LanguageBadge } from '../components/UI';
import { Icon } from '../components/Icons';
import { LANGUAGE_META } from '../utils/gameUtils';

export function DailyChallengeScreen({ dailyChallenge, player, dailyCompleted, onStart, onNavigate }) {
  const [starting, setStarting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleStart = () => {
    setStarting(true);
    timerRef.current = setTimeout(() => {
      setStarting(false);
      onStart();
    }, 150);
  };

  const question = dailyChallenge?.question;
  const langMeta = LANGUAGE_META[question?.languageId];

  const rules = [
    { icon: 'bookOpen', text: 'Use Power-ups to decode the foreign-language question' },
    { icon: 'target',   text: 'Answer correctly for maximum points' },
    { icon: 'zap',      text: 'Faster answers earn higher scores before time expires' },
    { icon: 'lightbulb',text: 'Each Power-up used reduces your potential score' },
    { icon: 'trophy',   text: 'Your score contributes to your daily streak bonus' },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      <div className="container container-narrow">
        {/* Header */}
        <header className="text-center animate-fadeIn" style={{ marginBottom: '32px' }}>
          <div className="badge badge-gold" style={{ padding: '5px 14px', marginBottom: '16px' }}>
            <Icon name="calendar" size={13} />
            <span>Daily Challenge · {dailyChallenge?.date}</span>
          </div>
          <h1 style={{ marginBottom: '10px', color: 'var(--clr-gold)' }}>Today's Challenge</h1>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.98rem', maxWidth: '460px', margin: '0 auto' }}>
            One question. One chance. Shared by all players today — return tomorrow for a new puzzle.
          </p>
        </header>

        {/* Streak + community stats */}
        <section className="grid-3" aria-label="Daily challenge statistics" style={{ marginBottom: '24px' }}>
          {[
            { icon: 'flame',    label: 'Your Streak',     value: `${player?.streak ?? 0} days` },
            { icon: 'users',    label: 'Completed Today', value: (dailyChallenge?.completedBy ?? 0).toLocaleString() },
            { icon: 'barChart', label: 'Avg Score',       value: `${dailyChallenge?.avgScore ?? 0} pts` },
          ].map((s, i) => (
            <div key={i} className="card text-center" style={{ padding: '16px 12px' }}>
              <div style={{ color: 'var(--clr-gold)', marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                <Icon name={s.icon} size={18} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.08rem', fontWeight: 700, color: 'var(--clr-gold)' }}>
                {s.value}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {s.label}
              </div>
            </div>
          ))}
        </section>

        {/* Mystery question card */}
        <section
          className="card"
          aria-label="Daily mystery question preview"
          style={{ marginBottom: '24px', borderColor: 'rgba(229, 184, 66, 0.35)' }}
        >
          <div className="flex items-center justify-between flex-wrap gap-2" style={{ marginBottom: '12px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              Mystery Question
            </span>
            {langMeta && (
              <div className="flex items-center gap-2">
                <LanguageBadge code={langMeta.code} color={langMeta.color} size="sm" />
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: langMeta.color }}>{langMeta.name}</span>
              </div>
            )}
          </div>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(1rem, 3vw, 1.3rem)',
              fontWeight: 600,
              color: 'var(--clr-accent)',
              lineHeight: 1.55,
              padding: '16px',
              background: 'var(--clr-bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--clr-border)',
              textAlign: 'center',
              overflowWrap: 'anywhere',
            }}
          >
            "{question?.translatedContent}"
          </div>

          {question && (
            <div className="flex items-center flex-wrap gap-2" style={{ marginTop: '14px' }}>
              <span className="badge badge-primary">
                <Icon name={question.categoryIcon} size={12} />
                <span>{question.category}</span>
              </span>
              <span className={`badge ${question.difficulty === 'EASY' ? 'badge-success' : question.difficulty === 'MEDIUM' ? 'badge-accent' : 'badge-danger'}`}>
                {question.difficulty}
              </span>
              <span className="flex items-center gap-2" style={{ fontSize: '0.78rem', color: 'var(--clr-text-muted)', marginLeft: 'auto' }}>
                <Icon name="clock" size={14} />
                <span>{question.timeLimit}s limit</span>
              </span>
            </div>
          )}
        </section>

        {/* Rules */}
        <section className="card" style={{ marginBottom: '28px' }} aria-labelledby="heading-daily-rules">
          <div className="flex items-center gap-2" style={{ marginBottom: '12px', color: 'var(--clr-primary-light)' }}>
            <Icon name="swords" size={16} />
            <h2 id="heading-daily-rules" style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--clr-primary-light)' }}>
              Challenge Rules
            </h2>
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {rules.map((rule, i) => (
              <li key={i} className="flex items-center gap-3" style={{ fontSize: '0.88rem', color: 'var(--clr-text-secondary)' }}>
                <Icon name={rule.icon} size={16} color="var(--clr-gold)" />
                <span>{rule.text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            id="btn-start-daily"
            className="btn btn-gold btn-lg"
            style={{ width: '100%' }}
            onClick={handleStart}
            disabled={starting}
          >
            <Icon name={starting ? 'loader' : 'target'} size={18} className={starting ? 'animate-spin' : ''} />
            <span>{starting ? 'Starting...' : dailyCompleted ? 'Replay Daily Challenge' : 'Start Challenge'}</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('game-mode')}>
            <Icon name="arrowLeft" size={15} />
            <span>Back to Mode Selection</span>
          </button>
        </div>
      </div>
    </main>
  );
}
