import { useEffect, useState } from 'react';
import './index.css';
import { Navbar, AchievementToastOverlay } from './components/UI';
import { evaluateAchievements } from './data/achievementsData';
import { AuthScreen } from './pages/AuthScreen';
import { HomeScreen } from './pages/HomeScreen';
import { LanguageSelectScreen } from './pages/LanguageSelectScreen';
import { GameScreen } from './pages/GameScreen';
import { ResultScreen } from './pages/ResultScreen';
import { NotebookScreen } from './pages/NotebookScreen';
import { DashboardScreen } from './pages/DashboardScreen';
import { GameModeScreen } from './pages/GameModeScreen';
import { DailyChallengeScreen } from './pages/DailyChallengeScreen';
import { SpacedRepetitionScreen } from './pages/SpacedRepetitionScreen';
import { LeaderboardScreen } from './pages/LeaderboardScreen';
import {
  languages,
  questions,
  player as defaultPlayer,
  vocabularyNotebook as defaultVocab,
  dailyChallenge as defaultDailyChallenge,
  gameHistory as defaultGameHistory,
} from './data/mockData';
import { applyXp, computeSessionTotals, getTodayISO } from './utils/gameUtils';

export default function App() {
  const [screen, setScreen] = useState('auth');
  const [player, setPlayer] = useState(defaultPlayer);
  const [vocab, setVocab] = useState(defaultVocab);
  const [gameHistory, setGameHistory] = useState(defaultGameHistory);
  const [dailyChallenge, setDailyChallenge] = useState(defaultDailyChallenge);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [sessionMode, setSessionMode] = useState('Language Expedition');
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [sessionResults, setSessionResults] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [newAchievements, setNewAchievements] = useState([]);
  const [achievementQueue, setAchievementQueue] = useState([]);

  const navigate = (to) => {
    if (to !== 'auth' && !isAuthenticated) {
      setScreen('auth');
      return;
    }
    setScreen(to);
  };

  // Every screen transition starts at the top. Game and review screens manage
  // their own focus (question prompt / flashcard), so don't override them.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (screen === 'game' || screen === 'review') return;
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [screen]);

  const handleLogin = (userData) => {
    setPlayer(p => ({ ...p, username: userData.username || p.username }));
    setIsAuthenticated(true);
    setScreen('home');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSessionResults([]);
    setSessionQuestions([]);
    setSessionIndex(0);
    setNewAchievements([]);
    setAchievementQueue([]);
    setScreen('auth');
  };

  const startSession = ({ modeName, lang, qs }) => {
    setSessionMode(modeName);
    setSelectedLanguage(lang);
    setSessionQuestions(qs);
    setSessionIndex(0);
    setSessionResults([]);
    setNewAchievements([]);
    setAchievementQueue([]);
    setScreen('game');
  };

  // Start an Expedition session for a chosen language (up to 5 Qs)
  const handleLanguageSelect = (lang) => {
    const qs = questions.filter(q => q.languageId === lang.id);
    const session = qs.length > 0 ? qs.slice(0, 5) : [questions[0]];
    startSession({ modeName: 'Language Expedition', lang, qs: session });
  };

  // Start a Random session (pick 5 random questions from all)
  const handleRandomStart = () => {
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    const session = shuffled.slice(0, 5);
    const firstLang = languages.find(l => l.id === session[0].languageId) || languages[0];
    startSession({ modeName: 'Random Challenge', lang: firstLang, qs: session });
  };

  // Start a Daily session (single question)
  const handleDailyStart = () => {
    const q = dailyChallenge.question;
    const lang = languages.find(l => l.id === q.languageId) || languages[0];
    startSession({ modeName: 'Daily Challenge', lang, qs: [q] });
  };

  const handleExitGame = () => {
    setSessionResults([]);
    setSelectedLanguage(null);
    setSessionQuestions([]);
    setSessionIndex(0);
    setScreen('game-mode');
  };

  const handleAnswer = ({ answer, score, hintsUsed, hintCost, timeExpired }) => {
    const result = {
      answer,
      score,
      hintsUsed,
      hintCost,
      timeExpired,
      correct: answer.isCorrect,
    };
    const newResults = [...sessionResults, result];
    setSessionResults(newResults);

    const nextIndex = sessionIndex + 1;

    if (nextIndex < sessionQuestions.length) {
      const nextQ = sessionQuestions[nextIndex];
      const nextLang = languages.find(l => l.id === nextQ.languageId) || selectedLanguage;
      setSelectedLanguage(nextLang);
      setSessionIndex(nextIndex);
      return;
    }

    // Session complete — calculate score, XP, history, and achievements.
    const totals = computeSessionTotals(newResults);

    let updatedPlayer = {
      ...player,
      totalScore: player.totalScore + totals.finalScore,
      questionsCompleted: player.questionsCompleted + totals.total,
      correctAnswers: player.correctAnswers + totals.correct,
    };
    updatedPlayer.accuracyRate = updatedPlayer.questionsCompleted > 0
      ? Math.round((updatedPlayer.correctAnswers / updatedPlayer.questionsCompleted) * 100)
      : 0;
    updatedPlayer = applyXp(updatedPlayer, totals.xpGained);

    const unlocked = evaluateAchievements(
      updatedPlayer,
      player.achievements || [],
      newResults
    );
    const achievementXp = unlocked.reduce((sum, a) => sum + (a.xpReward || 0), 0);
    if (achievementXp > 0) {
      updatedPlayer = applyXp(updatedPlayer, achievementXp);
    }
    updatedPlayer.achievements = [
      ...(player.achievements || []),
      ...unlocked.map(a => a.id),
    ];

    setPlayer(updatedPlayer);
    setNewAchievements(unlocked);
    setAchievementQueue(unlocked);

    const historyLang =
      sessionMode === 'Random Challenge'
        ? 'Various'
        : selectedLanguage?.name || 'Mixed';

    setGameHistory(prev => [
      {
        date: getTodayISO(),
        mode: sessionMode,
        language: historyLang,
        score: totals.finalScore,
        correct: totals.correct,
        total: totals.total,
      },
      ...prev.slice(0, 9),
    ]);

    if (sessionMode === 'Daily Challenge' && !dailyCompleted) {
      setDailyCompleted(true);
      setDailyChallenge(d => ({ ...d, completedBy: d.completedBy + 1 }));
    }

    setLastResult({
      ...totals,
      xpGained: totals.xpGained + achievementXp,
      achievementXp,
    });
    setScreen('result');
  };

  const handleReviewComplete = ({ xpEarned, updatedVocab }) => {
    if (updatedVocab) {
      setVocab(updatedVocab);
    }
    if (xpEarned > 0) {
      setPlayer(prev => applyXp(prev, xpEarned));
    }
    setScreen('notebook');
  };

  const handleUpdatePlayer = (updatedFields) => {
    setPlayer(prev => ({ ...prev, ...updatedFields }));
  };

  const handlePlayAgain = () => {
    setSessionResults([]);
    setSessionQuestions([]);
    setSessionIndex(0);
    setScreen('game-mode');
  };

  const currentQuestion = sessionQuestions[sessionIndex] || questions[0];
  const currentLang = selectedLanguage || languages.find(l => l.id === currentQuestion.languageId) || languages[0];
  const resultLanguage =
    sessionMode === 'Random Challenge' ? { name: 'several languages' } : currentLang;
  const showNavbar = isAuthenticated && !['auth', 'game', 'result', 'review'].includes(screen);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <AchievementToastOverlay
        queue={achievementQueue}
        onDismiss={(id) => setAchievementQueue(q => q.filter(a => a.id !== id))}
      />

      {showNavbar && (
        <Navbar
          currentScreen={screen}
          onNavigate={navigate}
          player={player}
          onLogout={handleLogout}
        />
      )}

      {screen === 'auth' && <AuthScreen onLogin={handleLogin} />}

      {screen === 'home' && (
        <HomeScreen
          player={player}
          dailyChallenge={dailyChallenge}
          dailyCompleted={dailyCompleted}
          onNavigate={navigate}
          onRandomStart={handleRandomStart}
        />
      )}

      {screen === 'game-mode' && (
        <GameModeScreen
          onNavigate={navigate}
          onRandomStart={handleRandomStart}
          dailyChallenge={dailyChallenge}
        />
      )}

      {screen === 'daily' && (
        <DailyChallengeScreen
          dailyChallenge={dailyChallenge}
          player={player}
          dailyCompleted={dailyCompleted}
          onStart={handleDailyStart}
          onNavigate={navigate}
        />
      )}

      {screen === 'language-select' && (
        <LanguageSelectScreen
          languages={languages}
          onSelect={handleLanguageSelect}
          onBack={() => navigate('game-mode')}
        />
      )}

      {screen === 'game' && (
        <GameScreen
          key={`${currentQuestion.id}-${sessionIndex}`}
          question={currentQuestion}
          language={currentLang}
          questionNumber={sessionIndex + 1}
          totalQuestions={sessionQuestions.length || 1}
          onAnswer={handleAnswer}
          onExit={handleExitGame}
        />
      )}

      {screen === 'result' && lastResult && (
        <ResultScreen
          result={lastResult}
          player={player}
          language={resultLanguage}
          newAchievements={newAchievements}
          onPlayAgain={handlePlayAgain}
          onNavigate={navigate}
        />
      )}

      {screen === 'notebook' && (
        <NotebookScreen
          vocabulary={vocab}
          languages={languages}
          onNavigate={navigate}
        />
      )}

      {screen === 'review' && (
        <SpacedRepetitionScreen
          vocabulary={vocab}
          onComplete={handleReviewComplete}
          onNavigate={navigate}
        />
      )}

      {screen === 'dashboard' && (
        <DashboardScreen
          player={player}
          languages={languages}
          gameHistory={gameHistory}
          onNavigate={navigate}
          onUpdatePlayer={handleUpdatePlayer}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardScreen
          player={player}
          onNavigate={navigate}
        />
      )}
    </>
  );
}
