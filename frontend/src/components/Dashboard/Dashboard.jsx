// ==================== frontend/src/components/Dashboard/Dashboard.jsx ====================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userAPI, cardAPI } from '../../services/api';
import { Trophy, Zap, Target, Award, ArrowRight, Flame } from 'lucide-react';

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await userAPI.getStats();
      setStats(response.data.data);
      updateUser(response.data.data.user);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">
      <div className="text-center">Lädt...</div>
    </div>;
  }

  const { levelProgress, learningStats, achievements } = stats;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Willkommen zurück, {user.username}! 👋
        </h1>
        <p className="text-gray-600">Dein Lernfortschritt für die IHK-Prüfung</p>
      </div>

      {/* Level Progress */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-lg p-6 text-white mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Level {levelProgress.currentLevel}</h2>
            <p className="opacity-90">{levelProgress.xpInCurrentLevel} / {levelProgress.xpNeededForLevel} XP</p>
          </div>
          <Zap size={48} className="opacity-90" />
        </div>
        <div className="w-full bg-primary-900 bg-opacity-30 rounded-full h-4 mb-2">
          <div
            className="bg-white rounded-full h-4 transition-all duration-500"
            style={{ width: `${levelProgress.progressPercent}%` }}
          ></div>
        </div>
        <p className="text-sm opacity-90">
          Noch {levelProgress.xpNeededForLevel - levelProgress.xpInCurrentLevel} XP bis Level {levelProgress.currentLevel + 1}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <Target className="text-blue-600" size={24} />
            <span className="text-2xl font-bold">{learningStats.dueCards}</span>
          </div>
          <p className="text-gray-600">Fällige Karten</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <Trophy className="text-yellow-600" size={24} />
            <span className="text-2xl font-bold">{learningStats.totalCards}</span>
          </div>
          <p className="text-gray-600">Gesamt Karten</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <Award className="text-green-600" size={24} />
            <span className="text-2xl font-bold">{learningStats.accuracy}%</span>
          </div>
          <p className="text-gray-600">Genauigkeit</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <Flame className="text-orange-600" size={24} />
            <span className="text-2xl font-bold">{user.streakDays}</span>
          </div>
          <p className="text-gray-600">Tage Streak</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <button
          onClick={() => navigate('/learn')}
          className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition group text-left"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-primary-100 text-primary-600 p-3 rounded-lg">
              <Target size={32} />
            </div>
            <ArrowRight className="text-gray-400 group-hover:text-primary-600 transition" size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">Lernmodus</h3>
          <p className="text-gray-600">{learningStats.dueCards} Karten warten auf dich</p>
        </button>

        <button
          onClick={() => navigate('/boss-fight')}
          className="bg-gradient-to-br from-boss-purple to-boss-red text-white rounded-lg shadow-lg p-8 hover:shadow-xl transition group text-left"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <Trophy size={32} />
            </div>
            <ArrowRight className="opacity-75 group-hover:opacity-100 transition" size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">Boss-Fight</h3>
          <p className="opacity-90">Teste dein Wissen unter Zeitdruck</p>
        </button>
      </div>

      {/* Recent Achievements */}
      {achievements.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4">Errungenschaften ({achievements.length})</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {achievements.slice(0, 8).map(achievement => (
              <div key={achievement.id} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-4xl mb-2">{achievement.icon === 'trophy' ? '🏆' : '⭐'}</div>
                <p className="text-sm font-semibold">{achievement.name}</p>
                <p className="text-xs text-gray-500 mt-1">{achievement.rarity}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== frontend/src/components/Learning/LearningMode.jsx ====================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Check, X, RotateCw } from 'lucide-react';

export default function LearningMode() {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    try {
      const response = await cardAPI.getDueCards(20);
      setCards(response.data.data.cards);
    } catch (error) {
      console.error('Error loading cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (isCorrect) => {
    if (reviewing) return;
    setReviewing(true);

    const currentCard = cards[currentIndex];

    try {
      const response = await cardAPI.reviewCard(currentCard.cardId, isCorrect);
      
      // Update user XP if level changed
      if (response.data.data.xp?.leveledUp) {
        updateUser({
          totalXP: response.data.data.xp.totalXP,
          currentLevel: response.data.data.xp.newLevel
        });
        alert(`🎉 Level Up! Du bist jetzt Level ${response.data.data.xp.newLevel}!`);
      }

      // Move to next card
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setIsFlipped(false);
      } else {
        alert('✅ Alle Karten für heute erledigt!');
        navigate('/');
      }
    } catch (error) {
      console.error('Error reviewing card:', error);
      alert('Fehler beim Speichern');
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Lädt Karten...</div>;
  }

  if (cards.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">🎉 Keine fälligen Karten!</h2>
        <p className="text-gray-600 mb-4">Komm später wieder</p>
        <button
          onClick={() => navigate('/')}
          className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
        >
          Zurück zum Dashboard
        </button>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={20} />
          <span>Zurück</span>
        </button>
        <div className="text-gray-600 font-medium">
          Karte {currentIndex + 1} / {cards.length}
        </div>
      </div>

      {/* Flashcard */}
      <div className="bg-white rounded-xl shadow-xl p-8 mb-6 min-h-[400px] flex flex-col justify-center">
        <div className="text-sm text-gray-500 mb-4">
          {currentCard.category} • {currentCard.deckName}
        </div>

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
            <p className="text-lg mb-4">{currentCard.back.text}</p>
            {currentCard.back.explanation && (
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-4">
                <p className="text-sm text-gray-700">{currentCard.back.explanation}</p>
              </div>
            )}
            {currentCard.back.code && (
              <pre className="bg-gray-100 p-4 rounded-lg mt-4 overflow-x-auto">
                <code>{currentCard.back.code}</code>
              </pre>
            )}
          </div>
        )}

        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="mt-8 mx-auto flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-semibold"
        >
          <RotateCw size={20} />
          <span>{isFlipped ? 'Frage anzeigen' : 'Antwort anzeigen'}</span>
        </button>
      </div>

      {/* Rating Buttons */}
      {isFlipped && (
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleReview(false)}
            disabled={reviewing}
            className="bg-red-500 text-white py-4 rounded-lg font-semibold hover:bg-red-600 transition disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <X size={24} />
            <span>Falsch</span>
          </button>
          <button
            onClick={() => handleReview(true)}
            disabled={reviewing}
            className="bg-green-500 text-white py-4 rounded-lg font-semibold hover:bg-green-600 transition disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <Check size={24} />
            <span>Richtig</span>
          </button>
        </div>
      )}

      {/* Progress Bar */}
      <div className="mt-6 w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-primary-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}