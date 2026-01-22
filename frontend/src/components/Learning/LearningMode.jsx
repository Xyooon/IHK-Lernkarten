// ==================== frontend/src/components/Learning/LearningMode.jsx ====================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Check, X, RotateCw, Plus } from 'lucide-react';
import CreateCardModal from './CreateCardModal';

export default function LearningMode() {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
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

  const handleCardCreated = (newCard) => {
    // Reload cards to include the new one
    loadCards();
    alert('✅ Lernkarte erstellt! Sie ist jetzt in deinen fälligen Karten.');
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Lädt Karten...</div>;
  }

  if (cards.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold mb-4">🎉 Keine fälligen Karten!</h2>
        <p className="text-gray-600 mb-4">Komm später wieder oder erstelle neue Karten</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
          >
            Zurück zum Dashboard
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2"
          >
            <Plus size={20} />
            Neue Karte erstellen
          </button>
        </div>

        <CreateCardModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onCardCreated={handleCardCreated}
        />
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
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1 bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg hover:bg-primary-200 transition text-sm font-medium"
          >
            <Plus size={16} />
            Neue Karte
          </button>
          <div className="text-gray-600 font-medium">
            Karte {currentIndex + 1} / {cards.length}
          </div>
        </div>
      </div>

      {/* CreateCardModal */}
      <CreateCardModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCardCreated={handleCardCreated}
      />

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