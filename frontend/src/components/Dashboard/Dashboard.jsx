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
      <div className="mb-8 flex items-center gap-6">
        <img
          src="/mascot.png"
          alt="Polar Bear Mascot"
          className="w-24 h-24 object-contain drop-shadow-lg animate-bounce-slow"
        />
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Willkommen zurück, {user.username}! 👋
          </h1>
          <p className="text-gray-600">Dein Lernfortschritt für die IHK-Prüfung</p>
        </div>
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

