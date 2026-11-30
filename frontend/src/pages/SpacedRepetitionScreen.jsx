import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EmptyState, LanguageBadge, SessionGradeHeader } from '../components/UI';
import { Icon } from '../components/Icons';
import { addDaysISO, computeSessionGrade, getTodayISO, isWordDue } from '../utils/gameUtils';

const SR_INTERVALS = [1, 3, 7, 14, 30];

function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildChoices(word, allWords) {
  const distractors = shuffleArray(allWords.filter(w => w.id !== word.id))
    .slice(0, 3)
    .map(w => w.meaning);
  return shuffleArray([word.meaning, ...distractors]);
}

export function SpacedRepetitionScreen({ vocabulary, onComplete, onNavigate }) {
  const todayISO = useMemo(() => getTodayISO(), []);
  const dueWords = useMemo(
    () => vocabulary.filter(w => isWordDue(w.nextReview, todayISO)),
    [vocabulary, todayISO]
  );

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState([]);
  const [phase, setPhase] = useState('quiz'); // 'quiz' | 'done'
  const [updatedVocab, setUpdatedVocab] = useState(vocabulary);

  const advanceTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const [sessionCards] = useState(() =>
    dueWords.map(word => ({
      word,
      choices: buildChoices(word, vocabulary),
    }))
  );

  const currentCard = sessionCards[index];
  const totalCards = sessionCards.length;
  const correctCount = results.filter(r => r.correct).length;
  const xpEarned = correctCount * 50;

  const cardRef = useRef(null);

  // Keep keyboard focus on the card as it advances, instead of dropping it to
  // the document after the answer buttons are disabled.
  useEffect(() => {
    if (phase !== 'quiz') return;
    cardRef.current?.focus();
  }, [index, phase]);

  const handleChoice = useCallback((choice) => {
    if (answered || !currentCard) return;
    const isCorrect = choice === currentCard.word.meaning;
    setSelected(choice);
    setAnswered(true);

    setUpdatedVocab(prev =>
      prev.map(w => {
        if (w.id !== currentCard.word.id) return w;
        const newMemory = isCorrect
          ? Math.min(w.memoryScore + 0.15, 1.0)
          : Math.max(w.memoryScore - 0.2, 0.0);
        const band = newMemory >= 0.8 ? 4 : newMemory >= 0.6 ? 3 : newMemory >= 0.4 ? 2 : newMemory >= 0.2 ? 1 : 0;
        const intervalDays = isCorrect ? SR_INTERVALS[band] : 1;
        return {
          ...w,
          memoryScore: Math.round(newMemory * 100) / 100,
          encounters: w.encounters + 1,
          nextReview: addDaysISO(intervalDays, todayISO),
        };
      })
    );

    setResults(prev => [...prev, { word: currentCard.word, correct: isCorrect, chosen: choice }]);

    advanceTimerRef.current = setTimeout(() => {
      if (index + 1 < totalCards) {
        setIndex(i => i + 1);
        setSelected(null);
        setAnswered(false);
      } else {
        setPhase('done');
      }
    }, 1600);
  }, [answered, currentCard, index, totalCards, todayISO]);

  if (dueWords.length === 0) {
    return (
      <main id="main-content" tabIndex={-1} className="screen">
        <div className="container container-narrow">
          <EmptyState
            icon="checkCircle"
            title="All Caught Up"
            description="No vocabulary words are due for review right now. Keep playing expeditions to discover more words."
            actionLabel="Back to Notebook"
            onAction={() => onNavigate('notebook')}
          />
        </div>
      </main>
    );
  }

  if (phase === 'done') {
    const accuracy = totalCards > 0 ? Math.round((correctCount / totalCards) * 100) : 0;
    const { grade, color } = computeSessionGrade(accuracy);

    return (
      <main id="main-content" tabIndex={-1} className="screen">
        <div className="container container-narrow animate-fadeIn">
          <SessionGradeHeader
            grade={grade}
            title="Review Complete"
            subtitle={`You reviewed ${totalCards} vocabulary ${totalCards === 1 ? 'word' : 'words'}`}
            color={color}
          />

          {/* Stats */}
          <section className="grid-3" style={{ marginBottom: '20px' }} aria-label="Review results summary">
            {[
              { icon: 'target',      label: 'Accuracy',  value: `${accuracy}%`,              color: 'var(--clr-success)' },
              { icon: 'checkCircle', label: 'Correct',   value: `${correctCount}/${totalCards}`, color: 'var(--clr-accent)' },
              { icon: 'star',        label: 'XP Earned', value: `+${xpEarned}`,              color: 'var(--clr-gold)' },
            ].map((s, i) => (
              <div key={i} className="card text-center" style={{ padding: '16px 12px' }}>
                <div style={{ color: s.color, marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                  <Icon name={s.icon} size={18} />
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700, color: s.color }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </section>

          {/* Word-by-word results */}
          <section className="card" style={{ marginBottom: '20px' }} aria-label="Word results">
            <h2 style={{ fontSize: '1rem', marginBottom: '14px' }}>Word Results</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {results.map((r, i) => (
                <div
                  key={i}
                  className="surface-row flex items-center justify-between flex-wrap gap-2"
                  style={{
                    borderColor: r.correct ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.35)',
                  }}
                >
                  <div className="flex items-center flex-wrap gap-2" style={{ minWidth: 0 }}>
                    <LanguageBadge code={r.word.flag} color="var(--clr-accent)" size="sm" />
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--clr-accent)' }}>
                      {r.word.word}
                    </span>
                    <span style={{ color: 'var(--clr-text-secondary)', fontSize: '0.88rem' }}>
                      — {r.word.meaning}
                    </span>
                  </div>
                  <Icon
                    name={r.correct ? 'checkCircle' : 'xCircle'}
                    size={18}
                    color={r.correct ? 'var(--clr-success)' : 'var(--clr-danger)'}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: '1 1 180px' }}
              onClick={() => onComplete({ xpEarned, correct: correctCount, total: totalCards, updatedVocab })}
            >
              <Icon name="check" size={17} />
              <span>Save Progress</span>
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg"
              style={{ flex: '1 1 180px' }}
              onClick={() => onNavigate('notebook')}
            >
              <Icon name="book" size={17} />
              <span>Back to Notebook</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const progress = (index / totalCards) * 100;

  return (
    <main id="main-content" tabIndex={-1} className="screen" style={{ paddingTop: '32px' }}>
      <div className="container container-narrow">
        {/* Header */}
        <header className="flex items-center justify-between flex-wrap gap-3" style={{ marginBottom: '16px' }}>
          <div>
            <div className="flex items-center gap-2" style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>
              <Icon name="clock" size={14} />
              <span>Spaced Repetition Review</span>
            </div>
            <div
              className="flex gap-2"
              role="progressbar"
              aria-label="Review progress"
              aria-valuemin={1}
              aria-valuemax={totalCards}
              aria-valuenow={index + 1}
            >
              {sessionCards.map((_, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  style={{
                    height: 4,
                    width: 28,
                    borderRadius: 'var(--radius-full)',
                    background:
                      i < index
                        ? 'var(--clr-success)'
                        : i === index
                          ? 'var(--clr-primary)'
                          : 'var(--clr-bg-elevated)',
                  }}
                />
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: 700, color: 'var(--clr-gold)' }}>
              {index + 1} / {totalCards}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)' }}>words</div>
          </div>
        </header>

        <div className="progress-bar" style={{ marginBottom: '24px', height: '4px' }}>
          <div className="progress-fill progress-fill-gold" style={{ width: `${progress}%` }} />
        </div>

        {/* Flashcard */}
        <section className="card text-center" style={{ marginBottom: '22px' }} aria-label="Vocabulary flashcard" ref={cardRef} tabIndex={-1}>
          <div className="flex items-center justify-center gap-2" style={{ marginBottom: '12px' }}>
            <LanguageBadge code={currentCard.word.flag} color="var(--clr-accent)" size="sm" />
            <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {currentCard.word.languageName} · {currentCard.word.pos}
            </span>
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
              fontWeight: 700,
              color: 'var(--clr-accent)',
              marginBottom: '8px',
              overflowWrap: 'anywhere',
            }}
          >
            {currentCard.word.word}
          </div>
          {currentCard.word.lemma !== currentCard.word.word && (
            <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
              Base form: <em>{currentCard.word.lemma}</em>
            </div>
          )}
          <div style={{ marginTop: '14px', fontSize: '0.84rem', color: 'var(--clr-text-muted)', fontStyle: 'italic' }}>
            "{currentCard.word.example}"
          </div>
        </section>

        <div id="review-question" style={{ fontSize: '0.78rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px', textAlign: 'center', fontWeight: 600 }}>
          What does this word mean?
        </div>

        <div className="sr-only" role="status" aria-live="polite">
          {answered
            ? selected === currentCard.word.meaning
              ? 'Correct.'
              : `Incorrect. The answer is ${currentCard.word.meaning}.`
            : ''}
        </div>

        <div
          style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          role="group"
          aria-labelledby="review-question"
        >
          {currentCard.choices.map((choice, i) => {
            const isCorrect = choice === currentCard.word.meaning;
            const isSelected = choice === selected;
            let bg = 'var(--clr-bg-surface)';
            let border = 'var(--clr-border)';
            let color = 'var(--clr-text-primary)';

            if (answered) {
              if (isCorrect) {
                bg = 'var(--clr-success-muted)';
                border = 'var(--clr-success)';
                color = 'var(--clr-success)';
              } else if (isSelected) {
                bg = 'var(--clr-danger-muted)';
                border = 'var(--clr-danger)';
                color = 'var(--clr-danger)';
              }
            }

            return (
              <button
                key={i}
                type="button"
                onClick={() => handleChoice(choice)}
                disabled={answered}
                style={{
                  width: '100%',
                  minHeight: '50px',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  background: bg,
                  border: `1px solid ${border}`,
                  borderRadius: 'var(--radius-md)',
                  cursor: answered ? 'default' : 'pointer',
                  textAlign: 'left',
                  color,
                }}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--clr-bg-elevated)',
                    border: `1px solid ${border}`,
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    color,
                  }}
                >
                  {answered && isCorrect ? (
                    <Icon name="check" size={14} />
                  ) : answered && isSelected ? (
                    <Icon name="x" size={14} />
                  ) : (
                    ['A', 'B', 'C', 'D'][i]
                  )}
                </div>
                <span style={{ fontSize: '0.95rem', fontWeight: answered && isCorrect ? 600 : 400 }}>{choice}</span>
              </button>
            );
          })}
        </div>

        <div className="text-center" style={{ marginTop: '24px' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
              onNavigate('notebook');
            }}
          >
            <Icon name="arrowLeft" size={15} />
            <span>Exit Review</span>
          </button>
        </div>
      </div>
    </main>
  );
}
