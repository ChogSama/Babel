import { useCallback, useEffect, useRef, useState } from 'react';
import { TimerCircle, PowerUpButton, AnswerButton, Toast, LanguageBadge } from '../components/UI';
import { Icon } from '../components/Icons';
import { powerUpInfo } from '../data/mockData';

export function GameScreen({ question, language, questionNumber = 1, totalQuestions = 5, onAnswer, onExit }) {
  const timeLimit = question.timeLimit ?? 60;
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [currentScore, setCurrentScore] = useState(question.baseScore);
  const [usedPowerups, setUsedPowerups] = useState([]);
  const [hintCost, setHintCost] = useState(0);
  const [activePowerup, setActivePowerup] = useState(null);
  const [toasts, setToasts] = useState([]);

  const submittedRef = useRef(false);
  const powerupTimerRef = useRef(null);
  const pendingPayloadRef = useRef(null);
  const timeLeftRef = useRef(timeLimit);
  const hintsRef = useRef({ count: 0, cost: 0 });
  const feedbackRef = useRef(null);
  const questionRef = useRef(null);

  // A new question should start at the top of the screen, with focus on the
  // prompt rather than on the previous question's feedback.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    questionRef.current?.focus({ preventScroll: true });
  }, [question.id]);

  useEffect(() => {
    hintsRef.current = { count: usedPowerups.length, cost: hintCost };
  }, [usedPowerups.length, hintCost]);

  // Move focus to the feedback so keyboard users are not dropped at the top
  // of the page after the answer buttons become disabled.
  useEffect(() => {
    if (answered) feedbackRef.current?.focus();
  }, [answered]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(t => [...t, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const submitResult = useCallback((payload) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onAnswer(payload);
  }, [onAnswer]);

  // Cleanup pending power-up reveal on unmount
  useEffect(() => {
    return () => {
      if (powerupTimerRef.current) clearTimeout(powerupTimerRef.current);
    };
  }, []);

  // Countdown timer — all side effects run in the timer callback, never in a
  // state updater (which React may invoke twice in StrictMode).
  useEffect(() => {
    if (answered) return;
    const id = setInterval(() => {
      const next = Math.max(timeLeftRef.current - 1, 0);
      timeLeftRef.current = next;
      setTimeLeft(next);
      setCurrentScore(s => Math.max(s - 2, 0));

      if (next === 0) {
        clearInterval(id);
        setAnswered(true);
        setTimedOut(true);
        setCurrentScore(0);
        addToast("Time's up!", 'error');
        pendingPayloadRef.current = {
          answer: { id: 'timeout', content: 'Time expired', isCorrect: false },
          score: 0,
          hintsUsed: hintsRef.current.count,
          hintCost: hintsRef.current.cost,
          timeExpired: true,
        };
      }
    }, 1000);
    return () => clearInterval(id);
  }, [answered, addToast]);

  const handlePowerup = (pu) => {
    if (answered) return;
    if (usedPowerups.includes(pu.id)) {
      addToast('Already used!', 'info');
      return;
    }
    setUsedPowerups(prev => [...prev, pu.id]);
    setCurrentScore(s => Math.max(s + pu.scoreImpact, 0));
    setHintCost(c => c + Math.abs(pu.scoreImpact));
    setActivePowerup(null);

    if (powerupTimerRef.current) clearTimeout(powerupTimerRef.current);
    powerupTimerRef.current = setTimeout(() => {
      const h = question.hints;
      switch (pu.id) {
        case 'lexicon':
          setActivePowerup({ type: 'lexicon', data: h.lexicon });
          break;
        case 'pattern':
          setActivePowerup({ type: 'pattern', data: h.patternWords });
          addToast(`Marked ${h.patternWords.length} recognizable words`, 'success');
          break;
        case 'grammar':
          setActivePowerup({ type: 'grammar', text: h.grammar });
          break;
        case 'contextual':
          setActivePowerup({ type: 'contextual', text: h.contextualClue });
          break;
        case 'partial':
          setActivePowerup({ type: 'partial', text: h.partialTranslation });
          break;
        case 'full':
          setActivePowerup({ type: 'full', text: h.fullTranslation });
          break;
        default:
          break;
      }
    }, 100);
  };

  const handleAnswer = (answer) => {
    if (answered) return;
    setSelectedAnswer(answer);
    setAnswered(true);

    const earned = answer.isCorrect ? currentScore : 0;
    if (answer.isCorrect) {
      addToast(`Correct! +${earned} points`, 'success');
    } else {
      addToast('Not quite — review the explanation below.', 'error');
      setCurrentScore(0);
    }

    pendingPayloadRef.current = {
      answer,
      score: earned,
      hintsUsed: usedPowerups.length,
      hintCost,
      timeExpired: false,
    };
  };

  const handleContinueNow = () => {
    const payload = pendingPayloadRef.current || {
      answer: selectedAnswer || { id: 'timeout', content: 'Time expired', isCorrect: false },
      score: selectedAnswer?.isCorrect ? currentScore : 0,
      hintsUsed: usedPowerups.length,
      hintCost,
      timeExpired: timedOut,
    };
    submitResult(payload);
  };

  const handleExitClick = () => {
    if (powerupTimerRef.current) clearTimeout(powerupTimerRef.current);
    onExit();
  };

  const renderQuestion = () => {
    const words = question.translatedContent.split(' ');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        {words.map((word, i) => {
          const cleanWord = word.replace(/[?¿!¡.,;:"]/g, '');
          const isKnown = usedPowerups.includes('pattern') && question.hints.patternWords.includes(cleanWord);
          return (
            <span
              key={i}
              style={{
                fontSize: 'clamp(1.2rem, 3vw, 1.7rem)',
                fontFamily: 'var(--font-mono)',
                color: isKnown ? 'var(--clr-accent)' : 'var(--clr-text-primary)',
                background: isKnown ? 'var(--clr-accent-muted)' : 'transparent',
                padding: isKnown ? '2px 8px' : '2px 0',
                borderRadius: isKnown ? 'var(--radius-sm)' : '0',
                borderBottom: isKnown ? '2px solid var(--clr-accent)' : '2px solid transparent',
                fontWeight: 600,
                letterSpacing: '0.02em',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <main id="main-content" tabIndex={-1} className="screen" style={{ paddingTop: '28px' }}>
      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onDismiss={() => removeToast(t.id)} />
        ))}
      </div>

      <div className="container" style={{ maxWidth: '820px' }}>
        {/* Header: Exit + Progress + Timer + Score */}
        <header className="flex items-center justify-between flex-wrap gap-4" style={{ marginBottom: '20px' }}>
          <div style={{ flex: '1 1 220px', minWidth: 0 }}>
            <div className="flex items-center flex-wrap gap-2" style={{ marginBottom: '10px' }}>
              <button
                type="button"
                id="btn-exit-game"
                className="btn btn-outline btn-sm"
                onClick={handleExitClick}
                aria-label="Exit game session"
              >
                <Icon name="x" size={14} />
                <span>Exit</span>
              </button>
              <LanguageBadge code={language?.flag || 'LN'} color={language?.color} size="sm" />
              <span style={{ fontSize: '0.78rem', color: 'var(--clr-text-secondary)', fontWeight: 600 }}>
                {language?.name} · Question {questionNumber}/{totalQuestions}
              </span>
            </div>
            <div
              className="flex gap-2"
              role="progressbar"
              aria-label="Session progress"
              aria-valuemin={1}
              aria-valuemax={totalQuestions}
              aria-valuenow={questionNumber}
            >
              {Array.from({ length: totalQuestions }).map((_, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  style={{
                    height: 4,
                    flex: 1,
                    maxWidth: 48,
                    borderRadius: 'var(--radius-full)',
                    background:
                      i < questionNumber - 1
                        ? 'var(--clr-success)'
                        : i === questionNumber - 1
                          ? 'var(--clr-primary)'
                          : 'var(--clr-bg-elevated)',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <TimerCircle timeLeft={timeLeft} totalTime={timeLimit} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Potential Score
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  color: currentScore > 500 ? 'var(--clr-gold)' : currentScore > 200 ? 'var(--clr-warning)' : 'var(--clr-danger)',
                }}
              >
                {currentScore.toLocaleString()}
              </div>
            </div>
          </div>
        </header>

        {/* Category + Difficulty */}
        <div className="flex items-center flex-wrap gap-2" style={{ marginBottom: '16px' }}>
          <span className="badge badge-primary">
            <Icon name={question.categoryIcon} size={12} />
            <span>{question.category}</span>
          </span>
          <span className={`badge ${question.difficulty === 'EASY' ? 'badge-success' : question.difficulty === 'MEDIUM' ? 'badge-accent' : 'badge-danger'}`}>
            {question.difficulty}
          </span>
        </div>

        {/* Question Card */}
        <section
          ref={questionRef}
          tabIndex={-1}
          className="card text-center"
          style={{ marginBottom: '20px' }}
          aria-label="Question prompt"
        >
          <div style={{ marginBottom: '12px', fontSize: '0.72rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
            Decipher this question
          </div>
          {renderQuestion()}

          {/* Active Power-up Insight */}
          {activePowerup && activePowerup.type !== 'pattern' && (
            <div
              className="surface-row animate-fadeIn"
              style={{ marginTop: '20px', textAlign: 'left' }}
            >
              {activePowerup.type === 'lexicon' && (
                <>
                  <div className="flex items-center gap-2" style={{ fontSize: '0.75rem', color: 'var(--clr-primary-light)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '10px' }}>
                    <Icon name="bookOpen" size={14} />
                    <span>Lexicon</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activePowerup.data.map((entry, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--clr-bg-card)',
                          border: '1px solid var(--clr-border)',
                          fontSize: '0.85rem',
                        }}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--clr-accent)', fontWeight: 600 }}>{entry.word}</span>
                        <span style={{ color: 'var(--clr-text-muted)', margin: '0 6px' }}>—</span>
                        <span style={{ color: 'var(--clr-text-primary)' }}>{entry.meaning}</span>
                        <span style={{ marginLeft: '6px', fontSize: '0.72rem', color: 'var(--clr-text-muted)' }}>[{entry.pos}]</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {(activePowerup.type === 'grammar' || activePowerup.type === 'contextual') && (
                <>
                  <div
                    className="flex items-center gap-2"
                    style={{
                      fontSize: '0.75rem',
                      color: activePowerup.type === 'grammar' ? 'var(--clr-success)' : 'var(--clr-warning)',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      marginBottom: '6px',
                    }}
                  >
                    <Icon name={activePowerup.type === 'grammar' ? 'layers' : 'lightbulb'} size={14} />
                    <span>{activePowerup.type === 'grammar' ? 'Grammar Decoder' : 'Contextual Clue'}</span>
                  </div>
                  <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                    {activePowerup.text}
                  </p>
                </>
              )}

              {(activePowerup.type === 'partial' || activePowerup.type === 'full') && (
                <>
                  <div
                    className="flex items-center gap-2"
                    style={{
                      fontSize: '0.75rem',
                      color: activePowerup.type === 'partial' ? '#e07a5f' : 'var(--clr-gold)',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      marginBottom: '6px',
                    }}
                  >
                    <Icon name={activePowerup.type === 'partial' ? 'fileText' : 'globe'} size={14} />
                    <span>{activePowerup.type === 'partial' ? 'Partial Translation' : 'Full Translation'}</span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: activePowerup.type === 'full' ? 'var(--clr-gold)' : 'var(--clr-text-primary)',
                      fontSize: '0.96rem',
                      fontStyle: 'italic',
                    }}
                  >
                    "{activePowerup.text}"
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        {/* Power-ups */}
        <section style={{ marginBottom: '22px' }} aria-label="Deciphering power-ups">
          <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '8px' }}>
            Power-ups
          </div>
          <div className="powerups-grid">
            {powerUpInfo.map(pu => (
              <PowerUpButton
                key={pu.id}
                powerup={pu}
                onClick={handlePowerup}
                used={usedPowerups.includes(pu.id)}
                disabled={answered}
              />
            ))}
          </div>
        </section>

        {/* Answer Options */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} aria-label="Answer choices">
          <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
            Your Answer
          </div>
          {question.answers.map((ans, i) => {
            let state = null;
            if (answered) {
              if (ans.isCorrect) state = 'correct';
              else if (selectedAnswer?.id === ans.id) state = 'wrong';
            }
            return (
              <AnswerButton
                key={ans.id}
                answer={ans}
                index={i}
                onClick={handleAnswer}
                state={state}
                disabled={answered}
              />
            );
          })}
        </section>

        {/* Post-answer Explanation */}
        {answered && (
          <section
            ref={feedbackRef}
            tabIndex={-1}
            className="card animate-fadeIn"
            aria-live="polite"
            style={{
              marginTop: '20px',
              borderColor: selectedAnswer?.isCorrect ? 'var(--clr-success)' : 'var(--clr-danger)',
            }}
          >
            <div className="flex items-center justify-between flex-wrap gap-3" style={{ marginBottom: '8px' }}>
              <div
                className="flex items-center gap-2"
                style={{
                  fontWeight: 700,
                  color: selectedAnswer?.isCorrect ? 'var(--clr-success)' : 'var(--clr-danger)',
                }}
              >
                <Icon name={selectedAnswer?.isCorrect ? 'checkCircle' : 'xCircle'} size={18} />
                <span>
                  {selectedAnswer?.isCorrect
                    ? `Correct! You earned ${currentScore} points.`
                    : timedOut
                      ? `Time expired. Correct answer: ${question.answers.find(a => a.isCorrect)?.content}`
                      : `Correct answer: ${question.answers.find(a => a.isCorrect)?.content}`}
                </span>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleContinueNow}>
                <span>{questionNumber < totalQuestions ? 'Next Question' : 'View Results'}</span>
                <Icon name="arrowRight" size={14} />
              </button>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--clr-text-secondary)' }}>{question.explanation}</p>
            <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
              Original: <em style={{ color: 'var(--clr-text-secondary)' }}>"{question.originalContent}"</em>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
