import { useMemo, useState } from 'react';
import { VocabRow, LanguageBadge, EmptyState } from '../components/UI';
import { Icon } from '../components/Icons';
import { getTodayISO, isWordDue } from '../utils/gameUtils';

export function NotebookScreen({ vocabulary, languages, onNavigate }) {
  const [filterLang, setFilterLang] = useState('all');
  const [filterPOS, setFilterPOS] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  const todayISO = getTodayISO();
  const dueToday = useMemo(
    () => vocabulary.filter(w => isWordDue(w.nextReview, todayISO)),
    [vocabulary, todayISO]
  );

  const normalizedQuery = search.trim().toLowerCase();

  const filtered = useMemo(() => {
    return vocabulary
      .filter(w => filterLang === 'all' || w.languageId === filterLang)
      .filter(w => filterPOS === 'all' || w.pos === filterPOS)
      .filter(w => {
        if (!normalizedQuery) return true;
        return (
          w.word.toLowerCase().includes(normalizedQuery) ||
          w.lemma.toLowerCase().includes(normalizedQuery) ||
          w.meaning.toLowerCase().includes(normalizedQuery) ||
          w.languageName.toLowerCase().includes(normalizedQuery)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'memory') return a.memoryScore - b.memoryScore;
        if (sortBy === 'alpha') return a.word.localeCompare(b.word);
        return b.id.localeCompare(a.id, undefined, { numeric: true });
      });
  }, [vocabulary, filterLang, filterPOS, normalizedQuery, sortBy]);

  const posTypes = useMemo(() => ['all', ...new Set(vocabulary.map(w => w.pos))], [vocabulary]);
  const langOptions = useMemo(
    () => [{ id: 'all', name: 'All', flag: 'ALL', color: 'var(--clr-primary-light)' }, ...languages.filter(l => l.unlocked)],
    [languages]
  );

  const hasFilters = filterLang !== 'all' || filterPOS !== 'all' || Boolean(search);
  const resetFilters = () => {
    setFilterLang('all');
    setFilterPOS('all');
    setSearch('');
  };

  const stats = [
    { label: 'Total Words',     value: vocabulary.length, icon: 'book',      color: 'var(--clr-primary-light)' },
    { label: 'Mastered (≥80%)', value: vocabulary.filter(w => w.memoryScore >= 0.8).length, icon: 'star', color: 'var(--clr-gold)' },
    { label: 'Learning',        value: vocabulary.filter(w => w.memoryScore >= 0.4 && w.memoryScore < 0.8).length, icon: 'rotateCcw', color: 'var(--clr-accent)' },
    { label: 'Need Review',     value: dueToday.length, icon: 'clock',     color: 'var(--clr-danger)' },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="screen">
      <div className="container">
        {/* Header */}
        <header style={{ marginBottom: '28px' }} className="animate-fadeIn">
          <div className="flex items-center justify-between flex-wrap gap-3" style={{ marginBottom: '6px' }}>
            <h1>Language Notebook</h1>
            {dueToday.length > 0 && (
              <span className="badge badge-primary" style={{ padding: '6px 12px' }}>
                <Icon name="clock" size={13} />
                <span>{dueToday.length} words due for review</span>
              </span>
            )}
          </div>
          <p style={{ color: 'var(--clr-text-muted)' }}>
            {vocabulary.length} words discovered across {languages.filter(l => l.unlocked).length} languages
          </p>
        </header>

        {/* Stats Row */}
        <section className="grid-4" style={{ marginBottom: '24px' }} aria-label="Vocabulary summary">
          {stats.map((stat, i) => (
            <div key={i} className="card text-center" style={{ padding: '18px 12px' }}>
              <div style={{ color: stat.color, marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                <Icon name={stat.icon} size={20} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 700, color: stat.color }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        {/* Due Today Banner */}
        {dueToday.length > 0 && (
          <section
            className="card"
            style={{ marginBottom: '20px', borderColor: 'rgba(59, 111, 245, 0.4)' }}
            aria-label="Spaced repetition review callout"
          >
            <div className="flex items-center justify-between stack-mobile gap-4">
              <div>
                <h2 style={{ fontSize: '1rem', marginBottom: '4px' }}>Spaced Repetition Review</h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--clr-text-muted)' }}>
                  {dueToday.length} vocabulary {dueToday.length === 1 ? 'word is' : 'words are'} scheduled for review today.
                </p>
              </div>
              <button
                type="button"
                id="btn-start-review"
                className="btn btn-primary"
                onClick={() => onNavigate('review')}
              >
                <Icon name="play" size={15} />
                <span>Start Review</span>
              </button>
            </div>
          </section>
        )}

        {/* Filters */}
        <section className="card" style={{ marginBottom: '20px', padding: '18px 20px' }} aria-label="Vocabulary filters">
          <div className="flex flex-wrap gap-3 items-center" style={{ marginBottom: '12px' }}>
            <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 0 }}>
              <label htmlFor="notebook-search" className="sr-only">Search vocabulary</label>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-muted)', display: 'inline-flex', pointerEvents: 'none' }}>
                <Icon name="search" size={16} />
              </span>
              <input
                id="notebook-search"
                className="input"
                placeholder="Search words, lemmas, or meanings..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: '36px' }}
              />
            </div>

            <div style={{ flex: '0 0 auto' }}>
              <label htmlFor="notebook-sort" className="sr-only">Sort vocabulary</label>
              <select
                id="notebook-sort"
                className="select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{ width: 'auto', minWidth: '150px' }}
              >
                <option value="recent">Most Recent</option>
                <option value="memory">Needs Review</option>
                <option value="alpha">Alphabetical</option>
              </select>
            </div>
          </div>

          {/* Language Filter */}
          <div className="flex flex-wrap gap-2" style={{ marginBottom: '10px' }} role="group" aria-label="Filter by language">
            {langOptions.map(l => {
              const active = filterLang === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  id={`filter-lang-${l.id}`}
                  aria-pressed={active}
                  onClick={() => setFilterLang(l.id)}
                  className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
                  style={{ minHeight: '32px', padding: '4px 10px', fontSize: '0.78rem' }}
                >
                  {l.id !== 'all' && <LanguageBadge code={l.flag} color={active ? '#ffffff' : l.color} size="sm" />}
                  <span>{l.name}</span>
                </button>
              );
            })}
          </div>

          {/* POS Filter */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by part of speech">
            {posTypes.map(pos => {
              const active = filterPOS === pos;
              return (
                <button
                  key={pos}
                  type="button"
                  id={`filter-pos-${pos}`}
                  aria-pressed={active}
                  onClick={() => setFilterPOS(pos)}
                  className={`btn btn-sm ${active ? 'btn-accent' : 'btn-ghost'}`}
                  style={{
                    minHeight: '30px',
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    border: active ? '1px solid var(--clr-accent)' : '1px solid var(--clr-border)',
                  }}
                >
                  {pos === 'all' ? 'All Parts of Speech' : pos}
                </button>
              );
            })}
          </div>

          {hasFilters && (
            <div className="flex items-center flex-wrap gap-3" style={{ marginTop: '12px', fontSize: '0.78rem', color: 'var(--clr-text-muted)' }}>
              <span>Showing {filtered.length} of {vocabulary.length} words</span>
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--clr-danger)', minHeight: '28px', padding: '2px 8px' }}
              >
                <Icon name="x" size={13} />
                <span>Clear filters</span>
              </button>
            </div>
          )}
        </section>

        {/* Word List */}
        <section aria-label="Vocabulary entries">
          {filtered.length === 0 ? (
            <EmptyState
              icon="inbox"
              title="No matching words"
              description={hasFilters ? 'No vocabulary entries match your active search or filters.' : 'Play more sessions to collect vocabulary words.'}
              actionLabel={hasFilters ? 'Reset Filters' : 'Play Now'}
              onAction={hasFilters ? resetFilters : () => onNavigate('game-mode')}
            />
          ) : (
            filtered.map(word => <VocabRow key={word.id} word={word} todayISO={todayISO} />)
          )}
        </section>

        {/* Language Coverage */}
        <section className="card" style={{ marginTop: '28px' }} aria-labelledby="heading-coverage">
          <h2 id="heading-coverage" style={{ fontSize: '1.05rem', marginBottom: '16px' }}>Language Coverage</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {languages.filter(l => l.unlocked && l.wordsDiscovered > 0).map(lang => {
              const langWords = vocabulary.filter(w => w.languageId === lang.id);
              const avgMemory = langWords.length
                ? Math.round((langWords.reduce((s, w) => s + w.memoryScore, 0) / langWords.length) * 100)
                : 0;
              return (
                <div key={lang.id}>
                  <div className="flex items-center justify-between flex-wrap gap-2" style={{ marginBottom: '6px', fontSize: '0.85rem' }}>
                    <span className="flex items-center gap-2">
                      <LanguageBadge code={lang.flag} color={lang.color} size="sm" />
                      <span style={{ fontWeight: 600 }}>{lang.name}</span>
                    </span>
                    <span style={{ color: 'var(--clr-text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                      {langWords.length} words · {avgMemory}% avg memory
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${avgMemory}%`, background: lang.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
