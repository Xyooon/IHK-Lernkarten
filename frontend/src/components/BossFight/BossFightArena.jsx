// ==================== frontend/src/components/BossFight/BossFightArena.jsx ====================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bossFightAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Trophy, Clock, Heart, Skull, ArrowLeft } from 'lucide-react';
import IceBearBoss from './IceBearBoss';

export default function BossFightArena() {
  const [gameState, setGameState] = useState('setup'); // setup, active, completed
  const [session, setSession] = useState(null);
  const [currentCard, setCurrentCard] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Mixed');
  const [selectedDifficulty, setSelectedDifficulty] = useState('normal');
  const [bossIsDamaged, setBossIsDamaged] = useState(false);
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const categories = [
    'Mixed',
    'Hardware & Betriebssysteme',
    'Vernetzte Systeme',
    'Anwendungsentwicklung',
    'Wirtschafts- & Sozialkunde'
  ];

  const difficulties = [
    { value: 'easy', label: 'Einfach', boss: 300, time: 15 },
    { value: 'normal', label: 'Normal', boss: 500, time: 10 },
    { value: 'hard', label: 'Schwer', boss: 800, time: 8 }
  ];

  useEffect(() => {
    let timer;
    if (gameState === 'active' && session) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            endBossFight('timeout');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, session]);

  const startBossFight = async () => {
    try {
      const response = await bossFightAPI.start(selectedCategory, selectedDifficulty);
      const data = response.data.data;

      setSession(data);
      setCurrentCard(data.currentCard);
      setTimeLeft(data.timeLimit);
      setGameState('active');
    } catch (error) {
      console.error('Error starting boss fight:', error);
      alert('Fehler beim Starten des Boss-Fights');
    }
  };

  const submitAnswer = async (isCorrect) => {
    if (!session || !currentCard) return;

    try {
      const response = await bossFightAPI.submitAnswer(
        session.sessionId,
        currentCard.id,
        isCorrect
      );
      const result = response.data.data;

      if (result.status === 'ongoing') {
        setSession(prev => ({
          ...prev,
          bossHP: result.bossHP,
          playerHP: result.playerHP
        }));
        setCurrentCard(result.nextCard);
        setIsFlipped(false);
        setTimeLeft(result.remainingTime);
        if (result.bossHP < prev.bossHP) {
          setBossIsDamaged(true);
          setTimeout(() => setBossIsDamaged(false), 500);
        }
      } else {
        endBossFight(result);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const endBossFight = (result) => {
    setGameState('completed');
    setSession(prev => ({ ...prev, finalResult: result }));

    if (result.xpResult?.leveledUp) {
      updateUser({
        totalXP: result.xpResult.totalXP,
        currentLevel: result.xpResult.newLevel
      });
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Setup Screen
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-boss-dark via-boss-purple to-boss-red text-white">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 mb-6 hover:opacity-80"
          >
            <ArrowLeft size={20} />
            <span>Zurück</span>
          </button>

          <div className="text-center mb-12">
            <Skull size={64} className="mx-auto mb-4" />
            <h1 className="text-4xl font-bold mb-2">Boss-Fight Arena</h1>
            <p className="text-xl opacity-90">Stelle dich der ultimativen Herausforderung</p>
          </div>

          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-8 space-y-6">
            <div>
              <label className="block text-lg font-semibold mb-3">Kategorie wählen:</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-white bg-opacity-20 border border-white border-opacity-30 rounded-lg px-4 py-3 text-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="text-gray-900">{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-lg font-semibold mb-3">Schwierigkeit:</label>
              <div className="grid grid-cols-3 gap-4">
                {difficulties.map(diff => (
                  <button
                    key={diff.value}
                    onClick={() => setSelectedDifficulty(diff.value)}
                    className={`p-4 rounded-lg border-2 transition ${selectedDifficulty === diff.value
                      ? 'border-white bg-white bg-opacity-20'
                      : 'border-white border-opacity-30 hover:border-opacity-50'
                      }`}
                  >
                    <div className="font-bold text-lg mb-1">{diff.label}</div>
                    <div className="text-sm opacity-75">
                      Boss HP: {diff.boss}<br />
                      Zeit: {diff.time} Min
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startBossFight}
              className="w-full bg-gradient-to-r from-boss-red to-red-600 text-white py-4 rounded-lg text-xl font-bold hover:from-red-600 hover:to-red-700 transition"
            >
              Boss-Fight starten
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active Fight Screen
  if (gameState === 'active' && session && currentCard) {
    const bossPercent = (session.bossHP / session.maxBossHP) * 100;
    const playerPercent = (session.playerHP / session.maxPlayerHP) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-boss-dark via-boss-purple to-boss-red text-white">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {/* Boss HP Bar */}
          {/* Boss Visuals */}
          <div className="flex flex-col items-center mb-8">
            <IceBearBoss
              hp={session.bossHP}
              maxHp={session.maxBossHP}
              isDamaged={bossIsDamaged}
              isAttacking={!isFlipped && timeLeft < 5} // Simple attack trigger example
            />

            {/* Boss Stats */}
            <div className="w-full max-w-md mt-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-xl drop-shadow-lg">Eisbär-Boss</span>
                </div>
                <span className="text-xl font-bold">{session.bossHP} HP</span>
              </div>
              <div className="w-full bg-red-900 bg-opacity-50 rounded-full h-6 border border-red-400">
                <div
                  className="bg-gradient-to-r from-red-500 to-red-600 h-6 rounded-full transition-all duration-300 relative overflow-hidden"
                  style={{ width: `${bossPercent}%` }}
                >
                  <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Timer & Player HP */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Clock size={20} />
                <span className="font-semibold">Zeit</span>
              </div>
              <div className="text-3xl font-bold">{formatTime(timeLeft)}</div>
            </div>

            <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Heart size={20} />
                <span className="font-semibold">Deine HP</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-4 mb-1">
                <div
                  className="bg-green-500 h-4 rounded-full transition-all"
                  style={{ width: `${playerPercent}%` }}
                ></div>
              </div>
              <div className="text-sm">{session.playerHP} / {session.maxPlayerHP}</div>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white text-gray-900 rounded-xl shadow-2xl p-8 mb-6 min-h-[350px]">
            {!isFlipped ? (
              <div>
                <h3 className="text-2xl font-bold mb-4">Frage:</h3>
                <p className="text-lg">{currentCard.front.text}</p>
                {currentCard.front.code && (
                  <pre className="bg-gray-100 p-4 rounded-lg mt-4 overflow-x-auto">
                    <code>{currentCard.front.code}</code>
                  </pre>
                )}
              </div>
            ) : (
              <div>
                <h3 className="text-2xl font-bold mb-4 text-green-600">Antwort:</h3>
                <p className="text-lg">{currentCard.back.text}</p>
                {currentCard.back.explanation && (
                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-4">
                    <p className="text-sm">{currentCard.back.explanation}</p>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="mt-6 text-primary-600 hover:text-primary-700 font-semibold"
            >
              {isFlipped ? 'Frage anzeigen' : 'Antwort anzeigen'}
            </button>
          </div>

          {/* Answer Buttons */}
          {isFlipped && (
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => submitAnswer(false)}
                className="bg-red-600 py-4 rounded-lg font-bold text-xl hover:bg-red-700 transition"
              >
                ❌ Falsch
              </button>
              <button
                onClick={() => submitAnswer(true)}
                className="bg-green-600 py-4 rounded-lg font-bold text-xl hover:bg-green-700 transition"
              >
                ✅ Richtig
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Completed Screen
  if (gameState === 'completed' && session?.finalResult) {
    const result = session.finalResult;
    const isVictory = result.status === 'victory';

    return (
      <div className="min-h-screen bg-gradient-to-br from-boss-dark via-boss-purple to-boss-red text-white flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="text-8xl mb-6">{isVictory ? '🏆' : '💀'}</div>
          <h1 className="text-5xl font-bold mb-4">
            {isVictory ? 'Sieg!' : (result.status === 'completed' ? 'Knapp verloren!' : 'Niederlage')}
          </h1>
          <p className="text-2xl mb-8 opacity-90">
            {isVictory
              ? 'Du hast den Boss besiegt!'
              : result.status === 'timeout'
                ? 'Zeit abgelaufen!'
                : 'Du wurdest besiegt!'}
          </p>

          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-8 mb-6">
            <div className="grid grid-cols-2 gap-6 text-left">
              <div>
                <p className="text-sm opacity-75 mb-1">Richtige Antworten</p>
                <p className="text-3xl font-bold">{result.correctAnswers}</p>
              </div>
              <div>
                <p className="text-sm opacity-75 mb-1">Falsche Antworten</p>
                <p className="text-3xl font-bold">{result.incorrectAnswers}</p>
              </div>
              <div>
                <p className="text-sm opacity-75 mb-1">Gesamtschaden</p>
                <p className="text-3xl font-bold">{result.totalDamageDealt}</p>
              </div>
              <div>
                <p className="text-sm opacity-75 mb-1">XP Belohnung</p>
                <p className="text-3xl font-bold text-yellow-400">{result.xpReward}</p>
              </div>
            </div>
          </div>

          {result.xpResult?.leveledUp && (
            <div className="bg-yellow-500 text-gray-900 rounded-lg p-4 mb-6 animate-level-up">
              <p className="text-2xl font-bold">
                🎉 Level Up! Du bist jetzt Level {result.xpResult.newLevel}!
              </p>
            </div>
          )}

          <div className="space-x-4">
            <button
              onClick={() => setGameState('setup')}
              className="bg-white text-boss-purple px-8 py-3 rounded-lg font-bold hover:bg-opacity-90 transition"
            >
              Nochmal versuchen
            </button>
            <button
              onClick={() => navigate('/')}
              className="bg-primary-600 px-8 py-3 rounded-lg font-bold hover:bg-primary-700 transition"
            >
              Zurück zum Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}