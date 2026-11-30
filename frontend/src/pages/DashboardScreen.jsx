import { useState } from 'react';
import { AvatarBadge, LanguageBadge, LanguageCard, Modal, ProgressCircle, Toast } from '../components/UI';
import { Icon } from '../components/Icons';
import { ACHIEVEMENTS, RARITY_COLORS } from '../data/achievementsData';

const AVATAR_OPTIONS = [
  'compass',
  'crown',
  'map',
  'scroll',
  'bookOpen',
  'key',
  'shield',
  'zap',
  'star',
  'globe',
];

export function DashboardScreen({ player, languages, gameHistory, onNavigate, onUpdatePlayer }) {
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(player.username);
  const [avatar, setAvatar] = useState(player.avatar);
  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const openEditor = () => {
    setUsername(player.username);
    setAvatar(player.avatar);
    setFormError('');
    setIsEditing(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (trimmed.length < 2) {
      setFormError('Explorer name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 24) {
      setFormError('Explorer name must be 24 characters or fewer.');
      return;
    }
    if (onUpdatePlayer) {
      onUpdatePlayer({ username: trimmed, avatar });
    }
    setIsEditing(false);
    setSavedNotice('Profile updated.');
  };

  const earnedIds = player.achievements || [];
  const earnedCount = ACHIEVEMENTS.filter(a => earnedIds.includes(a.id)).length;
  const xpPct = player.experienceToNext
    ? Math.min(Math.round((player.experience / player.experienceToNext) * 100), 100)
    : 0;

  const keyStats = [
    { label: 'Questions',  value: player.questionsCompleted, icon: 'helpCircle', color: 'var(--clr-primary-light)' },
    { label: 'Accuracy',   value: `${player.accuracyRate}%`, icon: 'target',     color: 'var(--clr-success)' },
    { label: 'Languages',  value: player.languagesExplored,  icon: 'globe',      color: 'var(--clr-accent)' },
    { label: 'Words',      value: player.wordsDiscovered,    icon: 'book',       color: 'var(--clr-warning)' },
    { label: 'Avg Decode', value: `${player.avgDecodeTime}s`,icon: 'zap',        color: 'var(--clr-gold)' },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      {savedNotice && (
        <div className="toast-container">
          <Toast message={savedNotice} type="success" onDismiss={() => setSavedNotice('')} />
        </div>
      )}

      <div className="container">
        {/* Header */}
        <header style={{ marginBottom: '28px' }} className="animate-fadeIn">
          <h1>Progress Dashboard</h1>
          <p style={{ color: 'var(--clr-text-muted)' }}>Your language deciphering journey at a glance</p>
        </header>

        {/* Player Profile Card */}
        <section className="card" style={{ marginBottom: '24px' }} aria-label="Player profile">
          <div className="flex items-center stack-mobile gap-6">
            <AvatarBadge icon={player.avatar || 'compass'} size={72} borderColor="var(--clr-gold)" />

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="flex items-center justify-between flex-wrap gap-3" style={{ marginBottom: '8px' }}>
                <div className="flex items-center flex-wrap gap-2">
                  <h2 style={{ fontSize: '1.35rem' }}>{player.username}</h2>
                  <span className="badge badge-gold">{player.rank}</span>
                  <span className="badge badge-primary">Lv.{player.level}</span>
                </div>
                <button
                  type="button"
                  id="btn-edit-profile"
                  className="btn btn-outline btn-sm"
                  onClick={openEditor}
                >
                  <Icon name="edit" size={14} />
                  <span>Edit Profile</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-4" style={{ marginBottom: '12px', fontSize: '0.82rem', color: 'var(--clr-text-secondary)' }}>
                <span className="flex items-center gap-2">
                  <Icon name="flame" size={14} color="var(--clr-gold)" />
                  <span>{player.streak}-day streak</span>
                </span>
                <span className="flex items-center gap-2">
                  <Icon name="star" size={14} color="var(--clr-gold)" />
                  <span>{player.totalScore.toLocaleString()} total score</span>
                </span>
              </div>

              <div>
                <div className="flex justify-between flex-wrap gap-2" style={{ fontSize: '0.76rem', color: 'var(--clr-text-muted)', marginBottom: '6px' }}>
                  <span>XP Progress</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    {player.experience.toLocaleString()} / {player.experienceToNext.toLocaleString()}
                  </span>
                </div>
                <div className="progress-bar" style={{ height: '8px' }}>
                  <div className="progress-fill progress-fill-gold" style={{ width: `${xpPct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Key Stats */}
        <section style={{ marginBottom: '24px' }} aria-label="Key player metrics">
          <div className="stats-banner">
            {keyStats.map((stat, i) => (
              <div key={i} className="stats-banner-item">
                <div style={{ color: stat.color, marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                  <Icon name={stat.icon} size={18} />
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Proficiency + History */}
        <div className="grid-2" style={{ marginBottom: '24px' }}>
          <section className="card" aria-labelledby="heading-proficiency">
            <h2 id="heading-proficiency" style={{ fontSize: '1.05rem', marginBottom: '20px' }}>Language Proficiency</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {languages.filter(l => l.unlocked && l.wordsDiscovered > 0).map(lang => {
                const avg = Math.round((lang.proficiency.vocabulary + lang.proficiency.grammar + lang.proficiency.comprehension) / 3);
                return (
                  <div key={lang.id}>
                    <div className="flex items-center justify-between flex-wrap gap-3" style={{ marginBottom: '8px' }}>
                      <span className="flex items-center gap-2" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        <LanguageBadge code={lang.flag} color={lang.color} size="sm" />
                        <span>{lang.name}</span>
                      </span>
                      <div className="flex gap-3">
                        <ProgressCircle value={lang.proficiency.vocabulary} max={100} label="Vocab" color={lang.color} size={52} />
                        <ProgressCircle value={lang.proficiency.grammar} max={100} label="Grammar" color={lang.color} size={52} />
                        <ProgressCircle value={lang.proficiency.comprehension} max={100} label="Compreh." color={lang.color} size={52} />
                      </div>
                    </div>
                    <div className="progress-bar" style={{ height: '4px' }}>
                      <div className="progress-fill" style={{ width: `${avg}%`, background: lang.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card" aria-labelledby="heading-recent-sessions">
            <h2 id="heading-recent-sessions" style={{ fontSize: '1.05rem', marginBottom: '20px' }}>Recent Sessions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {gameHistory.map((session, i) => {
                const accuracy = session.total > 0 ? Math.round((session.correct / session.total) * 100) : 0;
                return (
                  <div key={i} className="surface-row flex items-center justify-between gap-3">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{session.mode}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                        {session.language} · {session.date}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 700, color: 'var(--clr-gold)' }}>
                        {session.score.toLocaleString()}
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontFamily: 'var(--font-mono)',
                          color: accuracy >= 80 ? 'var(--clr-success)' : accuracy >= 60 ? 'var(--clr-warning)' : 'var(--clr-danger)',
                        }}
                      >
                        {session.correct}/{session.total} · {accuracy}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Achievements */}
        <section className="card" style={{ marginBottom: '24px' }} aria-labelledby="heading-achievements">
          <div className="flex items-center justify-between flex-wrap gap-2" style={{ marginBottom: '18px' }}>
            <h2 id="heading-achievements" style={{ fontSize: '1.05rem' }}>Achievements</h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--clr-text-muted)', fontFamily: 'var(--font-mono)' }}>
              {earnedCount}/{ACHIEVEMENTS.length} unlocked
            </span>
          </div>
          <div className="grid-4">
            {ACHIEVEMENTS.map(ach => {
              const earned = earnedIds.includes(ach.id);
              const color = RARITY_COLORS[ach.rarity] || 'var(--clr-text-secondary)';
              return (
                <div
                  key={ach.id}
                  className="surface-row text-center"
                  style={{
                    padding: '16px 12px',
                    borderColor: earned ? color : 'var(--clr-border)',
                    opacity: earned ? 1 : 0.55,
                  }}
                >
                  <div style={{ color: earned ? color : 'var(--clr-text-muted)', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                    <Icon name={ach.icon} size={22} />
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: earned ? color : 'var(--clr-text-muted)', marginBottom: '4px' }}>
                    {ach.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)', lineHeight: 1.4 }}>
                    {ach.description}
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '0.64rem', color, textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 700 }}>
                    {ach.rarity}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Language Collection */}
        <section aria-labelledby="heading-collection">
          <div className="flex items-center justify-between flex-wrap gap-3" style={{ marginBottom: '16px' }}>
            <h2 id="heading-collection" style={{ fontSize: '1.05rem' }}>Language Collection</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('language-select')}>
              <Icon name="globe" size={14} />
              <span>Explore More</span>
            </button>
          </div>
          <div className="grid-auto-cards">
            {languages.map(lang => (
              <LanguageCard key={lang.id} language={lang} compact onClick={() => onNavigate('language-select')} />
            ))}
          </div>
        </section>
      </div>

      {/* Profile Edit Modal */}
      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Profile"
        titleId="modal-edit-profile-title"
      >
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }} noValidate>
          {formError && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--clr-danger-muted)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: 'var(--clr-danger)',
                fontSize: '0.85rem',
              }}
            >
              {formError}
            </div>
          )}

          <div>
            <span className="label" style={{ display: 'block', marginBottom: '8px' }}>Choose Emblem</span>
            <div className="grid-5">
              {AVATAR_OPTIONS.map((opt) => {
                const selected = avatar === opt;
                return (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setAvatar(opt)}
                    aria-label={`Select ${opt} emblem`}
                    aria-pressed={selected}
                    style={{
                      padding: '10px',
                      borderRadius: 'var(--radius-md)',
                      border: selected ? '2px solid var(--clr-primary)' : '1px solid var(--clr-border)',
                      background: selected ? 'var(--clr-primary-muted)' : 'var(--clr-bg-card)',
                      color: selected ? 'var(--clr-gold)' : 'var(--clr-text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={opt} size={22} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="input-edit-username">Explorer Name</label>
            <input
              id="input-edit-username"
              className={`input ${formError ? 'input-error' : ''}`}
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Enter your name"
              maxLength={24}
              required
            />
          </div>

          <div className="flex flex-wrap gap-3" style={{ marginTop: '4px' }}>
            <button type="submit" id="btn-save-profile" className="btn btn-primary" style={{ flex: '1 1 140px' }}>
              Save Changes
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setIsEditing(false)}
              style={{ flex: '1 1 120px' }}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
