import { useMemo, useState } from 'react';
import { AvatarBadge, EmptyState, LanguageBadge } from '../components/UI';
import { Icon } from '../components/Icons';
import { leaderboard } from '../data/leaderboardData';
import { LANGUAGE_META } from '../utils/gameUtils';

const FILTERS = ['All Time', 'This Week', 'Today'];
const LANG_FILTERS = [
  { id: 'All Languages', label: 'All Languages', code: null },
  { id: 'Finnish',       label: 'Finnish',       code: 'FI', color: LANGUAGE_META.fi.color },
  { id: 'Spanish',       label: 'Spanish',       code: 'ES', color: LANGUAGE_META.es.color },
  { id: 'French',        label: 'French',        code: 'FR', color: LANGUAGE_META.fr.color },
  { id: 'German',        label: 'German',        code: 'DE', color: LANGUAGE_META.de.color },
];

const TIER_COLORS = {
  Grandmaster: 'var(--clr-gold)',
  Master:      'var(--clr-primary-light)',
  Expert:      'var(--clr-accent)',
  Advanced:    'var(--clr-success)',
  Intermediate:'var(--clr-warning)',
  Beginner:    'var(--clr-text-muted)',
};

function getPeriodScore(entry, period) {
  if (period === 'This Week') return entry.weekScore ?? Math.round(entry.score * 0.12);
  if (period === 'Today') return entry.todayScore ?? Math.round(entry.score * 0.025);
  return entry.score;
}

export function LeaderboardScreen({ player, onNavigate }) {
  const [period, setPeriod] = useState('All Time');
  const [langFilter, setLangFilter] = useState('All Languages');

  const mergedEntries = useMemo(() => {
    const exists = leaderboard.some(e => e.username === player.username);
    const playerEntry = {
      username: player.username,
      avatar: player.avatar || 'compass',
      tier: player.rank || 'Linguist',
      level: player.level,
      score: player.totalScore,
      weekScore: Math.round(player.totalScore * 0.14),
      todayScore: Math.round(player.totalScore * 0.035),
      accuracy: player.accuracyRate,
      streak: player.streak,
      topLanguage: 'Finnish',
    };
    const base = exists
      ? leaderboard.map(e => (e.username === player.username ? { ...e, ...playerEntry } : e))
      : [...leaderboard, playerEntry];

    return base
      .filter(e => langFilter === 'All Languages' || e.topLanguage === langFilter)
      .map(e => ({ ...e, displayScore: getPeriodScore(e, period) }))
      .sort((a, b) => b.displayScore - a.displayScore)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }, [player, langFilter, period]);

  const myEntry = mergedEntries.find(e => e.username === player.username);

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      <div className="container">
        {/* Header */}
        <header style={{ marginBottom: '24px' }} className="animate-fadeIn">
          <div className="flex items-center gap-3" style={{ marginBottom: '6px' }}>
            <Icon name="trophy" size={26} color="var(--clr-gold)" />
            <h1>Global Leaderboard</h1>
          </div>
          <p style={{ color: 'var(--clr-text-muted)' }}>
            Top language decipherers ranked by {period.toLowerCase()} score
          </p>
        </header>

        {/* Filters */}
        <section className="flex flex-wrap gap-3 items-center" style={{ marginBottom: '28px' }} aria-label="Leaderboard filters">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Time period">
            {FILTERS.map(f => (
              <button
                key={f}
                type="button"
                aria-pressed={period === f}
                className={`btn btn-sm ${period === f ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setPeriod(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by top language">
            {LANG_FILTERS.map(f => {
              const active = langFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  className={`btn btn-sm ${active ? 'btn-accent' : 'btn-ghost'}`}
                  style={{ border: active ? '1px solid var(--clr-accent)' : '1px solid var(--clr-border)' }}
                  onClick={() => setLangFilter(f.id)}
                >
                  {f.code && <LanguageBadge code={f.code} color={active ? '#ffffff' : f.color} size="sm" />}
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {mergedEntries.length === 0 ? (
          <EmptyState
            icon="trophy"
            title="No rankings found"
            description="No players match the selected language filter."
            actionLabel="Show All Languages"
            onAction={() => setLangFilter('All Languages')}
          />
        ) : (
          <>
            {/* Top 3 Podium */}
            {mergedEntries.length >= 3 && (
              <section className="podium-grid" style={{ marginBottom: '28px' }} aria-label="Top three players">
                <PodiumCard entry={mergedEntries[1]} height={116} />
                <PodiumCard entry={mergedEntries[0]} height={148} />
                <PodiumCard entry={mergedEntries[2]} height={96} />
              </section>
            )}

            {/* Leaderboard Table */}
            <section className="card" style={{ padding: 0, overflow: 'hidden' }} aria-label="Rankings table">
              <div
                className="leaderboard-row"
                style={{
                  background: 'var(--clr-bg-surface)',
                  borderBottom: '1px solid var(--clr-border)',
                  fontSize: '0.72rem',
                  color: 'var(--clr-text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  fontWeight: 700,
                }}
              >
                <span>#</span>
                <span>Player</span>
                <span style={{ textAlign: 'right' }}>Score</span>
                <span className="lb-col-hide-mobile" style={{ textAlign: 'right' }}>Accuracy</span>
                <span className="lb-col-hide-mobile" style={{ textAlign: 'right' }}>Streak</span>
              </div>

              {mergedEntries.slice(0, 20).map(entry => {
                const isMe = entry.username === player.username;
                const rankColor = entry.rank === 1 ? 'var(--clr-gold)' : entry.rank === 2 ? '#cbd5e1' : entry.rank === 3 ? '#d97706' : 'var(--clr-text-muted)';
                return (
                  <div
                    key={entry.username}
                    className="leaderboard-row"
                    style={{
                      borderBottom: '1px solid var(--clr-border)',
                      background: isMe ? 'var(--clr-primary-muted)' : 'transparent',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem', color: rankColor }}>
                      {entry.rank <= 3 ? `#${entry.rank}` : entry.rank}
                    </div>

                    <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                      <AvatarBadge
                        icon={entry.avatar}
                        size={34}
                        borderColor={isMe ? 'var(--clr-primary-light)' : 'var(--clr-border-bright)'}
                        color={isMe ? 'var(--clr-gold)' : 'var(--clr-text-secondary)'}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className="flex items-center flex-wrap gap-2">
                          <span
                            style={{
                              fontWeight: 600,
                              fontSize: '0.9rem',
                              color: isMe ? 'var(--clr-primary-light)' : 'var(--clr-text-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {entry.username}
                          </span>
                          {isMe && <span className="badge badge-accent" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>YOU</span>}
                        </div>
                        <div className="flex flex-wrap gap-2" style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)' }}>
                          <span style={{ fontWeight: 700, color: TIER_COLORS[entry.tier] || 'var(--clr-text-muted)', textTransform: 'uppercase' }}>
                            {entry.tier}
                          </span>
                          <span>· {entry.topLanguage}</span>
                          <span>· Lv.{entry.level}</span>
                          <span className="lb-mobile-meta">· {entry.accuracy}% · {entry.streak}d</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--clr-gold)', fontSize: '0.92rem' }}>
                      {entry.displayScore.toLocaleString()}
                    </div>

                    <div className="lb-col-hide-mobile" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.86rem', color: entry.accuracy >= 80 ? 'var(--clr-success)' : entry.accuracy >= 60 ? 'var(--clr-accent)' : 'var(--clr-warning)' }}>
                      {entry.accuracy}%
                    </div>

                    <div className="lb-col-hide-mobile" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--clr-text-secondary)' }}>
                      {entry.streak}d
                    </div>
                  </div>
                );
              })}
            </section>

            {/* My rank callout if outside top 20 */}
            {myEntry && myEntry.rank > 20 && (
              <section
                className="card leaderboard-row"
                aria-label="Your current rank"
                style={{
                  marginTop: '14px',
                  padding: '12px 20px',
                  borderColor: 'var(--clr-primary)',
                  background: 'var(--clr-primary-muted)',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--clr-text-primary)' }}>
                  #{myEntry.rank}
                </div>
                <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                  <AvatarBadge icon={player.avatar || 'compass'} size={34} borderColor="var(--clr-primary-light)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--clr-primary-light)' }}>
                      {player.username} <span className="badge badge-accent" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>YOU</span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)' }}>Lv.{player.level}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--clr-gold)' }}>
                  {myEntry.displayScore.toLocaleString()}
                </div>
                <div className="lb-col-hide-mobile" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--clr-success)' }}>
                  {player.accuracyRate}%
                </div>
                <div className="lb-col-hide-mobile" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                  {player.streak}d
                </div>
              </section>
            )}
          </>
        )}

        {/* CTA */}
        <div className="text-center" style={{ marginTop: '32px' }}>
          <p style={{ color: 'var(--clr-text-muted)', marginBottom: '14px', fontSize: '0.9rem' }}>
            Climb the ranks by completing expeditions and daily challenges
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('game-mode')}>
              <Icon name="swords" size={16} />
              <span>Play Now</span>
            </button>
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('dashboard')}>
              <Icon name="barChart" size={16} />
              <span>My Progress</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

function PodiumCard({ entry, height }) {
  const medalColors = { 1: 'var(--clr-gold)', 2: '#cbd5e1', 3: '#d97706' };
  const color = medalColors[entry.rank];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
      <div style={{ textAlign: 'center', marginBottom: '8px', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
          <AvatarBadge
            icon={entry.avatar}
            size={entry.rank === 1 ? 54 : 44}
            borderColor={color}
            color={color}
          />
        </div>
        <div
          style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            color: 'var(--clr-text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            padding: '0 4px',
          }}
        >
          {entry.username}
        </div>
        <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)' }}>{entry.topLanguage}</div>
      </div>

      <div
        style={{
          width: '100%',
          height: `${height}px`,
          background: 'var(--clr-bg-card)',
          border: `1px solid ${color}`,
          borderBottom: 'none',
          borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          padding: '8px 4px',
        }}
      >
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: entry.rank === 1 ? '1.35rem' : '1.1rem', color }}>
          #{entry.rank}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--clr-text-primary)', fontSize: entry.rank === 1 ? '0.92rem' : '0.8rem' }}>
          {entry.displayScore.toLocaleString()}
        </div>
        <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)' }}>{entry.accuracy}% acc</div>
      </div>
    </div>
  );
}
