import { SessionGradeHeader } from '../components/UI';
import { Icon } from '../components/Icons';
import { RARITY_COLORS } from '../data/achievementsData';
import { computeSessionGrade } from '../utils/gameUtils';

export function ResultScreen({ result, player, language, newAchievements = [], onPlayAgain, onNavigate }) {
  const {
    correct,
    total,
    hintsUsed,
    grossScore = 0,
    hintCost = 0,
    accuracyBonus = 0,
    timeBonus = 0,
    finalScore = 0,
    accuracy = 0,
    xpGained = 0,
  } = result;
  const { grade, label, color } = computeSessionGrade(accuracy);

  const scoreItems = [
    { label: 'Base Score',         value: grossScore,    color: 'var(--clr-text-primary)', prefix: '+' },
    { label: 'Accuracy Bonus',     value: accuracyBonus, color: 'var(--clr-success)',      prefix: '+' },
    { label: 'Speed Bonus',        value: timeBonus,     color: 'var(--clr-accent)',       prefix: '+' },
    { label: 'Power-up Costs',     value: hintCost,      color: 'var(--clr-danger)',       prefix: '-' },
  ];

  const xpPct = player?.experienceToNext
    ? Math.min(Math.round((player.experience / player.experienceToNext) * 100), 100)
    : 0;

  return (
    <main id="main-content" tabIndex={-1} className="screen-center">
      <div style={{ width: '100%', maxWidth: '580px' }} className="animate-fadeIn">
        <SessionGradeHeader
          grade={grade}
          title={label}
          subtitle={`You decoded ${language?.name || 'a foreign language'} in this session`}
          color={color}
        />

        {/* Score Breakdown */}
        <section className="card" style={{ marginBottom: '20px' }} aria-label="Score breakdown">
          <h2 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--clr-text-secondary)' }}>
            Score Breakdown
          </h2>
          {scoreItems.map((item, i) => (
            <div key={i} className="flex justify-between items-center" style={{ marginBottom: '10px' }}>
              <span style={{ color: 'var(--clr-text-secondary)', fontSize: '0.9rem' }}>{item.label}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: item.color }}>
                {item.value > 0 ? `${item.prefix}${item.value}` : 0}
              </span>
            </div>
          ))}
          <div className="divider" style={{ margin: '14px 0' }} />
          <div className="flex justify-between items-center">
            <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>Total Score</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--clr-gold)' }}>
              {finalScore.toLocaleString()}
            </span>
          </div>
        </section>

        {/* Stats Row */}
        <section className="grid-3" style={{ marginBottom: '20px' }} aria-label="Session stats">
          {[
            { label: 'Accuracy',   value: `${accuracy}%`,         icon: 'target',      color: 'var(--clr-success)' },
            { label: 'Correct',    value: `${correct}/${total}`,  icon: 'checkCircle', color: 'var(--clr-accent)' },
            { label: 'Hints Used', value: hintsUsed,              icon: 'lightbulb',   color: 'var(--clr-warning)' },
          ].map((stat, i) => (
            <div key={i} className="card text-center" style={{ padding: '16px 12px' }}>
              <div style={{ color: stat.color, marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                <Icon name={stat.icon} size={18} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--clr-text-primary)' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        {/* XP Bar */}
        <section className="card" style={{ marginBottom: '20px', borderColor: 'rgba(229, 184, 66, 0.35)' }} aria-label="Experience progress">
          <div className="flex justify-between flex-wrap gap-2" style={{ marginBottom: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--clr-gold)', fontWeight: 600 }}>
              XP Gained: +{xpGained}
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--clr-text-muted)', fontFamily: 'var(--font-mono)' }}>
              Lv.{player?.level ?? 1} · {player?.experience?.toLocaleString()} / {player?.experienceToNext?.toLocaleString()} XP
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill progress-fill-gold" style={{ width: `${xpPct}%` }} />
          </div>
        </section>

        {/* Achievements Unlocked */}
        {newAchievements.length > 0 && (
          <section
            className="card"
            style={{ marginBottom: '20px', borderColor: 'rgba(229, 184, 66, 0.4)' }}
            aria-label="Newly unlocked achievements"
          >
            <div className="flex items-center gap-3" style={{ marginBottom: '14px' }}>
              <Icon name="award" size={20} color="var(--clr-gold)" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--clr-gold)' }}>
                  Achievement{newAchievements.length > 1 ? 's' : ''} Unlocked
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                  {newAchievements.length} new badge{newAchievements.length > 1 ? 's' : ''} earned this session
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {newAchievements.map(ach => (
                <div
                  key={ach.id}
                  className="surface-row flex items-center flex-wrap gap-3"
                  style={{ borderColor: RARITY_COLORS[ach.rarity] }}
                >
                  <Icon name={ach.icon} size={20} color={RARITY_COLORS[ach.rarity]} />
                  <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: RARITY_COLORS[ach.rarity], fontSize: '0.92rem' }}>
                      {ach.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                      {ach.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.8rem', color: RARITY_COLORS[ach.rarity] }}>
                      +{ach.xpReward} XP
                    </span>
                    <span className="badge badge-neutral" style={{ color: RARITY_COLORS[ach.rarity] }}>
                      {ach.rarity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            id="btn-play-again"
            className="btn btn-primary btn-lg"
            style={{ flex: '1 1 180px' }}
            onClick={onPlayAgain}
          >
            <Icon name="swords" size={17} />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            className="btn btn-outline btn-lg"
            style={{ flex: '1 1 180px' }}
            onClick={() => onNavigate('notebook')}
          >
            <Icon name="book" size={17} />
            <span>View Notebook</span>
          </button>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', marginTop: '10px' }}
          onClick={() => onNavigate('home')}
        >
          <Icon name="arrowLeft" size={15} />
          <span>Back to Home</span>
        </button>
      </div>
    </main>
  );
}
